import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import CartSheet from '@/components/cart/CartSheet'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Package, MapPin, CreditCard, CheckCircle2 } from 'lucide-react'
import { formatCurrency, formatDate, ORDER_STATUS_COLORS, ORDER_STATUS_LABELS, getImageUrl } from '@/lib/utils'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'Order Details' }

interface Props { params: Promise<{ id: string }> }

const TRACKING_STEPS = ['pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered']

export default async function OrderDetailPage({ params }: Props) {
  const { id }   = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login?next=/orders')

  const { data: order } = await supabase
    .from('orders')
    .select('*, items:order_items(*)')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (!order) notFound()

  const currentStep = TRACKING_STEPS.indexOf(order.status)

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gray-50">
        <div className="container max-w-4xl mx-auto px-4 py-8">
          {/* Header */}
          <div className="flex items-start justify-between mb-8">
            <div>
              <Link href="/orders" className="text-sm text-gray-500 hover:text-gold-600 mb-2 block">← My Orders</Link>
              <h1 className="text-2xl font-bold">Order {order.order_number}</h1>
              <p className="text-gray-500 text-sm mt-1">Placed on {formatDate(order.created_at)}</p>
            </div>
            <span className={cn('px-3 py-1 rounded-full text-sm font-semibold', ORDER_STATUS_COLORS[order.status])}>
              {ORDER_STATUS_LABELS[order.status]}
            </span>
          </div>

          {/* Tracking steps */}
          {!['cancelled', 'refunded'].includes(order.status) && (
            <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6">
              <h2 className="font-semibold mb-4">Order Tracking</h2>
              <div className="flex items-center">
                {TRACKING_STEPS.slice(0, -1).map((step, i) => {
                  const done = i <= currentStep
                  return (
                    <div key={step} className="flex items-center flex-1">
                      <div className={cn('flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center', done ? 'bg-gold-500' : 'bg-gray-200')}>
                        {done ? <CheckCircle2 className="h-4 w-4 text-white" /> : <span className="text-xs text-gray-500">{i+1}</span>}
                      </div>
                      <div className="text-xs text-center mt-1 absolute" style={{ marginTop: '2.5rem' }}></div>
                      {i < TRACKING_STEPS.length - 2 && (
                        <div className={cn('flex-1 h-0.5', done ? 'bg-gold-500' : 'bg-gray-200')} />
                      )}
                    </div>
                  )
                })}
              </div>
              <div className="flex justify-between mt-2">
                {TRACKING_STEPS.slice(0, -1).map((step) => (
                  <span key={step} className="text-[10px] text-gray-500 capitalize">{step.replace('_', ' ')}</span>
                ))}
              </div>
            </div>
          )}

          <div className="grid md:grid-cols-3 gap-6">
            {/* Items */}
            <div className="md:col-span-2 space-y-4">
              <div className="bg-white rounded-2xl border border-gray-100 p-5">
                <h2 className="font-semibold mb-4 flex items-center gap-2">
                  <Package className="h-4 w-4 text-gold-500" /> Order Items
                </h2>
                <div className="space-y-4">
                  {order.items?.map((item: any) => (
                    <div key={item.id} className="flex gap-3">
                      <div className="relative h-16 w-16 shrink-0 rounded-xl overflow-hidden bg-gray-100">
                        <Image src={getImageUrl(item.product_image)} alt={item.product_name} fill className="object-cover" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-sm">{item.product_name}</p>
                        {item.variant_name && <p className="text-xs text-gray-500">{item.variant_name}</p>}
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-xs text-gray-500">Qty: {item.quantity}</span>
                          <span className="font-semibold text-sm">{formatCurrency(item.total_price)}</span>
                        </div>
                        {item.tracking_number && (
                          <p className="text-xs text-emerald-600 mt-1">Tracking: {item.tracking_number}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Summary + Address */}
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-gray-100 p-5">
                <h2 className="font-semibold mb-3">Payment Summary</h2>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-gray-600">Subtotal</span><span>{formatCurrency(order.subtotal)}</span></div>
                  <div className="flex justify-between"><span className="text-gray-600">Shipping</span><span>{formatCurrency(order.shipping_amount)}</span></div>
                  <div className="flex justify-between"><span className="text-gray-600">Tax</span><span>{formatCurrency(order.tax_amount)}</span></div>
                  {order.discount_amount > 0 && (
                    <div className="flex justify-between text-emerald-600"><span>Discount</span><span>-{formatCurrency(order.discount_amount)}</span></div>
                  )}
                  <Separator />
                  <div className="flex justify-between font-bold"><span>Total</span><span className="text-gold-600">{formatCurrency(order.total_amount)}</span></div>
                </div>
                <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
                  <CreditCard className="h-3.5 w-3.5" />
                  {order.payment_method?.replace('_', ' ')}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 p-5">
                <h2 className="font-semibold mb-3 flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-gold-500" /> Shipping Address
                </h2>
                <div className="text-sm text-gray-600 space-y-0.5">
                  <p className="font-semibold text-gray-800">{order.shipping_full_name}</p>
                  <p>{order.shipping_address_line1}</p>
                  {order.shipping_address_line2 && <p>{order.shipping_address_line2}</p>}
                  <p>{order.shipping_city}, {order.shipping_emirate}</p>
                  <p>{order.shipping_country}</p>
                  <p>{order.shipping_phone}</p>
                </div>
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
