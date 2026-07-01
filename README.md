# developing-tableau-next

Claude Code skill for developing Tableau Next dashboard extensions on Salesforce.

## What This Skill Does

Provides expert guidance across the full Tableau Next development lifecycle:

- **Platform understanding** — What Tableau Next is (vs Tableau Cloud), MCP tools, VizQL Data Service
- **SDK integration** — Query patterns, rowGrouping gotchas, aggregation enums, result ordering
- **LWC development** — Scaffold, reactivity patterns, metadata, hybrid mode, localStorage persistence
- **D3 rendering** — Shadow DOM workarounds, race condition buffer, ResizeObserver, cell sizing
- **Semantic model discovery** — REST APIs, tableau-dx VS Code extension, field name lookups
- **Deploy & tooling** — sf CLI, ATF templates, MCP server config, Template Deployment App

## Skill Structure

```
developing-tableau-next/
├── SKILL.md                           ← router: maps user intent to reference files
├── README.md                          ← this file
├── references/
│   ├── platform-architecture.md       ← Tableau Next overview, MCP tools (20+), VDS, gotchas
│   ├── sdk-queries.md                 ← SDK rules, query patterns, methods, enums
│   ├── lwc-development.md             ← LWC scaffold, reactivity, metadata, ATF, hybrid, localStorage
│   ├── rendering-d3.md                ← Shadow DOM, D3 patterns, ResizeObserver, CSS :host
│   ├── semantic-model-discovery.md    ← REST API scripts, tableau-dx extension, field lookup
│   └── tooling-deploy.md              ← deploy commands, MCP config, Template App, dev resources
└── assets/
    ├── lwc-scaffold.js                ← complete copy-paste LWC starter
    └── jest-mock-sdk.js               ← SDK mock for Jest tests
```

## How It Works

SKILL.md routes each task type to the relevant reference file(s). Claude reads only the files needed for the task — keeping context focused and responses accurate.

## Prerequisites

- Salesforce org with Tableau Next / Data Cloud enabled
- Salesforce CLI (`sf`) installed: `npm install -g @salesforce/cli`
- LWC development environment

## Installation

```bash
npx skills add bojanfaz-code/developing-tableau-next
```

Or copy this folder manually to `~/.claude/skills/developing-tableau-next/`.

## Version

1.0.0 — restructured to multi-file format (June 2026)

## Credits

Built from Salesforce internal knowledge, official SDK docs, and trial-and-error on live orgs.

## License

Apache-2.0
