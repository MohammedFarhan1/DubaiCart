import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import ApproveProductButton from '@/components/admin/ApproveProductButton'
import { formatCurrency, formatDate } from '@/lib/utils'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'Products | Admin' }

const STATUS_COLORS: Record<string, string> = {
  active:   'bg-emerald-100 text-emerald-700',
  draft:    'bg-gray-100 text-gray-700',
  inactive: 'bg-red-100 text-red-600',
}

export default async function AdminProductsPage() {
  const supabase = await createClient()
  const { data: products = [] } = await supabase
    .from('products')
    .select('id, name, slug, price, status, total_sales, created_at, seller:sellers(business_name), category:categories(name)')
    .order('created_at', { ascending: false })
    .limit(100)

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Products ({products.length})</h1>
      <div className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>Seller</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Sales</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Added</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium max-w-[180px] truncate">{p.name}</TableCell>
                <TableCell className="text-gray-600 text-sm">{(p as any).seller?.business_name}</TableCell>
                <TableCell className="text-gray-600 text-sm">{(p as any).category?.name}</TableCell>
                <TableCell>{formatCurrency(p.price)}</TableCell>
                <TableCell>{p.total_sales}</TableCell>
                <TableCell>
                  <span className={cn('px-2 py-0.5 rounded-full text-[11px] font-semibold', STATUS_COLORS[p.status])}>
                    {p.status.replace('_', ' ')}
                  </span>
                </TableCell>
                <TableCell className="text-gray-500 text-sm">{formatDate(p.created_at)}</TableCell>
                <TableCell>
                  <ApproveProductButton productId={p.id} currentStatus={p.status} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
