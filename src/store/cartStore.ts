'use client'

import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { LocalCartItem } from '@/types'

interface CartState {
  items:    LocalCartItem[]
  isOpen:   boolean
  addItem:       (item: LocalCartItem) => void
  removeItem:    (id: string) => void
  updateQuantity:(id: string, quantity: number) => void
  clearCart:     () => void
  openCart:      () => void
  closeCart:     () => void
  toggleCart:    () => void
  totalItems:    () => number
  totalPrice:    () => number
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items:  [],
      isOpen: false,

      addItem: (item) =>
        set((state) => {
          const key = item.variant_id
            ? `${item.product_id}-${item.variant_id}`
            : item.product_id

          const existing = state.items.find((i) => {
            const k = i.variant_id
              ? `${i.product_id}-${i.variant_id}`
              : i.product_id
            return k === key
          })

          if (existing) {
            return {
              items: state.items.map((i) => {
                const k = i.variant_id
                  ? `${i.product_id}-${i.variant_id}`
                  : i.product_id
                if (k === key) {
                  return {
                    ...i,
                    quantity: Math.min(i.quantity + item.quantity, i.stock),
                  }
                }
                return i
              }),
              isOpen: true,
            }
          }

          return { items: [...state.items, item], isOpen: true }
        }),

      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((i) => i.id !== id),
        })),

      updateQuantity: (id, quantity) =>
        set((state) => ({
          items: state.items
            .map((i) => (i.id === id ? { ...i, quantity } : i))
            .filter((i) => i.quantity > 0),
        })),

      clearCart: () => set({ items: [] }),

      openCart:   () => set({ isOpen: true }),
      closeCart:  () => set({ isOpen: false }),
      toggleCart: () => set((s) => ({ isOpen: !s.isOpen })),

      totalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

      totalPrice: () =>
        get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    }),
    {
      name:    'dubaicart-cart',
      storage: createJSONStorage(() => localStorage),
    }
  )
)
