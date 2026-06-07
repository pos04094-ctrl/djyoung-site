import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import { notFound } from 'next/navigation'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function PressDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { data: p } = await supabase.from('press').select('*').eq('id', id).single()
  if (!p) notFound()

  return (
    <div className="max-w-3xl mx-auto px-5 py-8">
      <Link href="/press" className="inline-flex items-center gap-2 text-sm text-[#1565C0] bg-blue-50 border border-blue-100 px-4 py-2 rounded-lg mb-6 hover:bg-[#1565C0] hover:text-white transition-all">
        ← 보도자료 목록
      </Link>

      <div className="bg-white rounded-xl border border-blue-100 shadow-sm overflow-hidden mb-5">
        {p.cover_image_url && (
          <img src={p.cover_image_url} alt={p.title} className="w-full h-64 object-cover" />
        )}
        <div className="p-6">
          <div className="text-xs text-slate-400 mb-2">{p.source && `${p.source} · `}{p.published_date}</div>
          <h1 className="text-xl font-bold text-slate-800 leading-snug mb-4">{p.title}</h1>
          {p.url && (
            <a href={p.url} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-[#1565C0] border border-blue-200 px-4 py-2 rounded-lg hover:bg-blue-50 transition-all">
              원문 보기 ↗
            </a>
          )}
        </div>
      </div>

      {p.content && (
        <div className="bg-white rounded-xl border border-blue-100 shadow-sm p-6">
          <h2 className="text-sm font-bold text-[#1565C0] mb-4 flex items-center gap-2 pb-3 border-b border-blue-50">
            <span className="w-1 h-4 bg-[#1565C0] rounded"></span>내용
          </h2>
          <div className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">{p.content}</div>
        </div>
      )}

      {p.event_id && (
        <div className="mt-5">
          <Link href={`/events/${p.event_id}`}
            className="inline-flex items-center gap-2 text-sm text-[#1565C0] bg-blue-50 border border-blue-100 px-4 py-2 rounded-lg hover:bg-[#1565C0] hover:text-white transition-all">
            관련 행사 보기 →
          </Link>
        </div>
      )}
    </div>
  )
}
