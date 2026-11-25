# Design System & Cross-Agent Access Guide

This document helps AI coding agents share the portfolio's Figma references and provisional design notes. Agent support depends on each client's current Figma/MCP capabilities.

Access is provided through two complementary paths:
1. **Live Figma connection:** For agents with an authorized Figma integration.
2. **Repository notes:** Partial, manually recorded explorations for agents without live access. These are not a complete export or approved design specification.

---

## 1. Live Figma Access

### Figma File Details
- **File Name:** Personal Portfolio & CMS - App Design
- **Figma URL:** [https://www.figma.com/design/ntZ4eDilmqaodeS6ZOaMHE/Personal-Portfolio-%26-CMS---App-Design](https://www.figma.com/design/ntZ4eDilmqaodeS6ZOaMHE/Personal-Portfolio-%26-CMS---App-Design)
- **File Key:** `ntZ4eDilmqaodeS6ZOaMHE`

### Key Node IDs for Targeted Agent Inspection
When prompting an agent to inspect or implement a specific screen, provide the exact Node ID:

| Screen Name | Route / Purpose | Node ID | Direct Node URL |
| :--- | :--- | :--- | :--- |
| **09_TRENDY_DARK_LANDING** | `/` (Trendy dark exploration; default not approved) | `10:2` | [View Node 10:2](https://www.figma.com/design/ntZ4eDilmqaodeS6ZOaMHE?node-id=10-2) |
| **10_TRENDY_DARK_PROJECTS** | `/projects` (Trendy Dark) | `12:2` | [View Node 12:2](https://www.figma.com/design/ntZ4eDilmqaodeS6ZOaMHE?node-id=12-2) |
| **11_TRENDY_DARK_CMS_STUDIO** | `/admin` (Owner CMS Studio) | `12:123` | [View Node 12:123](https://www.figma.com/design/ntZ4eDilmqaodeS6ZOaMHE?node-id=12-123) |
| **07_RETRO_NIGHT_MODE_Landing**| `/` (CRT Terminal Edition) | `8:2` | [View Node 8:2](https://www.figma.com/design/ntZ4eDilmqaodeS6ZOaMHE?node-id=8-2) |
| **08_RETRO_DAY_MODE_Landing** | `/` (Print Gazette Edition)| `8:66` | [View Node 8:66](https://www.figma.com/design/ntZ4eDilmqaodeS6ZOaMHE?node-id=8-66) |
| **01_Public_Landing_Page** | `/` (Standard Layout) | `3:2` | [View Node 3:2](https://www.figma.com/design/ntZ4eDilmqaodeS6ZOaMHE?node-id=3-2) |
| **03_Public_Journey_Experience**| `/journey` (Career Path) | `5:2` | [View Node 5:2](https://www.figma.com/design/ntZ4eDilmqaodeS6ZOaMHE?node-id=5-2) |
| **04_Public_Articles_Reading** | `/articles/:slug` (Article) | `5:92` | [View Node 5:92](https://www.figma.com/design/ntZ4eDilmqaodeS6ZOaMHE?node-id=5-92) |
| **05_Public_Contact_Page** | `/contact` (Static Contact) | `5:133` | [View Node 5:133](https://www.figma.com/design/ntZ4eDilmqaodeS6ZOaMHE?node-id=5-133) |

---

## 2. Figma MCP access

Use Figma's official remote MCP server at `https://mcp.figma.com/mcp`; it uses the client's Figma sign-in flow rather than a personal access token in checked-in configuration. Figma currently requires an MCP client listed in its [client catalog](https://www.figma.com/mcp-catalog/). Check the current supported-client list before assuming another agent can connect.

- **Codex app:** install/enable the Figma plugin and authorize the Figma account from the plugin flow. **Codex CLI:** `codex mcp add figma --url https://mcp.figma.com/mcp`.
- **Claude Code:** `claude mcp add --transport http figma https://mcp.figma.com/mcp`.
- **Antigravity or another MCP client:** configure the remote HTTP endpoint only if Figma currently lists that client as supported. Otherwise, use an authorized Figma export or the offline notes below; do not install an unofficial Figma MCP package or place personal access tokens in this repository.

See [Figma's setup guide](https://help.figma.com/hc/en-us/articles/39216419318551-Get-started-with-the-Figma-MCP-server) for current setup and access limits.

---

## 3. Provisional design notes (offline fallback)

These are manually recorded design explorations, not a pixel-verified export from Figma and not an approved implementation contract. The preliminary review in `docs/architecture/frontend.md` records open questions. Do not implement the visual direction or sample content as final until the owner approves the theme, responsive screens, and verified portfolio text.

### CSS Design Tokens (Trendy Dark Exploration; Not Yet Approved)

```css
:root {
  /* Color System */
  --bg-deep-space: #08090C;
  --bg-surface-glass: rgba(18, 22, 33, 0.75);
  --bg-surface-elevated: rgba(25, 30, 46, 0.90);
  
  /* Borders */
  --border-subtle: rgba(255, 255, 255, 0.08);
  --border-glow: rgba(99, 102, 241, 0.50);
  
  /* Brand Accents */
  --accent-indigo: #6366F1;
  --accent-cyan: #06B6D4;
  --accent-violet: #8B5CF6;
  --status-success: #10B981;
  --status-warning: #F59E0B;
  
  /* Typography Colors */
  --text-white: #FFFFFF;
  --text-secondary: #9BA7BC;
  --text-muted: #616B80;
  
  /* Shadows & Elevation */
  --shadow-card: 0px 16px 32px rgba(0, 0, 0, 0.50);
  --shadow-glow: 0px 12px 36px rgba(99, 102, 241, 0.25);
  
  /* Typography Families */
  --font-display: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --font-mono: "Roboto Mono", "SF Mono", Consolas, monospace;
}
```

### Typography Scale & Hierarchy
- **Display Hero Headline:** `font-size: 56px`, `font-weight: 700`, `letter-spacing: -0.035em`, `line-height: 1.15`.
- **Section Heading:** `font-size: 28px`, `font-weight: 700`, `letter-spacing: -0.02em`.
- **Card Title:** `font-size: 20px`, `font-weight: 700`, `letter-spacing: -0.01em`.
- **Body Text:** `font-size: 16px`, `font-weight: 400`, `line-height: 1.6`, `color: var(--text-secondary)`.
- **Tech / Telemetry Tags:** `font-size: 11px - 12px`, `font-weight: 600`, `font-family: var(--font-mono)`.

### Candidate Animations & Transitions

Verify that each motion effect exists in the current Figma frame before implementation. Motion must respect `prefers-reduced-motion`; no essential state or content may depend on animation.
- **Live Beacon Pulse:** Keyframe opacity animation from `1.0` to `0.3` to `1.0` over `2.4s` (`ease-in-out`, infinite).
- **Hero Badge Float:** Keyframe vertical translation `transform: translateY(-8px)` over `3.0s` (`ease-in-out`, infinite).
- **Interactive Card Hover:** `transform: translateY(-6px)`, `box-shadow: var(--shadow-glow)`, `border-color: var(--border-glow)` with `transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1)`.

---

## 4. Prompting Template for Any AI Agent

To instruct any agent to implement a screen from this design, use:

```markdown
Please prepare the [Screen Name, e.g., Landing Page] for implementation review.
Reference:
- Figma Design: https://www.figma.com/design/ntZ4eDilmqaodeS6ZOaMHE/Personal-Portfolio-%26-CMS---App-Design
- Target Node ID: [e.g. 10:2 for Trendy Dark Hero, 12:2 for Projects]
- Offline Specification: docs/design/design-system-and-agent-access.md
- Frontend Architecture: docs/architecture/frontend.md
- API Contract: contracts/openapi.yaml

First compare the selected frame with the preliminary review and list any unresolved route, responsive, accessibility, motion, or sample-content issues. Use only verified owner content and claims. Do not implement until the owner-approved visual direction and content are recorded; then follow the approved design, frontend architecture, and OpenAPI contract.
```
