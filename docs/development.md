# WEET AI

## 설치 및 실행

### Frontend (Next.js) 설정

#### 1. 의존성 설치

```bash
npm install
```

#### 2. 환경 변수 설정

`.env.local` 파일을 생성하고 Gemini API 키를 설정합니다:

```env
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
```

**API 키 발급 방법:**
1. [Google AI Studio](https://aistudio.google.com/apikey)에 접속
2. API 키 생성
3. 생성된 키를 `.env.local` 파일에 입력

#### 3. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 열어 확인합니다.

**Mock 모드** (백엔드 없이 프론트엔드만 테스트):
```bash
npm run dev:mock
```
상세 가이드: [MOCK_MODE.md](MOCK_MODE.md)

#### 4. 프로덕션 빌드

```bash
npm run build
npm start
```

---

### Backend (Real-ESRGAN Upscaling) 설정

업스케일링 기능을 사용하려면 Python 백엔드 서버가 필요합니다.

#### 시스템 요구사항
- Python 3.8 이상
- NVIDIA GPU (CUDA 지원) - **RTX 3080 Ti 권장**
- CUDA 11.8 이상
- 12GB 이상 VRAM

#### 1. Python 가상환경 생성

```bash
cd backend
python -m venv venv

# macOS/Linux
source venv/bin/activate

# Windows
venv\Scripts\activate
```

#### 2. CUDA 설치 (GPU 사용 시 필수)

**Windows/Linux:**
- [CUDA Toolkit 11.8](https://developer.nvidia.com/cuda-11-8-0-download-archive) 설치

**macOS:**
- CUDA를 지원하지 않아 CPU 모드로 실행됩니다 (느림)

#### 3. PyTorch 설치 (GPU 버전)

```bash
# CUDA 11.8용 (권장)
pip install torch==2.1.2 torchvision==0.16.2 --index-url https://download.pytorch.org/whl/cu118

# CPU만 사용 (macOS)
pip install torch==2.1.2 torchvision==0.16.2
```

#### 4. 나머지 의존성 설치

```bash
pip install -r requirements.txt
```

#### 5. 백엔드 서버 실행

```bash
python server.py
```

서버 시작 시 다음 메시지가 표시됩니다:
```
🎮 Using device: cuda
🚀 GPU: NVIDIA GeForce RTX 3080 Ti
💾 VRAM: 12.0GB
```

백엔드 서버가 `http://localhost:8000`에서 실행됩니다.

**참고:**
- 첫 실행 시 Real-ESRGAN 모델(~17MB)이 자동으로 다운로드됩니다
- 자세한 내용은 [backend/README.md](backend/README.md)를 참조하세요

## 사용 방법

### 기본 이미지 생성
1. 좌측 사이드바의 프롬프트 입력란에 원하는 이미지에 대한 설명을 입력합니다
2. 해상도, 종횡비, 이미지 개수를 선택합니다
3. "Generate Image" 버튼을 클릭합니다
4. 생성된 이미지가 캔버스에 표시됩니다

### 이미지 편집
1. 생성된 이미지가 캔버스에 표시된 상태에서 하단 툴바의 브러시를 선택합니다
2. 편집하고 싶은 영역을 브러시로 마스킹합니다
3. 사이드바에 편집 내용을 설명하는 프롬프트를 입력합니다
   - 예: "색칠한 부분을 파란색으로 변경해줘"
4. "Generate Image" 버튼을 클릭하면 마스킹된 영역이 수정됩니다

### 이미지 업스케일링
1. **메인 스튜디오에서:**
   - 업스케일할 이미지를 선택합니다
   - 하단 툴바의 "Upscale" 버튼을 클릭합니다
   - AI가 4배 고화질로 업스케일합니다

2. **전용 업스케일 페이지에서:**
   - 상단 네비게이션에서 "Upscale" 메뉴를 클릭합니다
   - 이미지를 업로드합니다
   - 2배 또는 4배 배율을 선택합니다
   - "Upscale" 버튼을 클릭합니다
   - 비교 슬라이더로 원본과 결과를 비교합니다
   - "Download" 버튼으로 결과를 저장합니다

**주의:** 업스케일링 기능을 사용하려면 Python 백엔드 서버가 실행 중이어야 합니다.

### 프롬프트 작성 팁

Gemini 개발자 가이드에 따르면, **키워드 나열보다는 서술형 문장이 더 좋은 결과를 냅니다:**

❌ 나쁜 예:
```
cat, sunset, beach, realistic, 4k
```

✅ 좋은 예:
```
A photorealistic image of a cat sitting on a sandy beach during sunset.
The warm golden light from the setting sun illuminates the cat's fur.
The composition shows the cat in the foreground with the ocean waves
and colorful sky in the background.
```

**권장 사항:**
- 장면을 자세히 설명하세요
- 구도, 조명, 분위기, 스타일을 포함하세요
- 단순 키워드보다는 문장으로 작성하세요
