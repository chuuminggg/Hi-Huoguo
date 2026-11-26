import type { ReactNode } from 'react'

type Block =
  | { kind: 'h'; text: string }
  | { kind: 'p'; lines: string[] }
  | { kind: 'ul'; items: string[] }
  | { kind: 'ol'; items: string[] }

const OL = /^\d+[.)]\s+/
const UL = /^[-•*]\s+/

/** "## 소제목", "- 목록", "1. 순서", 빈 줄 문단 구분만 지원하는 아주 작은 서식 */
export function parseTipBody(body: string): Block[] {
  const blocks: Block[] = []
  const last = () => blocks[blocks.length - 1]
  for (const raw of body.replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.trim()
    if (!line) {
      blocks.push({ kind: 'p', lines: [] }) // 문단 경계
      continue
    }
    if (line.startsWith('#')) {
      blocks.push({ kind: 'h', text: line.replace(/^#+\s*/, '') })
    } else if (UL.test(line)) {
      const b = last()
      if (b?.kind === 'ul') b.items.push(line.replace(UL, ''))
      else blocks.push({ kind: 'ul', items: [line.replace(UL, '')] })
    } else if (OL.test(line)) {
      const b = last()
      if (b?.kind === 'ol') b.items.push(line.replace(OL, ''))
      else blocks.push({ kind: 'ol', items: [line.replace(OL, '')] })
    } else {
      const b = last()
      if (b?.kind === 'p') b.lines.push(line)
      else blocks.push({ kind: 'p', lines: [line] })
    }
  }
  return blocks.filter((b) => b.kind !== 'p' || b.lines.length > 0)
}

/** 목록 미리보기용: 서식 기호를 뺀 첫 내용 */
export function tipPreview(body: string, max = 80) {
  const text = parseTipBody(body)
    .map((b) => (b.kind === 'h' ? b.text : b.kind === 'p' ? b.lines.join(' ') : b.items.join(' · ')))
    .join(' ')
  return text.length > max ? text.slice(0, max).trimEnd() + '…' : text
}

export default function TipBody({ body }: { body: string }) {
  return (
    <div className="space-y-3 text-[15px] leading-relaxed">
      {parseTipBody(body).map((b, i): ReactNode => {
        if (b.kind === 'h') return <h2 key={i} className="pt-3 text-base font-extrabold first:pt-0">{b.text}</h2>
        if (b.kind === 'p') return <p key={i}>{b.lines.map((l, j) => (j ? [<br key={j} />, l] : l))}</p>
        if (b.kind === 'ul')
          return (
            <ul key={i} className="space-y-1.5">
              {b.items.map((t, j) => (
                <li key={j} className="flex gap-2">
                  <span aria-hidden className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-chili/70" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          )
        return (
          <ol key={i} className="space-y-2">
            {b.items.map((t, j) => (
              <li key={j} className="flex gap-2.5">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-chili-soft text-xs font-bold text-chili">{j + 1}</span>
                <span>{t}</span>
              </li>
            ))}
          </ol>
        )
      })}
    </div>
  )
}
