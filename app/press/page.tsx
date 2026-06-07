import { supabase } from '@/lib/supabase'
import Link from 'next/link'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function PressPage() {
  const { data: items } = await supabase.from('press').select('id, title, source, published_date, cover_image_url, content').order('published_date', { ascending: false })

  return (
    <div className="max-w-4xl mx-auto px-5 py-10">
      <h1 className="text-2xl font-bold text-[#1565C0] mb-8 flex items-center gap-2">
        <span className="w-1.5 h-6 bg-[#1565C0] rounded inline-block"></span>보도자료
      </h1>

      {!items || items.length === 0 ? (
        <div className="text-center py-20 text-slate-400">등록된 보도자료가 없습니다.</div>
      ) : (
        <div className="space-y-4">
          {items.map(p => (
            <Link key={p.id} href={`/press/${p.id}`}
              className="flex gap-4 bg-white rounded-xl border border-blue-100 p-4 hover:shadow-md hover:border-[#1565C0]/30 transition-all group">
              <div className="w-24 h-20 bg-blue-50 rounded-lg overflow-hidden flex-shrink-0">
                {p.cover_image_url
                  ? <img src={p.cover_image_url} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  : <div className="w-full h-full flex items-center justify-center text-blue-200 text-2xl">📰</div>
                }
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs text-slate-400 mb-1">{p.source && `${p.source} · `}{p.published_date}</div>
                <div className="text-sm font-semibold text-slate-800 group-hover:text-[#1565C0] transition-colors leading-snug mb-2">{p.title}</div>
                {p.content && <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{p.content}</p>}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
