'use client'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

const navLinks = [
  { href: '/archive', label: '아카이브' },
  { href: '/press', label: '보도자료' },
  { href: '/media', label: '미디어' },
  { href: '/about', label: '위원회 소개' },
]

export default function Header() {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="bg-white border-b border-blue-100 shadow-sm sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-5 h-[72px] flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/logo.png"
            alt="김대중재단 청년위원회"
            width={140}
            height={56}
            className="h-14 w-auto object-contain"
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
          />
          <span className="text-[#1565C0] font-bold text-sm leading-tight hidden" id="logo-fallback">
            김대중재단<br />청년위원회
          </span>
        </Link>

        {/* 데스크탑 nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map(link => (
            <Link
              key={link.href}
              href={link.href}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all
                ${pathname.startsWith(link.href)
                  ? 'bg-blue-50 text-[#1565C0]'
                  : 'text-slate-500 hover:bg-blue-50 hover:text-[#1565C0]'
                }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* 모바일 햄버거 */}
        <button
          className="md:hidden p-2 text-slate-500"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <div className="w-5 h-0.5 bg-current mb-1"></div>
          <div className="w-5 h-0.5 bg-current mb-1"></div>
          <div className="w-5 h-0.5 bg-current"></div>
        </button>
      </div>

      {/* 모바일 메뉴 */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-blue-100 px-5 py-3 flex flex-col gap-1">
          {navLinks.map(link => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-all
                ${pathname.startsWith(link.href)
                  ? 'bg-blue-50 text-[#1565C0]'
                  : 'text-slate-500'
                }`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  )
}
