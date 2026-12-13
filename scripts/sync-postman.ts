/**
 * Script: sync-postman.ts
 * Purpose: Automatically synchronize contracts/postman/portfolio-backend.postman_collection.json
 * from the authoritative OpenAPI 3.1 contract (contracts/openapi.yaml).
 *
 * Usage:
 *   deno run -A scripts/sync-postman.ts
 */

import { parse as parseYaml } from "jsr:@std/yaml@^1.0.0";
import { fromFileUrl, join } from "jsr:@std/path";

const SCRIPT_DIR = import.meta.dirname ?? fromFileUrl(new URL(".", import.meta.url));
const REPO_ROOT = join(SCRIPT_DIR, "..");
const OPENAPI_PATH = join(REPO_ROOT, "contracts/openapi.yaml");
const POSTMAN_OUTPUT_PATH = join(REPO_ROOT, "contracts/postman/portfolio-backend.postman_collection.json");

console.log(`[POSTMAN-SYNC] Converting ${OPENAPI_PATH} to Postman Collection v2.1.0...`);

// 1. Run openapi-to-postmanv2 CLI
const command = new Deno.Command(Deno.execPath(), {
  cwd: REPO_ROOT,
  args: [
    "run",
    "-A",
    "npm:openapi-to-postmanv2@^4.25.0",
    "-s",
    OPENAPI_PATH,
    "-o",
    POSTMAN_OUTPUT_PATH,
    "-p",
    "-O",
    "folderStrategy=Tags,includeAuthInfoInExample=true,schemaFaker=false",
  ],
});

const { code, stdout, stderr } = await command.output();
if (code !== 0) {
  console.error(new TextDecoder().decode(stderr));
  throw new Error(`openapi-to-postmanv2 conversion failed with exit code ${code}`);
}

// 2. Post-process the generated collection JSON
const rawJson = await Deno.readTextFile(POSTMAN_OUTPUT_PATH);
const collection = JSON.parse(rawJson);

// Update collection metadata
collection.info.name = "Portfolio Backend & CMS API";
collection.info.description =
  "Official Postman Collection for the Personal Portfolio & CMS Spring Boot Backend Service, synchronized from contracts/openapi.yaml.";

// Deterministic ID generator to ensure idempotent output across CI and local runs
async function deterministicId(seed: string): Promise<string> {
  const msgUint8 = new TextEncoder().encode(seed);
  const hashBuffer = await crypto.subtle.digest("SHA-256", msgUint8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hex = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

collection.info._postman_id = await deterministicId("portfolio-backend-collection-v1");

// Configure standard collection variables
collection.variable = [
  {
    key: "baseUrl",
    value: "http://localhost:8080",
    type: "string",
  },
  {
    key: "csrfToken",
    value: "",
    type: "string",
  },
  {
    key: "csrfHeaderName",
    value: "X-CSRF-TOKEN",
    type: "string",
  },
  {
    key: "ownerEmail",
    value: "owner@portfolio.local",
    type: "string",
  },
  {
    key: "ownerPassword",
    value: "Secret123!",
    type: "string",
  },
];

// Helper to recursively traverse items and enhance requests
interface PostmanHeader {
  key: string;
  value: string;
  disabled?: boolean;
}

interface PostmanRequest {
  method: string;
  header?: PostmanHeader[];
  url?: {
    raw?: string;
    host?: string[];
    path?: string[];
  };
  event?: Array<{
    listen: string;
    script: {
      exec: string[];
      type: string;
    };
  }>;
}

interface PostmanResponse {
  id?: string;
  name?: string;
  code?: number;
  [key: string]: unknown;
}

interface PostmanItem {
  id?: string;
  name: string;
  request?: PostmanRequest;
  item?: PostmanItem[];
  response?: PostmanResponse[];
  event?: Array<{
    listen: string;
    script: {
      exec: string[];
      type: string;
    };
  }>;
}

function normalizeUrl(url?: {
  variable?: Array<{ key?: string; value?: unknown }>;
  query?: Array<{ key?: string; value?: unknown }>;
  [key: string]: unknown;
}): void {
  if (url?.variable && Array.isArray(url.variable)) {
    for (const v of url.variable) {
      if (v.key) {
        v.value = `<${v.key}>`;
      }
    }
  }
  if (url?.query && Array.isArray(url.query)) {
    for (const q of url.query) {
      if (q.key === "status") {
        q.value = "PUBLISHED";
      }
    }
  }
}

function normalizeJsonBody(rawBody?: string): string | undefined {
  if (!rawBody || typeof rawBody !== "string") return rawBody;
  try {
    const parsed = JSON.parse(rawBody);
    function walk(obj: unknown): void {
      if (!obj || typeof obj !== "object") return;
      if (Array.isArray(obj)) {
        for (const item of obj) walk(item);
        return;
      }
      const record = obj as Record<string, unknown>;
      for (const [key, value] of Object.entries(record)) {
        if (key === "slug" && typeof value === "string") {
          record[key] = "<slug>";
        } else if (key === "status" && typeof value === "string") {
          record[key] = "DRAFT";
        } else if (key === "contentType" && typeof value === "string" && value.startsWith("image/")) {
          // The converter fakes enum values non-deterministically; pin the MediaUpload example.
          record[key] = "image/png";
        } else if (key === "metadata" && typeof value === "object" && value !== null) {
          record[key] = {};
        } else if (typeof value === "object") {
          walk(value);
        }
      }
    }
    walk(parsed);
    return JSON.stringify(parsed, null, 2);
  } catch {
    return rawBody;
  }
}

async function enhanceItems(items: PostmanItem[], parentPath = ""): Promise<void> {
  for (const item of items) {
    const currentPath = parentPath ? `${parentPath}/${item.name}` : item.name;

    if (item.id) {
      item.id = await deterministicId(`item:${currentPath}`);
    }

    if (item.response && Array.isArray(item.response)) {
      for (const res of item.response) {
        if (res.id) {
          res.id = await deterministicId(`resp:${currentPath}/${res.name || res.code}`);
        }
        if (typeof res.body === "string") {
          res.body = normalizeJsonBody(res.body);
        }
        if (res.originalRequest && typeof res.originalRequest === "object") {
          const orig = res.originalRequest as {
            url?: { variable?: Array<{ key?: string; value?: unknown }> };
            body?: { raw?: string };
          };
          normalizeUrl(orig.url);
          if (orig.body?.raw) {
            orig.body.raw = normalizeJsonBody(orig.body.raw);
          }
        }
      }
    }

    if (item.item && Array.isArray(item.item)) {
      await enhanceItems(item.item, currentPath);
    }

    if (item.request) {
      normalizeUrl(item.request.url);
      if (item.request.body?.raw) {
        item.request.body.raw = normalizeJsonBody(item.request.body.raw);
      }
      const method = (item.request.method || "GET").toUpperCase();
      const pathStr = item.request.url?.path?.join("/") || "";

      // 1. Add auto-CSRF capture script to /api/v1/auth/csrf
      if (pathStr.includes("auth/csrf")) {
        item.event = [
          {
            listen: "test",
            script: {
              type: "text/javascript",
              exec: [
                "if (pm.response.code === 200) {",
                "    var data = pm.response.json();",
                "    pm.collectionVariables.set('csrfToken', data.token);",
                "    pm.collectionVariables.set('csrfHeaderName', data.headerName || 'X-CSRF-TOKEN');",
                "    console.log('[Postman] Captured CSRF token: ' + data.token);",
                "}",
              ],
            },
          },
        ];
      }

      // 2. Add X-CSRF-TOKEN header to unsafe mutating requests
      if (["POST", "PUT", "DELETE", "PATCH"].includes(method)) {
        item.request.header = item.request.header || [];
        const hasCsrfHeader = item.request.header.some(
          (h) => h.key.toLowerCase() === "x-csrf-token",
        );
        if (!hasCsrfHeader) {
          item.request.header.push({
            key: "X-CSRF-TOKEN",
            value: "{{csrfToken}}",
            disabled: false,
          });
        }
      }
    }
  }
}

await enhanceItems(collection.item);

// 3. Save formatted JSON back to file
await Deno.writeTextFile(POSTMAN_OUTPUT_PATH, JSON.stringify(collection, null, 2) + "\n");
console.log(`[POSTMAN-SYNC] Successfully synchronized Postman collection: ${POSTMAN_OUTPUT_PATH}`);
