import Link from 'next/link'
import { supabase } from '@/lib/supabase'

export const dynamic = 'force-dynamic'
export const revalidate = 0

async function getRecentData() {
  const [eventsRes, pressRes, mediaRes] = await Promise.all([
    supabase.from('events').select('id, event_date, event_name, cover_image_url').order('event_date', { ascending: false }).limit(3),
    supabase.from('press').select('id, title, source, published_date').order('published_date', { ascending: false }).limit(4),
    supabase.from('media').select('id, title, type, thumbnail_url, published_date').order('published_date', { ascending: false }).limit(4),
  ])
  return {
    events: eventsRes.data || [],
    press: pressRes.data || [],
    media: mediaRes.data || [],
  }
}

export default async function HomePage() {
  const { events, press, media } = await getRecentData()

  return (
    <div>
      {/* HERO */}
      <section className="bg-gradient-to-br from-[#0D47A1] via-[#1565C0] to-[#1E88E5] text-white py-20 px-5 text-center">
        <div className="max-w-2xl mx-auto">
          <div className="w-48 mx-auto mb-6 bg-white/90 rounded-xl px-5 py-3">
            <img src="/logo.png" alt="김대중재단 청년위원회" className="h-14 w-auto object-contain mx-auto" />
          </div>
          <h1 className="text-3xl font-bold mb-3 tracking-tight">김대중재단 청년위원회</h1>
          <p className="text-white/80 text-sm leading-relaxed">
            김대중 전 대통령의 민주주의·평화·인권 정신을 계승하여<br />
            청년들의 목소리를 정책으로 이어갑니다.
          </p>
          <div className="flex gap-3 justify-center mt-8 flex-wrap">
            <Link href="/archive" className="bg-white text-[#1565C0] px-6 py-2.5 rounded-lg text-sm font-600 font-semibold hover:bg-blue-50 transition-all">
              활동 아카이브
            </Link>
            <Link href="/about" className="bg-white/15 text-white border border-white/30 px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-white/25 transition-all">
              위원회 소개
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-5 py-12 space-y-14">

        {/* 최근 행사 */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-[#1565C0] flex items-center gap-2">
              <span className="w-1 h-5 bg-[#1565C0] rounded inline-block"></span>
              최근 행사
            </h2>
            <Link href="/archive" className="text-xs text-slate-400 hover:text-[#1565C0] transition-colors">더보기 →</Link>
          </div>
          {events.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-10">등록된 행사가 없습니다.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {events.map(ev => (
                <Link key={ev.id} href={`/events/${ev.id}`} className="bg-white rounded-xl border border-blue-100 overflow-hidden hover:shadow-md transition-all group">
                  <div className="h-40 bg-blue-50 overflow-hidden">
                    {ev.cover_image_url
                      ? <img src={ev.cover_image_url} alt={ev.event_name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      : <div className="w-full h-full flex items-center justify-center text-blue-200 text-3xl">📅</div>
                    }
                  </div>
                  <div className="p-4">
                    <div className="text-xs text-[#1565C0] font-medium mb-1">{ev.event_date}</div>
                    <div className="text-sm font-semibold text-slate-800 leading-snug">{ev.event_name}</div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* 보도자료 + 미디어 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

          {/* 보도자료 */}
          <section>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-[#1565C0] flex items-center gap-2">
                <span className="w-1 h-5 bg-[#1565C0] rounded inline-block"></span>
                보도자료
              </h2>
              <Link href="/press" className="text-xs text-slate-400 hover:text-[#1565C0] transition-colors">더보기 →</Link>
            </div>
            {press.length === 0 ? (
              <p className="text-slate-400 text-sm text-center py-8">등록된 보도자료가 없습니다.</p>
            ) : (
              <div className="bg-white rounded-xl border border-blue-100 overflow-hidden">
                {press.map((p, i) => (
                  <Link key={p.id} href={`/press/${p.id}`}
                    className={`flex items-start gap-3 px-5 py-4 hover:bg-blue-50 transition-colors ${i !== press.length - 1 ? 'border-b border-blue-50' : ''}`}>
                    <span className="text-blue-200 mt-0.5 flex-shrink-0">📄</span>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-700 leading-snug truncate">{p.title}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{p.source && `${p.source} · `}{p.published_date}</div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* 미디어 */}
          <section>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-[#1565C0] flex items-center gap-2">
                <span className="w-1 h-5 bg-[#1565C0] rounded inline-block"></span>
                미디어
              </h2>
              <Link href="/media" className="text-xs text-slate-400 hover:text-[#1565C0] transition-colors">더보기 →</Link>
            </div>
            {media.length === 0 ? (
              <p className="text-slate-400 text-sm text-center py-8">등록된 미디어가 없습니다.</p>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {media.map(m => (
                  <Link key={m.id} href={`/media/${m.id}`} className="bg-white rounded-xl border border-blue-100 overflow-hidden hover:shadow-md transition-all group">
                    <div className="h-24 bg-blue-50 overflow-hidden">
                      {m.thumbnail_url
                        ? <img src={m.thumbnail_url} alt={m.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                        : <div className="w-full h-full flex items-center justify-center text-blue-200 text-2xl">
                            {m.type === 'video' ? '🎬' : m.type === 'poster' ? '🖼️' : '📋'}
                          </div>
                      }
                    </div>
                    <div className="p-2.5">
                      <div className="text-xs font-semibold text-slate-700 leading-snug line-clamp-2">{m.title}</div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

        </div>
      </div>
    </div>
  )
}
