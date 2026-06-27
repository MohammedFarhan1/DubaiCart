import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Header from '@/components/layout/Header'
import SellerSidebar from '@/components/seller/SellerSidebar'
import SellerMobileNav from '@/components/seller/SellerMobileNav'
import CartSheet from '@/components/cart/CartSheet'

export default async function SellerLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login?next=/seller/dashboard')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!profile || !['seller', 'admin'].includes(profile.role)) redirect('/')

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gray-50">
        {/* Mobile top nav */}
        <SellerMobileNav />

        <div className="container max-w-7xl mx-auto px-4 py-8">
          <div className="flex gap-8">
            {/* Desktop sidebar */}
            <SellerSidebar />
            <main className="flex-1 min-w-0">{children}</main>
          </div>
        </div>
      </div>
      <CartSheet />
    </>
  )
}
