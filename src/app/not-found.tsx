import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-brand-black flex flex-col items-center justify-center text-white px-4">
      <div className="text-center">
        <p className="text-gold-500 font-display text-2xl mb-2">DubaiCart</p>
        <h1 className="text-8xl font-bold text-gold-500 mb-4">404</h1>
        <h2 className="text-2xl font-semibold mb-4">Page Not Found</h2>
        <p className="text-gray-400 mb-8 max-w-md">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Link
          href="/"
          className="btn-gold inline-block"
        >
          Back to Home
        </Link>
      </div>
    </div>
  )
}
