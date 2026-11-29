import {
	colorLegend,
	colorLegendItems,
	type ChartColorOptions,
	type ChartKey,
	type ColorLegendOptions,
} from "@tanstack/charts";

export type ChartSeries = Record<string, { color: string; label?: string }>;

type ChartColorsOptions = {
	legend?: true | Omit<ColorLegendOptions, "items">;
};

export const defineChartSeries = <const TSeries extends ChartSeries>(series: TSeries) => {
	return series;
};

export const getChartSeriesLabel = (series: ChartSeries, key: ChartKey) => {
	return series[key]?.label ?? String(key);
};

export const chartColors = (series: ChartSeries, options: ChartColorsOptions = {}) => {
	const { legend } = options;

	const colorOptions = {
		domain: Object.keys(series),
		range: Object.values(series).map((item) => item.color),
	} satisfies ChartColorOptions;

	if (!legend) {
		return colorOptions;
	}

	const legendOptions = legend === true ? {} : legend;

	return {
		...colorOptions,
		legend: colorLegend({
			...legendOptions,
			items: colorLegendItems({ label: { format: (key) => getChartSeriesLabel(series, key) } }),
		}),
	} satisfies ChartColorOptions;
};
