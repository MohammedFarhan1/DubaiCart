'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Loader2, CreditCard, Truck, Smartphone, Building2, DollarSign } from 'lucide-react'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { checkoutSchema, type CheckoutFormData } from '@/lib/validations/checkout'
import { useCartStore } from '@/store/cartStore'
import { useAuth } from '@/hooks/useAuth'
import { createClient } from '@/lib/supabase/client'
import { formatCurrency, UAE_EMIRATES } from '@/lib/utils'
import { cn } from '@/lib/utils'

const PAYMENT_METHODS = [
  { id: 'card',              label: 'Credit / Debit Card',  icon: CreditCard },
  { id: 'cash_on_delivery',  label: 'Cash on Delivery',     icon: DollarSign },
  { id: 'apple_pay',         label: 'Apple Pay',            icon: Smartphone },
  { id: 'bank_transfer',     label: 'Bank Transfer',        icon: Building2 },
]

export default function CheckoutPage() {
  const router   = useRouter()
  const supabase = createClient()
  const { user, profile } = useAuth()
  const { items, totalPrice, clearCart } = useCartStore()
  const [paymentMethod, setPaymentMethod] = useState<string>('cash_on_delivery')

  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      payment_method: 'cash_on_delivery',
      notes: '',
    },
  })

  const subtotal = totalPrice()
  const shipping = subtotal >= 200 ? 0 : 15
  const tax      = Math.round(subtotal * 0.05 * 100) / 100
  const total    = subtotal + shipping + tax

  const onSubmit = async (data: CheckoutFormData) => {
    if (!user) { router.push('/login?next=/checkout'); return }
    if (!items.length) { toast.error('Your cart is empty'); return }

    try {
      // Create order
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id:               user.id,
          status:                'pending',
          payment_status:        'pending',
          payment_method:        data.payment_method,
          subtotal,
          tax_amount:            tax,
          shipping_amount:       shipping,
          discount_amount:       0,
          total_amount:          total,
          currency:              'AED',
          shipping_full_name:    data.address?.full_name ?? profile?.full_name ?? '',
          shipping_phone:        data.address?.phone ?? profile?.phone ?? '',
          shipping_address_line1: data.address?.address_line1 ?? '',
          shipping_city:         data.address?.city ?? '',
          shipping_emirate:      data.address?.emirate ?? '',
          shipping_country:      'UAE',
          notes:                 data.notes,
        })
        .select()
        .single()

      if (orderError || !order) throw orderError

      // Create order items
      const orderItems = items.map((item) => ({
        order_id:       order.id,
        product_id:     item.product_id,
        seller_id:      '', // would be fetched from product
        product_name:   item.name,
        product_image:  item.image,
        variant_name:   item.variant_name,
        quantity:       item.quantity,
        unit_price:     item.price,
        tax_amount:     Math.round(item.price * item.quantity * 0.05 * 100) / 100,
        total_price:    item.price * item.quantity,
        status:         'pending' as const,
      }))

      await supabase.from('order_items').insert(orderItems)

      clearCart()
      toast.success('Order placed successfully!')
      router.push(`/orders/${order.id}`)
    } catch {
      toast.error('Failed to place order. Please try again.')
    }
  }

  if (!items.length) {
    return (
      <>
        <Header />
        <main className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-500 mb-4">Your cart is empty</p>
            <Button onClick={() => router.push('/products')}>Shop Now</Button>
          </div>
        </main>
        <Footer />
      </>
    )
  }

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gray-50">
        <div className="container max-w-6xl mx-auto px-4 py-8">
          <h1 className="text-2xl font-bold mb-8">Checkout</h1>

          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Left */}
              <div className="lg:col-span-2 space-y-6">
                {/* Shipping Address */}
                <Card>
                  <CardHeader><CardTitle className="flex items-center gap-2"><Truck className="h-5 w-5 text-gold-500" /> Shipping Address</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Full Name *</Label>
                        <Input {...register('address.full_name')} placeholder="John Doe" className="mt-1" defaultValue={profile?.full_name ?? ''} />
                        {errors.address?.full_name && <p className="text-red-500 text-xs mt-1">{errors.address.full_name.message}</p>}
                      </div>
                      <div>
                        <Label>Phone *</Label>
                        <Input {...register('address.phone')} placeholder="+971 50 000 0000" className="mt-1" defaultValue={profile?.phone ?? ''} />
                      </div>
                    </div>
                    <div>
                      <Label>Address Line 1 *</Label>
                      <Input {...register('address.address_line1')} placeholder="Building, Street" className="mt-1" />
                      {errors.address?.address_line1 && <p className="text-red-500 text-xs mt-1">{errors.address.address_line1.message}</p>}
                    </div>
                    <div>
                      <Label>Address Line 2</Label>
                      <Input {...register('address.address_line2')} placeholder="Apartment, floor, etc." className="mt-1" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>City *</Label>
                        <Input {...register('address.city')} placeholder="Dubai" className="mt-1" />
                      </div>
                      <div>
                        <Label>Emirate *</Label>
                        <Select onValueChange={(v) => setValue('address.emirate', v)}>
                          <SelectTrigger className="mt-1"><SelectValue placeholder="Select emirate" /></SelectTrigger>
                          <SelectContent>
                            {UAE_EMIRATES.map((e) => <SelectItem key={e} value={e}>{e}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Payment Method */}
                <Card>
                  <CardHeader><CardTitle className="flex items-center gap-2"><CreditCard className="h-5 w-5 text-gold-500" /> Payment Method</CardTitle></CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-3">
                      {PAYMENT_METHODS.map(({ id, label, icon: Icon }) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => { setPaymentMethod(id); setValue('payment_method', id as CheckoutFormData['payment_method']) }}
                          className={cn(
                            'flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left',
                            paymentMethod === id
                              ? 'border-gold-500 bg-gold-50'
                              : 'border-gray-200 hover:border-gray-300'
                          )}
                        >
                          <Icon className={cn('h-5 w-5', paymentMethod === id ? 'text-gold-500' : 'text-gray-400')} />
                          <span className={cn('text-sm font-medium', paymentMethod === id ? 'text-gold-700' : 'text-gray-600')}>{label}</span>
                        </button>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Order summary */}
              <div>
                <Card className="sticky top-24">
                  <CardHeader><CardTitle>Order Summary</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    {items.map((item) => (
                      <div key={item.id} className="flex items-center gap-2 text-sm">
                        <span className="flex-1 text-gray-700 truncate">{item.name}</span>
                        <span className="text-gray-500">×{item.quantity}</span>
                        <span className="font-medium">{formatCurrency(item.price * item.quantity)}</span>
                      </div>
                    ))}
                    <Separator />
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between"><span className="text-gray-600">Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
                      <div className="flex justify-between"><span className="text-gray-600">Shipping</span><span>{shipping === 0 ? <span className="text-emerald-600">Free</span> : formatCurrency(shipping)}</span></div>
                      <div className="flex justify-between"><span className="text-gray-600">VAT (5%)</span><span>{formatCurrency(tax)}</span></div>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-bold text-lg">
                      <span>Total</span>
                      <span className="text-gold-600">{formatCurrency(total)}</span>
                    </div>
                    <Button type="submit" className="w-full mt-2" size="lg" disabled={isSubmitting}>
                      {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Placing Order…</> : `Place Order • ${formatCurrency(total)}`}
                    </Button>
                    <p className="text-xs text-gray-500 text-center">Your order is secured with SSL encryption</p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </form>
        </div>
      </main>
      <Footer />
    </>
  )
}
