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

export function HomeClockWidget() {
  const [clock, setClock] = useState<{ time: string; dateLabel: string } | null>(
    null,
  );

  useEffect(() => {
    const update = () => setClock(formatLocalClock(new Date()));
    update();
    const interval = window.setInterval(update, 30_000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <div className="home-widget home-widget--clock" aria-label="Local time">
      <div className="widget-body">
        <span className="widget-eyebrow">Local time</span>
        {clock ? (
          <>
            <p className="home-clock-time tabular-nums">{clock.time}</p>
            <p className="home-clock-date">{clock.dateLabel}</p>
          </>
        ) : (
          <p className="home-clock-time">Local time</p>
        )}
      </div>
    </div>
  );
}
