<!--
목적: 실제 기도 API 연결을 위한 공통 계층과 로컬 인증 사용법을 안내한다.
대상: 프론트엔드·백엔드 개발자.
관리: 화면별 API 연동 커밋과 함께 구현 범위·검증 결과를 갱신한다.
-->

# 기도 API 연동

## 인증 및 공통 기반

Axios의 API 요청·응답 타입과 변환 함수, 사용자별 TanStack Query 훅을 추가했다. 화면별 API 연결은 이어지는 커밋에서 적용한다. 서버 상태를 Zustand에 복제하지 않고 필터 같은 UI 상태만 유지한다.

로컬 .env.local에는 NEXT_PUBLIC_API_BASE_URL=http://localhost:8080과 서버 전용 DEV_AUTH_TOKEN_FILE=../BE-Ubique-Prayer/.local/tokens.json을 설정한다. 실제 토큰 값은 환경변수·코드·localStorage에 저장하지 않는다. BE에서 python3 scripts/dev-token.py로 토큰을 준비한다.

npm run dev는 127.0.0.1:3000에 바인딩한다. development 모드의 로컬 인증 경로만 지정 파일에서 계정별 토큰을 읽으며 다른 Origin/Host/cross-site 요청을 차단한다. 운영 모드에서는 404이며 실제 OAuth 로그인은 후속 작업이다. 인증 만료나 개발 계정 변경 시 요청·조회 캐시를 정리한다. PWA 등록은 인증 화면 바깥에서 유지한다.

## 목록·필터·기도하기

목록 화면을 실제 API의 그룹 ID·카테고리 OR·기간·내가 기도한 조건과 페이지 조회에 연결했다. 응답 소식과 mine=true의 본인 목록을 제공하며 개인 글은 본인 목록에서만 조회한다. 기도하기는 서버가 반환한 횟수·당일 여부를 기준으로 갱신하고 KST 자정에 다시 조회한다. API 오류는 예시 데이터로 숨기지 않는다.
