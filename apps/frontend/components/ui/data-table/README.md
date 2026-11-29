# Data Table (TanStack Table v9)

Thin app layer over [`@tanstack/react-table`](https://tanstack.com/table) v9. Table state, row models, sorting, filtering, and pagination stay in TanStack; this folder registers the app's feature set once and provides styled, slot-based components that read a table instance.

| File                            | Exports                                                                                                 |
| ------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `data-table-types.ts`           | `dataTableFeatures`, `DataTableInstance`, `DataTableColumn`, `DataTableRow`, filter and query-key types |
| `use-data-table.ts`             | `useDataTable`, `createDataTableColumnHelper` — from `createTableHook` with `dataTableFeatures`         |
| `data-table.tsx`                | `DataTable` — table, loading/error/empty states, and pagination                                         |
| `data-table-column-header.tsx`  | `DataTableColumnHeader` — sortable header button                                                        |
| `data-table-toolbar.tsx`        | `DataTableToolbar` (table-state filters), `DataTableQueryToolbar` (URL-synced search/select)            |
| `data-table-pagination.tsx`     | `DataTablePagination` — rendered by `DataTable`, usable standalone                                      |
| `use-data-table-query-state.ts` | `useDataTableQueryState` — pagination and filters in the URL via `nuqs`                                 |

```ts
import {
	createDataTableColumnHelper,
	DataTable,
	DataTableColumnHeader,
	useDataTable,
} from "@/components/ui/data-table";
```

## Features

`dataTableFeatures` enables column filtering, global filtering, column visibility, row selection, sorting, and pagination, plus the filtered/sorted/paginated row models and these registered functions:

- `filterFns`: `equalsString`
- `sortFns`: `alphanumeric`, `text`
- typed `columnMeta` (`DataTableColumnMeta`) and `tableMeta` (`DataTableMeta`)

Add a feature in one place — `dataTableFeatures` — and every table and helper type picks it up.

## Client-side table

```tsx
"use client";

import { useMemo } from "react";
import {
	createDataTableColumnHelper,
	DataTable,
	DataTableColumnHeader,
	DataTableToolbar,
	useDataTable,
} from "@/components/ui/data-table";

type Patient = { email: string; id: string; name: string; status: "active" | "inactive" };

const columnHelper = createDataTableColumnHelper<Patient>();

const columns = columnHelper.columns([
	columnHelper.accessor("name", {
		header: ({ column }) => <DataTableColumnHeader column={column}>Name</DataTableColumnHeader>,
		meta: { label: "Name", placeholder: "Search names...", variant: "text" },
	}),
	columnHelper.accessor("email", {
		enableSorting: false,
		header: "Email",
		meta: { classNames: { column: "hidden md:table-cell" } },
	}),
	columnHelper.accessor("status", {
		filterFn: "equalsString",
		header: "Status",
		meta: {
			label: "Status",
			options: [
				{ label: "Active", value: "active" },
				{ label: "Inactive", value: "inactive" },
			],
			variant: "select",
		},
	}),
]);

export function PatientsTable(props: { isLoading: boolean; patients: Patient[] }) {
	const { isLoading, patients } = props;

	const table = useDataTable({
		columns,
		data: patients,
		getRowId: (patient) => patient.id,
	});

	return (
		<DataTable table={table} isLoading={isLoading} emptyMessage="No patients yet.">
			<DataTableToolbar table={table} />
		</DataTable>
	);
}
```

- Define columns at module scope, or memoize them when they capture component values.
- Use `row.original` for row data in cells; column ids are not a second data model.
- `DataTableToolbar` renders a filter for every filterable column using its `meta.variant` (`"text"` or `"select"`), plus a reset action.

## URL-synced, server-paginated table

Keep pagination and filters in the URL so they survive refresh and can be shared. Query keys are per table, so several tables can share a page.

```tsx
"use client";

import { useQuery } from "@tanstack/react-query";
import { parseAsString, useQueryState } from "nuqs";
import {
	DataTable,
	DataTableQueryToolbar,
	useDataTable,
	useDataTableQueryState,
	type DataTableQueryKeys,
} from "@/components/ui/data-table";

const PATIENT_TABLE_QUERY_KEYS = {
	page: "patientPage",
	perPage: "patientPageSize",
	search: "patientSearch",
} as const satisfies DataTableQueryKeys;

export function PatientsDirectory() {
	const { onPaginationChange, pagination } = useDataTableQueryState({
		queryKeys: PATIENT_TABLE_QUERY_KEYS,
	});

	const [search] = useQueryState(PATIENT_TABLE_QUERY_KEYS.search, parseAsString.withDefault(""));

	const patientsQueryResult = useQuery(
		patientsQuery({
			page: pagination.pageIndex + 1,
			pageSize: pagination.pageSize,
			search,
		})
	);

	const table = useDataTable({
		columns,
		data: patientsQueryResult.data?.patients ?? [],
		getRowId: (patient) => patient.id,
		manualPagination: true,
		meta: { queryKeys: PATIENT_TABLE_QUERY_KEYS },
		onPaginationChange,
		rowCount: patientsQueryResult.data?.pagination.total ?? 0,
		state: { pagination },
	});

	return (
		<DataTable
			table={table}
			isLoading={patientsQueryResult.isPending}
			isError={patientsQueryResult.isError}
			totalRows={patientsQueryResult.data?.pagination.total}
		>
			<DataTableQueryToolbar
				table={table}
				isSearching={patientsQueryResult.isFetching && Boolean(search)}
				searchPlaceholder="Search patients..."
			/>
		</DataTable>
	);
}
```

- `useDataTableQueryState` returns `pagination`/`onPaginationChange`, and — when given `filterParsers` (`nuqs` parsers keyed by column id) — `columnFilters`/`onColumnFiltersChange`, `filterValues`, and `resetFilters`. Filter changes reset to page 1.
- `DataTableQueryToolbar` reads `meta.queryKeys` from the table: `search` drives a debounced search input, `select` a select filter (`selectOptions`, `selectLabel`). It also accepts `actions` and `onReset`.
- Set `manualPagination` and `rowCount` when the server paginates.

## `DataTable` props

| Prop                            | Purpose                                                                                                                                                   |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `table`                         | The `useDataTable` instance (required)                                                                                                                    |
| `children`                      | Rendered above the table — toolbars, headings                                                                                                             |
| `isLoading` / `isError`         | Loading and error rows                                                                                                                                    |
| `emptyMessage` / `errorMessage` | State copy                                                                                                                                                |
| `showPagination`                | Toggle the pagination footer (default `true`)                                                                                                             |
| `paginationVariant`             | `"default"` or `"numbered"`                                                                                                                               |
| `countLabelVariant`             | `"range"` (`1–10 of 42`) or `"count"`                                                                                                                     |
| `pageSizeOptions`               | Page-size choices (default `[10, 12, 20, 25, 50]`)                                                                                                        |
| `totalRows`                     | Total for the count label when paginating on the server                                                                                                   |
| `classNames`                    | Slots: `base`, `tableRoot`, `tableHeader`, `tableHead`, `tableBody`, `tableRow`, `tableCell`, `tableContainer`, `tableScrollAreaThumb`, and `pagination*` |

`classNames.tableRow` also accepts a function `({ row, index }) => string | undefined` for row-specific states. Per-column classes go in `meta.classNames.column`.

## Column meta

| Field               | Used by                                               |
| ------------------- | ----------------------------------------------------- |
| `label`             | Filter labels                                         |
| `variant`           | `DataTableToolbar` filter type: `"text"` / `"select"` |
| `options`           | Select filter options                                 |
| `placeholder`       | Text filter placeholder                               |
| `classNames.column` | Header and cell classes for the column                |

## Upgrading `@tanstack/react-table`

Everything is typed from `dataTableFeatures` through `createTableHook`, so v9 API changes surface as type errors. Use the TanStack Table v9 docs for row models, state ownership, and feature options.
