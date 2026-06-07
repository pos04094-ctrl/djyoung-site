import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import PhotoGallery from '@/components/PhotoGallery'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function EventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { data: ev } = await supabase.from('events').select('*').eq('id', id).single()
  if (!ev) notFound()

  const { data: pressItems } = await supabase.from('press').select('id, title, source, published_date').eq('event_id', id).order('published_date')

  const formatDate = (d: string) => {
    const [y, m, day] = d.split('-')
    const date = new Date(+y, +m-1, +day)
    const days = ['일','월','화','수','목','금','토']
    const months = ['','1월','2월','3월','4월','5월','6월','7월','8월','9월','10월','11월','12월']
    return `${y}년 ${months[+m]} ${+day}일 (${days[date.getDay()]})`
  }

  return (
    <div className="max-w-3xl mx-auto px-5 py-8">
      {/* 뒤로가기 */}
      <Link href="/archive" className="inline-flex items-center gap-2 text-sm text-[#1565C0] bg-blue-50 border border-blue-100 px-4 py-2 rounded-lg mb-6 hover:bg-[#1565C0] hover:text-white transition-all">
        ← 캘린더로 돌아가기
      </Link>

      {/* 대표 이미지 */}
      <div className="bg-white rounded-xl border border-blue-100 shadow-sm overflow-hidden mb-5">
        {ev.cover_image_url
          ? <img src={ev.cover_image_url} alt={ev.event_name} className="w-full h-72 object-cover" />
          : <div className="w-full h-48 bg-blue-50 flex items-center justify-center text-blue-200 text-4xl">📅</div>
        }
        <div className="p-6">
          <span className="inline-block bg-blue-50 text-[#1565C0] text-xs font-semibold px-3 py-1 rounded-full mb-3">
            {formatDate(ev.event_date)}
          </span>
          <h1 className="text-2xl font-bold text-slate-800 leading-snug">{ev.event_name}</h1>
        </div>
      </div>

      {/* 행사 설명 */}
      {ev.description && (
        <div className="bg-white rounded-xl border border-blue-100 shadow-sm p-6 mb-5">
          <h2 className="text-sm font-bold text-[#1565C0] mb-4 flex items-center gap-2 pb-3 border-b border-blue-50">
            <span className="w-1 h-4 bg-[#1565C0] rounded"></span>행사 소개
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">{ev.description}</p>
        </div>
      )}

      {/* 영상 링크 */}
      {ev.video_urls?.length > 0 && (
        <div className="bg-white rounded-xl border border-blue-100 shadow-sm p-6 mb-5">
          <h2 className="text-sm font-bold text-[#1565C0] mb-4 flex items-center gap-2 pb-3 border-b border-blue-50">
            <span className="w-1 h-4 bg-[#1565C0] rounded"></span>관련 영상
          </h2>
          <div className="space-y-2">
            {ev.video_urls.map((url: string, i: number) => (
              <a key={i} href={url} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 border border-blue-100 rounded-lg hover:bg-blue-50 hover:border-[#1565C0] transition-all group">
                <span className="text-lg">🎬</span>
                <span className="text-sm text-slate-700 group-hover:text-[#1565C0] flex-1 truncate">{url}</span>
                <span className="text-slate-400 text-xs">↗</span>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* 관련 보도자료 */}
      {pressItems && pressItems.length > 0 && (
        <div className="bg-white rounded-xl border border-blue-100 shadow-sm p-6 mb-5">
          <h2 className="text-sm font-bold text-[#1565C0] mb-4 flex items-center gap-2 pb-3 border-b border-blue-50">
            <span className="w-1 h-4 bg-[#1565C0] rounded"></span>관련 보도자료
          </h2>
          <div className="space-y-2">
            {pressItems.map(p => (
              <Link key={p.id} href={`/press/${p.id}`}
                className="flex items-center gap-3 p-3 border border-blue-100 rounded-lg hover:bg-blue-50 hover:border-[#1565C0] transition-all group">
                <span className="text-lg">📰</span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-slate-700 group-hover:text-[#1565C0] truncate">{p.title}</div>
                  <div className="text-xs text-slate-400">{p.source && `${p.source} · `}{p.published_date}</div>
                </div>
                <span className="text-slate-400 text-xs">→</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* 사진 갤러리 */}
      {ev.photos?.length > 0 && (
        <div className="bg-white rounded-xl border border-blue-100 shadow-sm p-6">
          <h2 className="text-sm font-bold text-[#1565C0] mb-4 flex items-center gap-2 pb-3 border-b border-blue-50">
            <span className="w-1 h-4 bg-[#1565C0] rounded"></span>관련 사진
          </h2>
          <PhotoGallery photos={ev.photos} />
        </div>
      )}
    </div>
  )
}
