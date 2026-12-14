// Date-change helpers without React, so they can be tested with node --test.

/** Issue with the new dates before asking the server ('' when they can be quoted). */
export function changeIssue({ checkIn, checkOut, current, today }) {
  if (!checkIn || !checkOut) return 'Chọn ngày nhận và ngày trả phòng.'
  if (checkIn < today) return 'Ngày nhận phòng đã qua.'
  if (checkOut <= checkIn) return 'Ngày trả phòng phải sau ngày nhận phòng.'
  const nights = Math.round((Date.parse(checkOut) - Date.parse(checkIn)) / 86400000)
  if (nights > 30) return 'Tối đa 30 đêm.'
  if (current && checkIn === current.checkIn && checkOut === current.checkOut) return 'Ngày mới trùng ngày hiện tại.'
  return ''
}

/** One line telling the guest what happens to the money. */
export function moneyEffect(quote) {
  if (!quote) return ''
  if (Number(quote.refundAmount) > 0) return 'refund'
  if (Number(quote.extraToPay) > 0) return 'extra'
  return 'none'
}
