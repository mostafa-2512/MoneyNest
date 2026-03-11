const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const categories = [
    'Food', 'Clothes', 'Entertainment', 'Savings', 
    'Donations', 'Gas', 'Water', 'Electricity', 'Other'
  ];

  console.log('Starting seed...');
  for (const name of categories) {
    const exists = await prisma.category.findFirst({
      where: { name, userId: null }
    });
    if (!exists) {
      await prisma.category.create({
        data: { name }
      });
    }
  }
  console.log('Seeding finished.');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
