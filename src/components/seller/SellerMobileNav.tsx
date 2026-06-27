'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Package, Plus, ShoppingBag, BarChart2, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'

const NAV = [
  { label: 'Dashboard',  href: '/seller/dashboard',     icon: LayoutDashboard },
  { label: 'Products',   href: '/seller/products',      icon: Package },
  { label: 'Add',        href: '/seller/products/new',  icon: Plus },
  { label: 'Orders',     href: '/seller/orders',        icon: ShoppingBag },
  { label: 'Analytics',  href: '/seller/analytics',     icon: BarChart2 },
  { label: 'Settings',   href: '/seller/settings',      icon: Settings },
]

export default function SellerMobileNav() {
  const pathname = usePathname()

  return (
    <nav className="lg:hidden sticky top-16 z-30 bg-white border-b border-gray-100 shadow-sm">
      <div className="flex overflow-x-auto scrollbar-hide">
        {NAV.map(({ label, href, icon: Icon }) => {
          const active = pathname === href ||
            (href === '/seller/products' && pathname === '/seller/products') ||
            (href !== '/seller/dashboard' && href !== '/seller/products' && pathname.startsWith(href))
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex flex-col items-center gap-1 px-4 py-3 text-[11px] font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors',
                active
                  ? 'border-gold-500 text-gold-600'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              )}
            >
              <Icon className={cn('h-5 w-5', label === 'Add' && 'p-0.5 rounded-full bg-gold-500 text-white w-6 h-6')} />
              {label}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
