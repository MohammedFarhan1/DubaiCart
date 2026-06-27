import Link from 'next/link'
import { Facebook, Instagram, Twitter, Youtube, MapPin, Phone, Mail } from 'lucide-react'

const LINKS = {
  Shop: [
    { label: 'All Products',  href: '/products' },
    { label: 'Categories',    href: '/categories' },
    { label: 'New Arrivals',  href: '/products?sort=newest' },
    { label: 'Best Sellers',  href: '/products?sort=popular' },
    { label: 'Deals',         href: '/products?sale=true' },
  ],
  Support: [
    { label: 'Help Center',   href: '/help' },
    { label: 'Track Order',   href: '/orders' },
    { label: 'Returns',       href: '/returns' },
    { label: 'Contact Us',    href: '/contact' },
  ],
  Legal: [
    { label: 'Privacy Policy',   href: '/privacy' },
    { label: 'Terms of Service', href: '/terms' },
    { label: 'Cookie Policy',    href: '/cookies' },
    { label: 'Refund Policy',    href: '/refunds' },
  ],
}

const SOCIALS = [
  { Icon: Facebook,  href: '#', label: 'Facebook' },
  { Icon: Instagram, href: '#', label: 'Instagram' },
  { Icon: Twitter,   href: '#', label: 'Twitter' },
  { Icon: Youtube,   href: '#', label: 'YouTube' },
]

const PAYMENT_ICONS = ['Visa', 'Mastercard', 'Apple Pay', 'Cash']

export default function Footer() {
  return (
    <footer className="bg-brand-black text-white">
      {/* Main footer */}
      <div className="container max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-lg bg-gold-gradient flex items-center justify-center">
                <span className="text-brand-black font-bold">D</span>
              </div>
              <span className="font-display font-bold text-2xl">
                Dubai<span className="text-gold-500">Cart</span>
              </span>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed mb-6">
              Your trusted marketplace in Dubai. Shop from verified local sellers with fast UAE delivery,
              secure payments, and premium products.
            </p>

            <div className="space-y-2 mb-6">
              <div className="flex items-center gap-2 text-gray-400 text-sm">
                <MapPin className="h-4 w-4 text-gold-500 shrink-0" />
                Downtown Dubai, UAE
              </div>
              <div className="flex items-center gap-2 text-gray-400 text-sm">
                <Phone className="h-4 w-4 text-gold-500 shrink-0" />
                +971-800-DUBAI
              </div>
              <div className="flex items-center gap-2 text-gray-400 text-sm">
                <Mail className="h-4 w-4 text-gold-500 shrink-0" />
                support@dubaicart.ae
              </div>
            </div>

            <div className="flex items-center gap-3">
              {SOCIALS.map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-9 h-9 rounded-lg bg-white/10 hover:bg-gold-500 hover:text-brand-black flex items-center justify-center transition-all duration-200"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Link groups */}
          {Object.entries(LINKS).map(([group, links]) => (
            <div key={group}>
              <h3 className="font-semibold text-white mb-4">{group}</h3>
              <ul className="space-y-2">
                {links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="text-gray-400 hover:text-gold-400 text-sm transition-colors"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="container max-w-7xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-gray-500 text-sm">
            © {new Date().getFullYear()} DubaiCart. All rights reserved.
          </p>
          <div className="flex items-center gap-2">
            {PAYMENT_ICONS.map((p) => (
              <div
                key={p}
                className="h-7 px-2 bg-white/10 rounded text-xs text-gray-400 flex items-center"
              >
                {p}
              </div>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
