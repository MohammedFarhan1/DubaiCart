import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Plus, Edit, Eye } from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'My Products | Seller' }

const STATUS_COLORS: Record<string, string> = {
  active:         'bg-emerald-100 text-emerald-700',
  draft:          'bg-gray-100 text-gray-700',
  pending_review: 'bg-yellow-100 text-yellow-700',
  inactive:       'bg-gray-100 text-gray-500',
  rejected:       'bg-red-100 text-red-700',
}

export default async function SellerProductsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: seller } = await supabase.from('sellers').select('id').eq('user_id', user.id).single()
  if (!seller) redirect('/seller/settings')

  const { data: products = [] } = await supabase
    .from('products')
    .select('id, name, slug, price, stock_quantity, status, rating, total_sales, created_at, category:categories(name)')
    .eq('seller_id', seller.id)
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Products ({products.length})</h1>
        <Button asChild>
          <Link href="/seller/products/new"><Plus className="mr-2 h-4 w-4" />Add Product</Link>
        </Button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead>Sales</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Added</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-12 text-gray-500">
                  No products yet. <Link href="/seller/products/new" className="text-gold-600 font-medium">Add your first product</Link>
                </TableCell>
              </TableRow>
            ) : (
              products.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium max-w-[200px] truncate">{p.name}</TableCell>
                  <TableCell className="text-gray-500 text-sm">{(p.category as any)?.name}</TableCell>
                  <TableCell>{formatCurrency(p.price)}</TableCell>
                  <TableCell>
                    <span className={p.stock_quantity === 0 ? 'text-red-500 font-semibold' : p.stock_quantity < 10 ? 'text-yellow-600 font-semibold' : ''}>
                      {p.stock_quantity}
                    </span>
                  </TableCell>
                  <TableCell>{p.total_sales}</TableCell>
                  <TableCell>
                    <span className={cn('px-2 py-0.5 rounded-full text-[11px] font-semibold', STATUS_COLORS[p.status])}>
                      {p.status.replace('_', ' ')}
                    </span>
                  </TableCell>
                  <TableCell className="text-gray-500 text-sm">{formatDate(p.created_at)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" asChild>
                        <Link href={`/products/${p.slug}`}><Eye className="h-4 w-4" /></Link>
                      </Button>
                      <Button variant="ghost" size="icon" asChild>
                        <Link href={`/seller/products/${p.id}/edit`}><Edit className="h-4 w-4" /></Link>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
