# 인맥 네트워크 시각화 MVP 가이드

## 프로젝트 개요

옵시디언 스타일의 네트워크 그래프로 개인 인맥을 시각화하고 관리하는 웹 애플리케이션

**핵심 가치**: 인물 간 관계를 시각적으로 파악하고, 필터링을 통해 특정 조건의 인맥을 빠르게 찾기

---

## MVP 범위 (1차 목표)

### ✅ 필수 기능
1. **인물 관리**
   - 인물 추가/수정/삭제
   - 기본 정보: 이름, 생년월일, 연락처, 거주지, 관심사

2. **관계 연결**
   - 두 인물 간 관계 생성
   - 관계 유형 선택 (가족, 친구, 동료, 비즈니스)
   - 관계 강도 설정 (1-5)

3. **네트워크 시각화**
   - 전체 인맥 네트워크 그래프
   - 노드 클릭 시 상세 정보 표시
   - 관계선으로 연결 시각화

4. **기본 필터링**
   - 거주지 필터
   - 나이대 필터
   - 관심사 필터
   - 필터 적용 시 해당 노드 하이라이트

### ❌ 나중에 추가할 기능
- 명함 스캔 OCR
- 프로젝트 엔티티
- 타임라인 뷰
- 고급 통계/분석
- 관계 경로 탐색 (A-B-C 연결)

---

## 기술 스택

```
Frontend: Next.js 14 (App Router) + TypeScript
Database: Supabase (PostgreSQL)
Visualization: Cytoscape.js
Styling: Tailwind CSS
Auth: Supabase Auth
```

---

## 프로젝트 설정

### 1. Next.js 프로젝트 생성

```bash
npx create-next-app@latest network-manager
cd network-manager

# 설정 옵션
✔ TypeScript? Yes
✔ ESLint? Yes
✔ Tailwind CSS? Yes
✔ src/ directory? No
✔ App Router? Yes
✔ Turbopack? Yes
```

### 2. 필요한 패키지 설치

```bash
npm install @supabase/supabase-js
npm install cytoscape
npm install @types/cytoscape
npm install react-select  # 필터 UI용
npm install lucide-react  # 아이콘
```

### 3. Supabase 프로젝트 설정

1. https://supabase.com 에서 새 프로젝트 생성
2. `.env.local` 파일 생성:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

---

## 데이터베이스 스키마

Supabase SQL Editor에서 실행:

```sql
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
```

---

## 프로젝트 구조

```
network-manager/
├── app/
│   ├── layout.tsx
│   ├── page.tsx              # 메인 네트워크 뷰
│   ├── login/
│   │   └── page.tsx          # 로그인 페이지
│   └── api/
│       ├── people/
│       │   └── route.ts      # 인물 CRUD API
│       └── relationships/
│           └── route.ts      # 관계 CRUD API
├── components/
│   ├── NetworkGraph.tsx      # Cytoscape 네트워크 그래프
│   ├── FilterPanel.tsx       # 필터 사이드바
│   ├── PersonDetail.tsx      # 인물 상세 패널
│   ├── PersonForm.tsx        # 인물 추가/수정 폼
│   └── RelationshipForm.tsx  # 관계 추가 폼
├── lib/
│   ├── supabase.ts           # Supabase 클라이언트
│   ├── types.ts              # TypeScript 타입 정의
│   └── utils.ts              # 유틸 함수
└── .env.local
```

---

## 단계별 구현 가이드

### Step 1: Supabase 클라이언트 설정

**`lib/supabase.ts`**
```typescript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
```

**`lib/types.ts`**
```typescript
export interface Person {
  id: string
  user_id: string
  name: string
  birth_date?: string
  contact?: string
  location?: string
  interests?: string[]
  notes?: string
  created_at: string
  updated_at: string
}

export interface Relationship {
  id: string
  user_id: string
  person_a_id: string
  person_b_id: string
  type: 'family' | 'friend' | 'colleague' | 'business'
  strength: 1 | 2 | 3 | 4 | 5
  notes?: string
  created_at: string
}

export interface GraphNode {
  data: {
    id: string
    label: string
    person: Person
  }
}

export interface GraphEdge {
  data: {
    id: string
    source: string
    target: string
    relationship: Relationship
    strength: number
  }
}
```

### Step 2: 간단한 로그인 구현

**`app/login/page.tsx`**
```typescript
'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    if (!error) router.push('/')
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    const { error } = await supabase.auth.signUp({
      email,
      password,
    })
    if (!error) alert('회원가입 완료! 이메일을 확인하세요.')
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-md w-96">
        <h1 className="text-2xl font-bold mb-6">인맥 네트워크</h1>
        <form className="space-y-4">
          <input
            type="email"
            placeholder="이메일"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-2 border rounded"
          />
          <input
            type="password"
            placeholder="비밀번호"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-2 border rounded"
          />
          <div className="flex gap-2">
            <button
              onClick={handleLogin}
              className="flex-1 bg-blue-500 text-white p-2 rounded hover:bg-blue-600"
            >
              로그인
            </button>
            <button
              onClick={handleSignup}
              className="flex-1 bg-gray-500 text-white p-2 rounded hover:bg-gray-600"
            >
              회원가입
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
```

### Step 3: 네트워크 그래프 컴포넌트

**`components/NetworkGraph.tsx`**
```typescript
'use client'

import { useEffect, useRef } from 'react'
import cytoscape from 'cytoscape'
import type { GraphNode, GraphEdge } from '@/lib/types'

interface NetworkGraphProps {
  nodes: GraphNode[]
  edges: GraphEdge[]
  onNodeClick: (nodeId: string) => void
  highlightedNodes?: string[]
}

export default function NetworkGraph({
  nodes,
  edges,
  onNodeClick,
  highlightedNodes = []
}: NetworkGraphProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const cyRef = useRef<cytoscape.Core | null>(null)

  useEffect(() => {
    if (!containerRef.current) return

    cyRef.current = cytoscape({
      container: containerRef.current,
      elements: [...nodes, ...edges],
      style: [
        {
          selector: 'node',
          style: {
            'background-color': '#3b82f6',
            'label': 'data(label)',
            'width': 40,
            'height': 40,
            'font-size': 12,
            'text-valign': 'bottom',
            'text-margin-y': 5,
          }
        },
        {
          selector: 'node.highlighted',
          style: {
            'background-color': '#ef4444',
            'width': 50,
            'height': 50,
            'border-width': 3,
            'border-color': '#dc2626',
          }
        },
        {
          selector: 'node.dimmed',
          style: {
            'opacity': 0.3,
          }
        },
        {
          selector: 'edge',
          style: {
            'width': (ele: any) => ele.data('strength') * 2,
            'line-color': '#94a3b8',
            'curve-style': 'bezier',
          }
        },
      ],
      layout: {
        name: 'cose',
        idealEdgeLength: 100,
        nodeOverlap: 20,
        refresh: 20,
        fit: true,
        padding: 30,
        randomize: false,
        componentSpacing: 100,
        nodeRepulsion: 400000,
        edgeElasticity: 100,
        nestingFactor: 5,
      }
    })

    cyRef.current.on('tap', 'node', (evt) => {
      const nodeId = evt.target.id()
      onNodeClick(nodeId)
    })

    return () => {
      cyRef.current?.destroy()
    }
  }, [nodes, edges])

  // 하이라이트 처리
  useEffect(() => {
    if (!cyRef.current) return

    cyRef.current.nodes().removeClass('highlighted dimmed')

    if (highlightedNodes.length > 0) {
      // 선택된 노드들만 하이라이트
      highlightedNodes.forEach(nodeId => {
        cyRef.current?.getElementById(nodeId).addClass('highlighted')
      })

      // 나머지는 흐리게
      cyRef.current.nodes().not('.highlighted').addClass('dimmed')
    }
  }, [highlightedNodes])

  return (
    <div
      ref={containerRef}
      className="w-full h-full bg-gray-50"
    />
  )
}
```

### Step 4: 메인 페이지 (네트워크 뷰)

**`app/page.tsx`**
```typescript
'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import NetworkGraph from '@/components/NetworkGraph'
import FilterPanel from '@/components/FilterPanel'
import PersonDetail from '@/components/PersonDetail'
import type { Person, Relationship, GraphNode, GraphEdge } from '@/lib/types'

export default function HomePage() {
  const router = useRouter()
  const [people, setPeople] = useState<Person[]>([])
  const [relationships, setRelationships] = useState<Relationship[]>([])
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null)
  const [filters, setFilters] = useState({
    location: '',
    ageRange: '',
    interests: [] as string[]
  })
  const [highlightedNodes, setHighlightedNodes] = useState<string[]>([])

  // 인증 체크
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) router.push('/login')
    })
  }, [router])

  // 데이터 로드
  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const [peopleRes, relationshipsRes] = await Promise.all([
      supabase.from('people').select('*').eq('user_id', user.id),
      supabase.from('relationships').select('*').eq('user_id', user.id)
    ])

    if (peopleRes.data) setPeople(peopleRes.data)
    if (relationshipsRes.data) setRelationships(relationshipsRes.data)
  }

  // 필터 적용
  useEffect(() => {
    let filtered = people.map(p => p.id)

    if (filters.location) {
      filtered = filtered.filter(id => {
        const person = people.find(p => p.id === id)
        return person?.location === filters.location
      })
    }

    // 나이대 필터 (간단 구현)
    if (filters.ageRange) {
      // 추후 구현
    }

    setHighlightedNodes(filtered)
  }, [filters, people])

  // 그래프 데이터 변환
  const nodes: GraphNode[] = people.map(person => ({
    data: {
      id: person.id,
      label: person.name,
      person
    }
  }))

  const edges: GraphEdge[] = relationships.map(rel => ({
    data: {
      id: rel.id,
      source: rel.person_a_id,
      target: rel.person_b_id,
      relationship: rel,
      strength: rel.strength
    }
  }))

  return (
    <div className="h-screen flex">
      <FilterPanel
        locations={[...new Set(people.map(p => p.location).filter(Boolean))]}
        onFilterChange={setFilters}
      />
      
      <div className="flex-1 relative">
        <NetworkGraph
          nodes={nodes}
          edges={edges}
          onNodeClick={setSelectedPersonId}
          highlightedNodes={highlightedNodes}
        />
      </div>

      {selectedPersonId && (
        <PersonDetail
          personId={selectedPersonId}
          onClose={() => setSelectedPersonId(null)}
          onUpdate={loadData}
        />
      )}
    </div>
  )
}
```

### Step 5: 필터 패널 (간단 버전)

**`components/FilterPanel.tsx`**
```typescript
'use client'

interface FilterPanelProps {
  locations: string[]
  onFilterChange: (filters: any) => void
}

export default function FilterPanel({ locations, onFilterChange }: FilterPanelProps) {
  const handleLocationChange = (location: string) => {
    onFilterChange({ location })
  }

  return (
    <div className="w-64 bg-white border-r p-4 space-y-4">
      <h2 className="font-bold text-lg">필터</h2>
      
      <div>
        <label className="block text-sm font-medium mb-2">거주지</label>
        <select
          onChange={(e) => handleLocationChange(e.target.value)}
          className="w-full p-2 border rounded"
        >
          <option value="">전체</option>
          {locations.map(loc => (
            <option key={loc} value={loc}>{loc}</option>
          ))}
        </select>
      </div>

      {/* 추가 필터는 나중에 구현 */}
    </div>
  )
}
```

---

## MVP 개발 체크리스트

### Week 1: 기본 설정
- [ ] Next.js 프로젝트 생성
- [ ] Supabase 설정 및 스키마 생성
- [ ] 기본 인증 구현
- [ ] 환경 변수 설정

### Week 2: 데이터 관리
- [ ] 인물 추가/수정/삭제 기능
- [ ] 관계 추가/삭제 기능
- [ ] 기본 CRUD API 구현

### Week 3: 시각화
- [ ] Cytoscape.js 네트워크 그래프 구현
- [ ] 노드 클릭 이벤트 처리
- [ ] 관계선 시각화

### Week 4: 필터링 & 완성
- [ ] 거주지 필터
- [ ] 하이라이트 기능
- [ ] UI/UX 개선
- [ ] 버그 수정 및 테스트

---

## 다음 단계 (MVP 이후)

1. **고급 필터링**
   - 복합 필터 (거주지 AND 관심사)
   - 저장된 필터 프리셋

2. **관계 탐색**
   - A와 C는 B를 통해 연결됨 표시
   - 최단 경로 찾기

3. **추가 기능**
   - 엑셀 일괄 import/export
   - 프로젝트 엔티티 추가


---

## 개발 팁

1. **작게 시작하기**: 먼저 5-10명 정도의 테스트 데이터로 시작
2. **점진적 개선**: 완벽하게 만들려고 하지 말고 작동하는 버전을 먼저 만들기
3. **실제 사용**: 직접 써보면서 불편한 점 개선
4. **커밋 자주**: 기능 단위로 git commit 하기

---

## 문제 해결

### Cytoscape가 렌더링 안 될 때
- 컨테이너에 명시적인 높이 설정 (`h-screen` 또는 `height: 100vh`)
- SSR 이슈: `'use client'` 디렉티브 확인

### Supabase RLS 에러
- `.env.local`의 키 확인
- RLS 정책이 올바르게 설정되었는지 확인

### 성능 이슈 (노드 많을 때)
- 레이아웃 알고리즘을 'preset'으로 변경
- 가상화 고려 (일부만 표시)

---

**시작 명령어**
```bash
npm run dev
# http://localhost:3000
```

성공적인 MVP 개발 되시길! 🚀