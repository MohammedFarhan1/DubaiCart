import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Card, CardContent } from '@/components/ui/card'
import {
  Users, Package, ShoppingBag, DollarSign, TrendingUp, Clock,
  Plus, BarChart2, Settings, UserPlus, Tag,
} from 'lucide-react'
import { formatCurrency, formatDate, ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from '@/lib/utils'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'Admin Dashboard' }

const QUICK_ACTIONS = [
  { label: 'Create Seller',     href: '/admin/sellers/new',  icon: UserPlus,    color: 'bg-gold-500 text-brand-black',  desc: 'Add new seller account' },
  { label: 'Manage Products',   href: '/admin/products',     icon: Package,     color: 'bg-blue-500 text-white',        desc: 'Review all products' },
  { label: 'View Orders',       href: '/admin/orders',       icon: ShoppingBag, color: 'bg-emerald-500 text-white',     desc: 'Track & manage orders' },
  { label: 'Customers',         href: '/admin/users',        icon: Users,       color: 'bg-indigo-500 text-white',      desc: 'Browse customer accounts' },
  { label: 'Reports',           href: '/admin/reports',      icon: BarChart2,   color: 'bg-purple-500 text-white',      desc: 'Revenue & analytics' },
  { label: 'Settings',          href: '/admin/settings',     icon: Settings,    color: 'bg-gray-700 text-white',        desc: 'Platform configuration' },
]

export default async function AdminDashboardPage() {
  const supabase = await createClient()

  const [customersRes, productsRes, ordersRes, revenueRes, pendingOrdersRes, recentCustomersRes] = await Promise.all([
    supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'customer'),
    supabase.from('products').select('id', { count: 'exact', head: true }).eq('status', 'active'),
    supabase.from('orders').select('id', { count: 'exact', head: true }),
    supabase.from('orders').select('total_amount').eq('payment_status', 'paid'),
    supabase
      .from('orders')
      .select('id, order_number, total_amount, status, created_at')
      .eq('status', 'pending')
      .order('created_at', { ascending: false })
      .limit(8),
    supabase
      .from('profiles')
      .select('id, full_name, email, created_at')
      .eq('role', 'customer')
      .order('created_at', { ascending: false })
      .limit(6),
  ])

  const totalRevenue = (revenueRes.data ?? []).reduce((s, o) => s + o.total_amount, 0)
  const orderCount   = ordersRes.count ?? 0

  const STATS = [
    { label: 'Customers',     value: customersRes.count ?? 0,     icon: Users,       iconBg: 'bg-blue-500',    textColor: 'text-blue-600' },
    { label: 'Products',      value: productsRes.count ?? 0,      icon: Package,     iconBg: 'bg-emerald-500', textColor: 'text-emerald-600' },
    { label: 'Total Orders',  value: orderCount,                  icon: ShoppingBag, iconBg: 'bg-indigo-500',  textColor: 'text-indigo-600' },
    { label: 'Revenue',       value: formatCurrency(totalRevenue), icon: DollarSign,  iconBg: 'bg-gold-500',    textColor: 'text-gold-600' },
    { label: 'Pending',       value: pendingOrdersRes.data?.length ?? 0, icon: Clock, iconBg: 'bg-red-500',  textColor: 'text-red-600' },
    { label: 'Avg Order',     value: formatCurrency(orderCount ? totalRevenue / orderCount : 0), icon: TrendingUp, iconBg: 'bg-purple-500', textColor: 'text-purple-600' },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Platform overview and quick actions.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {STATS.map(({ label, value, icon: Icon, iconBg, textColor }) => (
          <Card key={label} className="border border-gray-100 shadow-card">
            <CardContent className="p-5 flex items-center gap-4">
              <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center shrink-0', iconBg)}>
                <Icon className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-xs text-gray-500">{label}</p>
                <p className={cn('text-xl font-bold', textColor)}>{value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-base font-semibold text-gray-700 mb-3">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {QUICK_ACTIONS.map(({ label, href, icon: Icon, color, desc }) => (
            <Link key={href} href={href}>
              <div className="bg-white rounded-2xl border border-gray-100 shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200 p-4 flex flex-col items-center text-center gap-3 h-full cursor-pointer">
                <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center', color)}>
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold text-xs text-gray-900">{label}</p>
                  <p className="text-[10px] text-gray-400 mt-0.5 leading-tight">{desc}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent data */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Pending Orders */}
        <Card className="border border-gray-100 shadow-card">
          <div className="flex items-center justify-between px-6 pt-5 pb-3">
            <h3 className="font-semibold">Pending Orders</h3>
            <Link href="/admin/orders" className="text-gold-600 text-xs hover:underline">View All →</Link>
          </div>
          <CardContent className="pt-0">
            {(pendingOrdersRes.data ?? []).length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-8">No pending orders 🎉</p>
            ) : (
              <div className="space-y-3">
                {(pendingOrdersRes.data ?? []).map((order) => (
                  <div key={order.id} className="flex items-center gap-3 text-sm">
                    <div className="flex-1">
                      <p className="font-medium">{order.order_number}</p>
                      <p className="text-gray-400 text-xs">{formatDate(order.created_at)}</p>
                    </div>
                    <span className={cn('px-2 py-0.5 rounded-full text-[11px] font-semibold', ORDER_STATUS_COLORS[order.status])}>
                      {ORDER_STATUS_LABELS[order.status]}
                    </span>
                    <span className="font-semibold">{formatCurrency(order.total_amount)}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Customers */}
        <Card className="border border-gray-100 shadow-card">
          <div className="flex items-center justify-between px-6 pt-5 pb-3">
            <h3 className="font-semibold">Recent Customers</h3>
            <Link href="/admin/users" className="text-gold-600 text-xs hover:underline">View All →</Link>
          </div>
          <CardContent className="pt-0">
            {(recentCustomersRes.data ?? []).length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-8">No customers yet</p>
            ) : (
              <div className="space-y-3">
                {(recentCustomersRes.data ?? []).map((u) => (
                  <div key={u.id} className="flex items-center gap-3 text-sm">
                    <div className="w-8 h-8 rounded-full bg-gold-100 flex items-center justify-center text-gold-700 font-bold text-xs shrink-0">
                      {(u.full_name ?? u.email)?.[0]?.toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{u.full_name ?? 'No name'}</p>
                      <p className="text-gray-400 text-xs truncate">{u.email}</p>
                    </div>
                    <span className="text-xs text-gray-400 shrink-0">{formatDate(u.created_at)}</span>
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
