'use client'

import { useState } from 'react'
import Image from 'next/image'
import { ChevronUp, ChevronDown } from 'lucide-react'
import { getImageUrl } from '@/lib/utils'

interface GalleryImage {
  id:         string
  url:        string
  is_primary: boolean
}

export default function ProductImageGallery({
  images,
  productName,
}: {
  images: GalleryImage[]
  productName: string
}) {
  const [active,  setActive]  = useState(
    images.find((i) => i.is_primary)?.url ?? images[0]?.url ?? null
  )
  const [thumbStart, setThumbStart] = useState(0)

  const VISIBLE = 5
  const canScrollUp   = thumbStart > 0
  const canScrollDown = thumbStart + VISIBLE < images.length

  if (!active && images.length === 0) {
    return (
      <div className="aspect-square rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
        <span className="text-gray-400 text-6xl font-bold">{productName[0]}</span>
      </div>
    )
  }

  return (
    <div className="flex gap-3 w-full">

      {/* ── Left: Vertical thumbnail strip ── */}
      {images.length > 1 && (
        <div className="flex flex-col items-center gap-1.5 w-[72px] shrink-0">
          {/* Scroll up */}
          <button
            onClick={() => setThumbStart((s) => Math.max(0, s - 1))}
            disabled={!canScrollUp}
            className="w-8 h-6 flex items-center justify-center text-gray-400 hover:text-gray-700 disabled:opacity-0 transition-colors"
          >
            <ChevronUp className="h-4 w-4" />
          </button>

          {/* Visible thumbnails */}
          <div className="flex flex-col gap-2 flex-1">
            {images.slice(thumbStart, thumbStart + VISIBLE).map((img) => (
              <button
                key={img.id}
                onClick={() => setActive(img.url)}
                className={`relative w-[68px] h-[68px] rounded-xl overflow-hidden border-2 shrink-0 transition-all duration-150 ${
                  active === img.url
                    ? 'border-gold-500 shadow-[0_0_0_1px_#D4AF37]'
                    : 'border-gray-200 hover:border-gold-300 bg-white'
                }`}
              >
                <Image
                  src={getImageUrl(img.url)}
                  alt=""
                  fill
                  className="object-contain p-1"
                  sizes="68px"
                />
              </button>
            ))}
          </div>

          {/* Scroll down */}
          <button
            onClick={() => setThumbStart((s) => Math.min(images.length - VISIBLE, s + 1))}
            disabled={!canScrollDown}
            className="w-8 h-6 flex items-center justify-center text-gray-400 hover:text-gray-700 disabled:opacity-0 transition-colors"
          >
            <ChevronDown className="h-4 w-4" />
          </button>

          {/* Extra count badge */}
          {images.length > VISIBLE && (
            <div className="w-[68px] h-[68px] rounded-xl border-2 border-dashed border-gray-300 flex items-center justify-center bg-gray-50 shrink-0">
              <span className="text-xs font-bold text-gray-400">+{images.length - VISIBLE}</span>
            </div>
          )}
        </div>
      )}

      {/* ── Right: Main image ── */}
      <div className="flex-1 relative aspect-square rounded-2xl overflow-hidden bg-white border border-gray-100 shadow-sm group">
        {active ? (
          <Image
            src={getImageUrl(active)}
            alt={productName}
            fill
            priority
            className="object-contain p-4 transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 1024px) 80vw, 40vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-gray-300 text-7xl font-bold">{productName[0]}</span>
          </div>
        )}
      </div>

    </div>
  )
}
