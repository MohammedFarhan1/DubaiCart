'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Loader2, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { createSellerAccount } from '@/actions/admin'
import { UAE_EMIRATES } from '@/lib/utils'

export default function CreateSellerPage() {
  const router  = useRouter()
  const [loading, setLoading] = useState(false)
  const [emirate, setEmirate] = useState('')

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    formData.set('emirate', emirate)

    const result = await createSellerAccount(formData)

    if (result.error) {
      toast.error(result.error)
    } else {
      toast.success('Seller account created successfully!')
      router.push('/admin/sellers')
    }
    setLoading(false)
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/admin/sellers"><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <h1 className="text-2xl font-bold">Create Seller Account</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader><CardTitle>Login Credentials</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="email">Email Address *</Label>
              <Input id="email" name="email" type="email" placeholder="seller@example.com" className="mt-1" required />
            </div>
            <div>
              <Label htmlFor="password">Password *</Label>
              <Input id="password" name="password" type="password" placeholder="Min 8 characters" className="mt-1" required minLength={8} />
              <p className="text-xs text-gray-400 mt-1">The seller will use these credentials to log in.</p>
            </div>
            <div>
              <Label htmlFor="full_name">Full Name *</Label>
              <Input id="full_name" name="full_name" placeholder="Seller's full name" className="mt-1" required />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Business Information</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="business_name">Business Name *</Label>
              <Input id="business_name" name="business_name" placeholder="e.g. Dubai Electronics Store" className="mt-1" required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="phone">Phone Number *</Label>
                <Input id="phone" name="phone" placeholder="+971 50 000 0000" className="mt-1" required />
              </div>
              <div>
                <Label>Emirate *</Label>
                <Select onValueChange={setEmirate} required>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Select emirate" /></SelectTrigger>
                  <SelectContent>
                    {UAE_EMIRATES.map((e) => <SelectItem key={e} value={e}>{e}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="description">Store Description</Label>
              <Textarea id="description" name="description" rows={3} placeholder="Brief description of the store…" className="mt-1" />
            </div>
          </CardContent>
        </Card>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
          <strong>Note:</strong> The seller account will be created as <strong>Active</strong> immediately. They can log in and start adding products right away.
        </div>

        <div className="flex gap-3 justify-end">
          <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
          <Button type="submit" disabled={loading || !emirate}>
            {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Creating…</> : 'Create Seller Account'}
          </Button>
        </div>
      </form>
    </div>
  )
}
