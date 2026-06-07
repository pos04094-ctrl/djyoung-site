'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

type MediaItem = { id: string; title: string; type: string; thumbnail_url: string | null; published_date: string; description: string | null }
const TYPE_LABELS: Record<string, string> = { video: '영상', poster: '웹자보', document: '정책제안서', other: '기타' }
const TYPE_ICONS: Record<string, string> = { video: '🎬', poster: '🖼️', document: '📋', other: '📁' }
const FILTERS = ['전체', '영상', '웹자보', '정책제안서', '기타']
const TYPE_KEYS: Record<string, string> = { '전체': '', '영상': 'video', '웹자보': 'poster', '정책제안서': 'document', '기타': 'other' }

export default function MediaPage() {
  const [items, setItems] = useState<MediaItem[]>([])
  const [filter, setFilter] = useState('전체')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let q = supabase.from('media').select('id, title, type, thumbnail_url, published_date, description').order('published_date', { ascending: false })
    if (TYPE_KEYS[filter]) q = q.eq('type', TYPE_KEYS[filter])
    q.then(({ data }) => { setItems(data || []); setLoading(false) })
  }, [filter])

  return (
    <div className="max-w-5xl mx-auto px-5 py-10">
      <h1 className="text-2xl font-bold text-[#1565C0] mb-8 flex items-center gap-2">
        <span className="w-1.5 h-6 bg-[#1565C0] rounded inline-block"></span>미디어
      </h1>

      {/* 필터 */}
      <div className="flex gap-2 mb-7 flex-wrap">
        {FILTERS.map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all border
              ${filter === f ? 'bg-[#1565C0] text-white border-[#1565C0]' : 'bg-white text-slate-500 border-blue-100 hover:border-[#1565C0] hover:text-[#1565C0]'}`}>
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-20 text-slate-400">불러오는 중...</div>
      ) : !items.length ? (
        <div className="text-center py-20 text-slate-400">등록된 미디어가 없습니다.</div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map(m => (
            <Link key={m.id} href={`/media/${m.id}`}
              className="bg-white rounded-xl border border-blue-100 overflow-hidden hover:shadow-md hover:border-[#1565C0]/30 transition-all group">
              <div className="aspect-video bg-blue-50 overflow-hidden">
                {m.thumbnail_url
                  ? <img src={m.thumbnail_url} alt={m.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  : <div className="w-full h-full flex items-center justify-center text-3xl text-blue-200">
                      {TYPE_ICONS[m.type] || '📁'}
                    </div>
                }
              </div>
              <div className="p-3">
                <span className="inline-block text-xs bg-blue-50 text-[#1565C0] font-medium px-2 py-0.5 rounded-full mb-1.5">
                  {TYPE_LABELS[m.type] || m.type}
                </span>
                <div className="text-sm font-semibold text-slate-700 leading-snug line-clamp-2">{m.title}</div>
                <div className="text-xs text-slate-400 mt-1">{m.published_date}</div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
