'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, Users, Package, ShoppingBag,
  BarChart2, Settings, Shield, Store, Grid3X3,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const NAV = [
  { label: 'Dashboard',  href: '/admin/dashboard',  icon: LayoutDashboard },
  { label: 'Sellers',    href: '/admin/sellers',    icon: Store },
  { label: 'Customers',  href: '/admin/users',      icon: Users },
  { label: 'Products',   href: '/admin/products',   icon: Package },
  { label: 'Categories', href: '/admin/categories', icon: Grid3X3 },
  { label: 'Orders',     href: '/admin/orders',     icon: ShoppingBag },
  { label: 'Reports',    href: '/admin/reports',    icon: BarChart2 },
  { label: 'Settings',   href: '/admin/settings',   icon: Settings },
]

export default function AdminSidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-64 shrink-0 hidden lg:block">
      <div className="sticky top-24 bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
        <div className="bg-gradient-to-br from-brand-black to-gray-800 px-4 py-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gold-gradient flex items-center justify-center">
              <Shield className="h-5 w-5 text-brand-black" />
            </div>
            <div>
              <p className="text-white font-semibold">Admin Panel</p>
              <p className="text-gold-400 text-xs">DubaiCart Control</p>
            </div>
          </div>
        </div>

        <nav className="p-3 space-y-1">
          {NAV.map(({ label, href, icon: Icon }) => {
            const active = pathname === href || (href !== '/admin/dashboard' && pathname.startsWith(href))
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
