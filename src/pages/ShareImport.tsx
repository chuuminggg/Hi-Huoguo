import { useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import Checklist from '../components/Checklist'
import MySauceHead from '../components/MySauceHead'
import { useToast } from '../components/Toast'
import { decodeSauce } from '../lib/share'
import { newId, saveMySauce } from '../lib/storage'
import NotFound from './NotFound'
import { HomeLink } from './RecipeDetail'

export default function ShareImport() {
  const [params] = useSearchParams()
  const data = params.get('d') ?? ''
  const shared = useMemo(() => decodeSauce(data), [data])
  const nav = useNavigate()
  const toast = useToast()
  if (!shared || shared.items.length === 0) return <NotFound message="공유 링크가 올바르지 않아요" />

  const importIt = () => {
    const now = Date.now()
    const id = newId()
    saveMySauce({ ...shared, id, createdAt: now, updatedAt: now })
    toast('내 소스에 저장했어요')
    nav(`/my/${id}`, { replace: true })
  }

  return (
    <div>
      <HomeLink />
      <div className="mt-3 grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start">
        <MySauceHead {...shared} label="공유받은 소스">
          <button type="button" onClick={importIt} className="mt-5 w-full rounded-2xl bg-chili px-4 py-3 text-sm font-bold text-white">
            내 소스로 저장
          </button>
          <p className="mt-2 text-center text-xs text-muted">저장하면 내 입맛대로 수정할 수 있어요</p>
        </MySauceHead>
        <Checklist items={shared.items} />
      </div>
    </div>
  )
}
