# API 설정 가이드

## 개요

ArtWhisper는 다음 3가지 외부 API를 사용합니다:

| API | 용도 | 비용 | 상태 |
|-----|------|------|------|
| Google Cloud Vision | 이미지 인식 | 무료 (월 1,000개) | 필수 |
| Google Cloud Text-to-Speech | 음성 생성 | 무료 (월 100만 자) | 필수 |
| Google Gemini API | 텍스트 생성 | 무료 (월 1,500개 요청) | 필수 |

---

## 1️⃣ Google Cloud 설정 (필수)

### Step 1: Google Cloud 프로젝트 생성

1. [Google Cloud Console](https://console.cloud.google.com) 방문
2. 상단의 프로젝트 선택 드롭다운 클릭
3. "새 프로젝트" 클릭
4. 프로젝트 이름: `ArtWhisper` (또는 원하는 이름)
5. "만들기" 클릭

### Step 2: API 활성화

1. 좌측 메뉴에서 "API 및 서비스" > "라이브러리" 클릭
2. 다음 두 API를 검색하여 활성화:
   - **Cloud Vision API**
   - **Cloud Text-to-Speech API**

각 API마다:
- 검색 후 클릭
- "활성화" 버튼 클릭

### Step 3: 서비스 계정 생성 및 키 다운로드

1. 좌측 메뉴에서 "API 및 서비스" > "서비스 계정" 클릭
2. "서비스 계정 만들기" 클릭
3. 서비스 계정 이름: `artwhisper-service`
4. "만들기 및 계속" 클릭
5. 역할 선택: `Editor` (또는 `Viewer`)
6. "계속" > "완료" 클릭

### Step 4: JSON 키 생성

1. 방금 생성한 서비스 계정 클릭
2. "키" 탭 클릭
3. "키 추가" > "새 키 만들기" 클릭
4. 키 유형: `JSON` 선택
5. "만들기" 클릭
6. JSON 파일이 자동으로 다운로드됨

### Step 5: 백엔드에 키 파일 저장

```bash
# 다운로드한 JSON 파일을 백엔드 루트에 저장
cp ~/Downloads/your-project-xxxxx.json backend/service-account-key.json
```

### Step 6: 백엔드 .env 업데이트

```bash
# backend/.env 파일 수정
GOOGLE_CLOUD_PROJECT_ID=your-project-id  # JSON 파일의 "project_id" 값
GOOGLE_CLOUD_KEY_FILE=./service-account-key.json
```

---

## 2️⃣ Google Gemini API 설정 (필수)

### Step 1: Google AI Studio 접속

1. [Google AI Studio](https://aistudio.google.com) 방문
2. Google 계정으로 로그인

### Step 2: API 키 생성

1. 좌측 메뉴에서 "API keys" 클릭
2. "Create API key" 클릭
3. "Create API key in new project" 선택
4. 생성된 API 키 복사

### Step 3: 백엔드 .env 업데이트

```bash
# backend/.env 파일 수정
LLM_API_KEY=AIzaSyDkcmrfpakWuyXeaEejoLy9rEDlSSPipsQ
LLM_API_URL=https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent
LLM_MODEL=gemini-1.5-flash
```

---

## 3️⃣ 환경 변수 최종 확인

### 백엔드 (backend/.env)

```properties
# Server Configuration
PORT=3001
NODE_ENV=development

# Google Cloud Configuration
GOOGLE_CLOUD_PROJECT_ID=artwhisper-dev-xxxxx
GOOGLE_CLOUD_KEY_FILE=./service-account-key.json

# LLM API Configuration (Gemini 1.5 Flash - Free)
LLM_API_KEY=AIzaSyDkcmrfpakWuyXeaEejoLy9rEDlSSPipsQ
LLM_API_URL=https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent
LLM_MODEL=gemini-1.5-flash

# File Upload Configuration
MAX_FILE_SIZE=10485760
UPLOAD_DIR=./uploads

# CORS Configuration
CORS_ORIGIN=http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### 프론트엔드 (frontend/.env.local)

```properties
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

---

## 4️⃣ 테스트

### 백엔드 시작

```bash
cd backend
npm install
npm run dev
```

### 프론트엔드 시작

```bash
cd frontend
npm install
npm run dev
```

### 테스트 흐름

1. http://localhost:3000 방문
2. 사진 촬영 또는 이미지 업로드
3. 처리 완료 후 오디오 가이드 재생

---

## 💰 비용 추정

### 월별 예상 비용 (1,000명 사용자 기준)

| API | 요청 수 | 비용 |
|-----|--------|------|
| Vision API | 1,000 | $0 (무료 한도) |
| Text-to-Speech | 100만 자 | $0 (무료 한도) |
| Gemini 1.5 Flash | 1,000 요청 | $0 (무료 한도) |
| **합계** | | **$0 (완전 무료)** |

### 무료 한도 초과 시

- **Vision API**: 월 1,000개 초과 시 $1.50/1,000개
- **Text-to-Speech**: 월 100만 자 초과 시 $16/100만 자
- **Gemini 1.5 Flash**: 월 1,500개 초과 시 $0.075/1,000개 (매우 저렴)

---

## 🔒 보안 주의사항

1. **API 키 노출 금지**
   - `.env` 파일을 `.gitignore`에 추가 (이미 설정됨)
   - GitHub에 절대 커밋하지 말 것

2. **서비스 계정 키 보호**
   - `service-account-key.json`을 `.gitignore`에 추가 (이미 설정됨)
   - 백업 저장소에 안전하게 보관

3. **사용 한도 설정**
   - OpenAI에서 월별 사용 한도 설정 권장
   - Google Cloud에서 예산 알림 설정 권장

---

## 🆘 문제 해결

### "GOOGLE_CLOUD_KEY_FILE not found"
- `service-account-key.json` 파일이 `backend/` 디렉토리에 있는지 확인
- 파일 경로가 `.env`에 올바르게 설정되어 있는지 확인

### "Invalid API key" (OpenAI)
- API 키가 올바르게 복사되었는지 확인
- 앞뒤 공백이 없는지 확인
- 결제 정보가 등록되어 있는지 확인

### "Vision API quota exceeded"
- 월 1,000개 무료 한도 초과
- 결제 정보 등록 후 계속 사용 가능

---

## 📚 참고 자료

- [Google Cloud Vision API 문서](https://cloud.google.com/vision/docs)
- [Google Cloud Text-to-Speech 문서](https://cloud.google.com/text-to-speech/docs)
- [Google Gemini API 문서](https://ai.google.dev/docs)
- [Google Cloud 가격 계산기](https://cloud.google.com/products/calculator)
