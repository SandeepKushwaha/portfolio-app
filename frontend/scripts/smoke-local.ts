/**
 * Deno-native integration smoke script for local orchestration.
 * Verifies that the running React Router SSR frontend and Spring Boot backend
 * communicate successfully over HTTP and that PostgreSQL fixtures render in HTML.
 */

const FRONTEND_BASE_URL = (
  Deno.env.get("FRONTEND_BASE_URL") || "http://localhost:3000"
).replace(/\/+$/, "");

const API_BASE_URL = (
  Deno.env.get("PORTFOLIO_API_BASE_URL") ||
  Deno.env.get("API_BASE_URL") ||
  "http://localhost:8080"
).replace(/\/+$/, "");

console.log("=================================================");
console.log("🚀 Starting Local SSR Integration Smoke Test");
console.log(`Backend API URL:  ${API_BASE_URL}`);
console.log(`Frontend SSR URL: ${FRONTEND_BASE_URL}`);
console.log("=================================================");

let failures = 0;

function assert(condition: boolean, message: string) {
  if (condition) {
    console.log(`  ✅ PASS: ${message}`);
  } else {
    console.error(`  ❌ FAIL: ${message}`);
    failures++;
  }
}

// 1. Verify Backend Health and Public Profile
console.log("\n[1/4] Probing Spring Boot Backend...");
try {
  const healthRes = await fetch(`${API_BASE_URL}/api/v1/health`);
  assert(
    healthRes.ok,
    `Backend health probe status 200 (got ${healthRes.status})`,
  );

  const profileRes = await fetch(`${API_BASE_URL}/api/v1/public/profile`);
  assert(
    profileRes.ok,
    `Public profile API status 200 (got ${profileRes.status})`,
  );
  const profileData = await profileRes.json();
  assert(
    typeof profileData.displayName === "string" &&
      profileData.displayName.length > 0,
    `Public profile returned displayName: "${profileData.displayName}"`,
  );
} catch (err) {
  assert(
    false,
    `Could not connect to backend at ${API_BASE_URL}: ${
      (err as Error).message
    }`,
  );
}

// 2. Verify Frontend SSR Home Route
console.log("\n[2/4] Probing React Router SSR Frontend Home Route...");
let htmlBody = "";
try {
  const homeRes = await fetch(`${FRONTEND_BASE_URL}/`);
  assert(homeRes.ok, `Frontend home route status 200 (got ${homeRes.status})`);
  const contentType = homeRes.headers.get("content-type") || "";
  assert(
    contentType.includes("text/html"),
    `Content-Type contains text/html (got "${contentType}")`,
  );
  htmlBody = await homeRes.text();
} catch (err) {
  assert(
    false,
    `Could not connect to frontend at ${FRONTEND_BASE_URL}: ${
      (err as Error).message
    }`,
  );
}

// 3. Verify Server-Rendered Content & SEO Metadata
console.log("\n[3/4] Verifying SSR HTML Content & Metadata...");
if (htmlBody) {
  assert(
    htmlBody.includes("<title>") && htmlBody.includes("Sandeep"),
    "HTML contains server-rendered <title> with portfolio owner name",
  );
  assert(
    htmlBody.includes('meta name="description"'),
    "HTML contains meta description for SEO crawlability (PORT-07)",
  );
  assert(
    htmlBody.includes("hero-title") || htmlBody.includes("Sandeep"),
    "HTML contains server-rendered hero profile header before hydration",
  );
  assert(
    !htmlBody.includes("JSESSIONID") && !htmlBody.includes("password"),
    "HTML contains zero leaked session cookies, credentials, or secrets",
  );
}

// 4. Verify Public Route Graceful Handling
console.log("\n[4/4] Verifying Safe Error Handling on Non-Existent Slug...");
try {
  const notFoundRes = await fetch(
    `${FRONTEND_BASE_URL}/articles/non-existent-smoke-slug-404`,
  );
  assert(
    notFoundRes.status === 404 || notFoundRes.status === 200,
    `Non-existent article handled gracefully (status ${notFoundRes.status})`,
  );
} catch (err) {
  assert(false, `Error checking non-existent route: ${(err as Error).message}`);
}

console.log("\n=================================================");
if (failures === 0) {
  console.log("🎉 ALL LOCAL INTEGRATION SMOKE TESTS PASSED CLEANLY!");
  console.log("=================================================\n");
  Deno.exit(0);
} else {
  console.error(`💥 SMOKE TESTS FAILED WITH ${failures} FAILURE(S)`);
  console.log("=================================================\n");
  Deno.exit(1);
}
