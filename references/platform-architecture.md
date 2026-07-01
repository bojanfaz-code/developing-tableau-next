# Platform Architecture — Tableau Next

## Cos'è Tableau Next (≠ Tableau Cloud)

Tableau Next è la piattaforma analytics **API-first** di Salesforce (annunciata 2025). È un prodotto **completamente diverso** da Tableau Cloud/Server.

**Architettura Tableau Next:**
- **Semantic Data Model (SDM)** — layer semantico unificato e governato, cuore della piattaforma. AI-infused: suggerisce campi calcolati, relazioni e definizioni automaticamente
- **Data 360** — data layer che connette sorgenti dati al semantic layer
- **Tableau Semantics** — AI-infused semantic layer integrato con Data 360
- **VizQL Data Service (VDS)** — API programmatica per accedere ai dati pubblicati senza necessità di una viz
- **Workspaces** — unità organizzative degli asset (dashboard, SDM, metriche)
- **Agentforce nativo** — 3 agent out-of-the-box: **Data Pro**, **Concierge**, **Inspector**

---

## Disambiguazione MCP — ci sono DUE MCP diversi

| | Tableau Next MCP (nativo) | Tableau Cloud MCP (`tableau/tableau-mcp`) |
|---|---|---|
| Prodotto | Tableau Next on-core | Tableau Cloud / Server |
| Hosting | Nativo Salesforce | `mcp.tableau.com` o self-hosted |
| Auth | Salesforce OAuth / SSO | PAT (Personal Access Token) |
| Semantic Layer | SDM nativo | Metadata API |
| Agentforce | Integrato nativo | Non disponibile |
| Repo GitHub | Non open source | `tableau/tableau-mcp` |
| Status | Attivo nel workspace Salesforce Slack | Da configurare separatamente |

**Il vecchio `@tableau/mcp-server` con PAT NON funziona su Tableau Next on-core** — usa le API ssot/semantic o il Tableau Next MCP nativo.

---

## Tableau Next MCP — Tool disponibili

Il Tableau Next MCP nativo è già attivo nel workspace Salesforce. Non richiede installazione — usa Salesforce OAuth già autenticato.

### Discovery & Navigazione
```
list_workspaces              → elenca tutti i workspace Tableau Next accessibili
list_workspace_assets        → elenca gli asset in un workspace specifico
list_dashboards              → elenco di tutte le dashboard
list_visualizations          → elenco di tutte le visualizzazioni
search_assets                → ricerca full-text su tutti gli asset (dashboard, SDM, metriche...)
```

### Lettura Asset
```
get_dashboard                → recupera dettagli e struttura di una dashboard
get_visualization            → dettagli di una singola visualizzazione
```

### Semantic Data Model (SDM)
```
list_semantic_models                      → elenco di tutti gli SDM disponibili
get_semantic_model                        → recupera il modello completo (struttura, definizioni)
get_semantic_model_logical_view           → vista logica del modello
get_semantic_model_metric                 → dettagli di una singola metrica
list_semantic_model_dimensions            → dimensioni disponibili nel modello
list_semantic_model_measures              → misure disponibili
list_semantic_model_metrics               → metriche governate
list_semantic_model_calculated_dimensions → dimensioni calcolate
list_semantic_model_calculated_measures   → misure calcolate
list_semantic_model_relationships         → relazioni tra oggetti del modello
list_semantic_model_data_objects          → oggetti dati nel modello
```

### Analisi in Linguaggio Naturale
```
analyze_data    → invia una domanda NL all'Analytics Agent di Tableau Next.
                  Trova automaticamente l'SDM più rilevante (FindSDM service).
                  Supporta output visuale interattivo [HAS_VISUAL_UI].
                  Passa conversationContext per domande di follow-up.
```

**Pattern grounding semantico (raccomandato per domande business critiche):**
```
1. get_semantic_model → capire dimensioni, misure, definizioni governate
2. analyze_data       → analisi con contesto semantico già caricato
```

**Gotchas `analyze_data`:**
- Non specificare il modello — FindSDM lo trova automaticamente; specifica solo se richiesto esplicitamente
- Output visuale `[HAS_VISUAL_UI]` — non ripetere i dati nel testo, solo breve summary
- Per domande complesse, scomponi in più chiamate sequenziali e aggrega lato Claude
- Passa `conversationContext` per domande di follow-up nella stessa sessione

**Workflow multi-tool:**
```
list_workspaces / list_semantic_models   → discovery
get_semantic_model                       → contesto semantico
analyze_data                             → analisi NL
```

---

## VizQL Data Service (VDS)

API programmatica per accedere ai dati pubblicati senza una visualizzazione — ideale per integrazioni custom.

```bash
pip install tableauvizqldataservice
```

Disponibile su Tableau Cloud e Tableau Server 2025.1+. Su Tableau Next on-core, l'accesso ai dati passa principalmente per il SDM tramite MCP.

---

## Gotchas piattaforma Tableau Next

- **Hosted Tableau MCP per Tableau Cloud** è "coming soon" (2026.2) — oggi il MCP nativo è solo per Tableau Next
- **SDM da published data source** richiede un link di fiducia tra Salesforce user e Tableau Cloud user
- **Semantic model extension** (2026.2) — puoi personalizzare definizioni ereditate da un SDM base senza modificarlo
- **Agentforce integrato** — Data Pro, Concierge e Inspector sono agent prebuilt; usali direttamente o come ispirazione per skill custom
