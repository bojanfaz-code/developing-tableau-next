# SDK Queries — Tableau Next

## Regole critiche (imparate da trial-and-error)

### 1. `rowGrouping: true` su OGNI campo — CRITICO
```javascript
// SBAGLIATO — silent failure, nessun dato, nessun errore
{ expression: { tableField: { name: "Revenue", tableName: "Account_Home" } }, alias: "Revenue" }

// CORRETTO
{ expression: { tableField: { name: "Revenue", tableName: "Account_Home" } }, alias: "Revenue", rowGrouping: true }
```
Va su TUTTE le fields — dimensioni E misure. Mancante su anche solo una → nessun dato.

### 2. Aggregazione nelle misure — pattern corretto
```javascript
// SBAGLIATO — enum value sbagliato
{ ..., semanticAggregationMethod: "SUM" }

// CORRETTO per misure con aggregazione esplicita: rowGrouping: false + enum completo
{
  expression: { tableField: { name: "Revenue", tableName: "Account_Home" } },
  alias: "Account_Home.Revenue",
  rowGrouping: false,
  semanticAggregationMethod: "SEMANTIC_AGGREGATION_METHOD_SUM"
}
// Enum validi: SUM, AVG, MIN, MAX, COUNT, COUNT_DISTINCT, NONE, USER_AGG
// NONE → tratta la misura come dimensione (rowGrouping: true consigliato)
// USER_AGG → per calculated measurements (semanticField expression)
```
Quando ci sono misure aggregate, aggiungi `grandTotal: true` nelle options.

### 3. Naming semantic layer
- Usare i nomi dei **data objects** (`Account_Home`), NON i nomi Salesforce (`Account`)
- Field API names sono **case-sensitive**

### 4. `@api` property naming — no prefisso `data`
```javascript
@api dataSourceName; // SBAGLIATO — conflitto LWC interno
@api sdmName;        // CORRETTO
```

### 5. Ordine risultati SDK — CRITICO per componenti multi-field
**Il SDK restituisce SEMPRE dimensioni prima, poi misure — NON in ordine di registrazione.**
```javascript
// Registri: State2, Major_Hubs_Operators, TWH_Year, Total_Data_Centers
// Il risultato è: [STATE=0, HUBS=1, TWH=2, CENTERS=3]
```

### 6. Formato risultato query
```javascript
// Array-di-array, NON oggetti
const results = [["Customer", 500000], ["Partner", 350000]];
```

---

## Pattern Query SDK

### Metodo preferito: `fetchDataUsingQueryAndSource`
```javascript
const queryJson = {
  fields: [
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
    },
    // Calculated dimension (campo calcolato del modello)
    {
      expression: { semanticField: { name: "My_Calc_Dimension" } },
      alias: "My_Calc_Dimension",
      rowGrouping: true
    },
    // Calculated measurement (misura calcolata del modello)
    {
      expression: { semanticField: { name: "My_Calc_Measure" } },
      alias: "My_Calc_Measure",
      rowGrouping: false,
      semanticAggregationMethod: "SEMANTIC_AGGREGATION_METHOD_USER_AGG"
    }
  ],
  options: {
    limitOptions: { limit: 1000 },
    sortOrders: [],
    grandTotal: true  // aggiungere quando ci sono misure aggregate
  }
};
const results = await this._sdk.fetchDataUsingQueryAndSource(queryJson, this._sdmName);
```

### Metodo alternativo: `registerFieldsForQuery` + `fetchData`
```javascript
this._sdk?.registerFieldsForQuery?.(fields, this._sdmName, { limit: 5000 });
this._sdk?.fetchData?.();
// ascolta con: this._sdk?.on?.('dataChange', (data) => { ... })
// Nota: l'evento si chiama 'dataChange' con questo metodo, 'dataUpdate' con fetchDataUsingQueryAndSource
```

### Endpoint alternativo: semantic-engine/gateway (REST diretto)
Utile per query fuori dall'LWC SDK (Apex, scripts, test model):
```javascript
const payload = {
  dataspace: "default",
  source: "vscode-extension",
  structuredSemanticQuery: { fields: queryFields, options },
  semanticModel: fullSemanticModelObject  // intero modello JSON
};
// POST /services/data/v66.0/semantic-engine/gateway
```

---

## SDK — Metodi completi
```javascript
sdk.fetchDataUsingQueryAndSource(json, sdm)      // Query senza pre-registrazione (preferito)
sdk.registerQuery(json, sdm)                     // Registra query strutturata
sdk.registerFieldsForQuery(fields, sdm, config)  // Registra fields (convenience)
sdk.fetchData()                                  // Esegue query con filtri dashboard
sdk.getDataSource(name)                          // Carica metadati SDM
sdk.on(event, handler)                           // Subscribe eventi → ritorna unsub fn
sdk.actions.notifyLifecycleChange(state)         // 'init'|'loaded'|'error'|'nodata'
sdk.actions.applyFilter(spec)                    // Applica filtro alla dashboard
sdk.actions.applyParameter(spec)                 // Imposta parametro dashboard
sdk.getContext()                                 // async → context.currentPage (UUID pagina)
```

---

## Asset di riferimento

Scaffold LWC completo copiabile: `assets/lwc-scaffold.js`
