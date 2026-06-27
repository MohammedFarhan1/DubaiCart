import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import CartSheet from '@/components/cart/CartSheet'
import EmptyState from '@/components/common/EmptyState'
import { Badge } from '@/components/ui/badge'
import { Package, ChevronRight } from 'lucide-react'
import { formatCurrency, formatDate, ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from '@/lib/utils'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'My Orders' }

export default async function OrdersPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login?next=/orders')

  const { data: orders = [] } = await supabase
    .from('v_order_summary')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gray-50">
        <div className="container max-w-4xl mx-auto px-4 py-8">
          <h1 className="text-2xl font-bold mb-8">My Orders</h1>

          {!orders.length ? (
            <EmptyState
              icon={Package}
              title="No orders yet"
              description="When you place an order, it will appear here."
              action={{ label: 'Start Shopping', href: '/products' }}
            />
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <Link
                  key={order.id}
                  href={`/orders/${order.id}`}
                  className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-4 hover:border-gold-200 hover:shadow-card transition-all block"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-bold text-gray-900">{order.order_number}</span>
                      <span className={cn('px-2 py-0.5 rounded-full text-xs font-semibold', ORDER_STATUS_COLORS[order.status])}>
                        {ORDER_STATUS_LABELS[order.status]}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-gray-500">
                      <span>{formatDate(order.created_at)}</span>
                      <span>·</span>
                      <span>{order.item_count} item{order.item_count !== 1 ? 's' : ''}</span>
                      <span>·</span>
                      <span className="font-semibold text-gray-900">{formatCurrency(order.total_amount)}</span>
                    </div>
                    {order.estimated_delivery && (
                      <p className="text-xs text-emerald-600 mt-1">
                        Est. delivery: {formatDate(order.estimated_delivery)}
                      </p>
                    )}
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-400 shrink-0" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
      <CartSheet />
    </>
  )
}
