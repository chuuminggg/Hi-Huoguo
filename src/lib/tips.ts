import { useMemo, useSyncExternalStore } from 'react'
import { SEED_TIPS } from '../data/tips'
import type { TipPost } from '../types'
import { sanitizeList, sanitizeTip } from './sanitize'

/**
 * 꿀팁 게시판 저장소. 지금은 사용자가 쓴 글을 이 기기(localStorage)에만 저장한다.
 * 나중에 서버를 붙일 때는 이 파일의 함수 시그니처(useTips/getTip/saveTip/deleteTip)만
 * 유지한 채 내부 구현을 API 호출로 바꾸면 된다.
 */
const KEY = 'hi-huoguo:tips:v1'
const listeners = new Set<() => void>()
let cache: TipPost[] | null = null

function read(): TipPost[] {
  if (cache) return cache
  try {
    const raw = localStorage.getItem(KEY)
    const parsed = raw ? JSON.parse(raw) : []
    cache = sanitizeList(parsed, sanitizeTip)
  } catch {
    cache = []
  }
  return cache!
}

function write(next: TipPost[]) {
  cache = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // 저장 공간이 없거나 차단된 경우: 이번 세션 메모리에만 유지
  }
  listeners.forEach((l) => l())
}

function subscribe(l: () => void) {
  listeners.add(l)
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null
      l()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(l)
    window.removeEventListener('storage', onStorage)
  }
}

/** 고정글 먼저, 그다음 최신순 */
export function sortTips(list: TipPost[]) {
  return [...list].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.createdAt - a.createdAt)
}

/** 기본 제공 글 + 내가 쓴 글 */
export function useTips() {
  const mine = useSyncExternalStore(subscribe, read, read)
  return useMemo(() => sortTips([...SEED_TIPS, ...mine]), [mine])
}

export function getTip(id: string) {
  return SEED_TIPS.find((t) => t.id === id) ?? read().find((t) => t.id === id)
}

export function saveTip(post: TipPost) {
  if (post.official) return
  const list = read()
  const exists = list.some((t) => t.id === post.id)
  write(exists ? list.map((t) => (t.id === post.id ? post : t)) : [post, ...list])
}

export function deleteTip(id: string) {
  write(read().filter((t) => t.id !== id))
}

export function newTipId() {
  return 'tip-' + (crypto.randomUUID?.() ?? Math.random().toString(36).slice(2)).slice(0, 12)
}
