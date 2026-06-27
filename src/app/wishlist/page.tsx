import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import CartSheet from '@/components/cart/CartSheet'
import EmptyState from '@/components/common/EmptyState'
import ProductCard from '@/components/product/ProductCard'
import { Heart } from 'lucide-react'

export const metadata: Metadata = { title: 'Wishlist' }

export default async function WishlistPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // For authenticated users, fetch server-side wishlist
  // For guests, the client wishlistStore handles it
  let products: any[] = []

  if (user) {
    const { data: wishlistItems } = await supabase
      .from('wishlist_items')
      .select('product_id')
      .eq('user_id', user.id)

    if (wishlistItems?.length) {
      const ids = wishlistItems.map((w) => w.product_id)
      const { data } = await supabase
        .from('v_products_active')
        .select('*')
        .in('id', ids)
      products = data ?? []
    }
  }

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gray-50">
        <div className="container max-w-7xl mx-auto px-4 py-8">
          <h1 className="text-2xl font-bold mb-8">My Wishlist</h1>
          {!products.length ? (
            <EmptyState
              icon={Heart}
              title="Your wishlist is empty"
              description="Save products you love and come back to them anytime."
              action={{ label: 'Explore Products', href: '/products' }}
            />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {products.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </main>
      <Footer />
      <CartSheet />
    </>
  )
}
