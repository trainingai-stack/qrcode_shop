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
 await prisma.product.deleteMany({ where: { shopId: shop.id } });

 await prisma.product.createMany({
 data: [
 {
 shopId: shop.id,
 name: "宫保鸡丁",
 price: "28.00",
 description: "微辣下饭",
 imageUrl: "https://images.unsplash.com/photo-1585032226651-759b368d7246?q=80&w=800&auto=format&fit=crop",
 enabled: true,
 sort: 1,
 },
 {
 shopId: shop.id,
 name: "青椒肉丝",
 price: "26.00",
 description: "经典家常",
 imageUrl: "https://images.unsplash.com/photo-1512058564366-18510be2db19?q=80&w=800&auto=format&fit=crop",
 enabled: true,
 sort: 2,
 },
 {
 shopId: shop.id,
 name: "拍黄瓜",
 price: "16.00",
 description: "爽口开胃",
 imageUrl: "https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=800&auto=format&fit=crop",
 enabled: true,
 sort: 3,
 },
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
