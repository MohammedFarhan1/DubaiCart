import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatCurrency, formatDate, ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from '@/lib/utils'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'Orders | Seller' }

export default async function SellerOrdersPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: seller } = await supabase.from('sellers').select('id').eq('user_id', user.id).single()
  if (!seller) redirect('/seller/settings')

  const { data: orders = [] } = await supabase
    .from('order_items')
    .select('*, order:orders(order_number, created_at, status, shipping_full_name, shipping_phone)')
    .eq('seller_id', seller.id)
    .order('created_at', { ascending: false })
    .limit(50)

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Orders ({orders.length})</h1>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order</TableHead>
              <TableHead>Product</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Qty</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-12 text-gray-500">No orders yet</TableCell>
              </TableRow>
            ) : (
              orders.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-mono text-sm">{(item as any).order?.order_number}</TableCell>
                  <TableCell className="max-w-[160px] truncate font-medium">{item.product_name}</TableCell>
                  <TableCell className="text-gray-600 text-sm">{(item as any).order?.shipping_full_name}</TableCell>
                  <TableCell>{item.quantity}</TableCell>
                  <TableCell className="font-semibold">{formatCurrency(item.total_price)}</TableCell>
                  <TableCell>
                    <span className={cn('px-2 py-0.5 rounded-full text-[11px] font-semibold', ORDER_STATUS_COLORS[item.status])}>
                      {ORDER_STATUS_LABELS[item.status]}
                    </span>
                  </TableCell>
                  <TableCell className="text-gray-500 text-sm">{formatDate((item as any).order?.created_at)}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
