import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import CartSheet from '@/components/cart/CartSheet'
import ProductCard from '@/components/product/ProductCard'
import EmptyState from '@/components/common/EmptyState'
import { Package, SlidersHorizontal } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export const metadata: Metadata = { title: 'Products' }

const SORT_OPTIONS = [
  { value: 'newest',     label: 'Newest First' },
  { value: 'price_asc',  label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating',     label: 'Top Rated' },
  { value: 'popular',    label: 'Most Popular' },
]

interface Props {
  searchParams: Promise<{ search?: string; category?: string; sort?: string; page?: string; featured?: string }>
}

export default async function ProductsPage({ searchParams }: Props) {
  const params    = await searchParams
  const supabase  = await createClient()
  const page      = Number(params.page ?? 1)
  const limit     = 20
  const offset    = (page - 1) * limit

  let query = supabase
    .from('v_products_active')
    .select('*', { count: 'exact' })

  if (params.search)   query = query.ilike('name', `%${params.search}%`)
  if (params.category) query = query.eq('category_slug', params.category)
  if (params.featured === 'true') query = query.eq('is_featured', true)

  switch (params.sort) {
    case 'price_asc':  query = query.order('price', { ascending: true });  break
    case 'price_desc': query = query.order('price', { ascending: false }); break
    case 'rating':     query = query.order('rating', { ascending: false }); break
    case 'popular':    query = query.order('total_sales', { ascending: false }); break
    default:           query = query.order('created_at', { ascending: false })
  }

  const { data: products = [], count } = await query.range(offset, offset + limit - 1)

  const totalPages = Math.ceil((count ?? 0) / limit)

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gray-50">
        <div className="container max-w-7xl mx-auto px-4 py-8">
          {/* Page header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {params.search ? `Results for "${params.search}"` : 'All Products'}
              </h1>
              <p className="text-gray-500 text-sm mt-1">
                {count ?? 0} products found
              </p>
            </div>
            <div className="flex items-center gap-3">
              {params.category && (
                <Badge variant="gold">
                  {params.category}
                </Badge>
              )}
              <div className="w-48">
                <Select defaultValue={params.sort ?? 'newest'}>
                  <SelectTrigger>
                    <SlidersHorizontal className="h-4 w-4 mr-2 text-gray-400" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SORT_OPTIONS.map((o) => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Grid */}
          {!products.length ? (
            <EmptyState
              icon={Package}
              title="No products found"
              description={params.search ? `No results for "${params.search}"` : 'Check back soon for new products.'}
              action={{ label: 'Browse All', href: '/products' }}
            />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-12">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <a
                  key={p}
                  href={`?${new URLSearchParams({ ...params, page: String(p) })}`}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-medium transition-all ${
                    p === page
                      ? 'bg-gold-500 text-brand-black shadow-gold'
                      : 'bg-white border border-gray-200 text-gray-700 hover:border-gold-300'
                  }`}
                >
                  {p}
                </a>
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
