# ArtWhisper

> AI 기반 미술 작품 설명 서비스

미술 작품을 카메라로 촬영하면 Google Gemini AI가 작품을 분석하고, 큐레이터 또는 스토리텔러 톤으로 한국어/영어 설명을 생성해주는 웹 애플리케이션입니다.

## 🎨 주요 기능

### 1. 이미지 인식 및 분석
- **카메라 촬영 또는 파일 업로드**: 미술 작품 이미지 캡처
- **AI 기반 작품 분석**: Google Gemini 2.0 Flash를 활용한 정확한 작품 인식
- **다국어 지원**: 작품 제목과 작가명을 한국어/영어로 자동 번역

### 2. 지능형 설명 생성
- **두 가지 톤 선택**:
  - **큐레이터 톤**: 역사적 배경과 예술적 의의를 전문적이고 정중하게 설명
  - **스토리텔러 톤**: 작품의 이야기를 감정적이고 매력적으로 전달
- **구조화된 설명**: 주요 내용, 감상 포인트, 작가의 이야기로 구성

### 3. 음성 가이드 (TTS)
- **자연스러운 음성 생성**: Google Cloud Text-to-Speech 활용
- **톤별 음성 차별화**:
  - 큐레이터: 남성 음성 (정중하고 차분한 톤)
  - 스토리텔러: 여성 음성 (감정적이고 매력적인 톤)
- **다국어 음성**: 한국어/영어 지원

### 4. 사용자 경험
- **반응형 디자인**: 모바일과 데스크톱 최적화
- **직관적인 UI**: 카메라 프레임 가이드로 정확한 촬영 유도
- **실시간 스트리밍**: 음성 가이드 재생 중 섹션별 재생 제어

## 🛠 기술 스택

### Frontend
- **Framework**: Next.js 14 (React)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **API Client**: Axios

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **APIs**:
  - Google Gemini 2.0 Flash (이미지 분석, 텍스트 생성)
  - Google Cloud Vision API (이미지 인식)
  - Google Cloud Text-to-Speech (음성 생성)

### Infrastructure
- **Database**: 없음 (Stateless 아키텍처)
- **File Storage**: 로컬 파일 시스템 (프로덕션에서는 Cloud Storage 권장)
- **Deployment**: 자유 (Node.js + Next.js 지원 플랫폼)

## 📋 프로젝트 구조

```
ArtWhisper/
├── frontend/                 # Next.js 프론트엔드
│   ├── app/                 # 페이지 및 레이아웃
│   │   ├── page.tsx         # 홈 화면
│   │   ├── camera/          # 카메라 촬영 페이지
│   │   ├── audio-guide/     # 음성 가이드 페이지
│   │   └── completion/      # 완료 화면
│   ├── components/          # React 컴포넌트
│   ├── hooks/               # 커스텀 훅
│   ├── lib/                 # 유틸리티 및 API 클라이언트
│   └── package.json
│
├── backend/                 # Express.js 백엔드
│   ├── src/
│   │   ├── index.ts         # 서버 진입점
│   │   ├── config/          # 환경 설정
│   │   ├── middleware/      # Express 미들웨어
│   │   ├── routes/          # API 라우트
│   │   ├── services/        # 비즈니스 로직
│   │   ├── types/           # TypeScript 타입
│   │   └── utils/           # 유틸리티 함수
│   └── package.json
│
└── README.md
```

## 🚀 시작하기

### 사전 요구사항
- Node.js 18+ 
- npm 또는 yarn
- Google Cloud 계정 (Gemini API, Cloud Vision, Cloud TTS)

### 1. 저장소 클론
```bash
git clone https://github.com/yourusername/ArtWhisper.git
cd ArtWhisper
```

### 2. 환경 설정

#### Backend 설정
```bash
cd backend
cp .env.example .env
```

`.env` 파일 수정:
```properties
# Google Cloud 설정
GOOGLE_CLOUD_PROJECT_ID=your_project_id
GOOGLE_CLOUD_KEY_FILE=./service-account-key.json

# Gemini API 키
LLM_API_KEY=your_gemini_api_key
```

**Google Cloud 설정 방법:**
1. [Google Cloud Console](https://console.cloud.google.com) 접속
2. 새 프로젝트 생성
3. 다음 API 활성화:
   - Gemini API
   - Cloud Vision API
   - Cloud Text-to-Speech API
4. 서비스 계정 생성 및 JSON 키 다운로드
5. `backend/service-account-key.json`에 저장

#### Frontend 설정
```bash
cd frontend
cp .env.example .env.local
```

`.env.local` 파일 수정:
```properties
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

### 3. 의존성 설치
```bash
# Backend
cd backend
npm install

# Frontend
cd frontend
npm install
```

### 4. 개발 서버 실행

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

브라우저에서 `http://localhost:3000` 접속

## 📱 사용 방법

1. **홈 화면**: 언어(한국어/영어) 선택
2. **카메라 촬영**: 미술 작품을 카메라로 촬영 또는 파일 업로드
3. **톤 선택**: 큐레이터 또는 스토리텔러 톤 선택
4. **음성 가이드**: AI가 생성한 설명을 음성으로 청취
5. **감상 완료**: 다음 작품으로 이동

## 🔧 API 엔드포인트

### 작품 인식
```
POST /api/artwork/recognize
Content-Type: multipart/form-data

Parameters:
- image: File (이미지 파일)
- language: string (en | ko)
```

### 음성 가이드 생성
```
POST /api/audio/generate
Content-Type: application/json

Body:
{
  "title": "작품명",
  "artist": "작가명",
  "description": "작품 설명",
  "tone": "curator" | "storyteller",
  "language": "en" | "ko"
}
```

## 🎯 주요 기술 구현

### 1. 이미지 분석
- Gemini 2.0 Flash API를 활용한 구조화된 JSON 응답
- 작품 제목, 작가, 연도, 설명, 유형 추출

### 2. 텍스트 생성
- 톤별 프롬프트 엔지니어링
- 구조화된 설명 생성 (주요 내용, 감상 포인트, 작가의 이야기)

### 3. 음성 생성
- Google Cloud TTS의 다양한 음성 활용
- 톤별 음성 선택 및 음성 속도 조절

### 4. 성능 최적화
- 이미지 압축 (JPEG 90% 품질)
- 음성 스트리밍 지원
- 캐싱 전략

## 📄 라이선스

MIT License

## 👨‍💻 개발자

- **프로젝트**: ArtWhisper
- **개발 기간**: 2024-2025

## 🤝 기여

버그 리포트 및 기능 제안은 Issues를 통해 제출해주세요.

## 📞 지원

문제가 발생하면 Issues 탭에서 새로운 이슈를 생성해주세요.

---

**ArtWhisper**로 미술 감상을 더욱 풍부하고 의미 있는 경험으로 만들어보세요! 🎨✨
