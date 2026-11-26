import { useEffect, useRef, useState } from 'react'

type Props = {
  /** URL 등 바깥에 저장된 확정 검색어 */
  value: string
  /** 확정된 검색어를 바깥(URL)에 반영 */
  onCommit: (value: string) => void
  /** 조합 중 글자까지 포함한 실시간 입력값 (목록 필터링용, URL은 건드리지 않음) */
  onLive?: (value: string) => void
  placeholder?: string
  className?: string
}

const DELAY = 250

/**
 * 한글 IME 안전 검색창.
 * 조합 중(compositionstart~end)에는 바깥 상태(URL)를 절대 건드리지 않고,
 * 조합이 끝난 뒤에도 잠깐 모아서(debounce) 한 번만 반영한다.
 * 키 입력마다 setSearchParams → history.replaceState + 페이지 전체 리렌더가 일어나면
 * iOS Safari·일부 안드로이드 키보드에서 조합이 강제로 끊겨 "ㅉ쯔쯩" 처럼 깨지고,
 * Safari는 replaceState 호출이 10초에 100번을 넘으면 예외까지 던진다.
 */
export default function SearchInput({ value, onCommit, onLive, placeholder, className }: Props) {
  const [text, setText] = useState(value)
  const composing = useRef(false)
  const timer = useRef<number | undefined>(undefined)
  const inputRef = useRef<HTMLInputElement>(null)
  const commitRef = useRef(onCommit)
  commitRef.current = onCommit
  const liveRef = useRef(onLive)
  liveRef.current = onLive

  // 뒤로가기 등으로 URL이 바뀐 경우에만 입력창을 맞춘다 (입력 중엔 건드리지 않음)
  useEffect(() => {
    if (document.activeElement === inputRef.current) return
    setText(value)
    liveRef.current?.(value)
  }, [value])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const schedule = (next: string) => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => commitRef.current(next), DELAY)
  }

  return (
    <input
      ref={inputRef}
      type="search"
      inputMode="search"
      autoComplete="off"
      autoCorrect="off"
      spellCheck={false}
      value={text}
      placeholder={placeholder}
      className={className}
      onCompositionStart={() => {
        composing.current = true
        window.clearTimeout(timer.current)
      }}
      onCompositionEnd={(e) => {
        composing.current = false
        schedule(e.currentTarget.value)
      }}
      onChange={(e) => {
        setText(e.target.value)
        liveRef.current?.(e.target.value)
        if (composing.current || (e.nativeEvent as InputEvent).isComposing) return
        schedule(e.target.value)
      }}
      onBlur={(e) => {
        window.clearTimeout(timer.current)
        if (e.currentTarget.value !== value) commitRef.current(e.currentTarget.value)
      }}
    />
  )
}
