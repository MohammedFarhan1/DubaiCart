import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import CartSheet from '@/components/cart/CartSheet'
import { ChevronRight } from 'lucide-react'

export const metadata: Metadata = { title: 'Categories' }

const COLORS = [
  'from-blue-500 to-blue-600', 'from-purple-500 to-purple-600',
  'from-emerald-500 to-emerald-600', 'from-orange-500 to-orange-600',
  'from-pink-500 to-pink-600', 'from-cyan-500 to-cyan-600',
  'from-amber-500 to-amber-600', 'from-red-500 to-red-600',
  'from-indigo-500 to-indigo-600', 'from-teal-500 to-teal-600',
]

export default async function CategoriesPage() {
  const supabase = await createClient()
  const { data: categories = [] } = await supabase
    .from('categories')
    .select('*, children:categories!parent_id(id, name, slug, is_active)')
    .eq('is_active', true)
    .is('parent_id', null)
    .order('sort_order')

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gray-50">
        <div className="container max-w-7xl mx-auto px-4 py-8">
          <h1 className="text-2xl font-bold mb-2">All Categories</h1>
          <p className="text-gray-500 mb-8">Browse {categories.length} product categories</p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat, i) => (
              <div key={cat.id} className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
                {/* Header */}
                <Link href={`/products?category=${cat.slug}`} className="block">
                  <div className={`bg-gradient-to-br ${COLORS[i % COLORS.length]} p-6 flex items-center gap-4`}>
                    <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center text-white text-3xl">
                      {cat.icon ?? cat.name[0]}
                    </div>
                    <div>
                      <h2 className="text-white font-bold text-lg">{cat.name}</h2>
                      {cat.description && (
                        <p className="text-white/80 text-sm mt-0.5 line-clamp-1">{cat.description}</p>
                      )}
                    </div>
                  </div>
                </Link>

                {/* Sub-categories */}
                {(cat as any).children?.filter((c: any) => c.is_active).length > 0 && (
                  <div className="p-4 space-y-1">
                    {(cat as any).children
                      .filter((c: any) => c.is_active)
                      .slice(0, 5)
                      .map((sub: any) => (
                        <Link
                          key={sub.id}
                          href={`/products?category=${sub.slug}`}
                          className="flex items-center justify-between py-1.5 text-sm text-gray-600 hover:text-gold-600 transition-colors"
                        >
                          {sub.name}
                          <ChevronRight className="h-3.5 w-3.5 text-gray-400" />
                        </Link>
                      ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
      <CartSheet />
    </>
  )
}
