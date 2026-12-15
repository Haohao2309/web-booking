import test from 'node:test'
import assert from 'node:assert/strict'
import { fileIssue, sendToCloudinary } from '../src/utils/imageUpload.js'

const ticket = { uploadUrl: 'https://api.cloudinary.com/v1_1/demo/image/upload', fields: { public_id: 'stayly/rooms/1', signature: 'abc' }, maxBytes: 10 }
const photo = (size = 4, type = 'image/png') => new File([new Uint8Array(size)], 'a.png', { type })
const reply = (ok, body) => async () => ({ ok, json: async () => body })

test('only photos up to the size limit', () => {
  assert.equal(fileIssue(photo()), '')
  assert.match(fileIssue(photo(4, 'application/pdf')), /JPG, PNG/)
  assert.match(fileIssue(photo(1024 * 1024 + 1), 1024 * 1024), /lớn hơn 1 MB/)
})

test('sends the signed fields and the file without cookies', async () => {
  let call
  const url = await sendToCloudinary(ticket, photo(), async (to, options) => {
    call = { to, options }
    return { ok: true, json: async () => ({ secure_url: 'https://res.cloudinary.com/demo/a.png' }) }
  })
  assert.equal(url, 'https://res.cloudinary.com/demo/a.png')
  assert.equal(call.to, ticket.uploadUrl)
  assert.equal(call.options.credentials, 'omit')
  assert.equal(call.options.body.get('signature'), 'abc')
  assert.equal(call.options.body.get('public_id'), 'stayly/rooms/1')
  assert.equal(call.options.body.get('file').name, 'a.png')
})

test('explains a refused or failed upload', async () => {
  await assert.rejects(sendToCloudinary(ticket, photo(), reply(false, { error: { message: 'Invalid Signature' } })), /Invalid Signature/)
  await assert.rejects(sendToCloudinary(ticket, photo(), reply(true, {})), /từ chối/)
  await assert.rejects(sendToCloudinary(ticket, photo(), async () => { throw new TypeError('network') }), /không kết nối/)
  await assert.rejects(sendToCloudinary(ticket, photo(20), reply(true, {})), /lớn hơn/)
})
