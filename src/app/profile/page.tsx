'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Loader2, User, Package, Heart, MapPin, Bell } from 'lucide-react'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import CartSheet from '@/components/cart/CartSheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { updateProfileSchema, type UpdateProfileFormData } from '@/lib/validations/auth'
import { useAuth } from '@/hooks/useAuth'
import { createClient } from '@/lib/supabase/client'
import { getInitials } from '@/lib/utils'

export default function ProfilePage() {
  const router   = useRouter()
  const supabase = createClient()
  const { user, profile, loading } = useAuth()

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<UpdateProfileFormData>({
    resolver: zodResolver(updateProfileSchema),
  })

  useEffect(() => {
    if (!loading && !user) { router.push('/login?next=/profile'); return }
    if (profile) {
      reset({
        full_name: profile.full_name ?? '',
        phone:     profile.phone ?? '',
        date_of_birth: profile.date_of_birth ?? '',
        gender: profile.gender as any ?? undefined,
      })
    }
  }, [profile, loading, user]) // eslint-disable-line

  const onSubmit = async (data: UpdateProfileFormData) => {
    if (!user) return
    const { error } = await supabase
      .from('profiles')
      .update({ ...data, updated_at: new Date().toISOString() })
      .eq('id', user.id)
    if (error) toast.error('Failed to update profile')
    else toast.success('Profile updated!')
  }

  if (loading) return null

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gray-50">
        <div className="container max-w-4xl mx-auto px-4 py-8">
          {/* Avatar banner */}
          <div className="bg-gradient-to-br from-brand-black to-gray-800 rounded-2xl p-6 mb-8 flex items-center gap-5">
            <Avatar className="h-16 w-16 border-2 border-gold-400">
              <AvatarImage src={profile?.avatar_url ?? ''} />
              <AvatarFallback className="text-lg">{getInitials(profile?.full_name)}</AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-white font-bold text-xl">{profile?.full_name ?? 'My Account'}</h1>
              <p className="text-gray-400 text-sm">{profile?.email}</p>
              <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-gold-500/20 text-gold-400 text-xs capitalize">
                {profile?.role}
              </span>
            </div>
          </div>

          <Tabs defaultValue="profile">
            <TabsList className="mb-6">
              <TabsTrigger value="profile"><User className="h-4 w-4 mr-1.5" />Profile</TabsTrigger>
              <TabsTrigger value="orders"><Package className="h-4 w-4 mr-1.5" />Orders</TabsTrigger>
              <TabsTrigger value="wishlist"><Heart className="h-4 w-4 mr-1.5" />Wishlist</TabsTrigger>
              <TabsTrigger value="addresses"><MapPin className="h-4 w-4 mr-1.5" />Addresses</TabsTrigger>
            </TabsList>

            <TabsContent value="profile">
              <Card>
                <CardHeader><CardTitle>Personal Information</CardTitle></CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Full Name</Label>
                        <Input {...register('full_name')} className="mt-1" />
                        {errors.full_name && <p className="text-red-500 text-xs mt-1">{errors.full_name.message}</p>}
                      </div>
                      <div>
                        <Label>Phone</Label>
                        <Input {...register('phone')} placeholder="+971 50 000 0000" className="mt-1" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Date of Birth</Label>
                        <Input type="date" {...register('date_of_birth')} className="mt-1" />
                      </div>
                      <div>
                        <Label>Email</Label>
                        <Input value={profile?.email ?? ''} disabled className="mt-1 bg-gray-50" />
                      </div>
                    </div>
                    <Button type="submit" disabled={isSubmitting}>
                      {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving…</> : 'Save Changes'}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="orders">
              <Card>
                <CardContent className="pt-6">
                  <p className="text-gray-500 text-center py-8">
                    View all your orders <a href="/orders" className="text-gold-600 font-medium hover:underline">here →</a>
                  </p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="wishlist">
              <Card>
                <CardContent className="pt-6">
                  <p className="text-gray-500 text-center py-8">
                    View your wishlist <a href="/wishlist" className="text-gold-600 font-medium hover:underline">here →</a>
                  </p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="addresses">
              <Card>
                <CardHeader><CardTitle>Saved Addresses</CardTitle></CardHeader>
                <CardContent>
                  <p className="text-gray-500 text-sm">Addresses you add during checkout will appear here.</p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
      <Footer />
      <CartSheet />
    </>
  )
}
