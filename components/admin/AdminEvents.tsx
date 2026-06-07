'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

const BUCKET = 'djyoung-events'
type EventItem = { id: string; event_date: string; event_name: string; description: string | null; cover_image_url: string | null; photos: string[]; video_urls: string[] }

export default function AdminEvents() {
  const [events, setEvents] = useState<EventItem[]>([])
  const [editing, setEditing] = useState<EventItem | null>(null)
  const [isNew, setIsNew] = useState(false)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState('')

  // form state
  const [fDate, setFDate] = useState('')
  const [fName, setFName] = useState('')
  const [fDesc, setFDesc] = useState('')
  const [fVideos, setFVideos] = useState<string[]>([''])
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [coverUrl, setCoverUrl] = useState<string | null>(null)
  const [photoFiles, setPhotoFiles] = useState<{file: File, preview: string}[]>([])
  const [existingPhotos, setExistingPhotos] = useState<string[]>([])

  useEffect(() => { loadEvents() }, [])

  async function loadEvents() {
    const { data } = await supabase.from('events').select('*').order('event_date', { ascending: false })
    setEvents(data || [])
  }

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(''), 3000) }

  function newForm() {
    setEditing(null); setIsNew(true)
    setFDate(''); setFName(''); setFDesc(''); setFVideos([''])
    setCoverFile(null); setCoverUrl(null); setPhotoFiles([]); setExistingPhotos([])
  }

  function editForm(ev: EventItem) {
    setEditing(ev); setIsNew(false)
    setFDate(ev.event_date); setFName(ev.event_name); setFDesc(ev.description || '')
    setFVideos(ev.video_urls?.length ? ev.video_urls : [''])
    setCoverFile(null); setCoverUrl(ev.cover_image_url)
    setPhotoFiles([]); setExistingPhotos(ev.photos || [])
  }

  function cancelForm() { setEditing(null); setIsNew(false) }

  async function uploadFile(file: File, path: string) {
    const { error } = await supabase.storage.from(BUCKET).upload(path, file, { upsert: true })
    if (error) throw error
    return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
  }

  async function save() {
    if (!fDate || !fName.trim()) { showToast('날짜와 행사 이름을 입력하세요.'); return }
    setSaving(true)
    try {
      let finalCoverUrl = coverUrl
      if (coverFile) {
        const ext = coverFile.name.split('.').pop()
        finalCoverUrl = await uploadFile(coverFile, `covers/${fDate}_${Date.now()}.${ext}`)
      }
      const newPhotoUrls = await Promise.all(
        photoFiles.map(pf => uploadFile(pf.file, `photos/${fDate}_${Date.now()}_${Math.random().toString(36).slice(2,6)}.${pf.file.name.split('.').pop()}`))
      )
      const allPhotos = [...existingPhotos, ...newPhotoUrls]
      const videos = fVideos.filter(v => v.trim())
      const payload = { event_date: fDate, event_name: fName.trim(), description: fDesc || null, cover_image_url: finalCoverUrl, photos: allPhotos, video_urls: videos, updated_at: new Date().toISOString() }

      const { error } = editing
        ? await supabase.from('events').update(payload).eq('id', editing.id)
        : await supabase.from('events').insert(payload)
      if (error) throw error

      showToast(editing ? '수정되었습니다.' : '등록되었습니다.')
      cancelForm(); await loadEvents()
    } catch(e: any) { showToast('오류: ' + e.message) }
    finally { setSaving(false) }
  }

  async function del(id: string) {
    if (!confirm('삭제하시겠습니까?')) return
    await supabase.from('events').delete().eq('id', id)
    showToast('삭제되었습니다.'); await loadEvents()
  }

  const showForm = isNew || !!editing

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* 목록 */}
      <div className="bg-white rounded-xl border border-blue-100 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-sm text-[#1565C0]">행사 목록</h2>
          <button onClick={newForm} className="text-xs bg-[#1565C0] text-white px-3 py-1.5 rounded-lg hover:bg-[#0D47A1] transition-colors">+ 새 행사</button>
        </div>
        {events.length === 0 ? <p className="text-slate-400 text-sm text-center py-8">등록된 행사가 없습니다.</p> : (
          <div className="space-y-2 max-h-[500px] overflow-y-auto">
            {events.map(ev => (
              <div key={ev.id} className={`flex items-center gap-2 p-3 rounded-lg border transition-all ${editing?.id === ev.id ? 'border-[#1565C0] bg-blue-50' : 'border-slate-100 hover:border-blue-200'}`}>
                <div className="flex-1 min-w-0 cursor-pointer" onClick={() => editForm(ev)}>
                  <div className="text-xs text-slate-400">{ev.event_date}</div>
                  <div className="text-sm font-medium text-slate-700 truncate">{ev.event_name}</div>
                </div>
                <button onClick={() => editForm(ev)} className="text-xs px-2 py-1 bg-blue-50 text-[#1565C0] rounded border border-blue-100">수정</button>
                <button onClick={() => del(ev.id)} className="text-xs px-2 py-1 bg-red-50 text-red-500 rounded border border-red-100">삭제</button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 폼 */}
      <div className="bg-white rounded-xl border border-blue-100 p-5">
        {!showForm ? (
          <div className="text-center text-slate-400 text-sm py-16">좌측에서 행사를 선택하거나 새 행사를 등록하세요.</div>
        ) : (
          <div>
            <h2 className="font-bold text-sm text-[#1565C0] mb-4">{isNew ? '새 행사 등록' : '행사 수정'}</h2>
            <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
              <div>
                <label className="text-xs font-semibold text-slate-500 mb-1 block">날짜 *</label>
                <input type="date" value={fDate} onChange={e => setFDate(e.target.value)} min="2026-04-01" max="2026-12-31"
                  className="w-full border border-blue-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#1565C0]" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 mb-1 block">행사 이름 *</label>
                <input value={fName} onChange={e => setFName(e.target.value)} placeholder="행사 이름"
                  className="w-full border border-blue-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#1565C0]" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 mb-1 block">행사 설명</label>
                <textarea value={fDesc} onChange={e => setFDesc(e.target.value)} rows={3} placeholder="행사 내용 설명"
                  className="w-full border border-blue-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#1565C0] resize-none" />
              </div>

              {/* 대표 이미지 */}
              <div>
                <label className="text-xs font-semibold text-slate-500 mb-1 block">대표 이미지</label>
                {coverUrl && <img src={coverUrl} className="w-full h-28 object-cover rounded-lg mb-2 border border-blue-100" />}
                <label className="block border-2 border-dashed border-blue-100 rounded-lg p-3 text-center cursor-pointer hover:border-[#1565C0] transition-colors">
                  <span className="text-xs text-slate-400">📷 클릭하여 업로드</span>
                  <input type="file" accept="image/*" className="hidden" onChange={e => {
                    const f = e.target.files?.[0]; if (!f) return
                    setCoverFile(f); setCoverUrl(URL.createObjectURL(f))
                  }} />
                </label>
              </div>

              {/* 영상 링크 */}
              <div>
                <label className="text-xs font-semibold text-slate-500 mb-1 block">영상 링크</label>
                {fVideos.map((v, i) => (
                  <div key={i} className="flex gap-2 mb-1.5">
                    <input value={v} onChange={e => { const arr = [...fVideos]; arr[i] = e.target.value; setFVideos(arr) }}
                      placeholder="https://youtube.com/..."
                      className="flex-1 border border-blue-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#1565C0]" />
                    <button onClick={() => setFVideos(fVideos.filter((_, j) => j !== i))}
                      className="w-8 h-8 flex items-center justify-center bg-red-50 text-red-400 rounded-lg text-lg">×</button>
                  </div>
                ))}
                <button onClick={() => setFVideos([...fVideos, ''])} className="text-xs text-[#1565C0] hover:underline">+ 링크 추가</button>
              </div>

              {/* 관련 사진 */}
              <div>
                <label className="text-xs font-semibold text-slate-500 mb-1 block">관련 사진 (최대 10장)</label>
                <div className="grid grid-cols-4 gap-1.5 mb-2">
                  {existingPhotos.map((url, i) => (
                    <div key={i} className="relative aspect-square rounded-lg overflow-hidden border border-blue-100">
                      <img src={url} className="w-full h-full object-cover" />
                      <button onClick={() => setExistingPhotos(existingPhotos.filter((_, j) => j !== i))}
                        className="absolute top-0.5 right-0.5 w-5 h-5 bg-black/60 text-white rounded-full text-xs flex items-center justify-center">×</button>
                    </div>
                  ))}
                  {photoFiles.map((pf, i) => (
                    <div key={i} className="relative aspect-square rounded-lg overflow-hidden border border-blue-100">
                      <img src={pf.preview} className="w-full h-full object-cover" />
                      <button onClick={() => setPhotoFiles(photoFiles.filter((_, j) => j !== i))}
                        className="absolute top-0.5 right-0.5 w-5 h-5 bg-black/60 text-white rounded-full text-xs flex items-center justify-center">×</button>
                    </div>
                  ))}
                </div>
                {existingPhotos.length + photoFiles.length < 10 && (
                  <label className="block border-2 border-dashed border-blue-100 rounded-lg p-3 text-center cursor-pointer hover:border-[#1565C0] transition-colors">
                    <span className="text-xs text-slate-400">🖼️ 사진 추가 (복수 선택)</span>
                    <input type="file" accept="image/*" multiple className="hidden" onChange={e => {
                      const files = Array.from(e.target.files || [])
                      const remaining = 10 - existingPhotos.length - photoFiles.length
                      const newFiles = files.slice(0, remaining).map(f => ({ file: f, preview: URL.createObjectURL(f) }))
                      setPhotoFiles([...photoFiles, ...newFiles])
                      e.target.value = ''
                    }} />
                  </label>
                )}
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <button onClick={cancelForm} className="flex-1 py-2 border border-blue-100 text-slate-500 rounded-lg text-sm hover:bg-slate-50 transition-colors">취소</button>
              <button onClick={save} disabled={saving} className="flex-1 py-2 bg-[#1565C0] text-white rounded-lg text-sm font-semibold hover:bg-[#0D47A1] transition-colors disabled:opacity-60">
                {saving ? '저장 중...' : '저장'}
              </button>
            </div>
          </div>
        )}
      </div>

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-sm px-5 py-3 rounded-xl shadow-lg z-50 whitespace-nowrap">
          {toast}
        </div>
      )}
    </div>
  )
}
