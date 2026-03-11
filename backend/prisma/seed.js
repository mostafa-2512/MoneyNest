const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const defaultCategories = [
  'Food',
  'Clothes',
  'Entertainment',
  'Savings',
  'Donations',
  'Gas',
  'Water',
  'Electricity',
  'Other'
];

async function seed() {
  console.log('Seeding default categories...');
  for (const name of defaultCategories) {
    await prisma.category.create({
      data: {
        name,
        userId: null // null means system default
      }
    });
  }
  console.log('Seeding complete.');
}

seed()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
