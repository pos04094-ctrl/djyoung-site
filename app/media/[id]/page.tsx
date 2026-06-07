import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import { notFound } from 'next/navigation'

export const dynamic = 'force-dynamic'
export const revalidate = 0

const TYPE_LABELS: Record<string, string> = { video: '영상', poster: '웹자보', document: '정책제안서', other: '기타' }

export default async function MediaDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { data: m } = await supabase.from('media').select('*').eq('id', id).single()
  if (!m) notFound()

  return (
    <div className="max-w-3xl mx-auto px-5 py-8">
      <Link href="/media" className="inline-flex items-center gap-2 text-sm text-[#1565C0] bg-blue-50 border border-blue-100 px-4 py-2 rounded-lg mb-6 hover:bg-[#1565C0] hover:text-white transition-all">
        ← 미디어 목록
      </Link>

      <div className="bg-white rounded-xl border border-blue-100 shadow-sm overflow-hidden mb-5">
        {m.thumbnail_url && (
          <img src={m.thumbnail_url} alt={m.title} className="w-full h-64 object-cover" />
        )}
        <div className="p-6">
          <span className="inline-block bg-blue-50 text-[#1565C0] text-xs font-semibold px-3 py-1 rounded-full mb-3">
            {TYPE_LABELS[m.type] || m.type}
          </span>
          <h1 className="text-xl font-bold text-slate-800 leading-snug mb-2">{m.title}</h1>
          <div className="text-xs text-slate-400 mb-4">{m.published_date}</div>

          {m.url && (
            <a href={m.url} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-[#1565C0] border border-blue-200 px-4 py-2 rounded-lg hover:bg-blue-50 transition-all">
              {m.type === 'video' ? '🎬 영상 보기' : m.type === 'document' ? '📋 문서 보기' : '🔗 링크 열기'} ↗
            </a>
          )}
          {m.file_url && (
            <a href={m.file_url} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-white bg-[#1565C0] px-4 py-2 rounded-lg hover:bg-[#0D47A1] transition-all ml-2">
              ⬇ 파일 다운로드
            </a>
          )}
        </div>
      </div>

      {m.description && (
        <div className="bg-white rounded-xl border border-blue-100 shadow-sm p-6">
          <h2 className="text-sm font-bold text-[#1565C0] mb-4 flex items-center gap-2 pb-3 border-b border-blue-50">
            <span className="w-1 h-4 bg-[#1565C0] rounded"></span>설명
          </h2>
          <div className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">{m.description}</div>
        </div>
      )}
    </div>
  )
}
