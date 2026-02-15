"use client";

import { getProjectStatusCount } from "@/app/dashboard/project/action/action";
import { Card } from "@/components/ui/card";
import { useEffect, useMemo, useState } from "react";

export function ProjectProgress() {
  const [completed, setCompleted] = useState(0);
  const [inProgress, setInProgress] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const fetch = async () => {
      const res = await getProjectStatusCount();
      setCompleted(res.completed);
      setInProgress(res.inProgress);
    };
    fetch();
  }, []);

  const total = completed + inProgress;

  const targetProgress = useMemo(() => {
    if (total === 0) return 0;
    return Math.round((completed / total) * 100);
  }, [completed, total]);

  // animate progress
  useEffect(() => {
    if (progress >= targetProgress) return;

    const timer = setTimeout(() => {
      setProgress((p) => Math.min(p + 1, targetProgress));
    }, 20);

    return () => clearTimeout(timer);
  }, [progress, targetProgress]);

  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <Card className="p-4 hover:shadow-xl transition-all">
      <h2 className="text-lg font-semibold mb-4">Project Progress</h2>

      <div className="flex flex-col items-center">
        <div className="relative w-40 h-40 mb-4">
          {/* bg pattern */}
          <div
            className="absolute inset-0 rounded-full opacity-20"
            style={{
              background:
                "repeating-linear-gradient(45deg, transparent, transparent 6px, oklch(0.42 0.15 155) 6px, oklch(0.42 0.15 155) 12px)",
            }}
          />

          <svg
            className="w-full h-full -rotate-90 relative z-10"
            viewBox="0 0 160 160"
          >
            {/* base */}
            <circle
              cx="80"
              cy="80"
              r={radius}
              stroke="currentColor"
              strokeWidth="12"
              fill="none"
              className="text-muted/30"
            />

            {/* progress */}
            <circle
              cx="80"
              cy="80"
              r={radius}
              stroke="currentColor"
              strokeWidth="12"
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="text-primary transition-all duration-700 ease-out"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl font-bold">{progress}%</span>
            <span className="text-xs text-muted-foreground mt-1">
              Completed
            </span>
          </div>
        </div>

        {/* legend */}
        <div className="flex gap-4 text-xs">
          <LegendDot color="bg-primary" label={`Completed (${completed})`} />
          <LegendDot
            color="bg-muted-foreground"
            label={`In Progress (${inProgress})`}
          />
        </div>
      </div>
    </Card>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className={`w-2.5 h-2.5 rounded-full ${color}`} />
      <span className="text-muted-foreground whitespace-nowrap">{label}</span>
    </div>
  );
}
