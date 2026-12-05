import { useSyncExternalStore } from 'react'
import { GROUP_MAP } from '../data/groups'
import { RECIPE_MAP } from '../data/recipes'

/**
 * 소스 도감에 소개된 소스(레시피·묶음)의 즐겨찾기. 이 기기 브라우저에만 저장된다.
 * 최근에 추가한 것이 앞에 온다.
 */
const KEY = 'hi-huoguo:favorites:v1'
const listeners = new Set<() => void>()
let cache: string[] | null = null

/** 지금 도감에 있는 소스만 남긴다 (삭제된 레시피 id는 조용히 버림) */
const known = (id: unknown): id is string => typeof id === 'string' && (RECIPE_MAP.has(id) || GROUP_MAP.has(id))

function read(): string[] {
  if (cache) return cache
  try {
    const raw = localStorage.getItem(KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    cache = Array.isArray(parsed) ? [...new Set(parsed.filter(known))] : []
  } catch {
    cache = []
  }
  return cache
}

function write(next: string[]) {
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

export function useFavorites() {
  return useSyncExternalStore(subscribe, read, read)
}

export function useIsFavorite(id: string) {
  return useFavorites().includes(id)
}

/** 즐겨찾기를 켜고 끈다. 켜졌으면 true */
export function toggleFavorite(id: string) {
  const list = read()
  const on = !list.includes(id)
  write(on ? [id, ...list] : list.filter((x) => x !== id))
  return on
}
