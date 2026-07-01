# Tooling & Deploy — Tableau Next

## Deploy

**LWC extension (componente custom):**
```bash
sf project deploy start
```
Poi in Salesforce: dashboard edit mode → Extension icon → Add Extension → seleziona componente.

**ATF (Analytics Template Framework — template completo con SDM + visualizzazioni):**
```bash
sf project deploy start     # Deploy metadata LWC
tableau-viz-cli deploy      # Deploy visualizations ATF
```

---

## MCP Servers

### Tableau MCP (solo Tableau Cloud/Server standalone)
```bash
npx -y @tableau/mcp-server@latest
```
Configurazione:
```json
{
  "tableau": {
    "command": "npx",
    "args": ["-y", "@tableau/mcp-server@latest"],
    "env": { "SERVER": "...", "SITE_NAME": "...", "PAT_NAME": "...", "PAT_VALUE": "..." }
  }
}
```

### Salesforce DX MCP (per Cursor/Claude Code)
```json
{
  "Salesforce DX": {
    "command": "npx",
    "args": ["-y", "@salesforce/mcp@latest", "--orgs", "ALLOW_ALL_ORGS", "--toolsets", "code-analysis,lwc-experts"]
  }
}
```

### Local dev server (tableau-next-lwr) — SF internal / VPN required
```bash
git clone https://git.soma.salesforce.com/insights/tableau-next-lwr.git  # richiede VPN SF
cd tableau-next-lwr && npm install && npm run build && npm run dev
# → http://localhost:3000
```
Share come URL: `localhost.run` per creare tunnel pubblico.

---

## Template Deployment App (demo rapide su SDO)

App interna Salesforce (**SF employees only**) — deploy dashboard Tableau Next + SDM preconfigurati in <5 min.
Templates disponibili: Sales, HLS, MFG, HR, Hospitality, EDU, FINS, RCG, Tech.

**Flusso:** Install managed package → Install Data Kit → Template Selection → Configure SDM → Deploy Assets.

**Gotchas critici:**
- Data Kit DEVE essere deployato **prima** di selezionare il template
- NON settare lo schema nella connessione PostgreSQL (causa Gack error)
- Extended SDM NON sono compatibili come base template — usare modelli standard
- Metrics "Failed to Fetch": normale fino a 24h dopo aver abilitato Tableau Next

---

## Developer Resources

| Risorsa | Link |
|---|---|
| Dashboard Extensions dev guide | https://developer.salesforce.com/docs/analytics/tableau-next-isv-dev/guide/tn-development-dashboard-extensions.html |
| Tableau Next ISV getting started | https://developer.salesforce.com/docs/analytics/tableau-next-isv-dev/guide/tn-get-started.html |
| SDK docs | https://developer.salesforce.com/docs/analytics/sdk/guide |
| Tableau Next Overview (Help) | help.tableau.com — Tableau Next Overview |
| VizQL Data Service | help.tableau.com — VizQL Data Service |
| VizQL Data Service GitHub SDK Python | github.com/tableau/VizQL-Data-Service |
| tableau-dx VS Code extension | https://github.com/forcedotcom/tableau-dx |
| Tableau Cloud MCP (≠ Tableau Next) | https://github.com/tableau/tableau-mcp |
| extensions-api | https://github.com/tableau/extensions-api |
| Internal dev server (SF VPN required) | https://git.soma.salesforce.com/insights/tableau-next-lwr.git |

**NPM packages:**
- `@salesforce/analytics-embedding-sdk` v1.1.0 — embedding SDK per app esterne
- `@salesforce/mcp@latest` — Salesforce DX MCP
- `tableauvizqldataservice` (Python) — VizQL Data Service SDK
