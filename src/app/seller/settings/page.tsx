'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { sellerRegistrationSchema, type SellerRegistrationData } from '@/lib/validations/product'
import { useAuth } from '@/hooks/useAuth'
import { createClient } from '@/lib/supabase/client'
import { UAE_EMIRATES } from '@/lib/utils'

export default function SellerSettingsPage() {
  const supabase = createClient()
  const { user } = useAuth()

  const { register, handleSubmit, setValue, reset, formState: { errors, isSubmitting } } =
    useForm<SellerRegistrationData>({ resolver: zodResolver(sellerRegistrationSchema) })

  // Load existing seller record
  useEffect(() => {
    if (!user) return
    supabase
      .from('sellers')
      .select('*')
      .eq('user_id', user.id)
      .single()
      .then(({ data }) => {
        if (data) reset(data as any)
      })
  }, [user])

  const onSubmit = async (data: SellerRegistrationData) => {
    if (!user) return
    const { data: existing } = await supabase.from('sellers').select('id').eq('user_id', user.id).single()
    if (!existing) { toast.error('Seller record not found.'); return }

    const { error } = await supabase
      .from('sellers')
      .update({ ...data, updated_at: new Date().toISOString() })
      .eq('id', existing.id)

    if (error) toast.error('Save failed: ' + error.message)
    else toast.success('Store settings saved!')
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-2xl font-bold">Store Settings</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader><CardTitle>Business Information</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Business Name *</Label>
                <Input {...register('business_name')} placeholder="DubaiCart Store" className="mt-1" />
                {errors.business_name && <p className="text-red-500 text-xs mt-1">{errors.business_name.message}</p>}
              </div>
              <div>
                <Label>Business Email *</Label>
                <Input {...register('email')} type="email" placeholder="seller@dubaicart.co" className="mt-1" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Phone *</Label>
                <Input {...register('phone')} placeholder="+971 50 000 0000" className="mt-1" />
              </div>
              <div>
                <Label>Emirate *</Label>
                <Select onValueChange={(v) => setValue('emirate', v)}>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Select emirate" /></SelectTrigger>
                  <SelectContent>
                    {UAE_EMIRATES.map((e) => <SelectItem key={e} value={e}>{e}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>Business Address</Label>
              <Input {...register('address')} placeholder="Building, Street, Area" className="mt-1" />
            </div>
            <div>
              <Label>Store Description</Label>
              <Textarea {...register('description')} rows={3} placeholder="Describe your store…" className="mt-1" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Legal & Banking</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Trade License Number</Label>
                <Input {...register('trade_license')} placeholder="CN-1234567" className="mt-1" />
              </div>
              <div>
                <Label>VAT Registration Number</Label>
                <Input {...register('vat_number')} placeholder="100XXXXXXXXX003" className="mt-1" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>WhatsApp</Label>
                <Input {...register('whatsapp')} placeholder="+971 50 000 0000" className="mt-1" />
              </div>
              <div>
                <Label>Website</Label>
                <Input {...register('website')} placeholder="https://dubaicart.co" className="mt-1" />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" size="lg" disabled={isSubmitting}>
            {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving…</> : 'Save Settings'}
          </Button>
        </div>
      </form>
    </div>
  )
}
