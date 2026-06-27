'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, Package, ShoppingBag, BarChart2, Settings,
  Plus, Store,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const NAV = [
  { label: 'Dashboard',   href: '/seller/dashboard',  icon: LayoutDashboard },
  { label: 'Products',    href: '/seller/products',   icon: Package },
  { label: 'Add Product', href: '/seller/products/new', icon: Plus },
  { label: 'Orders',      href: '/seller/orders',     icon: ShoppingBag },
  { label: 'Analytics',   href: '/seller/analytics',  icon: BarChart2 },
  { label: 'Settings',    href: '/seller/settings',   icon: Settings },
]

export default function SellerSidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-64 shrink-0 hidden lg:block">
      <div className="sticky top-24 bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-br from-brand-black to-gray-800 px-4 py-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gold-gradient flex items-center justify-center">
              <Store className="h-5 w-5 text-brand-black" />
            </div>
            <div>
              <p className="text-white font-semibold">Seller Panel</p>
              <p className="text-gold-400 text-xs">Manage your store</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="p-3 space-y-1">
          {NAV.map(({ label, href, icon: Icon }) => {
            const active =
            pathname === href ||
            (href === '/seller/products' && pathname === '/seller/products') ||
            (href !== '/seller/dashboard' && href !== '/seller/products' && pathname.startsWith(href))
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                  active
                    ? 'bg-gold-500 text-brand-black shadow-gold'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {label}
              </Link>
            )
          })}
        </nav>
      </div>
    </aside>
  )
}
