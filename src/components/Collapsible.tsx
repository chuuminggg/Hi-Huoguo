import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'

/** 4줄(기본)이 넘으면 접고 "더보기/접기" 토글을 보여준다 */
export default function Collapsible({ children, lines = 4, className = '' }: { children: ReactNode; lines?: number; className?: string }) {
  // 문단이 여러 개여도 동작하도록 line-clamp 대신 줄 높이(lh) 기준 max-height로 자른다
  const ref = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [overflow, setOverflow] = useState(false)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || open) return
    const check = () => setOverflow(el.scrollHeight > el.clientHeight + 1)
    check()
    const ro = new ResizeObserver(check)
    ro.observe(el)
    return () => ro.disconnect()
  }, [open, children])

  return (
    <div className={className}>
      <div
        ref={ref}
        style={open ? undefined : { maxHeight: `${lines}lh`, overflow: 'hidden' }}
      >
        {children}
      </div>
      {(overflow || open) && (
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="mt-1 text-sm font-bold text-chili">
          {open ? '접기' : '더보기'}
        </button>
      )}
    </div>
  )
}
