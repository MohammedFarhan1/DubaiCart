'use client'

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const schema = z.object({
  site_name:               z.string().min(1),
  site_tagline:            z.string().min(1),
  contact_email:           z.string().email(),
  contact_phone:           z.string().min(5),
  free_shipping_threshold: z.coerce.number().min(0),
  vat_rate:                z.coerce.number().min(0).max(100),
  max_cart_quantity:       z.coerce.number().int().min(1),
  maintenance_mode:        z.boolean(),
  allow_guest_checkout:    z.boolean(),
  auto_approve_sellers:    z.boolean(),
})

type FormData = z.infer<typeof schema>

const DEFAULTS: FormData = {
  site_name:               'DubaiCart',
  site_tagline:            'Your Trusted Marketplace in Dubai',
  contact_email:           'support@dubaicart.ae',
  contact_phone:           '+971 4 000 0000',
  free_shipping_threshold: 200,
  vat_rate:                5,
  max_cart_quantity:       10,
  maintenance_mode:        false,
  allow_guest_checkout:    false,
  auto_approve_sellers:    false,
}

export default function AdminSettingsPage() {
  const supabase = createClient()
  const [saving, setSaving] = useState(false)
  const [loaded, setLoaded] = useState(false)

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: DEFAULTS,
  })

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.from('system_settings').select('key, value')
      if (data?.length) {
        const map: Record<string, any> = {}
        data.forEach((row) => {
          try { map[row.key] = JSON.parse(row.value as string) } catch { map[row.key] = row.value }
        })
        reset({ ...DEFAULTS, ...map })
      }
      setLoaded(true)
    }
    load()
  }, [])

  const onSubmit = async (data: FormData) => {
    setSaving(true)
    const rows = Object.entries(data).map(([key, value]) => ({
      key,
      value: JSON.stringify(value),
      updated_at: new Date().toISOString(),
    }))
    const { error } = await supabase.from('system_settings').upsert(rows, { onConflict: 'key' })
    if (error) toast.error('Failed to save settings')
    else toast.success('Settings saved')
    setSaving(false)
  }

  if (!loaded) return <div className="animate-pulse bg-white rounded-2xl h-96" />

  const boolField = (name: keyof FormData, label: string, description: string) => (
    <div className="flex items-center justify-between">
      <div>
        <p className="font-medium text-sm">{label}</p>
        <p className="text-gray-500 text-xs mt-0.5">{description}</p>
      </div>
      <Switch
        checked={!!watch(name)}
        onCheckedChange={(v) => setValue(name, v as any)}
      />
    </div>
  )

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-bold">System Settings</h1>

      <Card>
        <CardHeader>
          <CardTitle>General</CardTitle>
          <CardDescription>Basic marketplace information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Site Name</Label>
              <Input {...register('site_name')} />
              {errors.site_name && <p className="text-xs text-red-500">{errors.site_name.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Tagline</Label>
              <Input {...register('site_tagline')} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Contact Email</Label>
              <Input type="email" {...register('contact_email')} />
              {errors.contact_email && <p className="text-xs text-red-500">{errors.contact_email.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Contact Phone</Label>
              <Input {...register('contact_phone')} />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Commerce</CardTitle>
          <CardDescription>Pricing and cart rules</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label>Free Shipping (AED)</Label>
              <Input type="number" {...register('free_shipping_threshold')} />
            </div>
            <div className="space-y-1.5">
              <Label>VAT Rate (%)</Label>
              <Input type="number" step="0.1" {...register('vat_rate')} />
            </div>
            <div className="space-y-1.5">
              <Label>Max Cart Qty</Label>
              <Input type="number" {...register('max_cart_quantity')} />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Feature Flags</CardTitle>
          <CardDescription>Enable or disable platform features</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {boolField('maintenance_mode', 'Maintenance Mode', 'Show maintenance page to all visitors')}
          <Separator />
          {boolField('allow_guest_checkout', 'Guest Checkout', 'Allow purchases without account creation')}
          <Separator />
          {boolField('auto_approve_sellers', 'Auto-Approve Sellers', 'Automatically approve new seller registrations')}
        </CardContent>
      </Card>

      <Button type="submit" className="w-full" disabled={saving}>
        {saving ? 'Saving…' : 'Save Settings'}
      </Button>
    </form>
  )
}
