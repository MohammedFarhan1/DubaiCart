import Link from 'next/link'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 pattern-overlay flex flex-col">
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="text-center mb-8">
            <Link href="/" className="inline-flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gold-gradient flex items-center justify-center">
                <span className="text-brand-black font-bold text-lg">D</span>
              </div>
              <span className="font-display font-bold text-2xl text-white">
                Dubai<span className="text-gold-500">Cart</span>
              </span>
            </Link>
            <p className="text-gray-400 text-sm mt-2">Your Trusted Marketplace in Dubai</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}
