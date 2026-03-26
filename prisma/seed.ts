import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const shop = await prisma.shop.upsert({
    where: { id: 1 },
    update: {
      name: "示例小店",
      title: "示例小店",
      bannerUrl:
        "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=1200&auto=format&fit=crop",
      frontBaseUrl: "http://localhost:3000",
      address: "示例市示例区示例路 100 号",
      businessHours: "10:00 - 22:00",
      isOpen: true,
    },
    create: {
      id: 1,
      name: "示例小店",
      title: "示例小店",
      bannerUrl:
        "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=1200&auto=format&fit=crop",
      logoUrl: null,
      address: "示例市示例区示例路 100 号",
      businessHours: "10:00 - 22:00",
      frontBaseUrl: "http://localhost:3000",
      isOpen: true,
    },
  });

  await prisma.orderItem.deleteMany({ where: { order: { shopId: shop.id } } });
  await prisma.order.deleteMany({ where: { shopId: shop.id } });
  await prisma.productSku.deleteMany({
    where: { product: { shopId: shop.id } },
  });
  await prisma.product.deleteMany({ where: { shopId: shop.id } });
  await prisma.category.deleteMany({ where: { shopId: shop.id } });

  const category1 = await prisma.category.create({
    data: {
      shopId: shop.id,
      name: "热菜",
      sort: 1,
    },
  });

  const category2 = await prisma.category.create({
    data: {
      shopId: shop.id,
      name: "凉菜",
      sort: 2,
    },
  });

  const category3 = await prisma.category.create({
    data: {
      shopId: shop.id,
      name: "饮料",
      sort: 3,
    },
  });

  const product1 = await prisma.product.create({
    data: {
      shopId: shop.id,
      name: "宫保鸡丁",
      price: "28.00",
      description: "微辣下饭",
      imageUrl:
        "https://images.unsplash.com/photo-1585032226651-759b368d7246?q=80&w=800&auto=format&fit=crop",
      enabled: true,
      sort: 1,
      categoryId: category1.id,
    },
  });

  await prisma.productSku.createMany({
    data: [
      {
        productId: product1.id,
        name: "小份",
        price: "28.00",
        sort: 1,
      },
      {
        productId: product1.id,
        name: "中份",
        price: "38.00",
        sort: 2,
      },
      {
        productId: product1.id,
        name: "大份",
        price: "48.00",
        sort: 3,
      },
    ],
  });

  const product2 = await prisma.product.create({
    data: {
      shopId: shop.id,
      name: "青椒肉丝",
      price: "26.00",
      description: "经典家常",
      imageUrl:
        "https://images.unsplash.com/photo-1512058564366-18510be2db19?q=80&w=800&auto=format&fit=crop",
      enabled: true,
      sort: 2,
      categoryId: category1.id,
    },
  });

  await prisma.productSku.createMany({
    data: [
      {
        productId: product2.id,
        name: "微辣",
        price: "26.00",
        sort: 1,
      },
      {
        productId: product2.id,
        name: "中辣",
        price: "26.00",
        sort: 2,
      },
      {
        productId: product2.id,
        name: "特辣",
        price: "26.00",
        sort: 3,
      },
    ],
  });

  await prisma.product.create({
    data: {
      shopId: shop.id,
      name: "拍黄瓜",
      price: "16.00",
      description: "爽口开胃",
      imageUrl:
        "https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=800&auto=format&fit=crop",
      enabled: true,
      sort: 1,
      categoryId: category2.id,
    },
  });

  await prisma.product.create({
    data: {
      shopId: shop.id,
      name: "可乐",
      price: "6.00",
      description: "冰镇可口",
      enabled: true,
      sort: 1,
      categoryId: category3.id,
    },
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
