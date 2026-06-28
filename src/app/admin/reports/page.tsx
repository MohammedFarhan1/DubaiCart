'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { formatCurrency } from '@/lib/utils'
import StatsCard from '@/components/admin/StatsCard'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend
} from 'recharts'
import { TrendingUp, ShoppingBag, Users, Store, Package, DollarSign } from 'lucide-react'

const GOLD = '#D4AF37'
const EMERALD = '#10B981'
const COLORS = [GOLD, EMERALD, '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6']

export default function AdminReportsPage() {
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({ orders: 0, revenue: 0, users: 0, sellers: 0, products: 0, avgOrder: 0 })
  const [revenueData, setRevenueData] = useState<any[]>([])
  const [ordersByStatus, setOrdersByStatus] = useState<any[]>([])
  const [topCategories, setTopCategories] = useState<any[]>([])

  useEffect(() => {
    const load = async () => {
      const [ordersRes, usersRes, sellersRes, productsRes] = await Promise.all([
        supabase.from('orders').select('id, total_amount, status, created_at'),
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('sellers').select('id', { count: 'exact', head: true }),
        supabase.from('products').select('id', { count: 'exact', head: true }),
      ])

      const orders = ordersRes.data ?? []
      const revenue = orders.reduce((s, o) => s + (o.total_amount ?? 0), 0)

      setStats({
        orders: orders.length,
        revenue,
        users: usersRes.count ?? 0,
        sellers: sellersRes.count ?? 0,
        products: productsRes.count ?? 0,
        avgOrder: orders.length ? revenue / orders.length : 0,
      })

      // Revenue by month (last 6 months)
      const monthMap: Record<string, number> = {}
      orders.forEach((o) => {
        const m = new Date(o.created_at).toLocaleString('default', { month: 'short', year: '2-digit' })
        monthMap[m] = (monthMap[m] ?? 0) + (o.total_amount ?? 0)
      })
      setRevenueData(Object.entries(monthMap).slice(-6).map(([month, revenue]) => ({ month, revenue })))

      // Orders by status
      const statusMap: Record<string, number> = {}
      orders.forEach((o) => { statusMap[o.status] = (statusMap[o.status] ?? 0) + 1 })
      setOrdersByStatus(Object.entries(statusMap).map(([name, value]) => ({ name, value })))

      // Top categories by product count
      const { data: cats = [] } = await supabase
        .from('products')
        .select('category:categories(name)')
        .eq('status', 'active')
      const catMap: Record<string, number> = {}
      cats.forEach((p) => {
        const name = (p as any).category?.name ?? 'Other'
        catMap[name] = (catMap[name] ?? 0) + 1
      })
      setTopCategories(
        Object.entries(catMap)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6)
          .map(([name, count]) => ({ name, count }))
      )

      setLoading(false)
    }
    load()
  }, [])

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Platform Reports</h1>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 h-32 animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Platform Reports</h1>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <StatsCard title="Total Revenue" value={formatCurrency(stats.revenue)} icon={DollarSign} change={12} />
        <StatsCard title="Total Orders" value={stats.orders.toLocaleString()} icon={ShoppingBag} change={8} />
        <StatsCard title="Avg. Order Value" value={formatCurrency(stats.avgOrder)} icon={TrendingUp} change={3} />
        <StatsCard title="Registered Users" value={stats.users.toLocaleString()} icon={Users} change={15} />
        <StatsCard title="Active Sellers" value={stats.sellers.toLocaleString()} icon={Store} change={5} />
        <StatsCard title="Total Products" value={stats.products.toLocaleString()} icon={Package} change={10} />
      </div>

      {/* Revenue chart */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
        <h2 className="text-lg font-semibold mb-4">Revenue Over Time</h2>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={revenueData}>
            <defs>
              <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={GOLD} stopOpacity={0.3} />
                <stop offset="95%" stopColor={GOLD} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `AED ${(v / 1000).toFixed(0)}k`} />
            <Tooltip formatter={(v: number) => formatCurrency(v)} />
            <Area type="monotone" dataKey="revenue" stroke={GOLD} strokeWidth={2} fill="url(#goldGrad)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Orders by status */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
          <h2 className="text-lg font-semibold mb-4">Orders by Status</h2>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={ordersByStatus} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                {ordersByStatus.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Top categories */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
          <h2 className="text-lg font-semibold mb-4">Products by Category</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={topCategories} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={90} />
              <Tooltip />
              <Bar dataKey="count" fill={GOLD} radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
