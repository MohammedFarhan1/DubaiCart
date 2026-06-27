'use client'

import { useState, useRef } from 'react'
import Image from 'next/image'
import { Upload, Trash2, CheckCircle, Loader2,
  Laptop, Shirt, Home, Sparkles, Dumbbell, BookOpen,
  Gamepad2, Car, ShoppingCart, Gem, Package, Tag } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { updateCategoryImage } from '@/actions/admin'
import { toast } from 'sonner'
import type { LucideIcon } from 'lucide-react'

interface Category {
  id: string
  name: string
  slug: string
  icon: string | null
  image_url: string | null
  is_featured: boolean
}

interface Props {
  categories: Category[]
}

const ICON_MAP: Record<string, LucideIcon> = {
  Laptop, Shirt, Home, Sparkles, Dumbbell, BookOpen,
  Gamepad2, Car, ShoppingCart, Gem, Package, Tag,
}

const GRADIENTS = [
  'from-blue-500 to-blue-700',
  'from-purple-500 to-purple-700',
  'from-emerald-500 to-emerald-700',
  'from-orange-500 to-orange-700',
  'from-pink-500 to-pink-700',
  'from-cyan-500 to-cyan-700',
  'from-amber-500 to-amber-700',
  'from-red-500 to-red-700',
  'from-indigo-500 to-indigo-700',
  'from-teal-500 to-teal-700',
]

export default function CategoryImageManager({ categories }: Props) {
  const [images, setImages] = useState<Record<string, string | null>>(
    Object.fromEntries((categories ?? []).map((c) => [c.id, c.image_url]))
  )
  const [loading, setLoading] = useState<string | null>(null)
  const fileRefs = useRef<Record<string, HTMLInputElement | null>>({})
  const supabase = createClient()

  const handleFileChange = async (cat: Category, file: File) => {
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File too large. Max 5 MB.')
      return
    }

    setLoading(cat.id)
    try {
      const ext  = file.name.split('.').pop()
      const path = `categories/${cat.slug}-${Date.now()}.${ext}`

      const { error: uploadError } = await supabase.storage
        .from('category-images')
        .upload(path, file, { upsert: true })

      if (uploadError) throw new Error(uploadError.message)

      const { data: { publicUrl } } = supabase.storage
        .from('category-images')
        .getPublicUrl(path)

      const result = await updateCategoryImage(cat.id, publicUrl)
      if (result.error) throw new Error(result.error)

      setImages((prev) => ({ ...prev, [cat.id]: publicUrl }))
      toast.success(`${cat.name} image updated!`)
    } catch (err: any) {
      toast.error(err.message || 'Upload failed')
    } finally {
      setLoading(null)
    }
  }

  const handleRemove = async (cat: Category) => {
    setLoading(cat.id)
    try {
      const result = await updateCategoryImage(cat.id, '')
      if (result.error) throw new Error(result.error)
      setImages((prev) => ({ ...prev, [cat.id]: null }))
      toast.success(`${cat.name} image removed. Icon will show instead.`)
    } catch (err: any) {
      toast.error(err.message || 'Failed to remove image')
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {(categories ?? []).map((cat, i) => {
        const imgUrl      = images[cat.id]
        const isLoading   = loading === cat.id
        const IconComp    = cat.icon ? ICON_MAP[cat.icon] : null
        const gradient    = GRADIENTS[i % GRADIENTS.length]

        return (
          <div
            key={cat.id}
            className="bg-white rounded-2xl border border-gray-100 shadow-card p-5 flex items-center gap-4"
          >
            {/* Preview circle */}
            <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center shrink-0 overflow-hidden`}>
              {imgUrl ? (
                <Image src={imgUrl} alt={cat.name} width={64} height={64} className="w-full h-full object-cover" />
              ) : IconComp ? (
                <IconComp className="h-8 w-8 text-white" />
              ) : (
                <span className="text-2xl font-bold text-white">{cat.name[0]}</span>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-900 truncate">{cat.name}</p>
              <p className="text-xs text-gray-400 mb-3">
                {imgUrl ? (
                  <span className="flex items-center gap-1 text-emerald-600">
                    <CheckCircle className="h-3 w-3" /> Image uploaded
                  </span>
                ) : (
                  <span>Using {cat.icon ? 'icon' : 'initial'}</span>
                )}
              </p>

              <div className="flex gap-2">
                {!imgUrl && (
                  <button
                    onClick={() => fileRefs.current[cat.id]?.click()}
                    disabled={isLoading}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-gold-500 hover:bg-gold-600 text-black text-xs font-semibold rounded-lg transition-colors disabled:opacity-50"
                  >
                    {isLoading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    Upload
                  </button>
                )}

                {imgUrl && (
                  <button
                    onClick={() => handleRemove(cat)}
                    disabled={isLoading}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold rounded-lg transition-colors disabled:opacity-50"
                  >
                    {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                    Remove
                  </button>
                )}
              </div>
            </div>

            {/* Hidden file input */}
            <input
              ref={(el) => { fileRefs.current[cat.id] = el }}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) handleFileChange(cat, file)
                e.target.value = ''
              }}
            />
          </div>
        )
      })}
    </div>
  )
}
