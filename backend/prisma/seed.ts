import { PrismaClient, SkillCategory } from '@prisma/client';

const prisma = new PrismaClient();

const initialSkills = [
  // TECH
  { name: 'Python Programming', category: SkillCategory.TECH, description: 'Learn Python basics, syntax, variables, data structures and scripting.', iconName: 'Terminal' },
  { name: 'React Development', category: SkillCategory.TECH, description: 'Learn modern React hooks, state management, components and build single page apps.', iconName: 'Code' },
  { name: 'PostgreSQL Databases', category: SkillCategory.TECH, description: 'Master relational schema designs, complex join queries and performance queries.', iconName: 'Database' },
  
  // DESIGN
  { name: 'Graphic Design', category: SkillCategory.DESIGN, description: 'Learn typography, canvas layouts, vector editing, colors and tools like Canva/Photoshop.', iconName: 'Palette' },
  { name: 'UI/UX Design', category: SkillCategory.DESIGN, description: 'Learn modern Figma UI designs, component variants, wireframes and high fidelity prototypes.', iconName: 'Layers' },
  
  // MUSIC
  { name: 'Guitar Lessons', category: SkillCategory.MUSIC, description: 'Learn acoustic guitar chords, basic strumming rhythms and music note sheets.', iconName: 'Music' },
  { name: 'Piano Lessons', category: SkillCategory.MUSIC, description: 'Learn piano keyboard notations, finger positioning and popular melodies.', iconName: 'Music' },
  
  // LANGUAGE
  { name: 'Spanish Fluency', category: SkillCategory.LANGUAGE, description: 'Learn daily Spanish vocabulary, grammar rules and conversational practices.', iconName: 'Languages' },
  { name: 'French Conversation', category: SkillCategory.LANGUAGE, description: 'Learn conversational French phrases, greetings and formal speech structures.', iconName: 'Languages' },
  
  // FITNESS
  { name: 'Yoga Practice', category: SkillCategory.FITNESS, description: 'Master basic asanas, breathing routines, mindfulness and stretching practices.', iconName: 'Activity' },
  { name: 'Personal Training', category: SkillCategory.FITNESS, description: 'Learn workout plans, weight lifting forms, nutrition basics and stamina routines.', iconName: 'Dumbbell' },
  
  // COOKING
  { name: 'French Cuisine Cooking', category: SkillCategory.COOKING, description: 'Learn french cooking styles, classic sauces, stocks and gourmet plating designs.', iconName: 'ChefHat' },
  
  // BUSINESS
  { name: 'Digital Marketing', category: SkillCategory.BUSINESS, description: 'Master search engine optimization (SEO), social campaigns and content branding metrics.', iconName: 'TrendingUp' },
  { name: 'Financial Planning', category: SkillCategory.BUSINESS, description: 'Master simple budgets, tax basics, personal savings plans and stock investments.', iconName: 'DollarSign' },
  
  // PHOTOGRAPHY
  { name: 'Portrait Photography', category: SkillCategory.PHOTOGRAPHY, description: 'Master DSLR camera exposure controls, lighting setups and color grading practices.', iconName: 'Camera' },
  
  // WRITING
  { name: 'Creative Writing', category: SkillCategory.WRITING, description: 'Master character building, descriptive prose styles, screenplays and fiction rules.', iconName: 'PenTool' },
  { name: 'Technical Copywriting', category: SkillCategory.WRITING, description: 'Learn conversion oriented sales copy, newsletters, articles and landing page copy.', iconName: 'FileText' },
];

async function main() {
  console.log('Seeding initial SkillBridge directories...');
  
  for (const skill of initialSkills) {
    const upserted = await prisma.skill.upsert({
      where: { name: skill.name },
      update: {
        category: skill.category,
        description: skill.description,
        iconName: skill.iconName,
      },
      create: {
        name: skill.name,
        category: skill.category,
        description: skill.description,
        iconName: skill.iconName,
      },
    });
    console.log(`Upserted Skill: ${upserted.name} (${upserted.category})`);
  }

  console.log('Database Seeding finished successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
