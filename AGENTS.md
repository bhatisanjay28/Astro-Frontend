# Astro-Frontend instructions

Use GoogleChrome's Modern Web Guidance for every frontend task. Read the [project skill](.agents/skills/modern-web-guidance/SKILL.md) before choosing an approach. For changes involving HTML, CSS, browser behavior, or client-side JavaScript, search before implementation and retrieve the relevant guide. For frontend tasks with no browser-facing change or applicable guide, record that in the BMAD story or change notes.

## BMAD workflow

- **Plan.** In the story or design notes, record the relevant guide IDs and the browser support, accessibility, or fallback requirements they imply. Pass this context to any implementing or reviewing agent.
- **Implement.** Apply the relevant guidance within the approved design and existing Astro architecture. Check Baseline and the project's browser requirements before relying on a newer platform feature. Keep a usable fallback when required.
- **Review and verify.** Check the changed behavior and any fallback against the selected guides. Include browser, responsive, keyboard, accessibility, or performance checks as relevant to the change. Record the result in the BMAD review or QA notes.

## Look up guidance

Use the pinned Bun CLI for this project. Search for a generic browser capability or UI pattern, then retrieve the relevant guides by ID.

```powershell
$env:DISABLE_TELEMETRY = '1'
bunx --bun modern-web-guidance@1.0.3 search "responsive data table"
bunx --bun modern-web-guidance@1.0.3 retrieve responsive-table
```

In POSIX shells, use `DISABLE_TELEMETRY=1 bunx --bun modern-web-guidance@1.0.3 …`. If lookup is unavailable, consult the [upstream guide catalog](https://github.com/GoogleChrome/modern-web-guidance/tree/cee1948ec7b01c87573c095703278ee80074563e/skills/modern-web-guidance/guides) or official browser compatibility docs and record the source used.

The vendored skill and Apache-2.0 license come from [Modern Web Guidance 1.0.3](https://www.npmjs.com/package/modern-web-guidance/v/1.0.3). Update the skill and CLI pin together when advancing the release.
