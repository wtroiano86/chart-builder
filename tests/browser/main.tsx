import { createInertiaApp, Link } from "@inertiajs/react";
import { createRoot } from "react-dom/client";
import { StrictMode, useState } from "react";
import {
    Chart,
    registerChartAdapter,
    registerChartExtension,
    type ChartTranslations,
} from "../../resources/react";
import { createShadcnAdapter } from "../../resources/react/adapters/shadcn";
import { fixtureAdapter } from "@wtroiano/chart-builder-fixture";
import type { ChartResult } from "@wtroiano/chart-builder-sdk";
import { ShadcnGallery } from "./ShadcnGallery";
import { Gallery } from "./Gallery";
import { Demo } from "../../examples/react/Demo";

registerChartAdapter("fixture", fixtureAdapter);
registerChartAdapter(
    "shadcn",
    createShadcnAdapter(() => import("../adapters/shadcn/chart")),
);
registerChartExtension(
    "renderer",
    "example-bar",
    (
        _: unknown,
        api: {
            value: (index: number) => number;
            coord: (value: number[]) => number[];
        },
    ) => {
        const point = api.coord([api.value(0), api.value(1)]);
        return {
            type: "circle",
            shape: { cx: point[0], cy: point[1], r: 8 },
            style: { fill: "#2563eb" },
        };
    },
);
registerChartExtension("geography", "example-map", {
    type: "FeatureCollection",
    features: [
        {
            type: "Feature",
            properties: { name: "West" },
            geometry: {
                type: "Polygon",
                coordinates: [
                    [
                        [0, 0],
                        [1, 0],
                        [1, 1],
                        [0, 1],
                        [0, 0],
                    ],
                ],
            },
        },
        {
            type: "Feature",
            properties: { name: "East" },
            geometry: {
                type: "Polygon",
                coordinates: [
                    [
                        [1, 0],
                        [2, 0],
                        [2, 1],
                        [1, 1],
                        [1, 0],
                    ],
                ],
            },
        },
    ],
});

const spanish: ChartTranslations = {
    filtersLabel: (name) => "Filtros de " + name,
    apply: "Aplicar",
    downloadCsv: "Descargar CSV",
    download: (format) => "Guardar " + format.toUpperCase(),
    viewData: "Ver datos",
    links: "Enlaces",
    openLink: (value) => `Abrir ${value}`,
};

function Dashboard({
    revenueChart,
    ordersChart,
}: {
    revenueChart?: ChartResult;
    ordersChart?: ChartResult;
}) {
    const [localized, setLocalized] = useState(false);
    return (
        <main
            style={{ maxWidth: 1100, margin: "32px auto", padding: "0 16px" }}
        >
            <h1>Chart Builder</h1>
            <p>PHP definitions. Shared data. Pluggable renderers.</p>
            <nav style={{ display: "flex", gap: 16, marginBottom: 24 }}>
                <Link href="/demo">Live PHP demo</Link>
                <Link href="/gallery">Chart gallery</Link>
                <Link href="/charts?orders[page]=2" preserveState>
                    Table page 2
                </Link>
                <button type="button" onClick={() => setLocalized(!localized)}>
                    Switch chart language
                </button>
            </nav>
            <div style={{ display: "grid", gap: 24 }}>
                <Chart
                    name="revenue"
                    result={revenueChart}
                    propName="revenueChart"
                    translations={localized ? spanish : undefined}
                />
                <Chart
                    name="orders"
                    result={ordersChart}
                    propName="ordersChart"
                />
            </div>
        </main>
    );
}
void createInertiaApp({
    page: JSON.parse(
        document.getElementById("app")?.getAttribute("data-page") ?? "{}",
    ),
    resolve: (name) =>
        name === "ShadcnGallery"
            ? ShadcnGallery
            : name === "Demo"
              ? Demo
              : name === "Gallery"
                ? Gallery
                : Dashboard,
    setup({ el, App, props }) {
        createRoot(el).render(
            <StrictMode>
                <App {...props} />
            </StrictMode>,
        );
    },
});
