import { toggleFavorite, useIsFavorite } from '../lib/favorites'
import { useToast } from './Toast'

/**
 * 소스 즐겨찾기 버튼. card: 카드 모서리의 작은 별, full: 상세 페이지의 글자 버튼
 */
export default function FavButton({ id, name, variant = 'card' }: { id: string; name: string; variant?: 'card' | 'full' }) {
  const on = useIsFavorite(id)
  const toast = useToast()
  const onClick = () => {
    const added = toggleFavorite(id)
    toast(added ? '내 소스에 담았어요' : '즐겨찾기에서 뺐어요')
  }
  const label = on ? `${name} 즐겨찾기 해제` : `${name} 즐겨찾기`

  if (variant === 'full')
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={on}
        aria-label={label}
        className={`rounded-xl border px-4 py-3 text-sm font-bold transition active:scale-[0.98] ${on ? 'border-broth bg-broth-soft text-broth' : 'border-line'}`}
      >
        {on ? '★ 즐겨찾기' : '☆ 즐겨찾기'}
      </button>
    )

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      aria-label={label}
      title={on ? '즐겨찾기 해제' : '즐겨찾기'}
      className={`grid h-9 w-9 place-items-center rounded-full text-lg transition active:scale-90 ${on ? 'text-broth' : 'text-muted/60 hover:text-broth'}`}
    >
      {on ? '★' : '☆'}
    </button>
  )
}
