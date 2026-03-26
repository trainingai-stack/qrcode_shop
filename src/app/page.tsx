import Link from "next/link";

export default function Home() {
 return (
 <div className="space-y-6">
 <h1 className="text-2xl font-bold">扫码点餐系统</h1>
 <p className="text-sm text-slate-600">单店版：后台管理 + 前台 H5 点餐 +订单流转 +记账统计 + 二维码</p>
 <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
 <Link className="rounded border bg-white p-4 hover:bg-slate-50" href="/admin/shop">
 店铺配置
 </Link>
 <Link className="rounded border bg-white p-4 hover:bg-slate-50" href="/admin/products">
 菜单管理
 </Link>
 <Link className="rounded border bg-white p-4 hover:bg-slate-50" href="/admin/orders">
订单列表
 </Link>
 <Link className="rounded border bg-white p-4 hover:bg-slate-50" href="/admin/accounting">
记账统计
 </Link>
 <Link className="rounded border bg-white p-4 hover:bg-slate-50" href="/admin/qrcode">
 前台二维码
 </Link>
 </div>
 </div>
 );
}
