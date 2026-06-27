'use client'

import { useState } from 'react'
import { ShoppingCart, Heart, Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCartStore } from '@/store/cartStore'
import { useWishlistStore } from '@/store/wishlistStore'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import type { Product, ProductVariant } from '@/types'

interface AddToCartButtonProps {
  product:  Product
  variants: ProductVariant[]
}

export default function AddToCartButton({ product, variants }: AddToCartButtonProps) {
  const [qty,        setQty]        = useState(1)
  const [variantId,  setVariantId]  = useState<string | null>(null)
  const addItem      = useCartStore((s) => s.addItem)
  const { toggle, isInList } = useWishlistStore()
  const inWishlist   = isInList(product.id)
  const outOfStock   = product.stock_quantity === 0

  const selectedVariant = variants.find((v) => v.id === variantId)
  const finalPrice = product.price + (selectedVariant?.price_modifier ?? 0)

  const handleAddToCart = () => {
    if (outOfStock) return
    addItem({
      id:           variantId ? `${product.id}-${variantId}` : product.id,
      product_id:   product.id,
      variant_id:   variantId,
      name:         product.name,
      slug:         product.slug,
      image:        null,
      price:        finalPrice,
      variant_name: selectedVariant ? `${selectedVariant.name}: ${selectedVariant.value}` : null,
      quantity:     qty,
      stock:        selectedVariant?.stock_quantity ?? product.stock_quantity,
      seller_name:  '',
    })
    toast.success(`Added ${qty}× to cart`)
  }

  // Group variants by type
  const variantGroups = variants.reduce<Record<string, ProductVariant[]>>((acc, v) => {
    if (!acc[v.type]) acc[v.type] = []
    acc[v.type].push(v)
    return acc
  }, {})

  return (
    <div className="space-y-4">
      {/* Variant selectors */}
      {Object.entries(variantGroups).map(([type, options]) => (
        <div key={type}>
          <p className="text-sm font-medium text-gray-700 mb-2 capitalize">{type}</p>
          <div className="flex flex-wrap gap-2">
            {options.map((v) => (
              <button
                key={v.id}
                onClick={() => setVariantId(v.id === variantId ? null : v.id)}
                className={cn(
                  'px-3 py-1.5 text-sm rounded-lg border-2 transition-all',
                  v.id === variantId
                    ? 'border-gold-500 bg-gold-50 text-gold-700 font-medium'
                    : 'border-gray-200 text-gray-700 hover:border-gray-300',
                  v.stock_quantity === 0 && 'opacity-40 cursor-not-allowed line-through'
                )}
                disabled={v.stock_quantity === 0}
              >
                {v.value}
                {v.price_modifier !== 0 && (
                  <span className="ml-1 text-xs text-gray-400">
                    {v.price_modifier > 0 ? '+' : ''}{v.price_modifier} AED
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      ))}

      {/* Quantity */}
      <div>
        <p className="text-sm font-medium text-gray-700 mb-2">Quantity</p>
        <div className="flex items-center gap-3">
          <div className="flex items-center border-2 border-gray-200 rounded-xl overflow-hidden">
            <button
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 transition-colors"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-10 text-center font-semibold">{qty}</span>
            <button
              onClick={() => setQty((q) => Math.min(product.stock_quantity, q + 1))}
              disabled={qty >= product.stock_quantity}
              className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 transition-colors disabled:opacity-40"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <span className="text-sm text-gray-500">
            {product.stock_quantity} available
          </span>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex gap-3">
        <Button
          className="flex-1"
          size="lg"
          onClick={handleAddToCart}
          disabled={outOfStock}
        >
          <ShoppingCart className="mr-2 h-5 w-5" />
          {outOfStock ? 'Out of Stock' : 'Add to Cart'}
        </Button>
        <Button
          variant="outline"
          size="lg"
          onClick={() => { toggle(product.id); toast.success(inWishlist ? 'Removed from wishlist' : 'Added to wishlist') }}
          className={cn('px-4', inWishlist && 'border-red-200 text-red-500 hover:bg-red-50')}
        >
          <Heart className={cn('h-5 w-5', inWishlist && 'fill-current')} />
        </Button>
      </div>
    </div>
  )
}
