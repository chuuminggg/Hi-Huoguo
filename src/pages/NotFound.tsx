import { Link } from 'react-router-dom'

export default function NotFound({ message = '찾는 소스가 없어요' }: { message?: string }) {
  return (
    <div className="py-20 text-center">
      <p className="text-5xl">🫕</p>
      <h1 className="mt-4 text-xl font-bold">{message}</h1>
      <p className="mt-1 text-sm text-muted">삭제되었거나 다른 기기에 저장된 소스일 수 있어요.</p>
      <Link to="/" className="mt-6 inline-block rounded-full bg-chili px-5 py-2.5 text-sm font-bold text-white">
        소스 도감으로
      </Link>
    </div>
  )
}
