// Photo upload to Cloudinary. The backend signs each upload (contract section 19); the browser
// sends the file straight to Cloudinary, so it never passes through our server. No React here:
// node --test covers it.

export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

/** Why this file cannot be sent, or ''. */
export function fileIssue(file, maxBytes = 10 * 1024 * 1024) {
  if (!IMAGE_TYPES.includes(file.type)) return `${file.name}: chỉ nhận ảnh JPG, PNG hoặc WebP.`
  if (file.size > maxBytes) return `${file.name}: ảnh lớn hơn ${Math.floor(maxBytes / 1024 / 1024)} MB.`
  return ''
}

/** Sends one file with its ticket and returns the https URL to save. */
export async function sendToCloudinary(ticket, file, send = fetch) {
  const tooBig = fileIssue(file, ticket.maxBytes)
  if (tooBig) throw new Error(tooBig)
  const form = new FormData()
  for (const [name, value] of Object.entries(ticket.fields)) form.append(name, value)
  form.append('file', file)
  let response
  try {
    response = await send(ticket.uploadUrl, { method: 'POST', body: form, credentials: 'omit' })
  } catch {
    throw new Error(`${file.name}: không kết nối được Cloudinary.`)
  }
  const body = await response.json().catch(() => ({}))
  if (!response.ok || !/^https:\/\//.test(body.secure_url || ''))
    throw new Error(`${file.name}: Cloudinary từ chối ảnh${body.error?.message ? ` (${body.error.message})` : ''}.`)
  return body.secure_url
}
