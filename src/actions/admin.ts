'use server'

import { createAdminClient } from '@/lib/supabase/admin'
import { slugify } from '@/lib/utils'

export async function createSellerAccount(formData: FormData) {
  const email         = (formData.get('email')         as string).trim()
  const password      = (formData.get('password')      as string).trim()
  const full_name     = (formData.get('full_name')     as string).trim()
  const business_name = (formData.get('business_name') as string).trim()
  const phone         = (formData.get('phone')         as string).trim()
  const emirate       = (formData.get('emirate')       as string).trim()
  const description   = (formData.get('description')   as string | null)?.trim() ?? ''

  if (!email || !password || !full_name || !business_name || !phone || !emirate) {
    return { error: 'All required fields must be filled.' }
  }

  const admin = createAdminClient()

  // 1. Create auth user (email already confirmed)
  const { data: authData, error: authError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name, role: 'seller' },
  })
  if (authError) return { error: authError.message }

  const userId = authData.user.id

  // 2. Wait briefly for the trigger to create the profile, then set role
  await new Promise((r) => setTimeout(r, 500))
  await admin.from('profiles').update({ role: 'seller' as any, full_name }).eq('id', userId)

  // 3. Create the seller record, immediately active
  const slug = slugify(business_name) + '-' + Date.now()
  const { error: sellerError } = await admin.from('sellers').insert({
    user_id:       userId,
    business_name,
    slug,
    email,
    phone,
    emirate,
    description,
    status:        'active',
    approved_at:   new Date().toISOString(),
    commission_rate: 0,
  })
  if (sellerError) return { error: sellerError.message }

  return { success: true }
}

export async function updateCategoryImage(categoryId: string, imageUrl: string) {
  const admin = createAdminClient()
  const { error } = await admin
    .from('categories')
    .update({ image_url: imageUrl || null })
    .eq('id', categoryId)
  if (error) return { error: error.message }
  return { success: true }
}
