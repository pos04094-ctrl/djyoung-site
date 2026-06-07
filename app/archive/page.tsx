'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

const MONTHS = [4, 5, 6]
const YEAR = 2026
const MONTH_NAMES = ['','1월','2월','3월','4월','5월','6월','7월','8월','9월','10월','11월','12월']
const DAY_NAMES = ['일','월','화','수','목','금','토']

type EventItem = { id: string; event_date: string; event_name: string }

export default function ArchivePage() {
  const [events, setEvents] = useState<EventItem[]>([])
  const [monthIdx, setMonthIdx] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('events').select('id, event_date, event_name').order('event_date')
      .then(({ data }) => { setEvents(data || []); setLoading(false) })
  }, [])

  const eventMap: Record<string, EventItem[]> = {}
  events.forEach(e => {
    if (!eventMap[e.event_date]) eventMap[e.event_date] = []
    eventMap[e.event_date].push(e)
  })

  const month = MONTHS[monthIdx]
  const firstDay = new Date(YEAR, month - 1, 1).getDay()
  const lastDate = new Date(YEAR, month, 0).getDate()
  const today = new Date()

  const cells = []
  for (let i = 0; i < firstDay; i++) cells.push(null)
  for (let d = 1; d <= lastDate; d++) cells.push(d)

  return (
    <div className="max-w-4xl mx-auto px-5 py-10">
      <h1 className="text-2xl font-bold text-[#1565C0] mb-8 flex items-center gap-2">
        <span className="w-1.5 h-6 bg-[#1565C0] rounded inline-block"></span>
        활동 아카이브
      </h1>

      {/* 월 네비게이션 */}
      <div className="flex items-center justify-center gap-6 mb-4">
        <button onClick={() => setMonthIdx(i => Math.max(0, i-1))} disabled={monthIdx === 0}
          className="w-10 h-10 rounded-full border border-blue-200 text-[#1565C0] text-xl flex items-center justify-center hover:bg-[#1565C0] hover:text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed">
          ‹
        </button>
        <span className="text-xl font-bold text-[#0D47A1] w-28 text-center">2026년 {MONTH_NAMES[month]}</span>
        <button onClick={() => setMonthIdx(i => Math.min(2, i+1))} disabled={monthIdx === 2}
          className="w-10 h-10 rounded-full border border-blue-200 text-[#1565C0] text-xl flex items-center justify-center hover:bg-[#1565C0] hover:text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed">
          ›
        </button>
      </div>

      <div className="flex justify-center gap-2 mb-6">
        {[0,1,2].map(i => (
          <button key={i} onClick={() => setMonthIdx(i)}
            className={`w-2 h-2 rounded-full transition-all ${i === monthIdx ? 'bg-[#1565C0] scale-125' : 'bg-blue-200'}`} />
        ))}
      </div>

      {loading ? (
        <div className="text-center py-20 text-slate-400">불러오는 중...</div>
      ) : (
        <div className="bg-white rounded-xl border border-blue-100 shadow-sm overflow-hidden">
          {/* 요일 헤더 */}
          <div className="grid grid-cols-7 bg-[#1565C0]">
            {DAY_NAMES.map((d, i) => (
              <div key={d} className={`text-center py-3 text-xs font-semibold
                ${i === 0 ? 'text-red-200' : i === 6 ? 'text-blue-200' : 'text-white'}`}>
                {d}
              </div>
            ))}
          </div>

          {/* 날짜 셀 */}
          <div className="grid grid-cols-7">
            {cells.map((d, i) => {
              if (!d) return <div key={`empty-${i}`} className="min-h-[80px] border-r border-b border-slate-100 bg-slate-50/50" />
              const dateStr = `${YEAR}-${String(month).padStart(2,'0')}-${String(d).padStart(2,'0')}`
              const dow = (firstDay + d - 1) % 7
              const isToday = today.getFullYear() === YEAR && today.getMonth()+1 === month && today.getDate() === d
              const dayEvents = eventMap[dateStr] || []

              return (
                <div key={d} className={`min-h-[80px] border-r border-b border-slate-100 p-1.5 md:p-2
                  ${(i+1) % 7 === 0 ? 'border-r-0' : ''}
                  ${dayEvents.length > 0 ? 'bg-white' : 'bg-white'}`}>
                  <div className={`w-6 h-6 flex items-center justify-center text-xs font-semibold mb-1 rounded-full
                    ${isToday ? 'bg-[#1565C0] text-white' : dow === 0 ? 'text-red-500' : dow === 6 ? 'text-[#1565C0]' : 'text-slate-700'}`}>
                    {d}
                  </div>
                  {dayEvents.map(ev => (
                    <Link key={ev.id} href={`/events/${ev.id}`}
                      className="block bg-[#1565C0] text-white rounded text-[9px] md:text-[10px] font-medium px-1.5 py-0.5 mb-0.5 leading-snug hover:bg-[#0D47A1] transition-colors truncate">
                      {ev.event_name}
                    </Link>
                  ))}
                </div>
              )
            })}
          </div>
        </div>
      )}

      <div className="flex items-center justify-center gap-2 mt-5 text-xs text-slate-400">
        <div className="w-3 h-3 bg-[#1565C0] rounded"></div>
        <span>행사 등록된 날짜 (클릭하여 상세 보기)</span>
      </div>
    </div>
  )
}
