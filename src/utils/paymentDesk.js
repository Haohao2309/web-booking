// Reconciliation desk helpers without React, so they can be tested with node --test.
import { PAYMENT_STATUS_LABELS, REFUND_STATUS_LABELS } from './payment.js'

/** Bank references as the API accepts them: letters, digits, dot, dash, underscore, space. */
export const BANK_REFERENCE = /^[A-Za-z0-9._ -]{1,80}$/

/**
 * Filters from the URL. Payments open on "needs a person" (review) and refunds on PENDING, the
 * two queues staff work through; anything the API would reject is dropped.
 */
export function readPaymentDesk(params) {
  const tab = params.get('tab') === 'refunds' ? 'refunds' : 'payments'
  const status = params.get('status') || ''
  const page = Number.parseInt(params.get('page') || '0', 10)
  const q = (params.get('q') || '').trim().slice(0, 320)
  const labels = tab === 'refunds' ? REFUND_STATUS_LABELS : PAYMENT_STATUS_LABELS
  return {
    tab,
    status: status === 'ALL' ? undefined : Object.hasOwn(labels, status) ? status : tab === 'refunds' ? 'PENDING' : undefined,
    review: tab === 'payments' && params.get('review') !== 'false',
    q: tab === 'payments' && q ? q : undefined,
    page: Number.isInteger(page) && page > 0 ? page : 0,
  }
}

/** URL params for the filters, leaving out defaults. */
export function paymentDeskQuery(f) {
  const out = {}
  if (f.tab === 'refunds') {
    out.tab = 'refunds'
    if (f.status !== 'PENDING') out.status = f.status || 'ALL'
  } else {
    if (!f.review) out.review = 'false'
    if (f.status) out.status = f.status
    if (f.q) out.q = f.q
  }
  if (f.page > 0) out.page = String(f.page)
  return out
}

/** What an ADMIN can do with a desk row now; the server checks again. */
export function paymentActions(row) {
  if (row.status === 'PENDING' || row.status === 'EXPIRED') return ['CONFIRM']
  if (row.status === 'PAID' && !row.applied && !row.refundStatus) return ['REFUND']
  return []
}
