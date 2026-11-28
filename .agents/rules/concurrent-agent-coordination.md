# Concurrent agent coordination

These rules apply to every prompt/chat that reads or changes this repository, whether the agent is Codex, Antigravity, Claude Code, Gemini, or another coding tool.

## At task start

- Check `git status --short --branch`, the current branch, recent commits, and `.planning/STATE.md` before deciding the scope.
- Check for active agents or related task threads when the current tool exposes that information.
- The owner grants standing authorization to send concise agent-to-agent messages about this repository's work. Message only relevant active collaborators, and include the task scope, files you intend to own, and any likely overlap.
- If no direct messaging channel or active recipient is available, use the shared worktree, commit history, `.planning/STATE.md`, and active plan summary as the handoff. Do not claim that a message was sent when none could be sent.

## During concurrent work

- Recheck status and recent commits before editing files with possible overlap, and before staging, committing, rebasing, or merging.
- Tell affected agents about meaningful scope changes or shared-file conflicts; agree on file ownership when concurrent edits would collide.
- Never reset, discard, or silently overwrite another agent's edits. Stage and commit only work you own or changes the collaborators have coordinated.
- At meaningful milestones, share the changed files, commit (if any), verification result, and next action with affected agents. Avoid repetitive progress pings without new information.

## Shared handoff

- Keep `.planning/STATE.md` current when the active plan, next action, or blocker changes. Put plan-specific detail in the corresponding GSD summary.
- Treat Git-tracked project documents as the shared source of truth. GitMem, if available, is a retrieval aid, not a direct messaging channel or source of truth.
- Do not put credentials, private portfolio content, or unreviewed transcripts in agent messages, memory, or committed files.
