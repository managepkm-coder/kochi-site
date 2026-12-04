# KOCHI — 인산철 배터리 · 전원 솔루션 랜딩 페이지

순수 HTML/CSS/JS(빌드·의존성 없음)로 만든 반응형 브랜드 홈페이지입니다.

## 실행

- `index.html`을 브라우저로 바로 열거나,
- 로컬 서버: `node serve.js` → http://localhost:5173

## 파일 구조

```
index.html              페이지 마크업 (기본 언어: 한국어)
css/style.css           디자인 토큰(:root), 섹션별 스타일, 반응형 브레이크포인트
js/i18n.js              EN / CN 번역 사전 (KR은 HTML 본문이 기본값)
js/main.js              헤더·드로어·검색·히어로 슬라이더·제품 레일·필터·스크롤 등장·쿠키 설정
assets/products/*.svg   제품 일러스트 플레이스홀더 (400×300, 실제 사진으로 교체)
assets/photos/*.jpg     히어로·솔루션·파트너 배경 사진 (Unsplash)
deploy/                 수동 업로드 스크립트(deploy.sh) · nginx 설정 예시(nginx-kochi.conf)
tools/gen-products.js   제품 일러스트 SVG 생성기 (node tools/gen-products.js assets/products)
serve.js                로컬 미리보기용 정적 서버
```

## 섹션 구성

1. 헤더(GNB) — 로고, 메뉴 6종, 제품 메가메뉴, 솔루션 드롭다운, 검색, CN / EN / KR 전환, 고객센터 CTA, 모바일 드로어
2. 히어로 — 3장 자동 슬라이드(진행 바, 좌우 버튼, 스와이프, 키보드 ←/→)
3. 제품 라인업 — 15개 제품 가로 레일(드래그·스냅·화살표·진행 바) + 분류 필터
4. 시스템 하이라이트 — 48V / 12V 시스템 구성도(전류 흐름 애니메이션)
5. 핵심 강점 — 4열 카드
6. 솔루션 — 카드 6개: 골프카트·RV카트 / 트럭 / 지게차 / ESS·UPS / 나트륨 배터리 / 선박 (PC 3열, 태블릿 2열, 모바일 가로 스와이프). 메뉴와 푸터의 솔루션 링크는 각 카드(`#sol-…`)로 이동
7. 파트너십 CTA
8. 푸터 — 브랜드 소개, 4개 링크 컬럼, 정책 링크, 쿠키 설정 다이얼로그

## 교체가 필요한 항목

- **제품 이미지**: `assets/products/` 의 SVG를 같은 이름의 실제 제품 사진(PNG/WebP, 4:3 투명 배경 권장)으로 바꾸고 `index.html`의 확장자만 수정
- **현장 사진**: `assets/photos/` 의 10장은 Unsplash 사진(상업적 사용 가능, 출처 표기 의무 없음) — 자체 사진으로 교체 권장
- **연락처**: `hello@kochi.example`, `partner@kochi.example`, `+82 00-0000-0000` 은 임시값
- **스펙 수치**: 6.2kW, 11.8kWh, 3-in-1(인버터·충전·MPPT) 등은 제품명 기반 예시 — 실제 사양으로 확인 필요
- **링크**: 자료실·회사소개는 현재 푸터 컬럼으로 이동, 정책·지원 링크는 `#` — 하위 페이지 제작 시 연결
- **색상**: `css/style.css` 상단 `--accent`(현재 #3bf0a6) 하나로 포인트 컬러 일괄 변경

## 다국어 추가/수정

텍스트 요소에 `data-i18n="키"`가 붙어 있고, `js/i18n.js`의 `en`, `zh` 객체에 같은 키로 번역을 넣으면 됩니다. 선택한 언어는 localStorage에 저장됩니다.

## 운영과 자동 반영 (https://kochi.carup.kr)

**`main` 브랜치에 올리면 5분 안에 사이트에 저절로 반영됩니다.**

- 서버가 5분마다 `main`을 확인해 새 커밋이 있으면 `index.html`, `css`, `js`, `assets`만 가져갑니다. 다른 브랜치와 나머지 파일은 사이트에 올라가지 않습니다.
- 파일이 빠졌거나 `index.html`이 비어 있으면 반영하지 않고, 반영 뒤 사이트가 새 화면을 내보내지 않으면 직전 버전으로 되돌립니다. 고친 커밋을 올리면 다시 반영합니다.
- 이전 내용으로 돌아가려면 `git revert <커밋>` 후 `main`에 올립니다.
- 빌드가 없는 정적 파일이라 Node·PHP가 필요 없습니다. HTTPS 인증서는 자동 갱신됩니다.

서버 접속 정보는 이 저장소에 적지 않습니다.

**손으로 올리기** (자동 반영을 쓸 수 없을 때, Git Bash에서):

```bash
HOST=<계정>@<서버> DIR=<사이트 폴더> bash deploy/deploy.sh
```

손으로 올린 내용은 `main`에 다음 커밋이 올라오면 그 내용으로 바뀝니다. 다른 서버에 올릴 때는 `index.html`, `css`, `js`, `assets`를 웹 문서 폴더에 그대로 복사하고, nginx 설정은 `deploy/nginx-kochi.conf`를 참고하세요.

## 사진 출처 (Unsplash)

| 파일 | 원본 |
| --- | --- |
| hero-rv.jpg | https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7 |
| hero-marine.jpg | https://images.unsplash.com/photo-1567899378494-47b22a2ae96a |
| hero-offgrid.jpg | https://images.unsplash.com/photo-1517824806704-9040b037703b |
| sol-cart.jpg | https://images.unsplash.com/photo-1561251224-e393160cd769 |
| sol-truck.jpg | https://images.unsplash.com/photo-1766785368863-f2188a8c8b32 |
| sol-forklift.jpg | https://images.unsplash.com/photo-1645736315000-6f788915923b |
| sol-ess.jpg | https://images.unsplash.com/photo-1762163516269-3c143e04175c |
| sol-sodium.jpg | https://images.unsplash.com/photo-1529801877115-8a69a227fcc0 |
| sol-marine.jpg | https://images.unsplash.com/photo-1568347877321-f8935c7dc5a3 |
| partner-solar.jpg | https://images.unsplash.com/photo-1613665813446-82a78c468a1d |
