# Charts (TanStack Charts)

Thin app layer over [`@tanstack/charts`](https://tanstack.com/charts). Everything here composes public TanStack APIs, so the library stays the source of truth: definitions own marks, scales, color, tooltips, keyboard, and focus; this folder only adds app theming, a series helper, and an HTML legend.

| File               | Exports                                                                                                         |
| ------------------ | --------------------------------------------------------------------------------------------------------------- |
| `chart.tsx`        | `Chart` — the TanStack React `Chart` with app behavior defaults and a slot for nested content (legend, summary) |
| `chart-series.ts`  | `ChartSeries`, `defineChartSeries`, `chartColors`, `getChartSeriesLabel`                                        |
| `chart-legend.tsx` | `ChartLegend` — accessible HTML legend driven by the same `ChartSeries`                                         |

```ts
import { Chart, chartColors, ChartLegend, defineChartSeries } from "@/components/ui/charts-tanstack";
```

## Setup

Charts are themed globally through `Chart`'s own root (`data-slot="chart-wrapper"`); the TanStack host inherits the variables, so no library markup is targeted. Add this to the app's Tailwind entry CSS (adjust the tokens to your design system):

```css
@layer base {
	[data-slot="chart-wrapper"] {
		color: var(--color-shadcn-muted-foreground);

		--ts-chart-1: var(--color-shadcn-chart-1);
		--ts-chart-2: var(--color-shadcn-chart-2);
		--ts-chart-3: var(--color-shadcn-chart-3);
		--ts-chart-4: var(--color-shadcn-chart-4);
		--ts-chart-5: var(--color-shadcn-chart-5);

		--ts-chart-tooltip-background: var(--color-shadcn-popover);
		--ts-chart-tooltip-color: var(--color-shadcn-popover-foreground);
		--ts-chart-tooltip-border: 1px solid var(--color-shadcn-border);
		--ts-chart-tooltip-border-radius: 8px;
	}
}
```

Light/dark follows automatically when the referenced tokens change per theme.

## Quick start

```tsx
"use client";

import { barY, defineChart } from "@tanstack/charts";
import { scaleBand } from "@tanstack/charts/scales/band";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { useMemo } from "react";
import { Chart, chartColors, ChartLegend, defineChartSeries } from "@/components/ui/charts-tanstack";

const deviceSeries = defineChartSeries({
	desktop: { color: "var(--color-shadcn-chart-1)", label: "Desktop" },
	mobile: { color: "var(--color-shadcn-chart-2)", label: "Mobile" },
});

type VisitRow = { device: keyof typeof deviceSeries; month: string; visitors: number };

export function VisitorsChart(props: { rows: VisitRow[] }) {
	const { rows } = props;

	const definition = useMemo(
		() =>
			defineChart({
				color: chartColors(deviceSeries),
				marks: [barY(rows, { x: "month", y: "visitors", z: "device" })],
				scales: {
					x: { scale: () => scaleBand().padding(0.2) },
					y: { grid: true, nice: true, scale: scaleLinear },
				},
			}),
		[rows]
	);

	return (
		<Chart definition={definition} ariaLabel="Monthly visitors by device, January to June" height={280}>
			<ChartLegend series={deviceSeries} indicator="dot" />
		</Chart>
	);
}
```

- Define fixed charts at module scope; memoize definitions that capture props or state. A new definition identity rebuilds the scene.
- Types are inferred from the marks — callbacks like `onSelect={(point) => point?.datum.visitors}` are fully typed. Don't add generics or casts.
- `ariaLabel` is required: name the metric, the compared series, and the period.

## Series

Define series with `defineChartSeries`: it maps each series key to its paint and display label, checks the shape, and keeps the keys as literal types (`keyof typeof deviceSeries`). Keys must match the values emitted by the mark's `z` (or `color`) channel.

| Helper                             | Produces                                                                                                                                                                                                |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `chartColors(series, { legend? })` | The definition's `color` option, so a series keeps its color when data is filtered or reordered. `legend` adds the native legend with series labels: `true`, or any `colorLegend` option except `items` |
| `getChartSeriesLabel(series, key)` | The display label for a key, falling back to the key                                                                                                                                                    |

Series colors can be any CSS color. Use theme tokens (`var(--color-shadcn-chart-1)`) so they follow light/dark mode.

## Legends

Pick one per chart:

- **`ChartLegend`** (HTML, nested in `Chart`) — readable by assistive technology and styled with Tailwind via `className`/`classNames` (`base`, `item`, `indicator`, `label`). `indicator`: `"dot" | "square" | "line"`.
- **`chartColors(series, { legend })`** (SVG, inside the chart) — measured and wrapped by the chart layout; hidden from the accessibility tree.

   ```ts
   const color = chartColors(deviceSeries, { legend: { placement: "bottom" } });
   ```

- **`interactiveColorLegend`** from `@tanstack/charts/legend` — when series visibility should be toggleable.

## Behavior

`Chart` enables the native tooltip and keyboard navigation for every definition, via `defineChart(definition, defaults)`. Defaults only fill options the definition leaves unset, so a chart overrides or opts out in its own definition:

```ts
defineChart({ ...spec, tooltip: { use: tooltip, placement: "top", sort: "color-domain" } });

defineChart({ ...spec, keyboard: false, tooltip: false });
```

Behavior always lives in the definition — never pass `tooltip`/`keyboard` style props to `Chart`. For custom React tooltip content, pass `renderTooltipBody` to `Chart`.

## Per-chart customization

| Need                        | How                                                                          |
| --------------------------- | ---------------------------------------------------------------------------- |
| Series colors               | `ChartSeries` colors → `chartColors`                                         |
| Different light/dark colors | A theme token with a dark override in the Tailwind entry CSS                 |
| Palette for unmapped series | `theme.palette` in the definition                                            |
| Tooltip chrome              | `tooltip.className` in the definition                                        |
| Axes, ticks, grid           | `scales.x` / `scales.y`: `axis.label`, `ticks.format`, `ticks.count`, `grid` |
| Scene colors                | `theme: { foreground, muted, grid, background, palette }` in the definition  |

## Sizing

Pass `height` (responsive width) or `aspectRatio`. Without either, the chart is `320px` tall. `initialWidth` sets the server-rendered width before measurement.

## Server components

`Chart` renders a client component, but definitions contain functions and scale instances, so they can't be passed from a Server Component. Build the definition in a `"use client"` component and pass plain data down from the server.

## Upgrading `@tanstack/charts`

- `@tanstack/charts` is pinned to an exact version, so upgrades only happen deliberately.
- Helpers return library types (`ChartColorOptions`, `colorLegend`) and `Chart` forwards `ChartProps`, so API changes surface as type errors.
- Theming targets our own `data-slot="chart-wrapper"` root, not library markup. The only untyped contract is the documented `--ts-chart-*` variable names: check the TanStack Charts theming guide when bumping the pin.
