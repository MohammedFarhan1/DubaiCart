import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatCurrency, formatDate, ORDER_STATUS_COLORS, ORDER_STATUS_LABELS, PAYMENT_STATUS_COLORS } from '@/lib/utils'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'Orders | Admin' }

export default async function AdminOrdersPage() {
  const supabase = await createClient()
  const { data: orders = [] } = await supabase
    .from('orders')
    .select('id, order_number, total_amount, status, payment_status, created_at, user:profiles(full_name, email)')
    .order('created_at', { ascending: false })
    .limit(100)

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">All Orders ({orders.length})</h1>
      <div className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order #</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Order Status</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((o) => (
              <TableRow key={o.id}>
                <TableCell className="font-mono text-sm font-medium">{o.order_number}</TableCell>
                <TableCell>
                  <div>
                    <p className="font-medium text-sm">{(o as any).user?.full_name ?? '—'}</p>
                    <p className="text-gray-400 text-xs">{(o as any).user?.email}</p>
                  </div>
                </TableCell>
                <TableCell className="font-semibold">{formatCurrency(o.total_amount)}</TableCell>
                <TableCell>
                  <span className={cn('px-2 py-0.5 rounded-full text-[11px] font-semibold', ORDER_STATUS_COLORS[o.status])}>
                    {ORDER_STATUS_LABELS[o.status]}
                  </span>
                </TableCell>
                <TableCell>
                  <span className={cn('px-2 py-0.5 rounded-full text-[11px] font-semibold', PAYMENT_STATUS_COLORS[o.payment_status])}>
                    {o.payment_status}
                  </span>
                </TableCell>
                <TableCell className="text-gray-500 text-sm">{formatDate(o.created_at)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
