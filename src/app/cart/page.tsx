'use client'

import Link from 'next/link'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { ShoppingCart, Minus, Plus, Trash2, ArrowRight } from 'lucide-react'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import CartSheet from '@/components/cart/CartSheet'
import EmptyState from '@/components/common/EmptyState'
import { Button } from '@/components/ui/button'
import { useCartStore } from '@/store/cartStore'
import { formatCurrency, getImageUrl } from '@/lib/utils'

export default function CartPage() {
  const { items, removeItem, updateQuantity, totalPrice, clearCart } = useCartStore()

  if (!items.length) {
    return (
      <>
        <Header />
        <main className="min-h-screen bg-gray-50">
          <div className="container max-w-4xl mx-auto px-4 py-16">
            <EmptyState
              icon={ShoppingCart}
              title="Your cart is empty"
              description="Add some amazing products to your cart and they will show up here."
              action={{ label: 'Continue Shopping', href: '/products' }}
            />
          </div>
        </main>
        <Footer />
      </>
    )
  }

  const subtotal = totalPrice()
  const shipping = subtotal >= 200 ? 0 : 15
  const tax      = subtotal * 0.05
  const total    = subtotal + shipping + tax

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gray-50">
        <div className="container max-w-7xl mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-2xl font-bold">Shopping Cart ({items.length})</h1>
            <Button variant="ghost" size="sm" onClick={clearCart} className="text-red-500 hover:text-red-600 hover:bg-red-50">
              Clear Cart
            </Button>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Items */}
            <div className="lg:col-span-2 space-y-4">
              <AnimatePresence initial={false}>
                {items.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    exit={{ opacity: 0, x: -20 }}
                    className="bg-white rounded-2xl p-4 border border-gray-100 flex gap-4"
                  >
                    <div className="relative h-24 w-24 shrink-0 rounded-xl overflow-hidden bg-gray-100">
                      <Image src={getImageUrl(item.image)} alt={item.name} fill className="object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link href={`/products/${item.slug}`} className="font-medium text-gray-800 hover:text-gold-600 transition-colors line-clamp-2">
                        {item.name}
                      </Link>
                      {item.variant_name && <p className="text-sm text-gray-500 mt-0.5">{item.variant_name}</p>}
                      <p className="text-sm text-gray-400 mt-0.5">{item.seller_name}</p>
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                          <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="w-8 h-8 flex items-center justify-center hover:bg-gray-50">
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-8 text-center text-sm">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            disabled={item.quantity >= item.stock}
                            className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 disabled:opacity-40"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-gray-900">{formatCurrency(item.price * item.quantity)}</span>
                          <button onClick={() => removeItem(item.id)} className="text-gray-400 hover:text-red-500 transition-colors">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Summary */}
            <div>
              <div className="bg-white rounded-2xl border border-gray-100 p-6 sticky top-24">
                <h2 className="font-bold text-lg mb-4">Order Summary</h2>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal</span>
                    <span>{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Shipping</span>
                    <span>{shipping === 0 ? <span className="text-emerald-600">Free</span> : formatCurrency(shipping)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">VAT (5%)</span>
                    <span>{formatCurrency(tax)}</span>
                  </div>
                  <div className="border-t pt-3 flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span className="text-gold-600">{formatCurrency(total)}</span>
                  </div>
                </div>
                {subtotal < 200 && (
                  <p className="text-xs text-gray-500 mt-3 bg-gold-50 rounded-lg p-2 text-center">
                    Add {formatCurrency(200 - subtotal)} more for free shipping!
                  </p>
                )}
                <Button asChild className="w-full mt-4" size="lg">
                  <Link href="/checkout">
                    Proceed to Checkout <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="ghost" className="w-full mt-2">
                  <Link href="/products">Continue Shopping</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
      <CartSheet />
    </>
  )
}
