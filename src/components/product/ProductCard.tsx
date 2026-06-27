'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, ShoppingCart, Star, Eye, Package } from 'lucide-react'
import { useCartStore } from '@/store/cartStore'
import { useWishlistStore } from '@/store/wishlistStore'
import { formatCurrency, calculateDiscount, getImageUrl } from '@/lib/utils'
import type { ProductActive } from '@/types'
import { toast } from 'sonner'
import { useState } from 'react'

interface ProductCardProps {
  product: ProductActive
}

export default function ProductCard({ product }: ProductCardProps) {
  const router    = useRouter()
  const addItem   = useCartStore((s) => s.addItem)
  const { toggle, isInList } = useWishlistStore()
  const inWishlist  = isInList(product.id)
  const discount    = calculateDiscount(product.price, product.compare_at_price)
  const outOfStock  = product.stock_quantity === 0
  const imageUrl    = product.primary_image ? getImageUrl(product.primary_image) : null
  const [hovered, setHovered] = useState(false)

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    if (outOfStock) return
    addItem({
      id:           product.id,
      product_id:   product.id,
      variant_id:   null,
      name:         product.name,
      slug:         product.slug,
      image:        product.primary_image,
      price:        product.price,
      variant_name: null,
      quantity:     1,
      stock:        product.stock_quantity,
      seller_name:  product.seller_name,
    })
    toast.success('Added to cart!', { description: product.name })
  }

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    toggle(product.id)
    toast.success(inWishlist ? 'Removed from wishlist' : 'Added to wishlist')
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      className="relative bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-lg transition-shadow duration-300 flex flex-col"
    >
      <Link href={`/products/${product.slug}`} className="flex flex-col flex-1">

        {/* ── Image area ── */}
        <div className="relative bg-gray-50" style={{ paddingBottom: '100%' }}>
          <div className="absolute inset-0">
            {imageUrl ? (
              <Image
                src={imageUrl}
                alt={product.name}
                fill
                className={`object-contain p-3 transition-transform duration-500 ${hovered ? 'scale-105' : 'scale-100'}`}
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Package className="h-14 w-14 text-gray-200" />
              </div>
            )}
          </div>

          {/* Top-left badges */}
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10">
            {discount > 0 && (
              <span className="bg-red-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
                -{discount}%
              </span>
            )}
            {product.is_featured && (
              <span className="bg-amber-400 text-black text-[11px] font-bold px-2 py-0.5 rounded-full">
                Featured
              </span>
            )}
            {outOfStock && (
              <span className="bg-gray-400 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
                Sold Out
              </span>
            )}
          </div>

          {/* Top-right action buttons */}
          <div className="absolute top-2.5 right-2.5 flex flex-col gap-2 z-10">
            <AnimatePresence>
              {hovered && (
                <>
                  <motion.button
                    key="wish"
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 12 }}
                    transition={{ duration: 0.15 }}
                    onClick={handleWishlist}
                    className={`w-9 h-9 rounded-xl shadow-md flex items-center justify-center transition-colors ${
                      inWishlist
                        ? 'bg-red-500 text-white'
                        : 'bg-white text-gray-500 hover:bg-red-50 hover:text-red-500'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${inWishlist ? 'fill-current' : ''}`} />
                  </motion.button>

                  <motion.button
                    key="view"
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 12 }}
                    transition={{ duration: 0.15, delay: 0.05 }}
                    onClick={(e) => { e.preventDefault(); router.push(`/products/${product.slug}`) }}
                    className="w-9 h-9 rounded-xl bg-white shadow-md flex items-center justify-center text-gray-500 hover:bg-gold-50 hover:text-gold-600 transition-colors"
                  >
                    <Eye className="h-4 w-4" />
                  </motion.button>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* ── Info ── */}
        <div className="flex flex-col flex-1 px-4 pt-3 pb-4 gap-1.5">

          {/* Seller name */}
          <p className="text-[11px] text-gray-400 font-medium uppercase tracking-wide truncate">
            {product.seller_name || 'DubaiCart'}
          </p>

          {/* Product name */}
          <h3 className={`text-sm font-semibold leading-snug line-clamp-2 transition-colors duration-200 ${
            hovered ? 'text-gold-600' : 'text-gray-800'
          }`}>
            {product.name}
          </h3>

          {/* Rating */}
          {product.rating > 0 && (
            <div className="flex items-center gap-1">
              <div className="flex items-center gap-0.5">
                {[1,2,3,4,5].map((s) => (
                  <Star
                    key={s}
                    className={`h-3 w-3 ${s <= Math.round(product.rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-200 fill-gray-200'}`}
                  />
                ))}
              </div>
              <span className="text-[11px] text-gray-400">({product.total_reviews})</span>
            </div>
          )}

          {/* Spacer */}
          <div className="flex-1" />

          {/* Price row */}
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-base font-bold text-gray-900">{formatCurrency(product.price)}</span>
            {product.compare_at_price && product.compare_at_price > product.price && (
              <span className="text-xs text-gray-400 line-through">{formatCurrency(product.compare_at_price)}</span>
            )}
          </div>
        </div>
      </Link>

      {/* ── Add to Cart — slides up on hover ── */}
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden px-4 pb-4"
          >
            <button
              onClick={handleAddToCart}
              disabled={outOfStock}
              className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                outOfStock
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-gold-500 hover:bg-gold-600 text-black shadow-sm'
              }`}
            >
              <ShoppingCart className="h-4 w-4" />
              {outOfStock ? 'Out of Stock' : 'Add to Cart'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
