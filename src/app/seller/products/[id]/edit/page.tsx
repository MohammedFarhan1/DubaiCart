import type { Metadata } from 'next'
import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import ProductForm from '@/components/seller/ProductForm'

export const metadata: Metadata = { title: 'Edit Product | Seller' }

interface Props {
  params: Promise<{ id: string }>
}

export default async function EditProductPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: seller } = await supabase
    .from('sellers')
    .select('id, status')
    .eq('user_id', user.id)
    .single()

  if (!seller) redirect('/seller/settings')

  const [productRes, categoriesRes, imagesRes] = await Promise.all([
    supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .eq('seller_id', seller.id)
      .single(),
    supabase
      .from('categories')
      .select('id, name, slug, parent_id')
      .eq('is_active', true)
      .order('name'),
    supabase
      .from('product_images')
      .select('url, is_primary, sort_order')
      .eq('product_id', id)
      .order('sort_order'),
  ])

  if (!productRes.data) notFound()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Edit Product</h1>
        <p className="text-gray-500 text-sm mt-1">{productRes.data.name}</p>
      </div>
      <ProductForm
        categories={categoriesRes.data ?? []}
        sellerId={seller.id}
        product={productRes.data as any}
        initialImages={imagesRes.data ?? []}
      />
    </div>
  )
}
