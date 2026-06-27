import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import ProductForm from '@/components/seller/ProductForm'

export const metadata: Metadata = { title: 'Add Product | Seller' }

export default async function NewProductPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [sellerRes, categoriesRes] = await Promise.all([
    supabase.from('sellers').select('id, status').eq('user_id', user.id).single(),
    supabase.from('categories').select('id, name, slug, parent_id').eq('is_active', true).order('name'),
  ])

  if (!sellerRes.data) redirect('/seller/settings')

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Add New Product</h1>
      <ProductForm
        categories={categoriesRes.data ?? []}
        sellerId={sellerRes.data.id}
      />
    </div>
  )
}
