"use client";

import { ArrowUpRight, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/card";
import { useEffect, useState } from "react";
import { getProjectCount } from "@/app/dashboard/project/action/action";
import { getTaskCount } from "@/app/dashboard/tasks/action/action";

export function StatsCards() {
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);
  const [projectCount, setProjectCount] = useState(0);
  const [taskCount, setTaskCount] = useState(0);

  useEffect(() => {
    const fetchCounts = async () => {
      const [projects, tasks] = await Promise.all([
        getProjectCount(),
        getTaskCount(),
      ]);
      setProjectCount(projects);
      setTaskCount(tasks);
    };
    fetchCounts();
  }, []);

  const stats = [
    {
      title: "Total Projects",
      value: projectCount.toString(),
      increase: "Increased from last month",
      delay: "0ms",
    },
    {
      title: "Bookmarked",
      value: "10",
      increase: "Increased from last month",
      delay: "100ms",
    },
    {
      title: "Application",
      value: "12",
      increase: "Increased from last month",
      delay: "200ms",
    },
    {
      title: "Total Tasks",
      value: taskCount.toString(),
      subtitle: "On Discuss",
      delay: "300ms",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      {stats.map((stat, index) => (
        <Card
          key={stat.title}
          onMouseEnter={() => setHoveredCard(index)}
          onMouseLeave={() => setHoveredCard(null)}
          style={{ animationDelay: stat.delay }}
          className={`
    bg-card text-foreground p-4 cursor-pointer
    transition-all duration-300 ease-out
    animate-slide-in-up
    border
    ${
      hoveredCard === index
        ? "scale-[1.03] shadow-2xl border-primary/40 bg-muted"
        : "shadow-lg border-transparent"
    }
  `}
        >
          <div className="flex items-start justify-between mb-3">
            <h3 className="text-xs font-medium opacity-90">{stat.title}</h3>
            <div
              className={`w-6 h-6 rounded-full bg-primary flex items-center justify-center transition-transform duration-300 ${
                hoveredCard === index ? "rotate-45" : ""
              }`}
            >
              <ArrowUpRight className="w-3 h-3 text-primary-foreground" />
            </div>
          </div>

          <p className="text-3xl font-bold mb-2">{stat.value}</p>

          <div className="flex items-center gap-1.5 text-xs opacity-80">
            {stat.increase && (
              <>
                <TrendingUp className="w-3 h-3" />
                <span>{stat.increase}</span>
              </>
            )}
            {stat.subtitle && <span>{stat.subtitle}</span>}
          </div>
        </Card>
      ))}
    </div>
  );
}
