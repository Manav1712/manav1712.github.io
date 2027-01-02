"use client";

import { useEffect, useState } from "react";

function formatLocalClock(date: Date): { time: string; dateLabel: string } {
  const time = new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);

  const dateLabel = new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(date);

  return { time, dateLabel };
}

export function DesktopStatusBar() {
  const [clock, setClock] = useState<{ time: string; dateLabel: string } | null>(null);

  useEffect(() => {
    const update = () => setClock(formatLocalClock(new Date()));
    update();
    const interval = window.setInterval(update, 30_000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <div className="desktop-status-bar">
      <div className="desktop-status-left">
        {clock ? (
          <>
            <span className="tabular-nums home-status-time">{clock.time}</span>
            <span className="home-status-date">{clock.dateLabel}</span>
          </>
        ) : (
          <span>ManavOS</span>
        )}
      </div>
      <div className="desktop-status-right">
        <span>ManavOS</span>
      </div>
    </div>
  );
}
