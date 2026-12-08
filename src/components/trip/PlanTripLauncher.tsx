import { useState, type ReactNode } from "react";
import PlanTripPanel, { type FixedDestination, type TripTab } from "./PlanTripPanel";
import type { TripSurface } from "@/lib/affiliate";

interface PlanTripLauncherProps {
  surface: TripSurface;
  titleSlug?: string;
  titleName?: string;
  posterUrl?: string | null;
  fixedDestination?: FixedDestination;
  /** Render the trigger(s); call `open(tab)` to show the panel on that tab. */
  children: (open: (tab?: TripTab) => void) => ReactNode;
}

/** Owns the open/tab state so pages only render their own buttons. */
export default function PlanTripLauncher({ children, ...panel }: PlanTripLauncherProps) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<TripTab>("stay");
  return (
    <>
      {children((next = "stay") => {
        setTab(next);
        setOpen(true);
      })}
      <PlanTripPanel open={open} onOpenChange={setOpen} initialTab={tab} {...panel} />
    </>
  );
}
