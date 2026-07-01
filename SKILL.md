---
name: developing-tableau-next
description: "Develop Tableau Next dashboard extensions on Salesforce. TRIGGER when: user builds or edits LWC dashboard extensions with the Tableau Next SDK; writes or debugs SDK queries (fetchDataUsingQueryAndSource, registerFieldsForQuery); uses Tableau Next MCP tools (analyze_data, list_semantic_models, get_semantic_model, list_workspaces, etc.); implements D3 or custom rendering inside an LWC extension; discovers semantic models or field names; deploys LWC extensions or ATF templates. DO NOT TRIGGER when: standard LWC development with no Tableau Next SDK or MCP involvement (use generating-lwc-components)."
license: Apache-2.0
compatibility: "Requires Tableau Next / Data Cloud enabled org, Salesforce CLI, SFDX project setup"
metadata:
  version: "1.0"
  last_updated: "2026-07-01"
---

# Tableau Next Dashboard Extensions Skill

## What This Skill Is For

Tableau Next is Salesforce's API-first analytics platform (announced 2025) — entirely different from Tableau Cloud/Server. Its SDK and MCP tools are not covered by any AI model training data. This skill bridges that gap with structured reference material, patterns, and debugging guidance for the full development lifecycle.

This skill covers: platform architecture, the 20+ Tableau Next MCP tools, SDK query rules, LWC scaffold and reactivity patterns, D3 rendering in Shadow DOM, semantic model discovery via REST and VS Code, and deploy workflows.

## How to Use This Skill

This file maps user intent to task domains and reference files in `references/`. Read indicated reference files BEFORE starting work on any task. Detailed knowledge — query patterns, gotchas, CLI scripts, code examples — lives in those files, not here.

## Rules That Always Apply

1. **`rowGrouping: true` on every field.** Missing on even one field causes silent failure — no data returned, no error thrown. This applies to dimensions AND measures.

2. **Full enum prefix required.** Aggregation method is `SEMANTIC_AGGREGATION_METHOD_SUM`, never `"SUM"`. Wrong enum = silent failure.

3. **Data object names, not Salesforce object names.** Use `Account_Home`, not `Account`. Field API names are case-sensitive. Always discover field names before writing queries — do not guess.

4. **Tableau Next MCP ≠ Tableau Cloud MCP.** The `@tableau/mcp-server` with PAT does NOT work on Tableau Next on-core. The Tableau Next MCP uses Salesforce OAuth and requires no configuration. See [Platform Architecture](references/platform-architecture.md) for the full disambiguation table.

---

## Task Domains

Every task domain below has **Required Steps**. Follow verbatim, in order.

### Analyze Data with Tableau Next MCP

User wants to query, explore, or analyze data using natural language or MCP tools — `analyze_data`, `list_semantic_models`, `get_semantic_model`, `list_workspaces`, etc.

#### Required Steps

Read [Platform Architecture](references/platform-architecture.md) for the full MCP tools list, analyze_data behavior, and grounding pattern.

1. **Confirm MCP identity** — Verify you are using the Tableau Next MCP (Salesforce OAuth, no config needed), NOT the Tableau Cloud MCP (PAT-based, incompatible). See disambiguation table in Platform Architecture reference.
2. **Discover available models** — Call `list_semantic_models` before any analysis. Do not assume model names.
3. **Ground with semantic context** — For business-critical or ambiguous questions: `get_semantic_model` first → then `analyze_data`. This loads dimension/measure definitions before the query runs.
4. **Run analysis** — Call `analyze_data`. Do NOT specify the model unless explicitly required — FindSDM selects it automatically.
5. **Handle visual output** — If response contains `[HAS_VISUAL_UI]`, output only a brief summary in text. Do not re-list the data shown in the visual.
6. **Follow-up questions** — Pass `conversationContext` to maintain session continuity across multiple `analyze_data` calls.

#### Reference Files

1. [Platform Architecture](references/platform-architecture.md) — full MCP tools list (20+), analyze_data gotchas, VDS, platform gotchas

---

### Build a New LWC Dashboard Extension

User wants to create a new LWC component that embeds in a Tableau Next dashboard — fetches data from a Semantic Model via SDK, renders a chart or table, responds to dashboard filters.

#### Required Steps

Read [LWC Development](references/lwc-development.md) for scaffold, reactivity, and metadata patterns.
Read [SDK Queries](references/sdk-queries.md) for query rules before writing any query.

1. **Discover the semantic model** — Before writing any query, identify the model API name and exact field names. Use `list_semantic_models` via MCP, or the REST curl scripts in [Semantic Model Discovery](references/semantic-model-discovery.md). Do not guess names.
2. **Scaffold the component** — Copy `assets/lwc-scaffold.js` as the starting point. Rename class and file.
3. **Write the metadata XML** — Add `analytics__Dashboard` as target and define `sdmName` property in `targetConfigs`. Missing these = silent failure (component won't appear in dashboard editor). See [LWC Development](references/lwc-development.md) for the exact XML snippet.
4. **Define query fields** — In `_fetchData()`, apply all 6 SDK rules from [SDK Queries](references/sdk-queries.md). Every field needs `rowGrouping`, every aggregated measure needs the full enum.
5. **Implement reactivity** — Use getter/setter for `sdmName` (triggers re-query) and display-only props like `chartTitle` (triggers re-render only). Never declare `@api sdmName;` as a simple property alongside a getter/setter.
6. **Implement rendering** — If using D3 or custom DOM manipulation, read [Rendering & D3](references/rendering-d3.md) before writing any rendering code. Shadow DOM rules apply.
7. **Deploy** — `sf project deploy start`
8. **Add to dashboard** — In Salesforce: dashboard edit mode → Extension icon → Add Extension → select component.

#### Reference Files

1. [LWC Development](references/lwc-development.md) — scaffold, reactivity patterns, metadata XML, hybrid mode, localStorage, ATF structure
2. [SDK Queries](references/sdk-queries.md) — 6 critical rules, query patterns, all SDK methods
3. [Rendering & D3](references/rendering-d3.md) — Shadow DOM gotchas, D3 patterns, ResizeObserver, CSS :host
4. [Semantic Model Discovery](references/semantic-model-discovery.md) — field name discovery via MCP, REST, or VS Code
5. [Tooling & Deploy](references/tooling-deploy.md) — deploy commands, MCP server config

---

### Write or Fix SDK Queries

User is writing `fetchDataUsingQueryAndSource` calls, fixing queries that return no data, or working with `registerFieldsForQuery`.

#### Required Steps

Read [SDK Queries](references/sdk-queries.md) in full before touching any query code.

1. **Discover field names first** — If field names are unknown, look them up via MCP (`list_semantic_model_dimensions`, `list_semantic_model_measures`) or the REST curl scripts in [Semantic Model Discovery](references/semantic-model-discovery.md). Never guess names.
2. **Apply rowGrouping to every field** — No exceptions. A single field missing `rowGrouping: true` silently breaks the entire query.
3. **Apply full enum prefix on aggregated measures** — `SEMANTIC_AGGREGATION_METHOD_SUM`, not `"SUM"`. For calculated measurements, use `USER_AGG` with `semanticField` expression.
4. **Add grandTotal when aggregating** — If any measure uses `SEMANTIC_AGGREGATION_METHOD_*` (not NONE), add `grandTotal: true` in options.
5. **Account for result ordering** — SDK always returns dimensions first, then measures — NOT in registration order. Index into results accordingly.
6. **Verify result shape** — Results are array-of-arrays: `[["Customer", 500000], ...]`. Not objects.

#### Reference Files

1. [SDK Queries](references/sdk-queries.md) — all 6 rules with wrong/correct examples, full query patterns, all SDK methods
2. [Semantic Model Discovery](references/semantic-model-discovery.md) — field name lookup via MCP, REST scripts, or tableau-dx

---

### Debug a Data Fetch Issue

Component shows no data, blank chart, or unexpected empty state — with no visible error in the console.

#### Required Steps

Read [SDK Queries](references/sdk-queries.md) before diagnosing.

1. **Check rowGrouping** — Inspect every field in the query. A single missing `rowGrouping: true` causes total silent failure. This is the most common root cause.
2. **Check aggregation enum** — Verify every `semanticAggregationMethod` uses the full prefix: `SEMANTIC_AGGREGATION_METHOD_SUM`, not `"SUM"`.
3. **Check field names** — Verify data object names (e.g. `Account_Home`, not `Account`) and field names are case-exactly correct. Use [Semantic Model Discovery](references/semantic-model-discovery.md) to confirm.
4. **Check `@api` property name** — If the SDM name property is named `dataSourceName` or any name starting with `data`, rename it. LWC reserves that prefix. Use `sdmName`.
5. **Check getter/setter conflict** — If the component has both `@api sdmName;` (simple property) AND `get sdmName()` / `set sdmName()`, they are mutually exclusive. Remove the simple declaration.
6. **Check metadata XML** — Confirm `analytics__Dashboard` is in `<targets>` and `sdmName` is in `<targetConfigs>`. If missing, component cannot receive the model name from the dashboard.
7. **Check `_reregisterIfReady` guard** — Confirm both `this._sdk` and `this._sdmName` are truthy before the query call. If either is unset, the fetch is silently skipped.
8. **Add `notifyLifecycleChange('loaded')`** — If the SDK receives data but the component doesn't call `notifyLifecycleChange('loaded')`, the dashboard may show a loading state indefinitely.

#### Reference Files

1. [SDK Queries](references/sdk-queries.md) — 6 rules with wrong/correct examples
2. [LWC Development](references/lwc-development.md) — scaffold lifecycle, getter/setter patterns, metadata XML

---

### Implement D3 Charts or Custom Rendering

User is building a chart, table, or custom visualization inside an LWC dashboard extension using D3 or direct DOM manipulation.

#### Required Steps

Read [Rendering & D3](references/rendering-d3.md) in full before writing any rendering code.

1. **Never use `innerHTML = ""`** — Salesforce blocks it. Use `while(container.firstChild) container.removeChild(container.firstChild)` to clear the container.
2. **Use `this.template.querySelector()`** — `d3.select(document)` and `document.querySelector()` don't work inside Shadow DOM. Always scope to `this.template`.
3. **Buffer pending data** — If D3 or a third-party lib is loaded asynchronously via `loadScript`, the data event may fire before the lib is ready. Use the `_pendingRows` buffer pattern from [Rendering & D3](references/rendering-d3.md).
4. **Tooltips: `position: absolute`** — `position: fixed` breaks inside Shadow DOM. Append the tooltip element to the container, not to `document.body`.
5. **CSS on dynamic elements: inline styles** — Shadow DOM scoping blocks class-based styles on dynamically created elements. Use `element.style.cssText` instead.
6. **Add ResizeObserver** — Components in dashboards resize when the layout changes. Wire a ResizeObserver to re-render on container size changes. Guard against `height === 0` renders.
7. **Cell sizing** — For grid charts, use `Math.min(cellFromWidth, cellFromHeight)` so cells fit in both axes.
8. **Load third-party libs** — Use `loadScript` from `lightning/platformResourceLoader` with a static resource. See [Rendering & D3](references/rendering-d3.md) for the exact import pattern.

#### Reference Files

1. [Rendering & D3](references/rendering-d3.md) — all Shadow DOM gotchas, D3 patterns, ResizeObserver, cell sizing, CSS :host
2. [LWC Development](references/lwc-development.md) — `_pendingRows` lifecycle pattern, `renderedCallback` buffer, Jest mock SDK

---

### Discover Semantic Models and Fields

User needs to find what semantic models exist on an org, what data objects they contain, or what the exact field API names are.

#### Required Steps

Read [Semantic Model Discovery](references/semantic-model-discovery.md) for all three methods.

1. **Choose a method:**
   - **MCP** (fastest, if available): `list_semantic_models` → `list_semantic_model_dimensions` + `list_semantic_model_measures`
   - **REST scripts** (reliable, works everywhere): curl scripts in [Semantic Model Discovery](references/semantic-model-discovery.md) — requires `sf org display` for access token
   - **VS Code** (visual, for exploration): `forcedotcom/tableau-dx` extension — ERD view shows all models, data objects, and fields
2. **Extract data object names** — These are the `tableName` values in SDK queries (e.g. `Account_Home`, not `Account`).
3. **Note field API names** — These are case-sensitive. Copy them exactly.
4. **Check dataspace** — If multiple dataspaces exist, specify `dataspace=default` or the correct one in REST queries.

#### Reference Files

1. [Semantic Model Discovery](references/semantic-model-discovery.md) — 3 curl scripts (models, data objects, dataspaces), tableau-dx extension setup, confirmed API endpoints

---

### Deploy an Extension or ATF Template

User wants to deploy an LWC extension to an org, or deploy a full Analytics Template Framework (ATF) template.

#### Required Steps

Read [Tooling & Deploy](references/tooling-deploy.md) for all deploy commands.

1. **LWC extension:**
   ```bash
   sf project deploy start
   ```
   Then in Salesforce: dashboard edit mode → Extension icon → Add Extension → select component.

2. **ATF template (full template with SDM + visualizations):**
   ```bash
   sf project deploy start       # Deploy LWC metadata
   tableau-viz-cli deploy        # Deploy ATF visualizations
   ```

3. **Template Deployment App** (SF employees only, fastest for demos): Install managed package → Install Data Kit FIRST → Template Selection → Configure SDM → Deploy Assets. See [Tooling & Deploy](references/tooling-deploy.md) for the complete gotchas list (Data Kit order, PostgreSQL schema, extended SDM incompatibility).

#### Reference Files

1. [Tooling & Deploy](references/tooling-deploy.md) — deploy commands, MCP server config, Template Deployment App gotchas, developer resource links

---

## Assets

The `assets/` directory contains copy-paste starter files.

- **`assets/lwc-scaffold.js`** — Complete LWC dashboard extension scaffold with getter/setter reactivity, `_fetchData`, `_pendingRows` buffer, `disconnectedCallback` cleanup, and ResizeObserver wired up. Copy this as the starting point for every new extension. Replace `MY_QUERY_FIELDS` with actual fields.

- **`assets/jest-mock-sdk.js`** — Full SDK mock for Jest tests. Mocks all methods: `fetchDataUsingQueryAndSource`, `registerFieldsForQuery`, `on` (returns unsub fn), `actions`, `getContext`. Import with `createMockSdk(overrides)` to customize per-test.

---

## Common Issues Quick Reference

**Query returns no data, no error:**
Check `rowGrouping: true` on every field first. Then check enum prefix, field names (case-sensitive), and `@api` property name (no `data` prefix).

**Component doesn't appear in dashboard extension picker:**
`analytics__Dashboard` missing from `<targets>` in metadata XML.

**Properties not editable in dashboard editor:**
`sdmName` (or other props) missing from `<targetConfigs>`.

**`@api sdmName` doesn't trigger re-fetch when dashboard sets it:**
Using simple `@api sdmName;` declaration. Replace with getter/setter — simple property + getter/setter are mutually exclusive in LWC.

**`d3.select(...)` returns empty selection:**
Using `document.querySelector` inside Shadow DOM. Use `this.template.querySelector(...)`.

**Tooltip position jumps or is clipped:**
Using `position: fixed`. Use `position: absolute` relative to the container element.

**Tableau MCP with PAT returns errors on Tableau Next org:**
Wrong MCP. The `@tableau/mcp-server` with PAT is for Tableau Cloud, not Tableau Next on-core. Use the native Tableau Next MCP (Salesforce OAuth, no config).

**Metrics show "Failed to Fetch" after enabling Tableau Next:**
Normal — can take up to 24 hours after first enabling Tableau Next on an org.

---

## SDK Quick Reference

```javascript
// Most fields in a query
{
  expression: { tableField: { name: "FieldApiName", tableName: "DataObject_Name" } },
  alias: "DataObject_Name.FieldApiName",
  rowGrouping: true                                      // ALWAYS required
}

// Aggregated measure
{
  expression: { tableField: { name: "Revenue", tableName: "Account_Home" } },
  alias: "Account_Home.Revenue",
  rowGrouping: false,
  semanticAggregationMethod: "SEMANTIC_AGGREGATION_METHOD_SUM"   // full prefix
}

// Calculated field from the model
{
  expression: { semanticField: { name: "My_Calc_Measure" } },
  alias: "My_Calc_Measure",
  rowGrouping: false,
  semanticAggregationMethod: "SEMANTIC_AGGREGATION_METHOD_USER_AGG"
}
```

Result shape: `[["Customer", 500000], ["Partner", 350000]]` — array-of-arrays, dimensions first then measures, regardless of registration order.

---

## Additional References

| Topic | File |
|-------|------|
| Platform architecture, MCP tools, VDS, platform gotchas | [platform-architecture.md](references/platform-architecture.md) |
| SDK rules, query patterns, all SDK methods | [sdk-queries.md](references/sdk-queries.md) |
| LWC scaffold, reactivity, metadata, ATF, Jest mock | [lwc-development.md](references/lwc-development.md) |
| Shadow DOM, D3, ResizeObserver, CSS :host | [rendering-d3.md](references/rendering-d3.md) |
| Semantic model discovery (MCP, REST, VS Code) | [semantic-model-discovery.md](references/semantic-model-discovery.md) |
| Deploy, MCP config, Template App, dev resources | [tooling-deploy.md](references/tooling-deploy.md) |
