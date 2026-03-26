import Link from "next/link";

export default async function OrderSuccessPage({
 params,
}: {
 params: Promise<{ shopId: string }>;
}) {
 const { shopId } = await params;

 return (
 <div className="space-y-4">
 <h1 className="text-xl font-semibold">下单成功</h1>
 <p className="text-slate-600">后厨已收到你的订单，请稍候上菜。</p>
 <Link href={`/s/${shopId}/menu`} className="inline-block rounded bg-slate-900 px-4 py-2 text-white">
 返回菜单
 </Link>
 </div>
 );
}
