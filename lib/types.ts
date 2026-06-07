export type Event = {
  id: string
  event_date: string
  event_name: string
  description: string | null
  cover_image_url: string | null
  photos: string[]
  video_urls: string[]
  created_at: string
}

export type Press = {
  id: string
  title: string
  source: string | null
  published_date: string
  url: string | null
  content: string | null
  cover_image_url: string | null
  event_id: string | null
  created_at: string
}

export type Media = {
  id: string
  title: string
  type: 'video' | 'poster' | 'document' | 'other'
  url: string | null
  file_url: string | null
  thumbnail_url: string | null
  description: string | null
  published_date: string
  created_at: string
}
