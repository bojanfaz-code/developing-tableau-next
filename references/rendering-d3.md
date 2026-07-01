# Rendering & D3 — Tableau Next Dashboard Extensions

## Shadow DOM Gotchas

| Problema | Causa | Soluzione |
|---|---|---|
| `container.innerHTML = ""` blocca | Security hook Salesforce | `while(container.firstChild) container.removeChild(container.firstChild)` |
| Tooltip sposta rispetto al mouse | `position: fixed` in Shadow DOM | `position: absolute` relativo al container |
| `d3.select(document)` non funziona | Shadow DOM isolation | `this.template.querySelector(...)` |
| D3 non trova elementi | Race condition render/data | `_pendingRows` buffer + `renderedCallback` |
| CSS class su elementi dinamici | Shadow DOM scoping | Usare sempre inline styles per elementi creati dinamicamente |

---

## D3 — Pattern sicuri

```javascript
// Clearing SVG
while (container.firstChild) container.removeChild(container.firstChild);

// Tooltip (NON document.body — usa container)
const tooltip = document.createElement('div');
tooltip.style.cssText = 'position:absolute;pointer-events:none;background:rgba(255,255,255,0.98);';
container.appendChild(tooltip);

// Sopprimere text selection durante drag
.on('start', (event) => { event.sourceEvent?.preventDefault(); })
```

---

## D3 Race Condition — `_pendingRows` buffer

```javascript
connectedCallback() {
  // Subscribe PRIMA di loadScript, così non perdi eventi
  this._unsubData = this.sdk?.on?.('dataUpdate', (rows) => {
    if (!this._d3Initialized) { this._pendingRows = rows; return; }
    this._handleDataUpdate(rows);
  });
}

async _initialize() {
  await loadScript(this, D3);
  this._d3Initialized = true;
  if (this._pendingRows) {
    this._handleDataUpdate(this._pendingRows);
    this._pendingRows = null;
  }
}
```

---

## ResizeObserver (responsive sizing)

```javascript
connectedCallback() {
  this._resizeObserver = new ResizeObserver(this._debounce(() => {
    const rect = this.template.querySelector('.chart-container')?.getBoundingClientRect();
    if (rect && rect.height > 80) this._render(); // guard: evita render con height=0
  }, 150));
  this._resizeObserver.observe(this.template.querySelector('.chart-container'));
}
```

---

## Cell sizing per grid-based charts

```javascript
// Usa il MINORE tra cell calcolata da width e da height
const cellFromWidth  = Math.floor((containerW - margins) / numCols);
const cellFromHeight = Math.floor((containerH - headers) / numRows);
const cellSize = Math.max(minCell, Math.min(cellFromHeight, cellFromWidth));
```

---

## Third-party libs (D3, Chart.js)

```javascript
import { loadScript } from 'lightning/platformResourceLoader';
import D3 from '@salesforce/resourceUrl/d3';
async connectedCallback() { await loadScript(this, D3); }
```

---

## CSS — :host obbligatorie

```css
:host { display: block; width: 100%; height: 100%; }
.chart-container { min-height: 300px; }
```

