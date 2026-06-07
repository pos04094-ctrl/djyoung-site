'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

const BUCKET = 'djyoung-events'
type PressItem = { id: string; title: string; source: string | null; published_date: string; url: string | null; content: string | null; cover_image_url: string | null; event_id: string | null }
type EventRef = { id: string; event_name: string; event_date: string }

export default function AdminPress() {
  const [items, setItems] = useState<PressItem[]>([])
  const [eventRefs, setEventRefs] = useState<EventRef[]>([])
  const [editing, setEditing] = useState<PressItem | null>(null)
  const [isNew, setIsNew] = useState(false)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState('')

  const [fTitle, setFTitle] = useState('')
  const [fSource, setFSource] = useState('')
  const [fDate, setFDate] = useState('')
  const [fUrl, setFUrl] = useState('')
  const [fContent, setFContent] = useState('')
  const [fEventId, setFEventId] = useState('')
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [coverUrl, setCoverUrl] = useState<string | null>(null)

  useEffect(() => {
    loadItems()
    supabase.from('events').select('id, event_name, event_date').order('event_date', { ascending: false }).then(({ data }) => setEventRefs(data || []))
  }, [])

  async function loadItems() {
    const { data } = await supabase.from('press').select('*').order('published_date', { ascending: false })
    setItems(data || [])
  }

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(''), 3000) }

  function newForm() {
    setEditing(null); setIsNew(true)
    setFTitle(''); setFSource(''); setFDate(''); setFUrl(''); setFContent(''); setFEventId('')
    setCoverFile(null); setCoverUrl(null)
  }

  function editForm(p: PressItem) {
    setEditing(p); setIsNew(false)
    setFTitle(p.title); setFSource(p.source || ''); setFDate(p.published_date)
    setFUrl(p.url || ''); setFContent(p.content || ''); setFEventId(p.event_id || '')
    setCoverFile(null); setCoverUrl(p.cover_image_url)
  }

  async function save() {
    if (!fTitle.trim() || !fDate) { showToast('제목과 날짜를 입력하세요.'); return }
    setSaving(true)
    try {
      let finalCoverUrl = coverUrl
      if (coverFile) {
        const ext = coverFile.name.split('.').pop()
        const path = `press/${fDate}_${Date.now()}.${ext}`
        await supabase.storage.from(BUCKET).upload(path, coverFile, { upsert: true })
        finalCoverUrl = supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
      }
      const payload = { title: fTitle.trim(), source: fSource || null, published_date: fDate, url: fUrl || null, content: fContent || null, cover_image_url: finalCoverUrl, event_id: fEventId || null }
      const { error } = editing
        ? await supabase.from('press').update(payload).eq('id', editing.id)
        : await supabase.from('press').insert(payload)
      if (error) throw error
      showToast(editing ? '수정되었습니다.' : '등록되었습니다.')
      setEditing(null); setIsNew(false); await loadItems()
    } catch(e: any) { showToast('오류: ' + e.message) }
    finally { setSaving(false) }
  }

  async function del(id: string) {
    if (!confirm('삭제하시겠습니까?')) return
    await supabase.from('press').delete().eq('id', id)
    showToast('삭제되었습니다.'); await loadItems()
  }

  const showForm = isNew || !!editing

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="bg-white rounded-xl border border-blue-100 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-sm text-[#1565C0]">보도자료 목록</h2>
          <button onClick={newForm} className="text-xs bg-[#1565C0] text-white px-3 py-1.5 rounded-lg hover:bg-[#0D47A1] transition-colors">+ 새 보도자료</button>
        </div>
        {items.length === 0 ? <p className="text-slate-400 text-sm text-center py-8">등록된 보도자료가 없습니다.</p> : (
          <div className="space-y-2 max-h-[500px] overflow-y-auto">
            {items.map(p => (
              <div key={p.id} className={`flex items-center gap-2 p-3 rounded-lg border transition-all ${editing?.id === p.id ? 'border-[#1565C0] bg-blue-50' : 'border-slate-100 hover:border-blue-200'}`}>
                <div className="flex-1 min-w-0 cursor-pointer" onClick={() => editForm(p)}>
                  <div className="text-xs text-slate-400">{p.source && `${p.source} · `}{p.published_date}</div>
                  <div className="text-sm font-medium text-slate-700 truncate">{p.title}</div>
                </div>
                <button onClick={() => editForm(p)} className="text-xs px-2 py-1 bg-blue-50 text-[#1565C0] rounded border border-blue-100">수정</button>
                <button onClick={() => del(p.id)} className="text-xs px-2 py-1 bg-red-50 text-red-500 rounded border border-red-100">삭제</button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl border border-blue-100 p-5">
        {!showForm ? (
          <div className="text-center text-slate-400 text-sm py-16">좌측에서 항목을 선택하거나 새로 등록하세요.</div>
        ) : (
          <div>
            <h2 className="font-bold text-sm text-[#1565C0] mb-4">{isNew ? '새 보도자료 등록' : '보도자료 수정'}</h2>
            <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
              <div>
                <label className="text-xs font-semibold text-slate-500 mb-1 block">제목 *</label>
                <input value={fTitle} onChange={e => setFTitle(e.target.value)} placeholder="보도자료 제목"
                  className="w-full border border-blue-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#1565C0]" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-semibold text-slate-500 mb-1 block">언론사</label>
                  <input value={fSource} onChange={e => setFSource(e.target.value)} placeholder="예: 한겨레"
                    className="w-full border border-blue-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#1565C0]" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 mb-1 block">날짜 *</label>
                  <input type="date" value={fDate} onChange={e => setFDate(e.target.value)}
                    className="w-full border border-blue-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#1565C0]" />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 mb-1 block">원문 링크</label>
                <input value={fUrl} onChange={e => setFUrl(e.target.value)} placeholder="https://..."
                  className="w-full border border-blue-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#1565C0]" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 mb-1 block">내용</label>
                <textarea value={fContent} onChange={e => setFContent(e.target.value)} rows={4} placeholder="보도 내용 요약"
                  className="w-full border border-blue-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#1565C0] resize-none" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 mb-1 block">관련 행사 연결</label>
                <select value={fEventId} onChange={e => setFEventId(e.target.value)}
                  className="w-full border border-blue-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#1565C0]">
                  <option value="">없음</option>
                  {eventRefs.map(ev => (
                    <option key={ev.id} value={ev.id}>{ev.event_date} · {ev.event_name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 mb-1 block">대표 이미지</label>
                {coverUrl && <img src={coverUrl} className="w-full h-24 object-cover rounded-lg mb-2 border border-blue-100" />}
                <label className="block border-2 border-dashed border-blue-100 rounded-lg p-3 text-center cursor-pointer hover:border-[#1565C0] transition-colors">
                  <span className="text-xs text-slate-400">📷 클릭하여 업로드</span>
                  <input type="file" accept="image/*" className="hidden" onChange={e => {
                    const f = e.target.files?.[0]; if (!f) return
                    setCoverFile(f); setCoverUrl(URL.createObjectURL(f))
                  }} />
                </label>
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button onClick={() => { setEditing(null); setIsNew(false) }} className="flex-1 py-2 border border-blue-100 text-slate-500 rounded-lg text-sm">취소</button>
              <button onClick={save} disabled={saving} className="flex-1 py-2 bg-[#1565C0] text-white rounded-lg text-sm font-semibold hover:bg-[#0D47A1] transition-colors disabled:opacity-60">
                {saving ? '저장 중...' : '저장'}
              </button>
            </div>
          </div>
        )}
      </div>
      {toast && <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-sm px-5 py-3 rounded-xl shadow-lg z-50">{toast}</div>}
    </div>
  )
}
