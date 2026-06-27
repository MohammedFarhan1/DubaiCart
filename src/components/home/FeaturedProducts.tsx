'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { motion } from 'framer-motion'
import ProductCard from '@/components/product/ProductCard'
import { Skeleton } from '@/components/ui/skeleton'
import type { ProductActive } from '@/types'

interface FeaturedProductsProps {
  products: ProductActive[]
  title?:   string
  subtitle?: string
  viewAllHref?: string
  loading?: boolean
}

export default function FeaturedProducts({
  products,
  title = 'Featured Products',
  subtitle = 'Handpicked by our team',
  viewAllHref = '/products',
  loading = false,
}: FeaturedProductsProps) {
  return (
    <section className="section-padding">
      <div className="container max-w-7xl mx-auto">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-gold-500 text-sm font-semibold uppercase tracking-wider mb-2">
              {subtitle}
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-gray-900">
              {title}
            </h2>
          </div>
          <Link
            href={viewAllHref}
            className="hidden sm:flex items-center gap-1 text-gold-600 hover:text-gold-700 font-medium text-sm"
          >
            View All <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {loading
            ? Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="rounded-2xl overflow-hidden">
                  <Skeleton className="aspect-square" />
                  <div className="p-4 space-y-2">
                    <Skeleton className="h-3 w-1/2" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-8 w-full mt-2" />
                  </div>
                </div>
              ))
            : products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
        </div>

        <div className="flex justify-center mt-8 sm:hidden">
          <Link href={viewAllHref} className="flex items-center gap-1 text-gold-600 font-medium text-sm">
            View All <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}
