/**
 * Script: setup-github-metadata.ts
 * Purpose: Provision standardized GitHub Milestones and Labels for portfolio-app.
 *
 * Usage:
 *   deno run -A scripts/setup-github-metadata.ts
 */

interface MilestoneDef {
  title: string;
  description: string;
  state: "open" | "closed";
}

interface LabelDef {
  name: string;
  color: string;
  description: string;
}

const milestones: MilestoneDef[] = [
  {
    title: "Phase 01: Product & Technical Foundation",
    description: "Repository layout, tech boundaries, and shared agent conventions.",
    state: "closed",
  },
  {
    title: "Phase 02: Backend Architecture & Contracts",
    description: "Data modeling, OpenAPI 3.1 contracts, security baseline, and execution plans.",
    state: "closed",
  },
  {
    title: "Phase 03: Backend Service Foundation",
    description: "Spring Boot REST APIs, PostgreSQL Flyway migrations, authentication, and Dockerization.",
    state: "closed",
  },
  {
    title: "Phase 04: Frontend Skeleton & API Integration",
    description: "React Router 7 SSR on Deno 2, typed OpenAPI client, and Docker fullstack runtime.",
    state: "open",
  },
  {
    title: "Phase 05: Portfolio Experience & Public UI",
    description: "Responsive public pages, journey timeline, project showcases, and accessible design.",
    state: "open",
  },
  {
    title: "Phase 06: Quality, Hardening & Launch",
    description: "Cross-browser testing, accessibility audit, security hardening, and deployment readiness.",
    state: "open",
  },
];

const labels: LabelDef[] = [
  // Phase Labels
  { name: "phase:01", color: "C5DEF5", description: "Phase 01: Product and technical foundation" },
  { name: "phase:02", color: "BFD4F2", description: "Phase 02: Backend architecture and delivery plan" },
  { name: "phase:03", color: "D4C5F9", description: "Phase 03: Backend service foundation" },
  { name: "phase:04", color: "0E8A16", description: "Phase 04: Frontend skeleton and API integration" },
  { name: "phase:05", color: "FBCA04", description: "Phase 05: Portfolio experience and public pages" },
  { name: "phase:06", color: "F9D0C4", description: "Phase 06: Quality, hardening and launch" },

  // Scope / Layer Labels
  { name: "scope:backend", color: "5319E7", description: "Spring Boot, PostgreSQL, JPA, Flyway, Actuator" },
  { name: "scope:frontend", color: "1D76DB", description: "React Router 7, Deno 2, SSR, Vite, client UI" },
  { name: "scope:contracts", color: "006B75", description: "OpenAPI 3.1, Postman collection, shared API models" },
  { name: "scope:infra", color: "0052CC", description: "Docker, Compose, supervisor, GitHub Actions CI/CD" },
  { name: "scope:docs", color: "0075CA", description: "Architecture, guides, workflows, diagrams" },
  { name: "scope:agents", color: "5F6368", description: "Agent memory, prompts, rules, GSD workflows" },
  { name: "scope:security", color: "E11D48", description: "Authentication, CSRF, sessions, rate limits, secrets" },

  // Type Labels
  { name: "type:feature", color: "A2EEEF", description: "New functionality or enhancement" },
  { name: "type:fix", color: "D73A4A", description: "Bug fix or defect resolution" },
  { name: "type:chore", color: "FEF2C0", description: "Routine maintenance, dependencies, tooling" },
  { name: "type:test", color: "D4C5F9", description: "Unit, integration, slice, or E2E tests" },
  { name: "type:refactor", color: "F48FB1", description: "Code restructuring without behavioral change" },

  // Workflow & Status Labels
  { name: "status:in-review", color: "FBCA04", description: "Pull request undergoing review or CI checks" },
  { name: "status:ci-passing", color: "0E8A16", description: "Automated GitHub Actions CI passing cleanly" },
  { name: "status:ready-to-merge", color: "0052CC", description: "Approved and ready to merge into target branch" },
];

async function getGhToken(): Promise<string> {
  const envToken = Deno.env.get("GH_TOKEN") || Deno.env.get("GITHUB_TOKEN");
  if (envToken) return envToken;

  const cmd = new Deno.Command("git", {
    args: ["credential", "fill"],
    stdin: "piped",
    stdout: "piped",
  });
  const child = cmd.spawn();
  const writer = child.stdin.getWriter();
  await writer.write(new TextEncoder().encode("protocol=https\nhost=github.com\n\n"));
  await writer.close();
  const output = await child.output();
  const text = new TextDecoder().decode(output.stdout);
  const match = text.match(/^password=(.+)$/m);
  if (!match) throw new Error("Could not retrieve GitHub credentials from Git Credential Manager.");
  return match[1].trim();
}

const token = await getGhToken();
const REPO = "SandeepKushwaha/portfolio-app";
const headers = {
  Authorization: `Bearer ${token}`,
  Accept: "application/vnd.github+json",
  "User-Agent": "portfolio-app-agent-script",
  "X-GitHub-Api-Version": "2022-11-28",
};

console.log("=== Syncing GitHub Milestones ===");
const existingMilestonesRes = await fetch(`https://api.github.com/repos/${REPO}/milestones?state=all`, { headers });
const existingMilestones = existingMilestonesRes.ok ? await existingMilestonesRes.json() : [];
const existingMilestoneTitles = new Set(existingMilestones.map((m: { title: string }) => m.title));

for (const m of milestones) {
  if (existingMilestoneTitles.has(m.title)) {
    console.log(`[EXISTS] Milestone: ${m.title}`);
    continue;
  }
  const createRes = await fetch(`https://api.github.com/repos/${REPO}/milestones`, {
    method: "POST",
    headers,
    body: JSON.stringify(m),
  });
  if (createRes.ok) {
    console.log(`[CREATED] Milestone: ${m.title}`);
  } else {
    console.error(`[ERROR] Milestone ${m.title}:`, await createRes.text());
  }
}

console.log("\n=== Syncing GitHub Labels ===");
const existingLabelsRes = await fetch(`https://api.github.com/repos/${REPO}/labels?per_page=100`, { headers });
const existingLabels = existingLabelsRes.ok ? await existingLabelsRes.json() : [];
const existingLabelNames = new Set(existingLabels.map((l: { name: string }) => l.name));

for (const l of labels) {
  if (existingLabelNames.has(l.name)) {
    console.log(`[EXISTS] Label: ${l.name}`);
    continue;
  }
  const createRes = await fetch(`https://api.github.com/repos/${REPO}/labels`, {
    method: "POST",
    headers,
    body: JSON.stringify(l),
  });
  if (createRes.ok) {
    console.log(`[CREATED] Label: ${l.name}`);
  } else {
    console.error(`[ERROR] Label ${l.name}:`, await createRes.text());
  }
}

console.log("\nMetadata synchronization complete!");
