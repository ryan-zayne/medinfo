import { cnMerge } from "@/lib/utils/cn";
import { getChartSeriesLabel, type ChartSeries } from "./chart-series";

type ChartLegendProps = {
	className?: string;
	classNames?: {
		base?: string;
		indicator?: string;
		item?: string;
		label?: string;
	};
	indicator?: "dot" | "line" | "square";
	series: ChartSeries;
};

export function ChartLegend(props: ChartLegendProps) {
	const { className, classNames, indicator = "square", series } = props;

	return (
		<ul
			data-slot="chart-legend"
			className={cnMerge(
				"flex flex-wrap items-center justify-center gap-4 text-xs",
				className,
				classNames?.base
			)}
		>
			{Object.entries(series).map(([key, item]) => (
				<li key={key} className={cnMerge("flex items-center gap-1.5", classNames?.item)}>
					<span
						aria-hidden={true}
						style={{ backgroundColor: item.color }}
						className={cnMerge(
							"shrink-0",
							indicator === "dot" && "size-2 rounded-full",
							indicator === "square" && "size-2 rounded-[2px]",
							indicator === "line" && "h-0.5 w-3 rounded-full",
							classNames?.indicator
						)}
					/>

					<span className={cnMerge("text-shadcn-foreground", classNames?.label)}>
						{getChartSeriesLabel(series, key)}
					</span>
				</li>
			))}
		</ul>
	);
}
