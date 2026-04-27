const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    console.log("Attempting to add fullName to User table...");
    await prisma.$executeRawUnsafe(`
      ALTER TABLE \`User\` ADD COLUMN \`fullName\` VARCHAR(191) NULL;
    `);
    console.log("fullName column added successfully!");
  } catch (e) {
    if (e.message && e.message.includes('Duplicate column name')) {
      console.log("Column fullName already exists. Skipping.");
    } else {
      console.error("Failed to alter table:", e);
    }
  } finally {
    await prisma.$disconnect();
  }
}

main();
