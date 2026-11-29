import { tw } from "@zayne-labs/toolkit-core";

// == Shared by every popup the editor opens (link popover, embed dialogs, dropdown menus), so they read as one
// == family. Border colors are explicit because a bare `border` falls back to currentColor in Tailwind v4
export const rtePopupClassName = tw`rounded-lg border border-shadcn-border bg-shadcn-popover
text-shadcn-popover-foreground shadow-[0_8px_24px_-6px_rgb(0_0_0/0.16),0_2px_6px_-2px_rgb(0_0_0/0.08)]`;

export const rteMenuItemClassName = tw`cursor-pointer gap-2 rounded-md px-2 py-1.5 text-[13px]
data-[state=checked]:bg-shadcn-accent data-[state=checked]:font-medium
data-[state=checked]:text-shadcn-accent-foreground`;

export const rteInputClassName = tw`h-9 w-full min-w-0 rounded-md border border-shadcn-input
bg-shadcn-background px-3 text-sm shadow-xs transition-[border-color,box-shadow] outline-none
placeholder:text-shadcn-muted-foreground focus-visible:border-shadcn-ring focus-visible:ring-3
focus-visible:ring-shadcn-ring/40 aria-invalid:border-shadcn-destructive
aria-invalid:ring-shadcn-destructive/20`;
