import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Plus, Package, ShoppingBag, BarChart2, Settings,
  DollarSign, Star, TrendingUp, AlertTriangle, ArrowRight,
} from 'lucide-react'
import { formatCurrency, formatDate, ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from '@/lib/utils'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'Seller Dashboard' }

const QUICK_ACTIONS = [
  { label: 'Add Product',      href: '/seller/products/new',  icon: Plus,       color: 'bg-gold-500 text-brand-black',     desc: 'List a new item' },
  { label: 'My Products',      href: '/seller/products',      icon: Package,    color: 'bg-blue-500 text-white',           desc: 'Manage inventory' },
  { label: 'Orders',           href: '/seller/orders',        icon: ShoppingBag,color: 'bg-emerald-500 text-white',        desc: 'Fulfil & track' },
  { label: 'Analytics',        href: '/seller/analytics',     icon: BarChart2,  color: 'bg-purple-500 text-white',         desc: 'Sales reports' },
  { label: 'Store Settings',   href: '/seller/settings',      icon: Settings,   color: 'bg-gray-700 text-white',           desc: 'Edit store info' },
]

export default async function SellerDashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: seller } = await supabase
    .from('sellers')
    .select('*')
    .eq('user_id', user.id)
    .single()

  if (!seller) {
    return (
      <div className="text-center py-20">
        <AlertTriangle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
        <h2 className="text-xl font-bold mb-2">Seller Profile Not Found</h2>
        <p className="text-gray-500">Contact the admin to set up your seller account.</p>
      </div>
    )
  }

  const [recentOrdersRes, recentProductsRes, lowStockRes] = await Promise.all([
    supabase
      .from('order_items')
      .select('id, product_name, total_price, status, created_at, order:orders(order_number)')
      .eq('seller_id', seller.id)
      .order('created_at', { ascending: false })
      .limit(6),

    supabase
      .from('products')
      .select('id, name, price, stock_quantity, status, total_sales')
      .eq('seller_id', seller.id)
      .order('created_at', { ascending: false })
      .limit(6),

    supabase
      .from('products')
      .select('id, name, stock_quantity')
      .eq('seller_id', seller.id)
      .eq('status', 'active')
      .lt('stock_quantity', 10)
      .limit(5),
  ])

  const recentOrders   = recentOrdersRes.data   ?? []
  const recentProducts = recentProductsRes.data  ?? []
  const lowStock       = lowStockRes.data        ?? []

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Welcome, {seller.business_name} 👋</h1>
        <p className="text-gray-500 text-sm mt-1">Here's what's happening in your store today.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Sales',   value: seller.total_sales,                    icon: ShoppingBag, color: 'text-blue-600',    bg: 'bg-blue-50',    iconBg: 'bg-blue-500' },
          { label: 'Products',      value: seller.total_products,                 icon: Package,     color: 'text-emerald-600', bg: 'bg-emerald-50', iconBg: 'bg-emerald-500' },
          { label: 'Rating',        value: `${seller.rating.toFixed(1)} ★`,       icon: Star,        color: 'text-gold-600',    bg: 'bg-gold-50',    iconBg: 'bg-gold-500' },
          { label: 'Low Stock',     value: lowStock.length,                       icon: AlertTriangle, color: lowStock.length > 0 ? 'text-red-600' : 'text-gray-500', bg: lowStock.length > 0 ? 'bg-red-50' : 'bg-gray-50', iconBg: lowStock.length > 0 ? 'bg-red-500' : 'bg-gray-400' },
        ].map(({ label, value, icon: Icon, color, bg, iconBg }) => (
          <Card key={label} className="border border-gray-100 shadow-card">
            <CardContent className="p-5 flex items-center gap-4">
              <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center shrink-0', iconBg)}>
                <Icon className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-xs text-gray-500">{label}</p>
                <p className={cn('text-xl font-bold', color)}>{value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-base font-semibold text-gray-700 mb-3">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {QUICK_ACTIONS.map(({ label, href, icon: Icon, color, desc }) => (
            <Link key={href} href={href}>
              <div className="bg-white rounded-2xl border border-gray-100 shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200 p-4 flex flex-col items-center text-center gap-3 h-full cursor-pointer">
                <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', color)}>
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <p className="font-semibold text-sm text-gray-900">{label}</p>
                  <p className="text-[11px] text-gray-400 mt-0.5">{desc}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Low Stock Alert */}
      {lowStock.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="h-4 w-4 text-red-500" />
            <h3 className="font-semibold text-red-700 text-sm">Low Stock Alert</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {lowStock.map((p) => (
              <Link key={p.id} href={`/seller/products/${p.id}/edit`}>
                <span className="text-xs bg-white border border-red-200 text-red-700 rounded-full px-3 py-1 hover:bg-red-100 transition-colors">
                  {p.name} — {p.stock_quantity} left
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Recent activity */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <Card className="border border-gray-100 shadow-card">
          <div className="flex items-center justify-between px-6 pt-5 pb-3">
            <h3 className="font-semibold">Recent Orders</h3>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/seller/orders" className="text-gold-600 text-xs">View All <ArrowRight className="ml-1 h-3 w-3 inline" /></Link>
            </Button>
          </div>
          <CardContent className="pt-0">
            {recentOrders.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-8">No orders yet</p>
            ) : (
              <div className="space-y-3">
                {recentOrders.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 text-sm">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{item.product_name}</p>
                      <p className="text-gray-400 text-xs">{(item as any).order?.order_number} · {formatDate(item.created_at)}</p>
                    </div>
                    <span className={cn('px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap', ORDER_STATUS_COLORS[item.status])}>
                      {ORDER_STATUS_LABELS[item.status]}
                    </span>
                    <span className="font-semibold shrink-0">{formatCurrency(item.total_price)}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Products */}
        <Card className="border border-gray-100 shadow-card">
          <div className="flex items-center justify-between px-6 pt-5 pb-3">
            <h3 className="font-semibold">Your Products</h3>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/seller/products" className="text-gold-600 text-xs">View All <ArrowRight className="ml-1 h-3 w-3 inline" /></Link>
            </Button>
          </div>
          <CardContent className="pt-0">
            {recentProducts.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-400 text-sm mb-3">No products yet</p>
                <Button size="sm" asChild><Link href="/seller/products/new"><Plus className="mr-1 h-3 w-3" />Add First Product</Link></Button>
              </div>
            ) : (
              <div className="space-y-3">
                {recentProducts.map((p) => (
                  <div key={p.id} className="flex items-center gap-3 text-sm">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{p.name}</p>
                      <p className="text-gray-400 text-xs">Stock: {p.stock_quantity} · Sales: {p.total_sales}</p>
                    </div>
                    <span className={cn(
                      'px-2 py-0.5 rounded-full text-[10px] font-semibold',
                      p.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'
                    )}>
                      {p.status}
                    </span>
                    <span className="font-semibold shrink-0">{formatCurrency(p.price)}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
