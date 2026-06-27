'use client'

import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { ArrowRight, Laptop, Shirt, Home, Sparkles, Dumbbell, BookOpen,
  Gamepad2, Car, ShoppingCart, Gem, Package, Tag } from 'lucide-react'
import type { Category } from '@/types'
import type { LucideIcon } from 'lucide-react'

interface CategoryGridProps {
  categories: Category[]
}

const ICON_MAP: Record<string, LucideIcon> = {
  Laptop, Shirt, Home, Sparkles, Dumbbell, BookOpen,
  Gamepad2, Car, ShoppingCart, Gem, Package, Tag,
}

// Add your category images here — filename must match the category slug
// Place images in: public/images/categories/{slug}.png
const LOCAL_IMAGES: Record<string, string> = {
  'electronics':      '/images/categories/electronics.png',
  'fashion':          '/images/categories/category-fashion.png',
  'home-living':      '/images/categories/category-home-living.png',
  'beauty-health':    '/images/categories/category-beauty-health.png',
  'sports-outdoors':  '/images/categories/category-sports-outdoors.png',
  'books-education':  '/images/categories/category-books-education.png',
  'toys-games':       '/images/categories/toys-games.png',
  'automotive':       '/images/categories/automotive.png',
  'food-groceries':   '/images/categories/food-groceries.png',
  'jewelry-watches':  '/images/categories/jewelry-watches.png',
}

const GRADIENTS = [
  'from-white-500 to-blue-700',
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

export default function CategoryGrid({ categories }: CategoryGridProps) {
  if (!categories.length) return null

  return (
    <section className="section-padding bg-gray-50">
      <div className="container max-w-7xl mx-auto">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-gold-500 text-sm font-semibold uppercase tracking-wider mb-2">Browse By</p>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-gray-900">Shop Categories</h2>
          </div>
          <Link href="/categories" className="hidden sm:flex items-center gap-1 text-gold-600 hover:text-gold-700 font-medium text-sm transition-colors">
            All Categories <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {categories.slice(0, 10).map((cat, i) => {
            const IconComponent = cat.icon ? ICON_MAP[cat.icon] : null
            const displayImage  = cat.image_url || LOCAL_IMAGES[cat.slug] || null

            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <Link
                  href={`/products?category=${cat.slug}`}
                  className="group flex flex-col items-center gap-3 p-4 bg-white rounded-2xl border border-gray-100 hover:border-gold-200 hover:shadow-card transition-all duration-300"
                >
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${GRADIENTS[i % GRADIENTS.length]} flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform duration-300 overflow-hidden`}>
                    {displayImage ? (
                      <Image
                        src={displayImage}
                        alt={cat.name}
                        width={64}
                        height={64}
                        className="w-full h-full object-cover"
                      />
                    ) : IconComponent ? (
                      <IconComponent className="h-8 w-8 text-white" />
                    ) : (
                      <span className="text-2xl font-bold text-white">{cat.name[0]}</span>
                    )}
                  </div>
                  <span className="text-sm font-medium text-gray-700 text-center leading-tight group-hover:text-gold-600 transition-colors">
                    {cat.name}
                  </span>
                </Link>
              </motion.div>
            )
          })}
        </div>

        <div className="flex justify-center mt-6 sm:hidden">
          <Link href="/categories" className="flex items-center gap-1 text-gold-600 font-medium text-sm">
            All Categories <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}
