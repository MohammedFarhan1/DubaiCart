'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'

interface ApproveSellerButtonProps {
  sellerId:      string
  currentStatus: string
}

export default function ApproveSellerButton({ sellerId, currentStatus }: ApproveSellerButtonProps) {
  const [loading, setLoading] = useState(false)
  const supabase = createClient()
  const router   = useRouter()

  const update = async (status: 'active' | 'suspended' | 'rejected') => {
    setLoading(true)
    const { error } = await supabase
      .from('sellers')
      .update({ status, approved_at: status === 'active' ? new Date().toISOString() : null })
      .eq('id', sellerId)
    if (error) toast.error('Failed to update seller')
    else { toast.success(`Seller ${status}`); router.refresh() }
    setLoading(false)
  }

  if (currentStatus === 'pending') {
    return (
      <div className="flex gap-1">
        <Button size="sm" className="h-7 text-xs" onClick={() => update('active')} disabled={loading}>Approve</Button>
        <Button size="sm" variant="destructive" className="h-7 text-xs" onClick={() => update('rejected')} disabled={loading}>Reject</Button>
      </div>
    )
  }

  if (currentStatus === 'active') {
    return (
      <Button size="sm" variant="outline" className="h-7 text-xs text-red-500 border-red-200 hover:bg-red-50" onClick={() => update('suspended')} disabled={loading}>
        Suspend
      </Button>
    )
  }

  if (currentStatus === 'suspended') {
    return (
      <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => update('active')} disabled={loading}>
        Reactivate
      </Button>
    )
  }

  return null
}
