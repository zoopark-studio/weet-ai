-- 인물 테이블
CREATE TABLE people (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  name TEXT NOT NULL,
  birth_date DATE,
  contact TEXT,
  location TEXT,
  interests TEXT[],
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 관계 테이블
CREATE TABLE relationships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  person_a_id UUID REFERENCES people(id) ON DELETE CASCADE,
  person_b_id UUID REFERENCES people(id) ON DELETE CASCADE,
  type TEXT NOT NULL, -- 'family', 'friend', 'colleague', 'business'
  strength INTEGER CHECK (strength >= 1 AND strength <= 5),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(person_a_id, person_b_id)
);

-- 인덱스 생성
CREATE INDEX idx_people_user ON people(user_id);
CREATE INDEX idx_people_location ON people(location);
CREATE INDEX idx_relationships_user ON relationships(user_id);
CREATE INDEX idx_relationships_persons ON relationships(person_a_id, person_b_id);

-- RLS (Row Level Security) 활성화
ALTER TABLE people ENABLE ROW LEVEL SECURITY;
ALTER TABLE relationships ENABLE ROW LEVEL SECURITY;

-- RLS 정책: 자신의 데이터만 접근 가능
CREATE POLICY "Users can view own people"
  ON people FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own people"
  ON people FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own people"
  ON people FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own people"
  ON people FOR DELETE
  USING (auth.uid() = user_id);

-- relationships 테이블도 동일하게
CREATE POLICY "Users can view own relationships"
  ON relationships FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own relationships"
  ON relationships FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own relationships"
  ON relationships FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own relationships"
  ON relationships FOR DELETE
  USING (auth.uid() = user_id);
