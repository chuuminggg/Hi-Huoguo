import { useSyncExternalStore } from 'react'
import type { MySauce } from '../types'
import { sanitizeList, sanitizeSauce } from './sanitize'

const KEY = 'hi-huoguo:my-sauces:v1'
const listeners = new Set<() => void>()
let cache: MySauce[] | null = null

function read(): MySauce[] {
  if (cache) return cache
  try {
    const raw = localStorage.getItem(KEY)
    const parsed = raw ? JSON.parse(raw) : []
    cache = sanitizeList(parsed, sanitizeSauce)
  } catch {
    cache = []
  }
  return cache!
}

function write(next: MySauce[]) {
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

export function useMySauces() {
  return useSyncExternalStore(subscribe, read, read)
}

export function getMySauce(id: string) {
  return read().find((s) => s.id === id)
}

export function saveMySauce(sauce: MySauce) {
  const list = read()
  const exists = list.some((s) => s.id === sauce.id)
  write(exists ? list.map((s) => (s.id === sauce.id ? sauce : s)) : [sauce, ...list])
}

export function deleteMySauce(id: string) {
  write(read().filter((s) => s.id !== id))
}

export function newId() {
  return 'my-' + (crypto.randomUUID?.() ?? Math.random().toString(36).slice(2)).slice(0, 12)
}
