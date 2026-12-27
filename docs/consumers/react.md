# React integration

The full entry `@/vendor/chart-builder` registers ECharts and exports shared components. Engine code loads only when a chart is mounted in the browser. The `core` entry has no engine imports and supports third-party adapters.

`Chart` requires `name`, `propName` and optional `result`. Its name must match the PHP envelope. The prop name identifies the top-level Inertia prop to reload. Distinct chart components on one page must have unique names.

```tsx
<Chart
    name="revenue"
    propName="revenueChart"
    result={revenueChart}
    reloadProps={["reportTotals"]}
    pollInterval={30_000}
    onPointClick={(event) => console.log(event.datum)}
/>
```

Polling runs only while the document is visible and the chart is idle. Minimum interval is one second. Optional slots are `toolbar`, `emptyState`, `loadingState` and `errorState(error)`; callbacks include `onError` and `onReady`. `ChartPage` provides a full-page frame. `ChartCanvas` renders a validated payload without Inertia filters/export framing.

The canvas observes its container, waits for nonzero width, responds to theme/reduced-motion changes, and disposes adapters on unmount. SSR emits a placeholder and accessible data without importing the engine. Updates preserve the mounted renderer when adapter identity is unchanged. ECharts keeps local legend selection and viewport percentages on compatible updates; application filters remain separate server state.

## Localizing chart controls

Pass `translations` to `Chart` or `ChartPage` with values from your application's translation catalog. The full and core entries both export `ChartTranslations` and `PreviousDataMessage`. The API works with ECharts and shadcn.

```tsx
import { Chart, type ChartTranslations } from "@/vendor/chart-builder";

const translations: ChartTranslations = {
    apply: t("charts.apply"),
    filtersLabel: (name) => t("charts.filters", { name }),
    viewData: t("charts.viewData"),
};

<Chart
    name="revenue"
    propName="revenueChart"
    result={revenueChart}
    translations={translations}
/>;
```

Each omitted or `undefined` key uses its English default. Pass updated messages when your application changes languages. A translation change alone preserves draft filters, keeps the chart mounted and sends no data request.

| String keys | English defaults in the same order |
| --- | --- |
| `from`, `until`, `all` | From, Until, All |
| `apply`, `applyChanges`, `reset` | Apply, Apply changes, Reset |
| `downloadCsv`, `exportFailed` | Download CSV, Export failed. |
| `loading`, `loadingLabel` | Loading chart…, Loading chart (accessible name) |
| `empty`, `denied`, `retry` | No data for the selected filters., Access to this chart is not available., Retry |
| `defaults`, `viewData`, `links` | defaults, View chart data, Links |
| `tableId`, `tableLabel`, `tableValue`, `tableSource`, `tableTarget`, `tableParent` | ID, Label, Value, Source, Target, Parent (built-in graph and hierarchy columns) |

| Formatter | Arguments and English default |
| --- | --- |
| `filtersLabel(name)` | Receives the chart title, or its name when no title is supplied. Defaults to “{name} filters”. |
| `download(format)` | Receives a lower-case image format (`png`, `jpeg`, `svg` or `pdf`, according to adapter capabilities). Defaults to “Download {FORMAT}”. CSV uses `downloadCsv`. |
| `openLink(value)` | Receives the first cell's display value or raw scalar when no display value is supplied. It can be `null` or `undefined` for a missing value. Defaults to “Open {value}”, with a blank value for non-text, non-numeric cells. |
| `previousData({ pending, appliedFilters, defaults })` | Receives whether a request is in progress, the last successful chart's applied filter state, and the resolved `defaults` text. Return the entire status message. English uses “Showing previous data while updating. Applied filters: {summary}.” while a request is in progress, and “Showing previous data. Applied filters: {summary}.” after it finishes. The English summary lists key/value pairs or uses `defaults` for empty state. |

A supplied `loadingState` takes precedence while the result is pending. The default adapter-loading placeholder uses `loading` and `loadingLabel`. A supplied `emptyState` or `errorState` replaces the corresponding default content. The custom error renderer and `onError` receive the original error, including its message. The default alert uses `exportFailed` when an image export rejection supplies no `Error` object. The `toolbar` slot continues to render alongside package export controls.

Application text such as titles, filter options, series labels and server messages comes from the chart definition or application. CSV contents, value formatting and navigation are independent of this catalog. The catalog covers shared UI strings. Transport, validation and adapter diagnostics still use their original messages, and any engine or application component text is controlled by that integration.

## Deferred results

```php
return Inertia\Inertia::render('reports', [
    'revenueChart' => Inertia\Inertia::defer(fn () => $chart->result(request())),
]);
```

Allow `undefined` for a deferred prop and mount the chart immediately so the error bridge can observe its request. Use `result()` inside the deferred callback to contain provider/authorization failures. Transport-level HTTP/network failures are bridged from Inertia events. Global failures with no request identity can only be associated with currently pending groups; the application retains control of Inertia's global error handling.

[State and outcomes](state.md) explains retained data and the page coordinator. [Exports](exports.md) covers accessible alternatives.
