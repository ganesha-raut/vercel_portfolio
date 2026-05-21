'use client';

import { useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { ChartContainer, type ChartConfig } from '@/components/ui/chart';
import { TechIcon } from '@/components/portfolio/TechIcons';
import { skillCategories as fallbackSkillCategories } from '@/lib/portfolio-data';
import { usePortfolio } from '@/components/portfolio/PortfolioDataProvider';
import { SkillsSkeleton } from '@/components/portfolio/SkeletonLoaders';

const chartConfig: ChartConfig = {
  Frontend: { label: 'Frontend', color: '#8b5cf6' },
  Backend: { label: 'Backend', color: '#06b6d4' },
  Database: { label: 'Database', color: '#ec4899' },
  'AI & ML': { label: 'AI & ML', color: '#8b5cf6' },
  DevOps: { label: 'DevOps', color: '#06b6d4' },
};

// Build radar data from skill categories
const fallbackRadarData = fallbackSkillCategories.map((cat) => {
  const len = cat.skills.length || 1;
  const avg = Math.round(
    cat.skills.reduce((sum, s) => sum + s.level, 0) / len
  );
  return {
    category: cat.name,
    level: avg || 0,
    fullMark: 100,
  };
});

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: 'easeOut' as const },
  },
};

// Custom tooltip for the radar chart
function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string }>; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card rounded-lg px-3 py-2 text-sm">
      <p className="font-semibold text-foreground">{label}</p>
      <p className="dark:text-purple-400 text-purple-600">
        Average: <span className="font-mono font-bold">{payload[0].value}%</span>
      </p>
    </div>
  );
}

export default function SkillsSection() {
  const portfolioData = usePortfolio();
  const skillCategories = portfolioData?.skillCategories || fallbackSkillCategories;
  const radarData = skillCategories.map((cat) => {
    const len = cat.skills.length || 1;
    const avg = Math.round(
      cat.skills.reduce((sum, s) => sum + s.level, 0) / len
    );
    return { category: cat.name, level: avg || 0, fullMark: 100 };
  });

  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

  const radarRef = useRef<HTMLDivElement>(null);
  const radarInView = useInView(radarRef, { once: true, margin: '-80px' });

  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null);

  // Skeleton while loading and no data
  if (portfolioData?.loading && skillCategories.length === 0) {
    return <SkillsSkeleton />;
  }

  return (
    <section id="skills" className="section-padding relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-40 right-0 w-80 h-80 bg-cyan-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-0 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto relative z-10">
        {/* Section Title */}
        <motion.div
          ref={sectionRef}
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">
            My <span className="gradient-text">Skills</span>
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-purple-500 via-cyan-500 to-pink-500 mx-auto rounded-full" />
          <p className="text-muted-foreground mt-4 max-w-2xl mx-auto text-sm sm:text-base md:text-lg">
            Technologies and tools I work with on a daily basis
          </p>
        </motion.div>

        {/* Category Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
      {skillCategories.length > 0 ? (
          <Tabs defaultValue={skillCategories[0]?.name ?? ''} className="w-full">
            {/* Tab triggers with glassmorphism */}
            <div className="flex justify-start sm:justify-center mb-10 overflow-x-auto px-1 pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <TabsList className="glass gap-1 p-1.5 flex-nowrap min-w-0">
                {skillCategories.map((category) => (
                  <TabsTrigger
                    key={category.name}
                    value={category.name}
                    className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-cyan-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-purple-500/20 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all duration-300 whitespace-nowrap"
                  >
                    <span className="mr-1.5"><TechIcon name={category.name} size={14} fallback={category.icon} /></span>
                    {category.name}
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>

            {/* Tab content for each category */}
            {skillCategories.map((category) => (
              <TabsContent key={category.name} value={category.name}>
                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5"
                >
                  {category.skills.map((skill) => (
                    <motion.div
                      key={skill.name}
                      variants={itemVariants}
                      onMouseEnter={() => setHoveredSkill(skill.name)}
                      onMouseLeave={() => setHoveredSkill(null)}
                    >
                      <Card className="glass-card border-0 rounded-xl overflow-hidden group cursor-default">
                        <CardContent className="p-3 sm:p-5">
                          <div className="flex justify-between items-center mb-3">
                            <div className="flex items-center gap-2">
                              <TechIcon name={skill.name} size={18} fallback={(skill as any).icon || undefined} />
                              <span className="font-medium text-foreground text-sm group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors duration-300">
                                {skill.name}
                              </span>
                            </div>
                            <span className="text-sm font-mono font-bold gradient-text">
                              {skill.level}%
                            </span>
                          </div>
                          {/* Custom animated progress bar */}
                          <div className="h-2.5 w-full rounded-full bg-foreground/5 overflow-hidden">
                            <motion.div
                              className="h-full rounded-full bg-gradient-to-r from-purple-500 via-cyan-500 to-pink-500 relative"
                              initial={{ width: 0 }}
                              animate={
                                isInView
                                  ? { width: `${skill.level}%` }
                                  : { width: 0 }
                              }
                              transition={{
                                duration: 1.2,
                                ease: 'easeOut',
                                delay: 0.3,
                              }}
                            >
                              {/* Shimmer effect on the bar */}
                              {hoveredSkill === skill.name && (
                                <motion.div
                                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                                  initial={{ x: '-100%' }}
                                  animate={{ x: '100%' }}
                                  transition={{
                                    duration: 0.8,
                                    ease: 'easeInOut',
                                  }}
                                />
                              )}
                            </motion.div>
                          </div>
                          {/* Skill level label */}
                          <div className="flex justify-between mt-2">
                            <span className="text-[10px] text-muted-foreground">Beginner</span>
                            <span className="text-[10px] text-muted-foreground">
                              {skill.level >= 90
                                ? 'Expert'
                                : skill.level >= 80
                                  ? 'Advanced'
                                  : skill.level >= 70
                                    ? 'Proficient'
                                    : 'Intermediate'}
                            </span>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </motion.div>
              </TabsContent>
            ))}
          </Tabs>
      ) : (
        <div className="text-center py-16 text-muted-foreground">
          <p className="text-lg">No skills added yet. Add skills from the Admin Panel.</p>
        </div>
      )}
        </motion.div>

        {/* Radar Chart Overview */}
        <motion.div
          ref={radarRef}
          initial={{ opacity: 0, y: 40 }}
          animate={radarInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="mt-20"
        >
          <div className="text-center mb-8">
            <h3 className="text-xl sm:text-2xl md:text-3xl font-bold mb-2">
              Skills <span className="gradient-text">Overview</span>
            </h3>
            <p className="text-muted-foreground">A bird&apos;s eye view of my skill distribution</p>
          </div>

          <Card className="glass-card border-0 rounded-2xl max-w-xl mx-auto">
            <CardContent className="p-3 sm:p-6">
              <ChartContainer config={chartConfig} className="mx-auto aspect-square max-h-[280px] sm:max-h-[400px]">
                <RadarChart data={radarData.length > 0 ? radarData : fallbackRadarData} cx="50%" cy="50%" outerRadius="75%">
                  <PolarGrid
                    stroke="rgba(139, 92, 246, 0.15)"
                    strokeDasharray="3 3"
                  />
                  <PolarAngleAxis
                    dataKey="category"
                    tick={{
                      fill: 'currentColor',
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                    className="text-foreground"
                  />
                  <PolarRadiusAxis
                    angle={90}
                    domain={[0, 100]}
                    tick={{
                      fill: 'rgba(139, 92, 246, 0.5)',
                      fontSize: 10,
                    }}
                    axisLine={false}
                  />
                  <Tooltip
                    content={<CustomTooltip />}
                  />
                  <Radar
                    name="Skills"
                    dataKey="level"
                    stroke="url(#radarGradient)"
                    fill="url(#radarFill)"
                    strokeWidth={2.5}
                    dot={{
                      r: 5,
                      fill: '#8b5cf6',
                      stroke: '#06b6d4',
                      strokeWidth: 2,
                    }}
                    activeDot={{
                      r: 7,
                      fill: '#8b5cf6',
                      stroke: '#ec4899',
                      strokeWidth: 2,
                    }}
                  />
                  <defs>
                    <linearGradient id="radarGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#8b5cf6" />
                      <stop offset="50%" stopColor="#06b6d4" />
                      <stop offset="100%" stopColor="#ec4899" />
                    </linearGradient>
                    <linearGradient id="radarFill" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.25} />
                      <stop offset="50%" stopColor="#06b6d4" stopOpacity={0.15} />
                      <stop offset="100%" stopColor="#ec4899" stopOpacity={0.2} />
                    </linearGradient>
                  </defs>
                </RadarChart>
              </ChartContainer>

              {/* Legend */}
              <div className="flex flex-wrap justify-center gap-4 mt-4">
                {skillCategories.map((cat, index) => {
                  const colors = ['#8b5cf6', '#06b6d4', '#ec4899', '#8b5cf6', '#06b6d4'];
                  const len = cat.skills.length || 1;
                  const avg = Math.round(
                    cat.skills.reduce((sum, s) => sum + s.level, 0) / len
                  ) || 0;
                  return (
                    <div key={cat.name} className="flex items-center gap-2 text-sm">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: colors[index % colors.length] }}
                      />
                      <span className="text-muted-foreground flex items-center gap-1">
                        <TechIcon name={cat.name} size={12} fallback={cat.icon} />
                        {cat.name} ({avg}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </section>
  );
}
