import type {
    ChartPayload,
    ImageExportRequest,
    Scalar,
} from "@wtroiano/chart-builder-sdk";

export interface PreviousDataMessage {
    pending: boolean;
    appliedFilters: Readonly<ChartPayload["state"]>;
    defaults: string;
}

export interface ChartTranslations {
    from?: string;
    until?: string;
    all?: string;
    apply?: string;
    applyChanges?: string;
    reset?: string;
    filtersLabel?: (name: string) => string;
    downloadCsv?: string;
    download?: (format: ImageExportRequest["format"]) => string;
    exportFailed?: string;
    loading?: string;
    loadingLabel?: string;
    empty?: string;
    denied?: string;
    retry?: string;
    previousData?: (message: PreviousDataMessage) => string;
    defaults?: string;
    viewData?: string;
    links?: string;
    openLink?: (value: Scalar | undefined) => string;
    tableId?: string;
    tableLabel?: string;
    tableValue?: string;
    tableSource?: string;
    tableTarget?: string;
    tableParent?: string;
}

export const defaultTranslations: Required<ChartTranslations> = {
    from: "From",
    until: "Until",
    all: "All",
    apply: "Apply",
    applyChanges: "Apply changes",
    reset: "Reset",
    filtersLabel: (name) => name + " filters",
    downloadCsv: "Download CSV",
    download: (format) => "Download " + format.toUpperCase(),
    exportFailed: "Export failed.",
    loading: "Loading chart…",
    loadingLabel: "Loading chart",
    empty: "No data for the selected filters.",
    denied: "Access to this chart is not available.",
    retry: "Retry",
    previousData: ({ pending, appliedFilters, defaults }) => {
        const summary = Object.entries(appliedFilters)
            .map(([key, value]) => key + ": " + String(value))
            .join(", ");
        return (
            "Showing previous data" +
            (pending ? " while updating" : "") +
            ". Applied filters: " +
            (summary || defaults) +
            "."
        );
    },
    defaults: "defaults",
    viewData: "View chart data",
    links: "Links",
    openLink: (value) =>
        "Open " +
        (typeof value === "string" || typeof value === "number" ? value : ""),
    tableId: "ID",
    tableLabel: "Label",
    tableValue: "Value",
    tableSource: "Source",
    tableTarget: "Target",
    tableParent: "Parent",
};
