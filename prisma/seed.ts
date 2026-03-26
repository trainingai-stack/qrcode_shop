import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const shop = await prisma.shop.upsert({
    where: { id: 1 },
    update: {
      name: "示例小店",
      title: "示例小店",
      bannerUrl: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=1200&auto=format&fit=crop",
      frontBaseUrl: "http://localhost:3000",
      address: "示例市示例区示例路 100 号",
      businessHours: "10:00 - 22:00",
      isOpen: true,
    },
    create: {
      id: 1,
      name: "示例小店",
      title: "示例小店",
      bannerUrl: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=1200&auto=format&fit=crop",
      logoUrl: null,
      address: "示例市示例区示例路 100 号",
      businessHours: "10:00 - 22:00",
      frontBaseUrl: "http://localhost:3000",
      isOpen: true,
    },
  });

  await prisma.orderItem.deleteMany({ where: { order: { shopId: shop.id } } });
  await prisma.order.deleteMany({ where: { shopId: shop.id } });
  await prisma.productSku.deleteMany({ where: { product: { shopId: shop.id } } });
  await prisma.product.deleteMany({ where: { shopId: shop.id } });
  await prisma.category.deleteMany({ where: { shopId: shop.id } });

  const hotCategory = await prisma.category.create({
    data: {
      shopId: shop.id,
      name: "热销菜品",
      sort: 1,
      enabled: true,
    },
  });

  const vegetableCategory = await prisma.category.create({
    data: {
      shopId: shop.id,
      name: "素菜类",
      sort: 2,
      enabled: true,
    },
  });

  const meatCategory = await prisma.category.create({
    data: {
      shopId: shop.id,
      name: "荤菜类",
      sort: 3,
      enabled: true,
    },
  });

  const drinkCategory = await prisma.category.create({
    data: {
      shopId: shop.id,
      name: "饮品",
      sort: 4,
      enabled: true,
    },
  });

  const gongbao = await prisma.product.create({
    data: {
      shopId: shop.id,
      categoryId: hotCategory.id,
      name: "宫保鸡丁",
      price: "28.00",
      description: "微辣下饭",
      imageUrl: "https://images.unsplash.com/photo-1585032226651-759b368d7246?q=80&w=800&auto=format&fit=crop",
      enabled: true,
      sort: 1,
    },
  });

  await prisma.productSku.createMany({
    data: [
      { productId: gongbao.id, name: "小份", price: "22.00", sort: 1, enabled: true },
      { productId: gongbao.id, name: "中份", price: "28.00", sort: 2, enabled: true },
      { productId: gongbao.id, name: "大份", price: "35.00", sort: 3, enabled: true },
    ],
  });

  const pork = await prisma.product.create({
    data: {
      shopId: shop.id,
      categoryId: meatCategory.id,
      name: "青椒肉丝",
      price: "26.00",
      description: "经典家常",
      imageUrl: "https://images.unsplash.com/photo-1512058564366-18510be2db19?q=80&w=800&auto=format&fit=crop",
      enabled: true,
      sort: 1,
    },
  });

  await prisma.productSku.createMany({
    data: [
      { productId: pork.id, name: "不辣", price: "26.00", sort: 1, enabled: true },
      { productId: pork.id, name: "微辣", price: "26.00", sort: 2, enabled: true },
      { productId: pork.id, name: "中辣", price: "26.00", sort: 3, enabled: true },
    ],
  });

  const cucumber = await prisma.product.create({
    data: {
      shopId: shop.id,
      categoryId: vegetableCategory.id,
      name: "拍黄瓜",
      price: "16.00",
      description: "爽口开胃",
      imageUrl: "https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=800&auto=format&fit=crop",
      enabled: true,
      sort: 1,
    },
  });

  const cola = await prisma.product.create({
    data: {
      shopId: shop.id,
      categoryId: drinkCategory.id,
      name: "可乐",
      price: "8.00",
      description: "冰镇解渴",
      imageUrl: "https://images.unsplash.com/photo-1554866585-cd94860890b7?q=80&w=800&auto=format&fit=crop",
      enabled: true,
      sort: 1,
    },
  });

  await prisma.productSku.createMany({
    data: [
      { productId: cola.id, name: "罐装", price: "6.00", sort: 1, enabled: true },
      { productId: cola.id, name: "瓶装", price: "8.00", sort: 2, enabled: true },
      { productId: cola.id, name: "大瓶装", price: "12.00", sort: 3, enabled: true },
    ],
  });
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
