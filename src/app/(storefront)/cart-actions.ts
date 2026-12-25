'use server'

import { z } from 'zod'
import { shopper } from './shopper'

const cartLines = z
  .array(z.object({ id: z.string(), productId: z.uuid(), variantId: z.uuid().nullable() }))
  .max(200)

/** Ids of the cart lines the shop no longer sells; null for a cart that cannot be read. */
export const goneLines = async (lines: unknown): Promise<string[] | null> => {
  const parsed = cartLines.safeParse(lines)
  if (!parsed.success) return null
  const { orders, store } = await shopper()
  return orders.gone(store.id, parsed.data)
}
