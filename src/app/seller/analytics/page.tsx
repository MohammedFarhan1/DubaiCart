import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import StatsCard from '@/components/admin/StatsCard'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DollarSign, ShoppingBag, Eye, TrendingUp } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'
import AnalyticsChart from '@/components/seller/AnalyticsChart'

export const metadata: Metadata = { title: 'Analytics | Seller' }

export default async function SellerAnalyticsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: seller } = await supabase.from('sellers').select('id').eq('user_id', user.id).single()
  if (!seller) redirect('/seller/settings')

  const { data: analytics = [] } = await supabase
    .from('seller_analytics')
    .select('*')
    .eq('seller_id', seller.id)
    .order('date', { ascending: true })
    .limit(30)

  const totals = analytics.reduce(
    (acc, row) => ({
      revenue:    acc.revenue    + row.total_revenue,
      orders:     acc.orders     + row.total_orders,
      views:      acc.views      + row.total_views,
      items_sold: acc.items_sold + row.total_items_sold,
    }),
    { revenue: 0, orders: 0, views: 0, items_sold: 0 }
  )

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Analytics (Last 30 Days)</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Revenue"    value={formatCurrency(totals.revenue)}    icon={DollarSign}  color="gold" />
        <StatsCard title="Orders"     value={totals.orders}                      icon={ShoppingBag} color="blue" />
        <StatsCard title="Items Sold" value={totals.items_sold}                  icon={TrendingUp}  color="emerald" />
        <StatsCard title="Views"      value={totals.views}                       icon={Eye}         color="gold" />
      </div>

      <Card>
        <CardHeader><CardTitle>Revenue Over Time</CardTitle></CardHeader>
        <CardContent>
          <AnalyticsChart data={analytics} />
        </CardContent>
      </Card>
    </div>
  )
}
