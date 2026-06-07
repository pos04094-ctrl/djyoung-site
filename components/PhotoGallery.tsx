'use client'
import { useState } from 'react'

export default function PhotoGallery({ photos }: { photos: string[] }) {
  const [lightbox, setLightbox] = useState<number | null>(null)

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {photos.map((url, i) => (
          <div key={i} onClick={() => setLightbox(i)}
            className="aspect-[4/3] rounded-lg overflow-hidden border border-blue-100 cursor-pointer group">
            <img src={url} alt={`사진 ${i+1}`} loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          </div>
        ))}
      </div>

      {lightbox !== null && (
        <div className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center"
          onClick={() => setLightbox(null)}>
          <button className="absolute top-5 right-6 text-white text-3xl leading-none" onClick={() => setLightbox(null)}>×</button>
          <button className="absolute left-4 top-1/2 -translate-y-1/2 text-white text-4xl px-3 py-2 bg-white/10 rounded-lg"
            onClick={e => { e.stopPropagation(); setLightbox(i => i! > 0 ? i! - 1 : photos.length - 1) }}>‹</button>
          <img src={photos[lightbox]} alt="" className="max-w-[90vw] max-h-[85vh] rounded-lg object-contain"
            onClick={e => e.stopPropagation()} />
          <button className="absolute right-4 top-1/2 -translate-y-1/2 text-white text-4xl px-3 py-2 bg-white/10 rounded-lg"
            onClick={e => { e.stopPropagation(); setLightbox(i => i! < photos.length - 1 ? i! + 1 : 0) }}>›</button>
        </div>
      )}
    </>
  )
}
