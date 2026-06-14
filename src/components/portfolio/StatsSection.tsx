'use client';

import { useRef, useState, useEffect } from 'react';
import { useInView } from 'framer-motion';
import { Folder, Award, GitBranch, Clock, Cpu } from 'lucide-react';
import { stats } from '@/lib/portfolio-data';

const statIcons = [
  <Folder key="folder" className="h-6 w-6" />,
  <Award key="award" className="h-6 w-6" />,
  <GitBranch key="gitbranch" className="h-6 w-6" />,
  <Clock key="clock" className="h-6 w-6" />,
  <Cpu key="cpu" className="h-6 w-6" />,
];

function AnimatedCounter({
  value,
  suffix,
  isInView,
}: {
  value: number;
  suffix: string;
  isInView: boolean;
}) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isInView) return;

    let start = 0;
    const end = value;
    const duration = 2000;
    // Ensure a minimum step time so the animation is smooth
    const stepTime = Math.max(duration / end, 16);
    const increment = Math.max(1, Math.ceil(end / (duration / stepTime)));

    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(start);
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [isInView, value]);

  return (
    <span>
      {count}
      {suffix}
    </span>
  );
}

function StatCard({
  stat,
  icon,
  index,
}: {
  stat: (typeof stats)[0];
  icon: React.ReactNode;
  index: number;
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '100px' });

  return (
    <div
      ref={ref}
      className="glass-card rounded-xl p-6 text-center group"
      style={{ transitionDelay: `${index * 100}ms` }}
    >
      {/* Icon */}
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-purple-600/20 to-cyan-500/20 text-purple-400 transition-all duration-300 group-hover:scale-110 group-hover:from-purple-600/30 group-hover:to-cyan-500/30">
        {icon}
      </div>
      {/* Animated number */}
      <div className="text-3xl font-bold gradient-text">
        <AnimatedCounter
          value={stat.value}
          suffix={stat.suffix}
          isInView={isInView}
        />
      </div>
      {/* Label */}
      <div className="mt-1 text-sm text-muted-foreground">{stat.label}</div>
    </div>
  );
}

export default function StatsSection() {
  return (
    <section className="section-padding relative">
      <div className="container mx-auto">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
          {stats.map((stat, i) => (
            <StatCard
              key={stat.label}
              stat={stat}
              icon={statIcons[i]}
              index={i}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
