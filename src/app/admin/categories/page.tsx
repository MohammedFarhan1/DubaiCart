import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import CategoryImageManager from '@/components/admin/CategoryImageManager'

export const metadata: Metadata = { title: 'Categories | Admin' }

export default async function AdminCategoriesPage() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('categories')
    .select('id, name, slug, icon, image_url, is_featured')
    .order('sort_order', { ascending: true })

  const categories = data ?? []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Categories</h1>
        <p className="text-gray-500 text-sm mt-1">
          Upload images for each category. Images replace the icon on the homepage.
        </p>
      </div>
      <CategoryImageManager categories={categories as any} />
    </div>
  )
}
