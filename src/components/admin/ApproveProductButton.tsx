'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'

interface Props {
  productId:     string
  currentStatus: string
}

export default function ApproveProductButton({ productId, currentStatus }: Props) {
  const [loading, setLoading] = useState(false)
  const supabase = createClient()
  const router   = useRouter()

  const update = async (status: 'active' | 'inactive') => {
    setLoading(true)
    const { error } = await supabase
      .from('products')
      .update({ status })
      .eq('id', productId)
    if (error) toast.error('Failed to update')
    else { toast.success(`Product ${status === 'active' ? 'activated' : 'deactivated'}`); router.refresh() }
    setLoading(false)
  }

  if (currentStatus === 'active') {
    return (
      <Button size="sm" variant="outline" className="h-7 text-xs text-red-500 border-red-200 hover:bg-red-50" onClick={() => update('inactive')} disabled={loading}>
        Deactivate
      </Button>
    )
  }

  if (currentStatus === 'inactive' || currentStatus === 'draft') {
    return (
      <Button size="sm" className="h-7 text-xs" onClick={() => update('active')} disabled={loading}>
        Activate
      </Button>
    )
  }

  return null
}
