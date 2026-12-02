/* eslint-disable @typescript-eslint/no-require-imports */
const { PrismaClient } = require("@prisma/client");
(async () => {
  const db = new PrismaClient();
  console.log("categories", await db.category.count());
  console.log("products", await db.product.count());
  console.log("featured", await db.product.count({ where: { isFeatured: true } }));
  console.log("images", await db.productImage.count());
  console.log("variants", await db.productVariant.count());
  console.log("settings", await db.setting.count());
  console.log("admin", await db.adminUser.count());
  await db.$disconnect();
})();
