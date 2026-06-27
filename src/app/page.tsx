import { createClient } from '@/lib/supabase/server'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import HeroSection from '@/components/home/HeroSection'
import CategoryGrid from '@/components/home/CategoryGrid'
import FeaturedProducts from '@/components/home/FeaturedProducts'
import CartSheet from '@/components/cart/CartSheet'

export default async function HomePage() {
  const supabase = await createClient()

  const [categoriesRes, featuredRes, newArrivalsRes] = await Promise.all([
    supabase
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .is('parent_id', null)
      .order('sort_order'),

    supabase
      .from('v_products_active')
      .select('*')
      .eq('is_featured', true)
      .order('created_at', { ascending: false })
      .limit(10),

    supabase
      .from('v_products_active')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10),
  ])

  const categories   = categoriesRes.data ?? []
  const featured     = featuredRes.data ?? []
  const newArrivals  = newArrivalsRes.data ?? []

  return (
    <>
      <Header />
      <main>
        <HeroSection />
        <CategoryGrid categories={categories} />
        <FeaturedProducts
          products={featured}
          title="Featured Products"
          subtitle="Editor's Picks"
          viewAllHref="/products?featured=true"
        />
        {newArrivals.length > 0 && (
          <div className="bg-gray-50">
            <FeaturedProducts
              products={newArrivals}
              title="New Arrivals"
              subtitle="Just Added"
              viewAllHref="/products?sort=newest"
            />
          </div>
        )}
      </main>
      <Footer />
      <CartSheet />
    </>
  )
}
