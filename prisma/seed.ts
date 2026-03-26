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

  // 清理旧数据
  await prisma.orderItem.deleteMany({ where: { order: { shopId: shop.id } } });
  await prisma.order.deleteMany({ where: { shopId: shop.id } });
  await prisma.productSku.deleteMany({ where: { product: { shopId: shop.id } } });
  await prisma.product.deleteMany({ where: { shopId: shop.id } });
  await prisma.category.deleteMany({ where: { shopId: shop.id } });

  // 创建分类
  const categories = await prisma.$transaction([
    prisma.category.create({
      data: {
        shopId: shop.id,
        name: "热销推荐",
        sort: 1,
      },
    }),
    prisma.category.create({
      data: {
        shopId: shop.id,
        name: "经典热菜",
        sort: 2,
      },
    }),
    prisma.category.create({
      data: {
        shopId: shop.id,
        name: "凉菜小吃",
        sort: 3,
      },
    }),
    prisma.category.create({
      data: {
        shopId: shop.id,
        name: "主食饮品",
        sort: 4,
      },
    }),
  ]);

  const [hotCategory, classicCategory, coldCategory, stapleCategory] = categories;

  // 创建带SKU的菜品
  const gongbaoProduct = await prisma.product.create({
    data: {
      shopId: shop.id,
      categoryId: classicCategory.id,
      name: "宫保鸡丁",
      price: "28.00",
      description: "经典川菜，花生酥脆",
      imageUrl: "https://images.unsplash.com/photo-1585032226651-759b368d7246?q=80&w=800&auto=format&fit=crop",
      enabled: true,
      sort: 1,
      skus: {
        create: [
          { name: "小份", price: "28.00", sort: 1 },
          { name: "中份", price: "38.00", sort: 2 },
          { name: "大份", price: "48.00", sort: 3 },
        ],
      },
    },
  });

  const mapoProduct = await prisma.product.create({
    data: {
      shopId: shop.id,
      categoryId: classicCategory.id,
      name: "麻婆豆腐",
      price: "18.00",
      description: "麻辣鲜香，下饭神器",
      imageUrl: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800&auto=format&fit=crop",
      enabled: true,
      sort: 2,
      skus: {
        create: [
          { name: "微辣", price: "18.00", sort: 1 },
          { name: "中辣", price: "18.00", sort: 2 },
          { name: "特辣", price: "18.00", sort: 3 },
        ],
      },
    },
  });

  // 创建无SKU的菜品
  await prisma.product.createMany({
    data: [
      {
        shopId: shop.id,
        categoryId: hotCategory.id,
        name: "招牌红烧肉",
        price: "48.00",
        description: "肥而不腻，入口即化",
        imageUrl: "https://images.unsplash.com/photo-1606728035253-49e8a23146de?q=80&w=800&auto=format&fit=crop",
        enabled: true,
        sort: 1,
      },
      {
        shopId: shop.id,
        categoryId: hotCategory.id,
        name: "糖醋里脊",
        price: "32.00",
        description: "酸甜可口，老少皆宜",
        imageUrl: "https://images.unsplash.com/photo-1563245372-f21724e3856d?q=80&w=800&auto=format&fit=crop",
        enabled: true,
        sort: 2,
      },
      {
        shopId: shop.id,
        categoryId: coldCategory.id,
        name: "拍黄瓜",
        price: "16.00",
        description: "爽口开胃，解腻神器",
        imageUrl: "https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=800&auto=format&fit=crop",
        enabled: true,
        sort: 1,
      },
      {
        shopId: shop.id,
        categoryId: coldCategory.id,
        name: "凉拌木耳",
        price: "18.00",
        description: "清爽脆嫩，营养丰富",
        imageUrl: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=800&auto=format&fit=crop",
        enabled: true,
        sort: 2,
      },
      {
        shopId: shop.id,
        categoryId: stapleCategory.id,
        name: "白米饭",
        price: "3.00",
        description: "粒粒分明，香气扑鼻",
        imageUrl: "https://images.unsplash.com/photo-1516684732162-798a0062be99?q=80&w=800&auto=format&fit=crop",
        enabled: true,
        sort: 1,
      },
      {
        shopId: shop.id,
        categoryId: stapleCategory.id,
        name: "可乐",
        price: "8.00",
        description: "冰爽解渴",
        imageUrl: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?q=80&w=800&auto=format&fit=crop",
        enabled: true,
        sort: 2,
      },
    ],
  });

  console.log("Seed data created successfully!");
  console.log("Categories:", categories.map(c => c.name).join(", "));
  console.log("Products with SKUs:", gongbaoProduct.name, mapoProduct.name);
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
