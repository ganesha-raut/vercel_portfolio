const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

function safeJsonParse(val, fallback) {
  try {
    return val ? JSON.parse(val) : fallback;
  } catch {
    return val || fallback;
  }
}

async function main() {
  const [skills, siteConfigs] = await Promise.all([
    prisma.skill.findMany({ orderBy: [{ category: 'asc' }, { order: 'asc' }] }),
    prisma.siteConfig.findMany(),
  ]);

  // Group skills by category
  const skillCategories = skills.reduce((acc, skill) => {
    if (!acc[skill.category]) {
      acc[skill.category] = [];
    }
    acc[skill.category].push(skill);
    return acc;
  }, {});

  const configMap = {};
  for (const config of siteConfigs) {
    configMap[config.key] = safeJsonParse(config.value, config.value);
  }

  const apiData = {
    skills,
    skillCategories,
    siteConfig: configMap,
  };

  // Run transformApiData logic
  const categoryIcons = configMap.categoryIcons || {};
  const allCategoryNames = new Set([
    ...Object.keys(apiData.skillCategories || {}),
    ...Object.keys(categoryIcons).filter(k => k.trim() !== '' && isNaN(Number(k)))
  ]);

  const apiSkillCategories = Array.from(allCategoryNames)
    .filter(name => name.trim() !== '' && isNaN(Number(name)))
    .map((name) => {
      const skillArr = apiData.skillCategories[name] || [];
      return {
        name,
        icon: categoryIcons[name] || skillArr[0]?.icon || '',
        skills: skillArr.map((s) => ({ name: s.name, level: s.level, icon: s.icon || '' })),
      };
    });

  console.log('TRANSFORMED SKILL CATEGORIES:');
  console.log(JSON.stringify(apiSkillCategories, null, 2));
}

main().catch(console.error).finally(() => prisma.$disconnect());
