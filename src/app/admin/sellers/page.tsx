import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Plus } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'Sellers | Admin' }

const STATUS_COLORS: Record<string, string> = {
  active:    'bg-emerald-100 text-emerald-700',
  pending:   'bg-yellow-100 text-yellow-700',
  suspended: 'bg-red-100 text-red-700',
  rejected:  'bg-gray-100 text-gray-600',
}

export default async function AdminSellersPage() {
  const supabase = await createClient()
  const { data: sellers = [] } = await supabase
    .from('sellers')
    .select('*, user:profiles(email, full_name)')
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Sellers ({sellers.length})</h1>
        <Button asChild>
          <Link href="/admin/sellers/new"><Plus className="mr-2 h-4 w-4" />Create Seller Account</Link>
        </Button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Business</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Emirate</TableHead>
              <TableHead>Products</TableHead>
              <TableHead>Sales</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sellers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-12 text-gray-400">
                  No sellers yet.{' '}
                  <Link href="/admin/sellers/new" className="text-gold-600 font-medium">Create the first seller account</Link>
                </TableCell>
              </TableRow>
            ) : sellers.map((s) => (
              <TableRow key={s.id}>
                <TableCell>
                  <p className="font-medium">{s.business_name}</p>
                  <p className="text-xs text-gray-400">{(s as any).user?.full_name}</p>
                </TableCell>
                <TableCell className="text-gray-600 text-sm">{(s as any).user?.email}</TableCell>
                <TableCell className="text-gray-600 text-sm">{s.emirate}</TableCell>
                <TableCell>{s.total_products}</TableCell>
                <TableCell>{s.total_sales}</TableCell>
                <TableCell>
                  <span className={cn('px-2 py-0.5 rounded-full text-xs font-semibold capitalize', STATUS_COLORS[s.status])}>
                    {s.status}
                  </span>
                </TableCell>
                <TableCell className="text-gray-400 text-sm">{formatDate(s.created_at)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
