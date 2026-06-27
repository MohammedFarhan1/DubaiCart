'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ShoppingCart, Heart, User, Search, Menu, X,
  LogOut, Package, Settings, LayoutDashboard, ChevronDown,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAuth } from '@/hooks/useAuth'
import { useCartStore } from '@/store/cartStore'
import { useWishlistStore } from '@/store/wishlistStore'
import { getInitials } from '@/lib/utils'

const CATEGORIES = [
  { label: 'All Products',  href: '/products' },
  { label: 'Electronics',   href: '/products?category=electronics' },
  { label: 'Fashion',       href: '/products?category=fashion' },
  { label: 'Home & Living', href: '/products?category=home-living' },
  { label: 'Beauty',        href: '/products?category=beauty-health' },
  { label: 'Sports',        href: '/products?category=sports-outdoors' },
  { label: 'Jewelry',       href: '/products?category=jewelry-watches' },
]

export default function Header() {
  const router      = useRouter()
  const { user, profile, signOut } = useAuth()
  const totalItems  = useCartStore((s) => s.totalItems)
  const toggleCart  = useCartStore((s) => s.toggleCart)
  const wishlistIds = useWishlistStore((s) => s.productIds)

  const [scrolled,    setScrolled]    = useState(false)
  const [search,      setSearch]      = useState('')
  const [mobileOpen,  setMobileOpen]  = useState(false)
  const [searchOpen,  setSearchOpen]  = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close mobile menu on route change
  useEffect(() => { setMobileOpen(false) }, [router])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (search.trim()) {
      router.push(`/products?search=${encodeURIComponent(search.trim())}`)
      setSearch('')
      setSearchOpen(false)
      setMobileOpen(false)
    }
  }

  return (
    <>
      <header className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled ? 'bg-white/98 backdrop-blur-lg shadow-md' : 'bg-white'
      } border-b border-gray-100`}>

        {/* ── Main Row ── */}
        <div className="container max-w-7xl mx-auto px-4">
          <div className="flex items-center gap-3 h-16">

            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 shrink-0 mr-2">
              <div className="w-10 h-10 rounded-xl border-2 border-gold-400 shadow-[0_0_8px_2px_rgba(212,175,55,0.3)] overflow-hidden flex items-center justify-center bg-white">
                <Image
                  src="/logo.png"
                  alt="DubaiCart"
                  width={36}
                  height={36}
                  className="object-contain"
                  priority
                />
              </div>
              <span className="font-display font-bold text-lg text-brand-black">
                Dubai<span className="text-gold-500">Cart</span>
              </span>
            </Link>

            {/* Desktop Search */}
            <form onSubmit={handleSearch} className="hidden md:flex flex-1">
              <div className="relative w-full group">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 group-focus-within:text-gold-500 transition-colors" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search products, brands, categories…"
                  className="w-full pl-10 pr-4 h-10 rounded-xl border border-gray-200 bg-gray-50 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-gold-400 focus:bg-white transition-all"
                />
              </div>
            </form>

            {/* Spacer on mobile */}
            <div className="flex-1 md:hidden" />

            {/* Action Icons */}
            <div className="flex items-center gap-0.5 shrink-0">

              {/* Mobile Search Toggle */}
              <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setSearchOpen((v) => !v)}>
                <Search className="h-5 w-5" />
              </Button>

              {/* Wishlist */}
              <Link href="/wishlist">
                <Button variant="ghost" size="icon" className="relative">
                  <Heart className="h-5 w-5" />
                  {wishlistIds.length > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center font-bold">
                      {wishlistIds.length > 9 ? '9+' : wishlistIds.length}
                    </span>
                  )}
                </Button>
              </Link>

              {/* Cart */}
              <Button variant="ghost" size="icon" className="relative" onClick={toggleCart}>
                <ShoppingCart className="h-5 w-5" />
                {totalItems() > 0 && (
                  <motion.span
                    key={totalItems()}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-gold-500 text-brand-black text-[10px] flex items-center justify-center font-bold"
                  >
                    {totalItems() > 9 ? '9+' : totalItems()}
                  </motion.span>
                )}
              </Button>

              {/* User */}
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="flex items-center gap-1.5 px-2">
                      <Avatar className="h-7 w-7">
                        <AvatarImage src={profile?.avatar_url ?? ''} />
                        <AvatarFallback className="text-xs bg-gold-100 text-gold-700 font-bold">
                          {getInitials(profile?.full_name)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="hidden lg:block text-sm font-medium max-w-[100px] truncate">
                        {profile?.full_name?.split(' ')[0] ?? 'Account'}
                      </span>
                      <ChevronDown className="hidden lg:block h-3 w-3 text-gray-400" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 shadow-xl">
                    <DropdownMenuLabel>
                      <p className="font-semibold text-sm">{profile?.full_name || 'My Account'}</p>
                      <p className="text-xs text-gray-400 font-normal truncate">{profile?.email}</p>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => router.push('/profile')}>
                      <User className="mr-2 h-4 w-4 text-gray-500" /> Profile
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => router.push('/orders')}>
                      <Package className="mr-2 h-4 w-4 text-gray-500" /> My Orders
                    </DropdownMenuItem>
                    {(profile?.role === 'seller' || profile?.role === 'admin') && (
                      <DropdownMenuItem onClick={() => router.push('/seller/dashboard')}>
                        <LayoutDashboard className="mr-2 h-4 w-4 text-gold-500" /> Seller Dashboard
                      </DropdownMenuItem>
                    )}
                    {profile?.role === 'admin' && (
                      <DropdownMenuItem onClick={() => router.push('/admin/dashboard')}>
                        <Settings className="mr-2 h-4 w-4 text-blue-500" /> Admin Panel
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={signOut} className="text-red-600 focus:text-red-600 focus:bg-red-50">
                      <LogOut className="mr-2 h-4 w-4" /> Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="hidden md:flex items-center gap-2 ml-1">
                  <Button variant="ghost" size="sm" onClick={() => router.push('/login')}>Sign In</Button>
                  <Button size="sm" className="btn-gold" onClick={() => router.push('/signup')}>Join Free</Button>
                </div>
              )}

              {/* Mobile menu toggle */}
              <Button variant="ghost" size="icon" className="md:hidden ml-1" onClick={() => setMobileOpen((v) => !v)}>
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </div>
          </div>

          {/* ── Mobile Search Bar ── */}
          <AnimatePresence>
            {searchOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="md:hidden overflow-hidden pb-3"
              >
                <form onSubmit={handleSearch} className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    autoFocus
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search products…"
                    className="w-full pl-10 pr-4 h-10 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-gold-400 focus:bg-white"
                  />
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── Category Nav — Desktop ── */}
          <nav className="hidden md:flex items-center justify-center gap-1 pb-2.5 overflow-x-auto scrollbar-hide">
            {CATEGORIES.map((c) => (
              <Link
                key={c.href}
                href={c.href}
                className="shrink-0 text-[13px] font-medium text-gray-600 hover:text-gold-600 hover:bg-gold-50 px-3 py-1.5 rounded-lg transition-all duration-150"
              >
                {c.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* ── Mobile Menu ── */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden border-t border-gray-100 bg-white overflow-hidden"
            >
              <div className="container px-4 py-4 flex flex-col gap-1">
                {/* Category links */}
                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider px-2 mb-1">Browse</p>
                {CATEGORIES.map((c) => (
                  <Link
                    key={c.href}
                    href={c.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-gold-600 hover:bg-gold-50 px-3 py-2.5 rounded-xl transition-colors"
                  >
                    {c.label}
                  </Link>
                ))}

                <div className="border-t border-gray-100 my-2" />

                {user ? (
                  <>
                    <Link href="/profile"    onClick={() => setMobileOpen(false)} className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-gold-600 px-3 py-2.5 rounded-xl hover:bg-gold-50 transition-colors">
                      <User className="h-4 w-4" /> Profile
                    </Link>
                    <Link href="/orders"     onClick={() => setMobileOpen(false)} className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-gold-600 px-3 py-2.5 rounded-xl hover:bg-gold-50 transition-colors">
                      <Package className="h-4 w-4" /> My Orders
                    </Link>
                    {(profile?.role === 'seller' || profile?.role === 'admin') && (
                      <Link href="/seller/dashboard" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 text-sm font-medium text-gold-700 hover:text-gold-600 px-3 py-2.5 rounded-xl hover:bg-gold-50 transition-colors">
                        <LayoutDashboard className="h-4 w-4" /> Seller Dashboard
                      </Link>
                    )}
                    {profile?.role === 'admin' && (
                      <Link href="/admin/dashboard" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 text-sm font-medium text-blue-700 px-3 py-2.5 rounded-xl hover:bg-blue-50 transition-colors">
                        <Settings className="h-4 w-4" /> Admin Panel
                      </Link>
                    )}
                    <button
                      onClick={() => { signOut(); setMobileOpen(false) }}
                      className="flex items-center gap-2 text-sm font-medium text-red-600 px-3 py-2.5 rounded-xl hover:bg-red-50 transition-colors w-full text-left"
                    >
                      <LogOut className="h-4 w-4" /> Sign Out
                    </button>
                  </>
                ) : (
                  <div className="flex gap-2 pt-1">
                    <Button variant="outline" className="flex-1" onClick={() => { router.push('/login'); setMobileOpen(false) }}>Sign In</Button>
                    <Button className="flex-1 btn-gold" onClick={() => { router.push('/signup'); setMobileOpen(false) }}>Join Free</Button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Spacer — header height: 64px top row + ~36px category nav */}
      <div className="h-[100px]" />
    </>
  )
}
