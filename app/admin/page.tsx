'use client'
import { useState, useEffect } from 'react'
import AdminEvents from '@/components/admin/AdminEvents'
import AdminPress from '@/components/admin/AdminPress'
import AdminMedia from '@/components/admin/AdminMedia'

const TABS = ['행사', '보도자료', '미디어']

export default function AdminPage() {
  const [loggedIn, setLoggedIn] = useState(false)
  const [id, setId] = useState('')
  const [pw, setPw] = useState('')
  const [err, setErr] = useState(false)
  const [tab, setTab] = useState('행사')

  useEffect(() => {
    if (sessionStorage.getItem('dj_admin') === '1') setLoggedIn(true)
  }, [])

  const login = () => {
    if (id === 'admin' && pw === 'dj0603') {
      sessionStorage.setItem('dj_admin', '1')
      setLoggedIn(true)
    } else setErr(true)
  }

  if (!loggedIn) return (
    <div className="min-h-screen flex items-center justify-center px-5">
      <div className="bg-white rounded-2xl border border-blue-100 shadow-sm p-10 w-full max-w-sm">
        <div className="text-center mb-7">
          <div className="text-3xl mb-2">🔐</div>
          <h1 className="text-lg font-bold text-[#1565C0]">관리자 로그인</h1>
          <p className="text-xs text-slate-400 mt-1">김대중재단 청년위원회</p>
        </div>
        <div className="space-y-3 mb-5">
          <input value={id} onChange={e => setId(e.target.value)} placeholder="아이디"
            className="w-full border border-blue-100 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#1565C0]" />
          <input type="password" value={pw} onChange={e => setPw(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && login()} placeholder="비밀번호"
            className="w-full border border-blue-100 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#1565C0]" />
        </div>
        {err && <p className="text-red-500 text-xs text-center mb-3">아이디 또는 비밀번호가 틀렸습니다.</p>}
        <button onClick={login} className="w-full bg-[#1565C0] text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-[#0D47A1] transition-colors">
          로그인
        </button>
      </div>
    </div>
  )

  return (
    <div className="max-w-5xl mx-auto px-5 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-[#1565C0]">관리자 대시보드</h1>
        <div className="flex gap-2">
          <a href="/" className="text-xs px-3 py-2 bg-blue-50 text-[#1565C0] rounded-lg border border-blue-100 hover:bg-blue-100 transition-colors">사이트 보기</a>
          <button onClick={() => { sessionStorage.removeItem('dj_admin'); setLoggedIn(false) }}
            className="text-xs px-3 py-2 bg-red-50 text-red-500 rounded-lg border border-red-100 hover:bg-red-100 transition-colors">
            로그아웃
          </button>
        </div>
      </div>

      {/* 탭 */}
      <div className="flex gap-1 mb-6 bg-blue-50 p-1 rounded-xl w-fit">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all
              ${tab === t ? 'bg-white text-[#1565C0] shadow-sm' : 'text-slate-500 hover:text-[#1565C0]'}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === '행사' && <AdminEvents />}
      {tab === '보도자료' && <AdminPress />}
      {tab === '미디어' && <AdminMedia />}
    </div>
  )
}
