import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import CartSheet from '@/components/cart/CartSheet'
import StarRating from '@/components/product/StarRating'
import AddToCartButton from '@/components/product/AddToCartButton'
import ProductImageGallery from '@/components/product/ProductImageGallery'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { formatCurrency, calculateDiscount, formatDate } from '@/lib/utils'
import {
  Shield, Truck, RotateCcw, ChevronRight,
  Package, Tag, MapPin, CheckCircle,
} from 'lucide-react'

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const supabase = await createClient()
  const { data } = await supabase.from('products').select('name, meta_title, meta_description').eq('slug', slug).single()
  return {
    title:       data?.meta_title ?? data?.name ?? 'Product',
    description: data?.meta_description ?? undefined,
  }
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: product } = await supabase
    .from('products')
    .select(`
      *,
      category:categories(id, name, slug),
      seller:sellers(id, business_name, slug, logo_url, rating, total_reviews, emirate, status)
    `)
    .eq('slug', slug)
    .eq('status', 'active')
    .single()

  if (!product) notFound()

  const [imagesRes, variantsRes, reviewsRes] = await Promise.all([
    supabase.from('product_images').select('*').eq('product_id', product.id).order('sort_order'),
    supabase.from('product_variants').select('*').eq('product_id', product.id).eq('is_active', true),
    supabase
      .from('reviews')
      .select('*, user:profiles(full_name, avatar_url)')
      .eq('product_id', product.id)
      .eq('is_approved', true)
      .order('created_at', { ascending: false })
      .limit(10),
  ])

  const images   = imagesRes.data ?? []
  const variants = variantsRes.data ?? []
  const reviews  = reviewsRes.data ?? []
  const discount = calculateDiscount(product.price, product.compare_at_price)

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gray-50">
        <div className="container max-w-7xl mx-auto px-4 py-6">

          {/* Breadcrumb */}
          <nav className="flex items-center gap-1 text-sm text-gray-500 mb-6">
            <Link href="/" className="hover:text-gold-600 transition-colors">Home</Link>
            <ChevronRight className="h-3.5 w-3.5 shrink-0" />
            <Link href="/products" className="hover:text-gold-600 transition-colors">Products</Link>
            {product.category && (
              <>
                <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                <Link href={`/products?category=${(product.category as any).slug}`} className="hover:text-gold-600 transition-colors">
                  {(product.category as any).name}
                </Link>
              </>
            )}
            <ChevronRight className="h-3.5 w-3.5 shrink-0" />
            <span className="text-gray-800 font-medium truncate max-w-[200px]">{product.name}</span>
          </nav>

          {/* Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">

            {/* ── Left: Image Gallery ── */}
            <div>
              <ProductImageGallery images={images as any} productName={product.name} />
            </div>

            {/* ── Right: Product Info ── */}
            <div className="lg:sticky lg:top-24 self-start space-y-5">

              {/* Brand & Category badges */}
              <div className="flex items-center gap-2 flex-wrap">
                {product.brand && (
                  <span className="text-xs font-semibold text-gold-600 uppercase tracking-wider bg-gold-50 px-2.5 py-1 rounded-full">
                    {product.brand}
                  </span>
                )}
                {product.category && (
                  <Link href={`/products?category=${(product.category as any).slug}`}>
                    <span className="text-xs text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full hover:bg-gray-200 transition-colors">
                      {(product.category as any).name}
                    </span>
                  </Link>
                )}
                {product.condition !== 'new' && (
                  <Badge variant="secondary" className="capitalize">{product.condition}</Badge>
                )}
              </div>

              {/* Product Name */}
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 leading-tight">
                {product.name}
              </h1>

              {/* Rating row */}
              {product.rating > 0 && (
                <div className="flex items-center gap-3">
                  <StarRating rating={product.rating} size="md" />
                  <span className="font-semibold text-gray-800">{product.rating.toFixed(1)}</span>
                  <span className="text-gray-400 text-sm">({product.total_reviews} reviews)</span>
                  <Separator orientation="vertical" className="h-4" />
                  <span className="text-sm text-gray-500">{product.total_sales} sold</span>
                </div>
              )}

              {/* Price block */}
              <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                <div className="flex items-baseline gap-3 mb-1">
                  <span className="text-3xl font-bold text-gray-900">{formatCurrency(product.price)}</span>
                  {product.compare_at_price && product.compare_at_price > product.price && (
                    <span className="text-lg text-gray-400 line-through">{formatCurrency(product.compare_at_price)}</span>
                  )}
                </div>
                {discount > 0 && (
                  <div className="flex items-center gap-2">
                    <Badge className="bg-red-500 text-white border-0">-{discount}% OFF</Badge>
                    <span className="text-emerald-600 font-medium text-sm">
                      You save {formatCurrency((product.compare_at_price ?? 0) - product.price)}
                    </span>
                  </div>
                )}
                <p className="text-xs text-gray-400 mt-2">Price includes 5% VAT</p>
              </div>

              {/* Short description */}
              {product.short_description && (
                <p className="text-gray-600 leading-relaxed text-sm">{product.short_description}</p>
              )}

              {/* Stock status */}
              <div className="flex items-center gap-2">
                {product.stock_quantity > 10 ? (
                  <>
                    <CheckCircle className="h-4 w-4 text-emerald-500" />
                    <span className="text-sm font-medium text-emerald-700">In Stock</span>
                  </>
                ) : product.stock_quantity > 0 ? (
                  <>
                    <CheckCircle className="h-4 w-4 text-amber-500" />
                    <span className="text-sm font-medium text-amber-700">Only {product.stock_quantity} left!</span>
                  </>
                ) : (
                  <>
                    <span className="h-4 w-4 rounded-full bg-gray-300 inline-block" />
                    <span className="text-sm font-medium text-gray-500">Out of Stock</span>
                  </>
                )}
                {product.sku && (
                  <>
                    <Separator orientation="vertical" className="h-4" />
                    <span className="text-xs text-gray-400">SKU: {product.sku}</span>
                  </>
                )}
              </div>

              {/* Add to cart */}
              <AddToCartButton product={product as any} variants={variants as any} />

              {/* Trust badges */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { icon: Truck,     label: 'Free Delivery',  sub: 'Orders over AED 200' },
                  { icon: Shield,    label: 'Secure Payment', sub: 'SSL Encrypted' },
                  { icon: RotateCcw, label: 'Easy Returns',   sub: '14-day policy' },
                ].map(({ icon: Icon, label, sub }) => (
                  <div key={label} className="flex flex-col items-center gap-1.5 p-3 bg-white border border-gray-100 rounded-xl text-center shadow-sm">
                    <Icon className="h-5 w-5 text-gold-500" />
                    <span className="text-[11px] font-semibold text-gray-800 leading-tight">{label}</span>
                    <span className="text-[10px] text-gray-400">{sub}</span>
                  </div>
                ))}
              </div>

              {/* Seller info */}
              {product.seller && (
                <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gold-50 flex items-center justify-center">
                      <Package className="h-5 w-5 text-gold-500" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{(product.seller as any).business_name}</p>
                      {(product.seller as any).emirate && (
                        <p className="text-xs text-gray-400 flex items-center gap-1">
                          <MapPin className="h-3 w-3" />{(product.seller as any).emirate}
                        </p>
                      )}
                    </div>
                  </div>
                  <Badge variant="success" className="text-[10px]">Verified</Badge>
                </div>
              )}
            </div>
          </div>

          {/* ── Description & Reviews ── */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* Description */}
            <div className="lg:col-span-2 space-y-8">
              {product.description && (
                <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                  <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Tag className="h-5 w-5 text-gold-500" /> Product Description
                  </h2>
                  <div className="text-gray-600 leading-relaxed whitespace-pre-line text-sm">
                    {product.description}
                  </div>
                </div>
              )}

              {/* Reviews */}
              {reviews.length > 0 && (
                <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                  <h2 className="text-lg font-bold text-gray-900 mb-6">
                    Customer Reviews ({reviews.length})
                  </h2>
                  <div className="space-y-4">
                    {reviews.map((review) => (
                      <div key={review.id} className="border-b border-gray-50 pb-4 last:border-0 last:pb-0">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-600">
                              {(review.user as any)?.full_name?.[0] ?? 'U'}
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-800">{(review.user as any)?.full_name ?? 'Customer'}</p>
                              <StarRating rating={review.rating} size="sm" />
                            </div>
                          </div>
                          <span className="text-xs text-gray-400">{formatDate(review.created_at)}</span>
                        </div>
                        {review.title && <p className="font-semibold text-sm text-gray-800 mb-1">{review.title}</p>}
                        {review.comment && <p className="text-gray-600 text-sm leading-relaxed">{review.comment}</p>}
                        {review.is_verified_purchase && (
                          <Badge variant="success" className="mt-2 text-[10px]">Verified Purchase</Badge>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Product details sidebar */}
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                <h3 className="font-bold text-gray-900 mb-4">Product Details</h3>
                <dl className="space-y-3">
                  {[
                    { label: 'Brand',     value: product.brand },
                    { label: 'Condition', value: product.condition },
                    { label: 'SKU',       value: product.sku },
                    { label: 'Category',  value: (product.category as any)?.name },
                  ].filter((d) => d.value).map(({ label, value }) => (
                    <div key={label} className="flex justify-between items-center text-sm border-b border-gray-50 pb-3 last:border-0 last:pb-0">
                      <dt className="text-gray-500">{label}</dt>
                      <dd className="font-medium text-gray-800 capitalize">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>

        </div>
      </main>
      <Footer />
      <CartSheet />
    </>
  )
}
