import { defineChart, type ChartValue } from "@tanstack/charts";
import {
	Chart as ChartPrimitive,
	type ChartProps as ChartPrimitiveProps,
} from "@tanstack/charts/react/tooltip";
import { tooltip } from "@tanstack/charts/tooltip";
import { cnMerge } from "@/lib/utils/cn";

type ChartDefinition<TDatum, TXValue extends ChartValue, TYValue extends ChartValue> = ChartPrimitiveProps<
	TDatum,
	TXValue,
	TYValue
>["definition"];

type ChartProps<TDatum, TXValue extends ChartValue, TYValue extends ChartValue> = Omit<
	ChartPrimitiveProps<TDatum, TXValue, TYValue>,
	"className"
> & {
	children?: React.ReactNode;
	classNames?: {
		base?: string;
		chart?: string;
	};
};

const definitionsWithDefaults = new WeakMap<object, unknown>();

const withChartDefaults = <TDatum, TXValue extends ChartValue, TYValue extends ChartValue>(
	definition: ChartDefinition<TDatum, TXValue, TYValue>
): ChartDefinition<TDatum, TXValue, TYValue> => {
	const cachedDefinition = definitionsWithDefaults.get(definition) as
		ChartDefinition<TDatum, TXValue, TYValue> | undefined;

	if (cachedDefinition) {
		return cachedDefinition;
	}

	const defaults = {
		keyboard: definition.keyboard ?? true,
		tooltip: definition.tooltip ?? tooltip,
	};

	// == defineChart has separate overloads for static and responsive definitions
	const resolvedDefinition =
		"chart" in definition ? defineChart(definition, defaults) : defineChart(definition, defaults);

	definitionsWithDefaults.set(definition, resolvedDefinition);

	return resolvedDefinition;
};

export function Chart<
	TDatum,
	TXValue extends ChartValue = ChartValue,
	TYValue extends ChartValue = ChartValue,
>(props: ChartProps<TDatum, TXValue, TYValue>) {
	const { children, classNames, definition, ...restOfProps } = props;

	return (
		<div data-slot="chart-wrapper" className={cnMerge("flex min-w-0 flex-col gap-3", classNames?.base)}>
			<ChartPrimitive
				className={classNames?.chart}
				definition={withChartDefaults(definition)}
				{...restOfProps}
			/>

			{children}
		</div>
	);
}
