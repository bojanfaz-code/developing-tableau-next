/**
 * Tableau Next LWC Dashboard Extension — scaffold completo
 * Copia questo file come base per ogni nuovo componente.
 * Sostituisci MY_QUERY_FIELDS con i tuoi campi SDK.
 */
import { LightningElement, api, track } from 'lwc';

const MY_QUERY_FIELDS = [
  // Dimensione
  {
    expression: { tableField: { name: "Account_Type", tableName: "Account_Home" } },
    alias: "Account_Home.Account_Type",
    rowGrouping: true
  },
  // Misura con aggregazione
  {
    expression: { tableField: { name: "Revenue", tableName: "Account_Home" } },
    alias: "Account_Home.Revenue",
    rowGrouping: false,
    semanticAggregationMethod: "SEMANTIC_AGGREGATION_METHOD_SUM"
  }
];

export default class MyDashboardExtension extends LightningElement {
  @api get sdk() { return this._sdk; }
  set sdk(v) { this._sdk = v; if (v) this._initialize(); }

  @api get sdmName() { return this._sdmName; }
  set sdmName(v) { this._sdmName = v; this._reregisterIfReady(); }

  @api get chartTitle() { return this._chartTitle || 'My Chart'; }
  set chartTitle(v) { this._chartTitle = v; this._rerenderIfReady(); }

  @track _rows = [];
  _sdk;
  _sdmName;
  _chartTitle;
  _unsubFilter;
  _unsubData;
  _pendingRows;
  _resizeObserver;

  connectedCallback() {
    this._unsubFilter = this._sdk?.on?.('filterChange', (filters) => {
      this._filters = filters || [];
      this._reregisterIfReady();
    });

    this._resizeObserver = new ResizeObserver(() => {
      const rect = this.template.querySelector('.chart-container')?.getBoundingClientRect();
      if (rect && rect.height > 80) this._render();
    });
  }

  renderedCallback() {
    const container = this.template.querySelector('.chart-container');
    if (container && this._resizeObserver) {
      this._resizeObserver.observe(container);
    }
    if (this._pendingRows) {
      const rows = this._pendingRows;
      this._pendingRows = null;
      this._rows = rows;
      this._render();
    }
  }

  disconnectedCallback() {
    this._unsubFilter?.();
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
      const queryJson = {
        fields: MY_QUERY_FIELDS,
        options: {
          limitOptions: { limit: 1000 },
          grandTotal: true
        }
      };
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
    // TODO: implementa il rendering (D3, Chart.js, ecc.)
    // Esempio: const svg = d3.select(container).append('svg')...
  }
}
