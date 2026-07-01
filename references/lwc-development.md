# LWC Development — Tableau Next Dashboard Extensions

## Scaffold — struttura minima

Usa getter/setter per `sdmName` per la reattività. Non dichiarare `@api sdmName;` come proprietà semplice se usi il getter/setter — sono incompatibili.

**File completo con ResizeObserver e chartTitle:** `assets/lwc-scaffold.js` — usalo come punto di partenza reale. La versione qui sotto mostra solo la struttura base.

```javascript
import { LightningElement, api, track } from 'lwc';

export default class MyDashboardExtension extends LightningElement {
  @api get sdk() { return this._sdk; }
  set sdk(v) { this._sdk = v; if (v) this._initialize(); }

  @api get sdmName() { return this._sdmName; }
  set sdmName(v) { this._sdmName = v; this._reregisterIfReady(); }

  @track _rows = [];
  _sdk;
  _sdmName;
  _unsubFilter;
  _unsubData;        // assegnato in connectedCallback se si usa on('dataUpdate') con registerFieldsForQuery
  _pendingRows;
  _resizeObserver;   // assegnato in connectedCallback; vedi assets/lwc-scaffold.js per il pattern completo

  connectedCallback() {
    this._unsubFilter = this._sdk?.on?.('filterChange', (filters) => {
      this._filters = filters || [];
      this._reregisterIfReady();
    });
  }

  disconnectedCallback() {
    this._unsubFilter?.();  // CRITICO: memory leak prevention
    this._unsubData?.();
    this._resizeObserver?.disconnect();
  }

  _initialize() {
    this._sdk.actions?.notifyLifecycleChange?.('init');
    this._reregisterIfReady();
  }

  _reregisterIfReady() {
    if (!this._sdk || !this._sdmName) return;
    this._fetchData();
  }

  async _fetchData() {
    try {
      const queryJson = { fields: [ /* definisci i campi */ ], options: { limitOptions: { limit: 1000 } } };
      this._rows = await this._sdk.fetchDataUsingQueryAndSource(queryJson, this._sdmName);
      this._rerenderIfReady();
    } catch (e) {
      this._sdk?.actions?.notifyLifecycleChange?.('error');
    }
  }

  _rerenderIfReady() {
    if (!this._rows?.length) {
      this._sdk?.actions?.notifyLifecycleChange?.('nodata');
      return;
    }
    this._sdk?.actions?.notifyLifecycleChange?.('loaded');
    this._render();
  }

  _render() {
    const container = this.template.querySelector('.chart-container');
    if (!container) { this._pendingRows = this._rows; return; }
    while (container.firstChild) container.removeChild(container.firstChild);
    // render con D3 o altro
  }

  renderedCallback() {
    if (this._pendingRows) {
      const rows = this._pendingRows;
      this._pendingRows = null;
      this._rows = rows;
      this._render();
    }
  }
}
```

---

## Reattività a due livelli

```javascript
// Livello 1: proprietà che cambiano la query → re-esegui SDK query
@api get sdmName() { return this._sdmName; }
set sdmName(v) { this._sdmName = v; this._reregisterIfReady(); }

// Livello 2: proprietà display-only → re-render da cache (NON re-query)
@api get chartTitle() { return this._chartTitle; }
set chartTitle(v) { this._chartTitle = v; this._rerenderIfReady(); }
```

**Regola:** le proprietà che cambiano COSA si chiede al SDK → getter/setter con `_reregisterIfReady()`. Le proprietà che cambiano solo come si visualizza → getter/setter con `_rerenderIfReady()`.

---

## Metadata LWC — Obbligatori

```xml
<targets>
    <target>analytics__Dashboard</target>
</targets>
<targetConfigs>
    <targetConfig targets="analytics__Dashboard">
        <property name="sdmName" type="String" label="Semantic Model Name"/>
        <property name="chartTitle" type="String" label="Chart Title" default="My Chart"/>
    </targetConfig>
</targetConfigs>
```

**Silent failures:**
- Senza `analytics__Dashboard` in targets → componente non appare nel picker
- Senza `targetConfigs` → properties non editabili nel dashboard editor

---

## Pattern Hybrid (SDK + Proxy fallback)

Per componenti che devono funzionare sia embedded in dashboard che standalone:
```javascript
connectedCallback() {
  if (this.sdk) {
    this._initializeWithSDK();
  } else {
    this._initializeWithProxy();
  }
}
```

---

## localStorage persistence per stato per-pagina

```javascript
async _initialize() {
  const context = await this.sdk.getContext();
  this._pageId = context?.currentPage || window.location.pathname;
  const storageKey = `myComponent_${this._pageId}`;
  const stored = JSON.parse(localStorage.getItem(storageKey) || '{"version":1,"data":[]}');
}

_persist(data) {
  localStorage.setItem(`myComponent_${this._pageId}`, JSON.stringify({
    version: 1,
    lastModified: new Date().toISOString(),
    data
  }));
}
```
Includere sempre `version` nel payload per future migration compatibility.

---

## Analytics Template Framework (ATF) — File structure

```
force-app/main/default/appTemplates/MyTemplate/
├── README.md
├── template-info.json
├── sdms/
│   └── MyTemplate_SDM.json    # Semantic model: dimensions, measurements, calculated, KPI metrics
└── visualizations/
    ├── Chart1.json
    └── Chart2.json
```

**Semantic model JSON può includere:**
- `semanticDimensions[]`, `semanticMeasurements[]` con `aggregationType`
- Calculated measures: LOD, YoY, percentuali
- `agentEnabled: true` — abilita natural language queries via Einstein Analytics Agent
- KPI metrics con AI insights (Top/Bottom Contributors, Trends, Drivers)

---

## Jest Mock SDK

File completo copiabile: `assets/jest-mock-sdk.js`

```javascript
export const createMockSdk = (overrides = {}) => ({
  fetchDataUsingQueryAndSource: jest.fn().mockResolvedValue([
    ['Customer', 500000], ['Partner', 350000]
  ]),
  registerFieldsForQuery: jest.fn(),
  fetchData: jest.fn(),
  on: jest.fn().mockReturnValue(() => {}),
  actions: {
    notifyLifecycleChange: jest.fn(),
    applyFilter: jest.fn(),
    applyParameter: jest.fn()
  },
  getContext: jest.fn().mockResolvedValue({
    currentPage: 'cb5347a1-2a13-4952-901c-bc78fbdada76',
    dashboardState: { filters: [], parameters: [] }
  }),
  ...overrides
});
```

---

## Struttura progetto consigliata

```
tableau-next/
├── CLAUDE.md          — knowledge base tecnica del progetto
├── _shared/           — componenti LWC riusabili tra progetti
└── [project-name]/    — sottocartella per ogni dashboard extension
    ├── force-app/
    └── package.json
```
