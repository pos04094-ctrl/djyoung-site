-- 1. events 테이블
CREATE TABLE IF NOT EXISTS events (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  event_date date NOT NULL,
  event_name text NOT NULL,
  description text,
  cover_image_url text,
  photos jsonb DEFAULT '[]'::jsonb,
  video_urls jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 2. press 테이블
CREATE TABLE IF NOT EXISTS press (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  source text,
  published_date date NOT NULL,
  url text,
  content text,
  cover_image_url text,
  event_id uuid REFERENCES events(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- 3. media 테이블
CREATE TABLE IF NOT EXISTS media (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  type text NOT NULL CHECK (type IN ('video','poster','document','other')),
  url text,
  file_url text,
  thumbnail_url text,
  description text,
  published_date date NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- 4. RLS 활성화
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE press ENABLE ROW LEVEL SECURITY;
ALTER TABLE media ENABLE ROW LEVEL SECURITY;

-- 5. 공개 읽기 정책
CREATE POLICY "Public read events" ON events FOR SELECT USING (true);
CREATE POLICY "Public read press" ON press FOR SELECT USING (true);
CREATE POLICY "Public read media" ON media FOR SELECT USING (true);

-- 6. anon 쓰기 정책
CREATE POLICY "Anon insert events" ON events FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Anon update events" ON events FOR UPDATE TO anon USING (true);
CREATE POLICY "Anon delete events" ON events FOR DELETE TO anon USING (true);

CREATE POLICY "Anon insert press" ON press FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Anon update press" ON press FOR UPDATE TO anon USING (true);
CREATE POLICY "Anon delete press" ON press FOR DELETE TO anon USING (true);

CREATE POLICY "Anon insert media" ON media FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Anon update media" ON media FOR UPDATE TO anon USING (true);
CREATE POLICY "Anon delete media" ON media FOR DELETE TO anon USING (true);

-- 7. Storage 정책 (버킷명: djyoung-events, Public으로 생성 필요)
CREATE POLICY "Allow public upload" ON storage.objects FOR INSERT TO anon WITH CHECK (bucket_id = 'djyoung-events');
CREATE POLICY "Allow public update" ON storage.objects FOR UPDATE TO anon USING (bucket_id = 'djyoung-events');
CREATE POLICY "Allow public delete" ON storage.objects FOR DELETE TO anon USING (bucket_id = 'djyoung-events');
CREATE POLICY "Allow public read" ON storage.objects FOR SELECT TO anon USING (bucket_id = 'djyoung-events');
