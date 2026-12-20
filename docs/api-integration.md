<!--
목적: 기도 화면의 실제 API 연동, 로컬 인증 및 검증 범위를 기록한다.
대상: 프론트엔드·백엔드 개발자.
관리: 요청·응답 계약, 인증 또는 화면 동작 변경 시 함께 갱신한다.
-->

# 기도 API 연동 (2026-12-05)

기도 목록·작성·수정·상세·기도하기·받은 마음은 Spring API를 호출한다. 기존 예시 데이터와 localStorage 저장 로직은 사용하지 않는다. 이전 브라우저의 예시 저장 데이터는 삭제하거나 서버로 자동 업로드하지 않는다.

## 로컬 실행

1. BE의 [로컬 연동 안내](../../BE-Ubique-Prayer/docs/local-development.md)에 따라 DB·백엔드와 개발 토큰을 준비한다.
2. FE .env.local에 다음 항목을 설정한다. 토큰 값은 환경변수에 넣지 않는다.

```properties
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080
DEV_AUTH_TOKEN_FILE=../BE-Ubique-Prayer/.local/tokens.json
```

3. `npm run dev` 실행 후 `http://localhost:3000/prayer-posts`를 연다. dev 서버는 127.0.0.1에 바인딩하여 개발 토큰 경로를 LAN에 노출하지 않는다.
4. 상단 개발 계정으로 셀원·작성자·리더·사역자·중보기도팀을 선택해 권한을 확인한다. 다른 계정 선택 시 진행 중인 쿼리를 취소하고 캐시·필터를 지운다.
5. 로컬 개발 토큰은 만료 전에 자동 갱신된다. FE 서버가 인접 BE의 `scripts/dev-token.py`를 실행하므로 Python 3과 BE `.env`가 필요하다.

개발 토큰은 `/api/dev-session`에서 서버가 지정된 파일만 읽고 메모리로 전달한다. 이 경로는 development 모드·명시된 서버 파일 경로·localhost/127.0.0.1 Host에서만 동작하며 다른 Origin·cross-site 요청을 거부한다. 응답은 no-store다. 운영 빌드에서는 404이며 개발 계정 전환 UI도 없다. 실제 소셜 로그인과 토큰 발급은 후속 작업으로, 운영 기도 화면은 로그인 필요 상태를 표시한다. 홈·PWA 등록은 기존 흐름을 유지한다.

## 코드 경계

- `src/libs/apis`: Axios 클라이언트, 요청 함수, API ↔ 화면 타입 변환. Access Token은 메모리에서 Authorization 헤더로 전달한다. 401이면 세션과 조회 캐시를 비운다.
- `src/libs/queries/prayers`: 사용자별 TanStack Query 키, 페이지 조회·상세·옵션·응답 소식·받은 마음과 기도 mutation. 서버 데이터는 Zustand에 복제하지 않는다.
- `src/stores/prayer-posts`: 그룹 ID·필터·내 글 보기·스크롤 같은 UI 상태만 관리한다.
- 폼은 React Hook Form/Zod, 저장은 Query mutation을 사용한다. 저장 실패 시 입력은 유지된다. API 오류를 예시 데이터로 숨기지 않는다.

## 화면 동작

| 화면 | API 동작 |
| --- | --- |
| 함께 기도 | options, 서버 권한 적용 목록, 그룹 ID·카테고리 OR·기간·내가 기도한 필터, 페이지 더 보기 |
| 응답 소식 | answer-news의 개수·제목을 표시하고 내가 기도한 필터로 전환 |
| 내 기도제목 | 같은 목록의 mine=true 모드, 개인 기도 포함 |
| 작성·수정 | 서버 옵션의 그룹 ID·공개 범위, POST/PUT 저장, 서버 version 전달 |
| 수정 확인 | 공개 범위 확대/대상 교체 확인 후 confirmAudienceExpansion=true, STALE_PRAYER이면 입력 유지 및 최신 내용 다시 불러오기 |
| 상세 | 실제 제목·본문·공개 범위·작성자·기간·응답/근황, 서버 기도 수와 오늘 기도 여부 |
| 기도하기 | POST 후 상세·목록 캐시 갱신, 중복은 서버 응답 기준, KST 자정 및 창 복귀 시 재조회 |
| 받은 마음 보내기 | message만 전송, 이름·그룹은 서버에서 결정, 중복 제출 방지 및 오류 안내 |
| 본인 글 상세 | 수정 링크와 작성자 전용 받은 마음 목록·페이지 조회, 타인 글에는 수신 내용 표시 안 함 |

그룹 이름을 식별자로 사용하지 않는다. 폼은 API 공개 코드/기간 코드를 변환하여 전송한다. 나만 보기·중보기도에는 targetUnitId=null을 보낸다. 서버가 수신 팀 미설정을 반환하면 중보기도 선택을 비활성화한다.

현재 목록 API에는 응답 본문 미리보기 필드가 없어 ANSWERED 글에는 ‘응답이 등록됐어요’ 안내를 사용한다. 실제 응답/근황 내용은 상세 타임라인에서 조회한다. MY·응답/근황 작성 UI·삭제·실제 OAuth 로그인은 이번 연동 범위에 포함하지 않는다.

## 검증

`npm run lint`, `npm run typecheck`, `npm run build`로 정적 검증한다. 실제 브라우저와 로컬 Spring/PostgreSQL로 목록·필터·빈 결과·본인/중보기도 권한·작성·수정·공개 확대 확인·기도 중복 잠금·받은 마음 송수신·새로고침 후 유지·계정별 캐시 분리를 확인했다. 개발 인증 경로는 정상 요청·다른 Origin·cross-site·다른 Host·잘못된 역할 요청을 확인한다. 운영에서는 개발 인증 경로가 404인지 확인한다.

서버 계약은 [BE API 명세](../../BE-Ubique-Prayer/docs/prayer-api.md), 캐시 갱신 방식은 [TanStack Query 공식 문서](https://tanstack.com/query/latest/docs/framework/react/guides/query-invalidation), 개발 경로는 설치된 Next.js의 node_modules/next/dist/docs Route Handlers·환경변수 안내를 따른다.

최종 검증 결과: ESLint·TypeScript·프로덕션 빌드 성공. 실제 브라우저에서 작성·수정·공개 확대 확인·기도·마음 송수신·권한 차단·필터·내 글·재접속 후 데이터 유지를 확인했다. 개발 인증 경로의 다른 Origin/Host/cross-site 차단 및 운영 모드 404도 확인했다. 로컬 개발 서버와 DB·백엔드는 실행 상태로 유지했다.

## 카카오 테스트 권한 승인 전 개발

로컬 진입 화면의 **개발 계정으로 시작하기 (로그인 생략)** 링크를 누르거나 `/prayer-posts`로 바로 들어가면 기존 개발 세션이 합성 셀원 계정으로 연결된다. 화면 상단에서 작성자·리더·사역자·중보기도팀으로 전환할 수 있다. 해당 코드에 TODO 주석을 남겼다. 카카오 로그인 코드는 유지하며 운영 빌드에는 이 진입 링크와 개발 인증이 제공되지 않는다.

개발 토큰은 현재 BE 인증과 같은 HS256으로 서명한다. 로컬에서는 만료 30초 전·창 복귀·401 시 같은 역할로 자동 갱신한다. `/api/dev-session`은 만료 임박(60초 이내) 또는 파일 부재 시 인접 BE의 `scripts/dev-token.py`를 실행한다. 토큰 파일은 인접 BE의 `.local/tokens.json`만 자동 생성하며 운영·다른 Origin·cross-site 요청은 실행 전에 차단한다. 수동 복구 명령은 `python3 scripts/dev-token.py`다. 개발 API 요청은 메모리의 개발 토큰을 우선 사용하며 소셜 로그인 쿠키를 전송하지 않는다. 백엔드의 JWT 검증과 권한 검사는 그대로 적용한다.

## v4 작성 화면과 역할별 하단바

작성 화면은 제목·본문에 집중하고 상단 올리기/저장에서 주제·공개 범위·그룹·기간 설정 시트를 연다. 실제 저장·작성 중 나가기·공개 범위 확대 확인·동시 수정 충돌 처리는 기존 API를 사용한다. 선택 상태는 목록 화면과 같은 청록색이며 선 아이콘을 사용한다.

하단바는 `/api/prayers/options`의 `viewer.navigationRole`을 따른다. FE 개발 계정 이름이나 JWT의 임의 role 문자열로 메뉴 권한을 결정하지 않는다.

| 서버 역할 | 메뉴 순서 |
| --- | --- |
| MEMBER | 홈 · 내 기도 · 나 |
| CELL_LEADER (셀 리더·부리더) | 홈 · 내 기도 · 내 셀 · 나 |
| INTERCESSOR | 홈 · 내 기도 · 나 |
| CLERGY | 홈 · 셀 현황 · 내 기도 · 나 |

내 셀은 현재 담당 셀의 통계·구성원, 셀 현황은 사역자의 활성 셀별 통계·구성원을 조회한다. 나 화면에는 서버의 이름·역할·소속을 표시한다. 통계에는 나만 보기와 중보기도 요청을 포함하지 않는다. 명단용 temp 테이블의 미가입 사용자는 구성원 수에 포함되지 않는다. 셀 현황 API는 BE가 권한과 셀 범위를 다시 검사한다. 개발 계정에 부리더를 추가했다.

### 임시 FE 권한 미리보기 — BE 완료 후 제거

개발 모드에서는 상단 **권한 UI 미리보기 (예시 데이터)**를 켜면 FE 개발 계정의 역할로 하단바를 구성한다. 백엔드에 viewer/역할·셀 API가 아직 없어도 내 셀·셀 현황·나 화면을 합성 예시 데이터로 볼 수 있다. 예시 화면에서는 셀 통계/구성원 API를 호출하지 않는다. 실제 기도 작성·조회 API의 권한은 그대로 적용한다. 체크를 끄면 서버의 viewer.navigationRole과 실제 셀 API를 사용한다. 운영에서는 이 우회가 제공되지 않는다.

BE 개발이 완료되면 `TODO(REMOVE_AFTER_BE_ROLE_API)`를 검색해 Provider의 토글·상태, PrayerPostsPage의 역할 대체, PrayerWorkspacePanel의 fixture 분기와 `src/libs/development/prayer-role-preview.ts`를 제거한다.

## 현재 auth 원복 이후 prayer 연결 (2026-12-20)

카카오 redirect의 `#accessToken`을 sessionStorage와 메모리로 받아 서버 options로 사용자를 확인한 뒤 URL에서 토큰을 제거한다. 실제 로그인 토큰이 있으면 개발 계정으로 덮어쓰지 않는다. 개발 진입 링크의 `?dev=1`만 실제 세션 대신 개발 계정을 명시적으로 선택한다. 운영 prayer 화면도 서버 확인된 실제 세션으로 렌더링한다. 회원가입 성공 후 FE 이동 경로는 `/prayer-posts`다.

실제 세션의 401은 기존 `/api/auth/refresh` 쿠키 계약으로 갱신하고 조회 캐시를 다시 요청한다. auth 요청에는 개발/만료 Bearer를 붙이지 않는다. 갱신 실패 시 로그인 화면을 안내한다. 개발 세션은 기존 로컬 자동 갱신을 유지한다. 로컬의 FE·BE 호스트명은 localhost 또는 127.0.0.1 중 하나로 통일하고 HTTP에서는 기존 auth의 COOKIE_SECURE=false 설정을 사용해야 한다.

BE auth·JWT·SecurityConfig는 수정하지 않았다. 공용 CORS에서 지정된 FE origin의 credential 요청과 auth·조직 조회 경로를 허용했다. auth의 UnitMembership.ended_at nullable=false와 실제 DB nullable 매핑 불일치는 해당 담당자 수정이 필요하며 여기서는 변경하지 않았다.
