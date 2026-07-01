# Semantic Model Discovery — Tableau Next

## Come scoprire i modelli disponibili sulla tua org

I nomi dei Semantic Model variano per ogni org. Tre metodi disponibili:

1. **Via MCP** — `list_semantic_models` (se disponibile nel client)
2. **Via API REST** — curl su `/ssot/semantic/models` (script completo nella sezione sotto)
3. **Via VS Code** — `forcedotcom/tableau-dx` extension → ERD view

**Struttura tipica di un Semantic Model:**
- `semanticDimensions[]` — campi di raggruppamento (stringhe, date, booleani)
- `semanticMeasurements[]` — metriche numeriche con `aggregationType` (Sum, Count, Avg...)
- Calculated dimensions/measurements — campi derivati definiti nel modello
- Logical views — join/union virtuali tra data objects

---

## API ssot/semantic (accesso REST diretto)

Complemento al Tableau Next MCP nativo — utile per discovery programmatica da script, Apex, CI/CD, o quando il MCP non è disponibile. Il `@tableau/mcp-server` con PAT (Tableau Cloud) **non funziona su Tableau Next on-core**.

### 1. Listare semantic models disponibili
```bash
ACCESS_TOKEN=$(sf org display --target-org <alias> --json | python3 -c "import sys,json; d=json.load(sys.stdin); print(d['result']['accessToken'])")

curl -s "https://<instance>.my.salesforce.com/services/data/v66.0/ssot/semantic/models" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}" | python3 -c "
import sys,json; d=json.load(sys.stdin)
for m in d.get('items',[]):
    print(f'{m[\"apiName\"]} | {m[\"label\"]} | dataspace:{m[\"dataspace\"]}')
"
```

### 2. Listare data objects con fields (dimensioni + misure)
```bash
curl -s "https://<instance>.my.salesforce.com/services/data/v66.0/ssot/semantic/ui/cdp-data-objects?dataspace=default&limit=50&offset=0" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}" | python3 -c "
import sys,json; d=json.load(sys.stdin)
for obj in d.get('items',[]):
    print(f'\n=== {obj[\"name\"]} ({obj[\"dataObjectType\"]}) ===')
    for f in obj.get('semanticDimensions',[]): print(f'  DIM: {f[\"name\"]} | {f[\"dataType\"]}')
    for f in obj.get('semanticMeasurements',[]): print(f'  MSR: {f[\"name\"]} | agg:{f.get(\"aggregationType\")}')
"
```
Params opzionali: `type=Dmo|Dlo|Cio`, `search=keyword`, `model=ModelApiName`

### 3. Listare dataspaces
```bash
curl -s "https://<instance>.my.salesforce.com/services/data/v66.0/ssot/data-spaces?batchSize=200&offset=0" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}" | python3 -c "
import sys,json; d=json.load(sys.stdin)
for ds in d.get('dataSpaces',[]): print(f'{ds[\"name\"]} | {ds[\"label\"]}')
"
```

---

## `forcedotcom/tableau-dx` VS Code Extension

Estensione ufficiale SF (BSD-3-Clause) per gestire il Semantic Layer senza curl manuali.

**Repo:** https://github.com/forcedotcom/tableau-dx

### Prerequisiti
| Requisito | Dettaglio |
|---|---|
| VS Code | ≥ 1.85.0 |
| Salesforce CLI (`sf`) | `npm install -g @salesforce/cli` |
| Estensione `salesforcedx-vscode-core` | Gestisce l'autenticazione |
| Org Salesforce | Con Data Cloud/Semantic Layer abilitato |

Setup: Command Palette → **SFDX: Authorize an Org** → `sf org display`

### Funzionalità principali
- **Retrieve/Deploy**: scarica e invia modelli come JSON strutturati
- **ERD interattivo**: grafo con nodi (data objects/logical views) e archi (relazioni/join)
- **Compare mode**: confronto locale vs remoto con evidenziazione aggiunte/modifiche/eliminazioni
- **Test pre-deploy**: query builder interattivo — esegue query contro il motore semantico usando la definizione locale, anche non ancora deployata
- **History**: timeline Git dei commit che hanno modificato la cartella del modello
- **Clone & Extend**: crea nuovi modelli che estendono un base model remoto

### Struttura output retrieve
```
My Sales Model/
├── model.json
├── dataObjects.json
├── relationships.json
├── calculatedDimensions.json
├── calculatedMeasurements.json
├── logicalViews.json
├── metrics.json
├── dimensionHierarchies.json
├── parameters.json
├── modelInfo.json
├── fieldsOverrides.json
├── modelFilters.json
└── metadata/
    ├── orgInfo.json
    ├── positions.json
    └── viewConfig.json
```

### Endpoint API usati (confermati nel codice sorgente)
| Endpoint | Metodo | Uso |
|---|---|---|
| `/services/data/${API_VERSION}/ssot/semantic/ui/cdp-data-objects` | GET | Lista data objects (DMO/DLO/CIO) con dimensioni e misure |
| `/services/data/${API_VERSION}/ssot/data-spaces` | GET | Lista data spaces disponibili |
| `/services/data/${API_VERSION}/ssot/semantic/models?inheritDcRelationship=true` | POST | Crea nuovo semantic model |

Gli endpoint di discovery nella sezione precedente sono la **via ufficiale** — tableau-dx usa gli stessi.
