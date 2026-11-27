// 소스별 익명 댓글 API (Vercel Function + Upstash Redis REST)
//
// 환경변수 (Vercel Marketplace의 Upstash 연동이 KV_* 이름으로 자동 등록한다)
//   KV_REST_API_URL / KV_REST_API_TOKEN   또는 UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN
//   COMMENTS_ADMIN_TOKEN   이 값을 삭제 비밀번호 칸에 넣으면 어떤 댓글이든 지울 수 있다
//   COMMENTS_SALT          IP·비밀번호 해시용 임의 문자열 (없으면 관리자 토큰을 쓴다)
//
// GET    /api/comments?sauce=<id>              → { comments: [{ id, nick, body, createdAt }] }
// POST   /api/comments  { sauce, nick, body, password }
// DELETE /api/comments  { sauce, id, password }

import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
const ADMIN = process.env.COMMENTS_ADMIN_TOKEN || ''
const SALT = process.env.COMMENTS_SALT || ADMIN || 'hi-huoguo'

const SAUCE_RE = /^(hdl|yg)-[a-z0-9-]{1,40}$/
const MAX_PER_SAUCE = 500
const RATE_PER_MIN = 3

const json = (status, data) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } })

async function redis(...cmd) {
  const res = await fetch(URL_, { method: 'POST', headers: { Authorization: `Bearer ${TOKEN}` }, body: JSON.stringify(cmd) })
  if (!res.ok) throw new Error(`redis ${res.status}`)
  const out = await res.json()
  if (out.error) throw new Error(out.error)
  return out.result
}

const sha = (s) => createHash('sha256').update(s).digest('hex')
const key = (sauce) => `comments:${sauce}`

function safeEqual(a, b) {
  const x = Buffer.from(a)
  const y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}

function parse(raw) {
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

/** 공개해도 되는 필드만 */
const publicView = (c) => ({ id: c.id, nick: c.nick, body: c.body, createdAt: c.createdAt })

function clientIp(req) {
  return (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || req.headers.get('x-real-ip') || 'unknown'
}

// 줄바꿈은 살리고 다른 제어문자는 지운다
const clean = (s, max) =>
  String(s ?? '')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, max)

async function readBody(req) {
  try {
    return await req.json()
  } catch {
    return null
  }
}

export async function GET(req) {
  if (!URL_ || !TOKEN) return json(503, { error: 'not_configured' })
  const sauce = new URL(req.url).searchParams.get('sauce') || ''
  if (!SAUCE_RE.test(sauce)) return json(400, { error: 'bad_sauce' })
  const raw = (await redis('LRANGE', key(sauce), 0, MAX_PER_SAUCE - 1)) || []
  return json(200, { comments: raw.map(parse).filter(Boolean).map(publicView) })
}

export async function POST(req) {
  if (!URL_ || !TOKEN) return json(503, { error: 'not_configured' })
  const b = await readBody(req)
  if (!b) return json(400, { error: 'bad_json' })
  const sauce = String(b.sauce || '')
  const nick = clean(b.nick, 20) || '익명'
  const body = clean(b.body, 500)
  const password = String(b.password || '')
  if (!SAUCE_RE.test(sauce)) return json(400, { error: 'bad_sauce' })
  if (!body) return json(400, { error: 'empty_body' })
  if (password.length < 4 || password.length > 30) return json(400, { error: 'bad_password' })

  const rl = `rl:comments:${sha(SALT + clientIp(req)).slice(0, 24)}`
  const n = await redis('INCR', rl)
  if (n === 1) await redis('EXPIRE', rl, 60)
  if (n > RATE_PER_MIN) return json(429, { error: 'rate_limited' })

  const salt = randomBytes(8).toString('hex')
  const comment = { id: randomBytes(9).toString('base64url'), nick, body, createdAt: Date.now(), salt, pw: sha(salt + SALT + password) }
  await redis('LPUSH', key(sauce), JSON.stringify(comment))
  await redis('LTRIM', key(sauce), 0, MAX_PER_SAUCE - 1)
  return json(201, { comment: publicView(comment) })
}

export async function DELETE(req) {
  if (!URL_ || !TOKEN) return json(503, { error: 'not_configured' })
  const b = await readBody(req)
  if (!b) return json(400, { error: 'bad_json' })
  const sauce = String(b.sauce || '')
  const id = String(b.id || '')
  const password = String(b.password || '')
  if (!SAUCE_RE.test(sauce) || !id || !password) return json(400, { error: 'bad_request' })

  const raw = (await redis('LRANGE', key(sauce), 0, MAX_PER_SAUCE - 1)) || []
  const hit = raw.find((r) => parse(r)?.id === id)
  if (!hit) return json(404, { error: 'not_found' })
  const c = parse(hit)
  const isAdmin = ADMIN.length >= 12 && safeEqual(password, ADMIN)
  if (!isAdmin && !safeEqual(sha(c.salt + SALT + password), c.pw)) return json(403, { error: 'wrong_password' })
  await redis('LREM', key(sauce), 1, hit)
  return json(200, { ok: true })
}
