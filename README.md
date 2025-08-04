# 🎯 AR 실내 네비게이션 시스템

QR 코드 한 번 스캔으로 방문자가 공공기관에서 길을 찾을 수 있는 WebAR 시스템입니다.

## 🚀 주요 기능

- ✅ **QR 스캔** → 즉시 WebAR 실행 (앱 설치 불필요)
- ✅ **마커 기반 AR** → 출입증 태그기에 카메라 비추면 부서 안내
- ✅ **관리자 친화적** → 비전문가도 쉽게 부서 정보 관리
- ✅ **확장 가능한 구조** → 다중 마커로 정밀 안내 확장 가능
- ✅ **서버 불필요** → GitHub Pages 등으로 무료 배포

## 📁 프로젝트 구조

```
ar-guide-project/
├── index.html              # 📱 WebAR 메인 페이지
├── js/
│   ├── main-ar.js          # 🎮 AR 로직 (마커 인식, 방향 안내)
│   └── admin.js            # ⚙️ 관리자 페이지 로직
├── data/
│   └── sample.json         # 📊 샘플 기관 부서 데이터
├── manage/
│   └── manage.html         # 🛠️ 관리자 페이지 (로컬 실행용)
├── markers/
│   └── (마커 패턴 파일들)   # 🎯 AR 마커 패턴
└── assets/
    └── (아이콘, 3D 모델 등)  # 🎨 리소스 파일들
```

## 🎯 사용 방법

### 👨‍💼 관리자용 (부서 정보 등록)

1. **`manage/manage.html` 파일을 브라우저에서 열기**
   ```bash
   # 방법 1: 파일 더블클릭
   manage/manage.html
   
   # 방법 2: 로컬 서버 실행 (권장)
   python -m http.server 8000
   # http://localhost:8000/manage/manage.html 접속
   ```

2. **기관 정보 입력**
   - 기관명: 예) ○○시청, ○○경찰서 등
   - 주소, 전화번호 등 입력
   - 파일명: `sample` (영문)

3. **부서 정보 등록**
   - 부서명, 위치 설명, 층수, 구역 등 입력
   - 색상, 서비스, 운영시간 설정
   - "부서 추가" 버튼 클릭

4. **JSON 생성 및 저장**
   - "JSON 생성" 버튼 클릭
   - "JSON 복사" 버튼으로 클립보드에 복사
   - `data/{기관명}.json` 파일로 저장

### 👥 방문자용 (AR 길찾기)

1. **QR 코드 스캔**
   ```
   QR 생성 URL: 
   https://your-domain.com/?office=sample
   ```

2. **AR 사용**
   - 웹페이지가 자동으로 열림
   - 카메라 권한 허용
   - 출입증 태그기에 카메라 비춤
   - AR 화면에서 원하는 부서 선택
   - 방향 화살표 따라 이동

## 🎯 마커 설정 방법

### 1. 기본 마커 (Hiro 패턴) 사용

현재는 AR.js의 기본 **Hiro 마커**를 사용합니다.

**마커 다운로드:**
- [Hiro 마커 다운로드](https://ar-js-org.github.io/AR.js/data/images/hiro.png)
- A4 용지에 인쇄 (최소 5cm x 5cm 크기)
- 코팅하여 출입증 태그기 근처에 부착

### 2. 커스텀 마커 생성 (선택사항)

더 안정적인 인식을 위해 커스텀 마커를 만들 수 있습니다.

1. **마커 생성기 사용**
   - [AR.js 마커 생성기](https://ar-js-org.github.io/AR.js/three.js/examples/marker-training/examples/generator.html)
   - 기관 로고나 간단한 이미지 업로드
   - `.patt` 파일 다운로드

2. **마커 파일 저장**
   ```bash
   markers/custom-marker.patt
   ```

3. **코드 수정**
   ```html
   <!-- index.html에서 변경 -->
   <a-marker preset="hiro"> → <a-marker type="pattern" url="markers/custom-marker.patt">
   ```

## 🔧 배포 방법

### GitHub Pages로 무료 배포

1. **GitHub 리포지토리 생성**
   ```bash
   git init
   git add .
   git commit -m "AR 민원안내 시스템 초기 버전"
   git remote add origin https://github.com/your-username/ar-guide.git
   git push -u origin main
   ```

2. **GitHub Pages 활성화**
   - Repository → Settings → Pages
   - Source: Deploy from a branch
   - Branch: main
   - 배포 URL: `https://your-username.github.io/ar-guide/`

3. **QR 코드 생성**
   ```
   URL: https://your-username.github.io/ar-guide/?office=sample
   ```

### Firebase Hosting 배포

```bash
# Firebase CLI 설치
npm install -g firebase-tools

# 프로젝트 초기화
firebase init hosting

# 배포
firebase deploy
```

## 🎮 개발자 도구

### 브라우저에서 마커 테스트

마커가 없어도 테스트할 수 있습니다:

```javascript
// 브라우저 콘솔에서 실행
ARDebug.simulateMarkerFound();  // 마커 인식 시뮬레이션
ARDebug.simulateMarkerLost();   // 마커 잃어버림 시뮬레이션
```

### 로컬 서버 실행

```bash
# Python 3
python -m http.server 8000

# Node.js (http-server)
npx http-server -p 8000

# 접속: http://localhost:8000
```

## 📊 확장 계획

### 다중 마커 시스템

현재는 1개 마커 (출입증 태그기)로 시작하지만, 필요시 확장 가능:

```
엘리베이터 → elevator.patt
2층 복도 → floor2.patt  
주요 부서 → dept1.patt, dept2.patt
```

### 추가 기능

- 🔊 **음성 안내** (Web Speech API)
- 📳 **진동 피드백** (Vibration API)
- 🌍 **다국어 지원** (i18n)
- 📱 **PWA 지원** (오프라인 사용)

## 🛠️ 문제 해결

### 카메라 권한 오류
```
해결: HTTPS 환경에서만 카메라 접근 가능
→ GitHub Pages나 Firebase Hosting 사용
```

### 마커 인식 안됨
```
해결: 마커 크기 최소 5cm x 5cm
     조명이 밝은 곳에서 사용
     마커가 구겨지지 않도록 코팅
```

### JSON 데이터 로드 실패
```
해결: CORS 정책으로 로컬 파일 접근 제한
→ 로컬 서버 실행 필요 (python -m http.server)
```

## 📞 지원

문제가 있으시면 Issues에 등록해주세요!

---

**Made with ❤️ for better navigation experience**