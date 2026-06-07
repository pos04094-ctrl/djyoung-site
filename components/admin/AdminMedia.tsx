'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

const BUCKET = 'djyoung-events'
type MediaItem = { id: string; title: string; type: string; url: string | null; file_url: string | null; thumbnail_url: string | null; description: string | null; published_date: string }
const TYPES = [{ value: 'video', label: '영상' }, { value: 'poster', label: '웹자보' }, { value: 'document', label: '정책제안서' }, { value: 'other', label: '기타' }]

export default function AdminMedia() {
  const [items, setItems] = useState<MediaItem[]>([])
  const [editing, setEditing] = useState<MediaItem | null>(null)
  const [isNew, setIsNew] = useState(false)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState('')

  const [fTitle, setFTitle] = useState('')
  const [fType, setFType] = useState('video')
  const [fUrl, setFUrl] = useState('')
  const [fDesc, setFDesc] = useState('')
  const [fDate, setFDate] = useState('')
  const [thumbFile, setThumbFile] = useState<File | null>(null)
  const [thumbUrl, setThumbUrl] = useState<string | null>(null)
  const [docFile, setDocFile] = useState<File | null>(null)
  const [docFileName, setDocFileName] = useState('')

  useEffect(() => { loadItems() }, [])

  async function loadItems() {
    const { data } = await supabase.from('media').select('*').order('published_date', { ascending: false })
    setItems(data || [])
  }

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(''), 3000) }

  function newForm() {
    setEditing(null); setIsNew(true)
    setFTitle(''); setFType('video'); setFUrl(''); setFDesc(''); setFDate('')
    setThumbFile(null); setThumbUrl(null); setDocFile(null); setDocFileName('')
  }

  function editForm(m: MediaItem) {
    setEditing(m); setIsNew(false)
    setFTitle(m.title); setFType(m.type); setFUrl(m.url || ''); setFDesc(m.description || ''); setFDate(m.published_date)
    setThumbFile(null); setThumbUrl(m.thumbnail_url); setDocFile(null); setDocFileName('')
  }

  async function save() {
    if (!fTitle.trim() || !fDate) { showToast('제목과 날짜를 입력하세요.'); return }
    setSaving(true)
    try {
      let finalThumbUrl = thumbUrl
      if (thumbFile) {
        const ext = thumbFile.name.split('.').pop()
        const path = `media/thumb_${fDate}_${Date.now()}.${ext}`
        await supabase.storage.from(BUCKET).upload(path, thumbFile, { upsert: true })
        finalThumbUrl = supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
      }
      let finalFileUrl = editing?.file_url || null
      if (docFile) {
        const path = `media/doc_${fDate}_${Date.now()}_${docFile.name}`
        await supabase.storage.from(BUCKET).upload(path, docFile, { upsert: true })
        finalFileUrl = supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
      }
      const payload = { title: fTitle.trim(), type: fType, url: fUrl || null, file_url: finalFileUrl, thumbnail_url: finalThumbUrl, description: fDesc || null, published_date: fDate }
      const { error } = editing
        ? await supabase.from('media').update(payload).eq('id', editing.id)
        : await supabase.from('media').insert(payload)
      if (error) throw error
      showToast(editing ? '수정되었습니다.' : '등록되었습니다.')
      setEditing(null); setIsNew(false); await loadItems()
    } catch(e: any) { showToast('오류: ' + e.message) }
    finally { setSaving(false) }
  }

  async function del(id: string) {
    if (!confirm('삭제하시겠습니까?')) return
    await supabase.from('media').delete().eq('id', id)
    showToast('삭제되었습니다.'); await loadItems()
  }

  const showForm = isNew || !!editing

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="bg-white rounded-xl border border-blue-100 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-sm text-[#1565C0]">미디어 목록</h2>
          <button onClick={newForm} className="text-xs bg-[#1565C0] text-white px-3 py-1.5 rounded-lg hover:bg-[#0D47A1] transition-colors">+ 새 미디어</button>
        </div>
        {items.length === 0 ? <p className="text-slate-400 text-sm text-center py-8">등록된 미디어가 없습니다.</p> : (
          <div className="space-y-2 max-h-[500px] overflow-y-auto">
            {items.map(m => (
              <div key={m.id} className={`flex items-center gap-2 p-3 rounded-lg border transition-all ${editing?.id === m.id ? 'border-[#1565C0] bg-blue-50' : 'border-slate-100 hover:border-blue-200'}`}>
                <div className="flex-1 min-w-0 cursor-pointer" onClick={() => editForm(m)}>
                  <div className="text-xs text-slate-400">{TYPES.find(t => t.value === m.type)?.label} · {m.published_date}</div>
                  <div className="text-sm font-medium text-slate-700 truncate">{m.title}</div>
                </div>
                <button onClick={() => editForm(m)} className="text-xs px-2 py-1 bg-blue-50 text-[#1565C0] rounded border border-blue-100">수정</button>
                <button onClick={() => del(m.id)} className="text-xs px-2 py-1 bg-red-50 text-red-500 rounded border border-red-100">삭제</button>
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
            <h2 className="font-bold text-sm text-[#1565C0] mb-4">{isNew ? '새 미디어 등록' : '미디어 수정'}</h2>
            <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
              <div>
                <label className="text-xs font-semibold text-slate-500 mb-1 block">제목 *</label>
                <input value={fTitle} onChange={e => setFTitle(e.target.value)} placeholder="미디어 제목"
                  className="w-full border border-blue-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#1565C0]" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-semibold text-slate-500 mb-1 block">유형</label>
                  <select value={fType} onChange={e => setFType(e.target.value)}
                    className="w-full border border-blue-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#1565C0]">
                    {TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 mb-1 block">날짜 *</label>
                  <input type="date" value={fDate} onChange={e => setFDate(e.target.value)}
                    className="w-full border border-blue-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#1565C0]" />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 mb-1 block">링크 URL (영상/외부 링크)</label>
                <input value={fUrl} onChange={e => setFUrl(e.target.value)} placeholder="https://youtube.com/..."
                  className="w-full border border-blue-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#1565C0]" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 mb-1 block">설명</label>
                <textarea value={fDesc} onChange={e => setFDesc(e.target.value)} rows={3} placeholder="설명 (선택)"
                  className="w-full border border-blue-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#1565C0] resize-none" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 mb-1 block">썸네일 이미지</label>
                {thumbUrl && <img src={thumbUrl} className="w-full h-24 object-cover rounded-lg mb-2 border border-blue-100" />}
                <label className="block border-2 border-dashed border-blue-100 rounded-lg p-3 text-center cursor-pointer hover:border-[#1565C0] transition-colors">
                  <span className="text-xs text-slate-400">📷 썸네일 업로드</span>
                  <input type="file" accept="image/*" className="hidden" onChange={e => {
                    const f = e.target.files?.[0]; if (!f) return
                    setThumbFile(f); setThumbUrl(URL.createObjectURL(f))
                  }} />
                </label>
              </div>
              {(fType === 'document' || fType === 'poster') && (
                <div>
                  <label className="text-xs font-semibold text-slate-500 mb-1 block">파일 업로드 (PDF/이미지)</label>
                  <label className="block border-2 border-dashed border-blue-100 rounded-lg p-3 text-center cursor-pointer hover:border-[#1565C0] transition-colors">
                    <span className="text-xs text-slate-400">{docFileName || '📎 파일 선택'}</span>
                    <input type="file" accept=".pdf,.jpg,.png,.webp" className="hidden" onChange={e => {
                      const f = e.target.files?.[0]; if (!f) return
                      setDocFile(f); setDocFileName(f.name)
                    }} />
                  </label>
                </div>
              )}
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
