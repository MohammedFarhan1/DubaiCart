'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, ShoppingBag, Star, Shield, Truck } from 'lucide-react'
import { Button } from '@/components/ui/button'

const SLIDES = [
  {
    title:      'Luxury Redefined',
    subtitle:   "Shop Dubai's Premium Marketplace",
    cta:        'Explore Collection',
    href:       '/products',
    badge:      'New Season Arrivals',
    stat:       '500K+ Products',
    image:      '/images/hero-section-slides/hero-luxury.png',      // ✅ your image
    overlay:    'from-gray-900/80 via-gray-900/50 to-transparent',
  },
  {
    title:      'Top Electronics',
    subtitle:   'Latest Tech at Unbeatable Prices',
    cta:        'Shop Electronics',
    href:       '/products?category=electronics',
    badge:      'Up to 40% Off',
    stat:       '50K+ Devices',
    image:      '/images/hero-section-slides/hero-electronics.png',   // add '/images/hero-electronics.png' when ready
    overlay:    'from-gray-900/80 via-gray-900/50 to-transparent',
  },
  {
    title:      'Fashion Forward',
    subtitle:   'Curated Style from Global Brands',
    cta:        'Browse Fashion',
    href:       '/products?category=fashion',
    badge:      'New Arrivals Daily',
    stat:       '200+ Brands',
    image:      '/images/hero-section-slides/hero-fashion.png',   // add '/images/hero-fashion.png' when ready
    overlay:    'from-gray-900/80 via-gray-900/50 to-transparent',
  },
]

const BADGES = [
  { icon: Truck,  label: 'Free Delivery above AED 200' },
  { icon: Shield, label: '100% Secure Payments' },
  { icon: Star,   label: 'Verified Sellers Only' },
]

export default function HeroSection() {
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => setCurrent((c) => (c + 1) % SLIDES.length), 5000)
    return () => clearInterval(timer)
  }, [])

  const slide = SLIDES[current]

  return (
    <section className="relative overflow-hidden">
      <div className="relative min-h-[85vh] flex items-center">

        {/* ── Background ── */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`bg-${current}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="absolute inset-0"
          >
            {slide.image ? (
              <>
                <Image
                  src={slide.image}
                  alt={slide.title}
                  fill
                  priority
                  className="object-cover object-center"
                  sizes="100vw"
                />
                {/* Gradient overlay so text stays readable */}
                <div className={`absolute inset-0 bg-gradient-to-r ${slide.overlay}`} />
              </>
            ) : (
              <div className={`absolute inset-0 bg-gradient-to-br ${(slide as any).fallbackBg} pattern-overlay`} />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Gold accent lines */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-1/4 w-px h-full bg-gold-500/10" />
          <div className="absolute top-0 left-2/4 w-px h-full bg-gold-500/10" />
          <div className="absolute top-0 left-3/4 w-px h-full bg-gold-500/10" />
          <div className="absolute top-1/4 left-0 w-full h-px bg-gold-500/5" />
          <div className="absolute top-3/4 left-0 w-full h-px bg-gold-500/5" />
        </div>

        {/* ── Slide content ── */}
        <div className="container max-w-7xl mx-auto px-4 relative z-10">
          <div className="max-w-3xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={current}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                transition={{ duration: 0.5 }}
              >
                {/* Badge pill */}
                <div className="inline-flex items-center gap-2 bg-gold-500/10 border border-gold-500/30 rounded-full px-4 py-1.5 mb-6 backdrop-blur-sm">
                  <ShoppingBag className="h-3.5 w-3.5 text-gold-400" />
                  <span className="text-gold-400 text-sm font-medium">{slide.badge}</span>
                </div>

                {/* Headline */}
                <h1 className="font-display text-5xl md:text-7xl font-bold text-white mb-4 leading-tight">
                  {slide.title.split(' ').map((word, i) => (
                    <span key={i}>
                      {i === 0
                        ? <span className="text-gold-gradient">{word} </span>
                        : `${word} `}
                    </span>
                  ))}
                </h1>

                <p className="text-gray-200 text-lg md:text-xl mb-8 max-w-lg">
                  {slide.subtitle}
                </p>

                <Button asChild size="xl">
                  <Link href={slide.href}>
                    {slide.cta} <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>

                {/* Social proof */}
                <div className="flex items-center gap-4 mt-10">
                  <div className="flex -space-x-2">
                    {[1,2,3,4].map((n) => (
                      <div key={n} className="w-8 h-8 rounded-full bg-gold-gradient border-2 border-gray-800 flex items-center justify-center text-xs font-bold text-brand-black">
                        {n}K
                      </div>
                    ))}
                  </div>
                  <div>
                    <div className="flex items-center gap-1">
                      {[1,2,3,4,5].map((s) => (
                        <Star key={s} className="h-3 w-3 fill-gold-500 text-gold-500" />
                      ))}
                    </div>
                    <p className="text-xs text-gray-300">{slide.stat} from verified sellers</p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Slide dots */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === current ? 'w-8 bg-gold-500' : 'w-1.5 bg-white/30 hover:bg-white/50'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Trust badges bar */}
      <div className="bg-brand-black border-t border-white/5">
        <div className="container max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-3 divide-x divide-white/10">
            {BADGES.map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-3 py-4 px-6 first:pl-0 last:pr-0">
                <div className="w-8 h-8 rounded-lg bg-gold-500/10 flex items-center justify-center shrink-0">
                  <Icon className="h-4 w-4 text-gold-500" />
                </div>
                <span className="text-xs text-gray-400 leading-snug">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
