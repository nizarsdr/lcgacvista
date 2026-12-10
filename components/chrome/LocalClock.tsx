"use client";

import { useEffect, useState } from "react";

/**
 * Live local time for an office (HH:MM, 24h, tabular). Renders a fixed-width
 * placeholder on the server so hydration never shifts the layout.
 */
export function LocalClock({ timeZone, className = "" }: { timeZone: string; className?: string }) {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    // Align updates to the start of each minute.
    let interval: number | undefined;
    const timeout = window.setTimeout(() => {
      tick();
      interval = window.setInterval(tick, 60_000);
    }, 60_000 - (Date.now() % 60_000));
    return () => {
      window.clearTimeout(timeout);
      if (interval) window.clearInterval(interval);
    };
  }, [timeZone]);

  return (
    <time className={`mono tabular-nums ${className}`} lang="en" dir="ltr" suppressHydrationWarning>
      {time ?? "--:--"}
    </time>
  );
}
