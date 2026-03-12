const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log('Starting category migration...');

    // Find all categories
    const categories = await prisma.category.findMany();

    let migratedCount = 0;
    for (const cat of categories) {
        const lowercaseName = cat.name.toLowerCase();

        // Only update if the lowercase version is different
        if (cat.name !== lowercaseName) {
            console.log(`Migrating category: "${cat.name}" -> "${lowercaseName}"`);

            // Update the category in the database
            await prisma.category.update({
                where: { id: cat.id },
                data: { name: lowercaseName }
            });
            migratedCount++;
        }
    }

    console.log(`Migration complete. Updated ${migratedCount} categories.`);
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
