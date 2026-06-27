'use client'

import { useState, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Loader2, UploadCloud, Link2, X, ImagePlus, Star } from 'lucide-react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { productSchema, type ProductFormData } from '@/lib/validations/product'
import { createClient } from '@/lib/supabase/client'
import type { Category, Product } from '@/types'

interface ProductFormProps {
  categories:    Category[]
  sellerId:      string
  product?:      Product
  initialImages?: { url: string; is_primary: boolean; sort_order: number }[]
}

interface ImageEntry {
  url:       string
  is_primary: boolean
  uploading?: boolean
}

export default function ProductForm({ categories, sellerId, product, initialImages }: ProductFormProps) {
  const router   = useRouter()
  const supabase = createClient()
  const fileRef  = useRef<HTMLInputElement>(null)

  const [images,   setImages]   = useState<ImageEntry[]>(
    initialImages?.map((img) => ({ url: img.url, is_primary: img.is_primary })) ?? []
  )
  const [urlInput, setUrlInput] = useState('')
  const [uploading, setUploading] = useState(false)

  const {
    register, handleSubmit, setValue, watch,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: product
      ? {
          name:              product.name,
          description:       product.description ?? '',
          category_id:       product.category_id,
          price:             product.price,
          compare_at_price:  product.compare_at_price ?? undefined,
          stock_quantity:    product.stock_quantity,
          sku:               product.sku ?? '',
          brand:             product.brand ?? '',
          condition:         product.condition,
          track_inventory:   product.track_inventory,
          requires_shipping: product.requires_shipping,
          status:            product.status === 'inactive' ? 'draft' : 'active',
        }
      : {
          condition:         'new',
          track_inventory:   true,
          requires_shipping: true,
          status:            'active',
          stock_quantity:    0,
        },
  })

  const trackInventory = watch('track_inventory')

  // ── Image helpers ────────────────────────────────────────

  const setPrimary = (index: number) =>
    setImages((prev) => prev.map((img, i) => ({ ...img, is_primary: i === index })))

  const removeImage = (index: number) =>
    setImages((prev) => {
      const next = prev.filter((_, i) => i !== index)
      if (next.length > 0 && !next.some((i) => i.is_primary)) next[0].is_primary = true
      return next
    })

  const addUrlImage = () => {
    const url = urlInput.trim()
    if (!url) return
    try { new URL(url) } catch { toast.error('Invalid URL'); return }
    setImages((prev) => [...prev, { url, is_primary: prev.length === 0 }])
    setUrlInput('')
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    if (!files.length) return
    setUploading(true)

    for (const file of files) {
      if (!file.type.startsWith('image/')) { toast.error(`${file.name} is not an image`); continue }
      if (file.size > 5 * 1024 * 1024) { toast.error(`${file.name} exceeds 5 MB`); continue }

      const ext  = file.name.split('.').pop()
      const path = `${sellerId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`

      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(path, file, { cacheControl: '3600', upsert: false })

      if (uploadError) {
        toast.error(`Upload failed: ${uploadError.message}`)
        continue
      }

      const { data: { publicUrl } } = supabase.storage.from('product-images').getPublicUrl(path)
      setImages((prev) => [...prev, { url: publicUrl, is_primary: prev.length === 0 }])
    }

    setUploading(false)
    if (fileRef.current) fileRef.current.value = ''
  }

  // ── Submit ───────────────────────────────────────────────

  const onSubmit = async (data: ProductFormData) => {
    try {
      if (product) {
        const { error } = await supabase
          .from('products')
          .update({ ...data, updated_at: new Date().toISOString() })
          .eq('id', product.id)
        if (error) throw error

        // Upsert images if any were added
        if (images.length > 0) {
          await supabase.from('product_images').delete().eq('product_id', product.id)
          await supabase.from('product_images').insert(
            images.map((img, i) => ({
              product_id: product.id,
              url:        img.url,
              is_primary: img.is_primary,
              sort_order: i,
            }))
          )
        }

        toast.success('Product updated!')
        router.push('/seller/products')
      } else {
        const slug = data.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') + '-' + Date.now()

        const { data: created, error } = await supabase
          .from('products')
          .insert({ ...data, seller_id: sellerId, slug, currency: 'AED', tax_rate: 5 })
          .select('id')
          .single()

        if (error) throw error

        // Insert images
        if (images.length > 0) {
          await supabase.from('product_images').insert(
            images.map((img, i) => ({
              product_id: created.id,
              url:        img.url,
              is_primary: img.is_primary,
              sort_order: i,
            }))
          )
        }

        toast.success('Product published!')
        router.push('/seller/products')
      }
    } catch (err: any) {
      toast.error(err?.message ?? 'Something went wrong.')
    }
  }

  const parentCategories = categories.filter((c) => !c.parent_id)
  const childCategories  = categories.filter((c) => !!c.parent_id)

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

      {/* ── Product Images ── */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ImagePlus className="h-5 w-5 text-gold-500" /> Product Images
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">

          {/* Preview Grid */}
          {images.length > 0 && (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
              {images.map((img, i) => (
                <div key={i} className="relative group aspect-square rounded-xl overflow-hidden border-2 border-gray-100">
                  <Image src={img.url} alt={`Product image ${i + 1}`} fill className="object-cover" unoptimized />
                  {/* Primary badge */}
                  {img.is_primary && (
                    <div className="absolute top-1 left-1 bg-gold-500 text-brand-black text-[9px] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                      <Star className="h-2.5 w-2.5 fill-current" /> Cover
                    </div>
                  )}
                  {/* Overlay actions */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5">
                    {!img.is_primary && (
                      <button
                        type="button"
                        onClick={() => setPrimary(i)}
                        className="text-[9px] bg-gold-500 text-brand-black font-bold px-2 py-1 rounded-full"
                      >
                        Set Cover
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => removeImage(i)}
                      className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center"
                    >
                      <X className="h-3 w-3 text-white" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Upload from device */}
          <div
            onClick={() => fileRef.current?.click()}
            className="border-2 border-dashed border-gray-200 hover:border-gold-400 rounded-xl p-6 flex flex-col items-center gap-2 cursor-pointer transition-colors group"
          >
            {uploading ? (
              <Loader2 className="h-8 w-8 text-gold-500 animate-spin" />
            ) : (
              <UploadCloud className="h-8 w-8 text-gray-300 group-hover:text-gold-400 transition-colors" />
            )}
            <p className="text-sm font-medium text-gray-600">
              {uploading ? 'Uploading…' : 'Click to upload from device'}
            </p>
            <p className="text-xs text-gray-400">PNG, JPG, WEBP — max 5 MB each</p>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleFileUpload}
              disabled={uploading}
            />
          </div>

          {/* Add by URL */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addUrlImage())}
                placeholder="Or paste an image URL and press Add"
                className="pl-9"
              />
            </div>
            <Button type="button" variant="outline" onClick={addUrlImage} disabled={!urlInput.trim()}>
              Add URL
            </Button>
          </div>
          <p className="text-xs text-gray-400">
            First image is the cover. Hover any image to set it as cover or remove it.
          </p>
        </CardContent>
      </Card>

      {/* ── Basic Info ── */}
      <Card>
        <CardHeader><CardTitle>Basic Information</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="name">Product Name *</Label>
            <Input id="name" {...register('name')} placeholder="e.g. Premium Wireless Earbuds" className="mt-1" />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
          </div>
          <div>
            <Label htmlFor="short_description">Short Description</Label>
            <Input id="short_description" {...register('short_description')} placeholder="Brief summary shown in product cards" className="mt-1" />
          </div>
          <div>
            <Label htmlFor="description">Full Description *</Label>
            <Textarea id="description" {...register('description')} rows={5} placeholder="Detailed product description…" className="mt-1" />
            {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label>Category *</Label>
              <Select onValueChange={(v) => setValue('category_id', v)} defaultValue={product?.category_id}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>
                  {parentCategories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                  {childCategories.length > 0 && (
                    <>
                      <div className="px-2 py-1 text-[11px] text-gray-400 font-medium uppercase tracking-wider mt-1">Sub-categories</div>
                      {childCategories.map((c) => (
                        <SelectItem key={c.id} value={c.id} className="pl-4">↳ {c.name}</SelectItem>
                      ))}
                    </>
                  )}
                </SelectContent>
              </Select>
              {errors.category_id && <p className="text-red-500 text-xs mt-1">{errors.category_id.message}</p>}
            </div>
            <div>
              <Label>Condition</Label>
              <Select onValueChange={(v) => setValue('condition', v as 'new' | 'used' | 'refurbished')} defaultValue={product?.condition ?? 'new'}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="new">New</SelectItem>
                  <SelectItem value="used">Used</SelectItem>
                  <SelectItem value="refurbished">Refurbished</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="brand">Brand</Label>
              <Input id="brand" {...register('brand')} placeholder="Brand name" className="mt-1" />
            </div>
            <div>
              <Label htmlFor="sku">SKU</Label>
              <Input id="sku" {...register('sku')} placeholder="e.g. SKU-001" className="mt-1" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── Pricing ── */}
      <Card>
        <CardHeader><CardTitle>Pricing</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="price">Sale Price (AED) *</Label>
              <Input id="price" type="number" step="0.01" min="0" {...register('price')} placeholder="0.00" className="mt-1" />
              {errors.price && <p className="text-red-500 text-xs mt-1">{errors.price.message}</p>}
            </div>
            <div>
              <Label htmlFor="compare_at_price">Original Price (AED)</Label>
              <Input id="compare_at_price" type="number" step="0.01" min="0" {...register('compare_at_price')} placeholder="Crossed-out price" className="mt-1" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── Inventory ── */}
      <Card>
        <CardHeader><CardTitle>Inventory</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-sm">Track Inventory</p>
              <p className="text-xs text-gray-500">Automatically decrease stock on orders</p>
            </div>
            <Switch checked={trackInventory} onCheckedChange={(v) => setValue('track_inventory', v)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="stock_quantity">Stock Quantity *</Label>
              <Input id="stock_quantity" type="number" min="0" {...register('stock_quantity')} placeholder="0" className="mt-1" />
              {errors.stock_quantity && <p className="text-red-500 text-xs mt-1">{errors.stock_quantity.message}</p>}
            </div>
            <div>
              <Label htmlFor="low_stock_threshold">Low Stock Alert At</Label>
              <Input id="low_stock_threshold" type="number" min="0" {...register('low_stock_threshold')} placeholder="10" className="mt-1" />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-sm">Requires Shipping</p>
              <p className="text-xs text-gray-500">Uncheck for digital/downloadable products</p>
            </div>
            <Switch checked={watch('requires_shipping')} onCheckedChange={(v) => setValue('requires_shipping', v)} />
          </div>
        </CardContent>
      </Card>

      {/* ── Publishing ── */}
      <Card>
        <CardHeader><CardTitle>Publishing</CardTitle></CardHeader>
        <CardContent>
          <Label>Visibility</Label>
          <Select
            onValueChange={(v) => setValue('status', v as 'active' | 'draft')}
            defaultValue={product ? (product.status === 'active' ? 'active' : 'draft') : 'active'}
          >
            <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Published — visible to customers immediately</SelectItem>
              <SelectItem value="draft">Draft — hidden from store</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <div className="flex gap-3 justify-end pb-8">
        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
        <Button type="submit" disabled={isSubmitting || uploading}>
          {isSubmitting
            ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving…</>
            : product ? 'Update Product' : 'Publish Product'}
        </Button>
      </div>
    </form>
  )
}
