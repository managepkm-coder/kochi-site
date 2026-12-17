# KOCHI — 인산철 배터리 · 전원 솔루션 랜딩 페이지

순수 HTML/CSS/JS(빌드·의존성 없음)로 만든 반응형 브랜드 홈페이지입니다.

## 실행

- `index.html`을 브라우저로 바로 열거나,
- 로컬 서버: `node serve.js` → http://localhost:5173

## 파일 구조

```
index.html              메인 페이지 (기본 언어: 한국어)
products.html           제품 구성 페이지 — 48V/36V/24V/12V 부품을 골라 구성표 이미지를 저장
about.html              회사소개 — 합작 구조, 사명·비전·가치, 하는 일, 파트너 모집
support.html            자료실 — 설명서·배선도 목록(분류·검색), 파일이 없으면 "준비 중"
platforms.html          솔루션(6-M Solutions) — 여섯 현장 소개, 모듈 구간(6-M Solutions)
contact.html            문의하기 — 문의 양식(이메일이 정해지면 메일 앱으로 보냄)
news.html               뉴스·공지 — 글 목록(분류·검색), 제목을 누르면 본문이 펼쳐짐
css/style.css           디자인 토큰(:root), 공통·메인 섹션 스타일, 하위 페이지 상단(page-hero), 반응형 브레이크포인트
css/products.css        제품 구성 페이지 전용 스타일
css/pages.css           회사소개·자료실·솔루션·문의하기·뉴스·공지 페이지 스타일
js/i18n.js              EN / CN 번역 사전 (KR은 HTML 본문이 기본값)
js/contact.js           연락처(이메일·전화번호) — 여기 한 곳만 고치면 됨
js/main.js              모든 페이지 공통: 헤더·드로어·검색·언어·쿠키 설정·말풍선 안내 / 메인 전용: 히어로 슬라이더·제품 레일·필터
js/configurator.js      제품 구성 페이지 전용: 탭·구성표·이미지 저장·메일 문의
js/pages.js             자료실(분류·검색·준비 중 안내), 문의하기(양식), 뉴스·공지(분류·검색·펼치기) 전용
assets/products/*.svg   제품 일러스트 플레이스홀더 (400×300, 실제 사진으로 교체)
assets/photos/*.jpg     히어로·솔루션·파트너 배경 사진 (Unsplash)
deploy/                 수동 업로드 스크립트(deploy.sh) · nginx 설정 예시(nginx-kochi.conf)
tools/gen-products.js   제품 일러스트 SVG 생성기 (node tools/gen-products.js assets/products)
serve.js                로컬 미리보기용 정적 서버
```

## 메인 페이지 섹션

1. 헤더(GNB) — 로고, 메뉴 6종, 제품 메가메뉴, 솔루션 드롭다운, 검색, CN / EN / KR 전환, 고객센터 CTA, 모바일 드로어
2. 히어로 — 3장 자동 슬라이드(진행 바, 좌우 버튼, 스와이프, 키보드 ←/→)
3. 제품 라인업 — 23개 제품 가로 레일(드래그·스냅·화살표·진행 바) + 분류 필터. 분류 안에서는 48V → 36V → 24V → 12V 순서
4. 솔루션 — 카드 6개: 골프카트·RV카트 / 트럭 / 지게차 / ESS·UPS / 나트륨 배터리 / 선박 (PC 3열, 태블릿 2열, 모바일 가로 스와이프). 메뉴와 푸터의 솔루션 링크는 솔루션 페이지의 각 현장(`platforms.html#sol-…`)으로 이동
5. 시스템 하이라이트 — 48V / 36V / 24V / 12V 시스템 구성도(전류 흐름 애니메이션). 탭, 화살표, 손가락 밀기로 넘기는 슬라이드. 휴대폰에서는 탭에 전압만 보이고 "시스템"은 화면 낭독기에만 읽힘(`.sys-tab-w`)
6. 핵심 강점 — 4열 카드
7. 파트너십 CTA
8. 푸터 — 브랜드 소개, 4개 링크 컬럼, 정책 링크, 쿠키 설정 다이얼로그

## 제품 구성 페이지 (products.html)

1. 48V / 36V / 24V / 12V 탭 — 탭마다 고르는 이유 3가지와 부품 묶음(일체형 유닛, 제어 화면, 배터리, 48V·36V·24V는 배전함까지). 탭은 화살표 키 ←/→로도 옮기고, 휴대폰에서는 2×2로 놓임
2. 구성표 — 고르는 대로 채워지고(PC는 오른쪽에 따라다님), 필수 항목을 다 고르면 저장 버튼이 열림
3. 구성표 이미지 저장(PNG) — 외부 라이브러리 없이 canvas로 그림. 휴대폰에서는 이미지를 화면에도 보여 줘 길게 눌러 저장할 수 있음
4. 이메일로 문의하기 — 고른 내용이 본문에 적힌 메일 창이 열림. `js/contact.js`에 이메일이 있을 때만 보임

- **제품 추가·삭제**: `products.html`의 `<label class="opt">` 하나가 제품 하나입니다. 구성표와 이미지는 여기서 읽어 만들므로 스크립트는 고치지 않아도 됩니다. 이름과 설명의 EN/CN은 `js/i18n.js`의 `p1`, `p1.d` 같은 키에 넣습니다.
- **바로 열기 주소**: `products.html#48v`, `#36v`, `#24v`, `#12v`는 그 탭을, `#p1`~`#p23`는 그 제품을 고른 상태로 엽니다(24V 전용은 `p16`~`p19`, 36V 전용은 `p20`~`p23`). 메인의 제품 카드가 이 주소를 씁니다.
- **머리와 바닥**은 HTML 파일마다 각각 들어 있습니다. 메뉴나 푸터를 바꿀 때는 여섯 파일(`index.html`, `products.html`, `about.html`, `support.html`, `platforms.html`, `contact.html`)을 함께 고치세요. 하위 페이지는 지금 보고 있는 메뉴에 `is-current`와 `aria-current="page"`를 붙여 둡니다.

## 하위 페이지

| 페이지 | 메뉴 | 내용 |
| --- | --- | --- |
| `about.html` | 회사소개 | 숫자 띠, 회사 소개, 코리아비티에스 + 엘리트 = KOCHI, 사명·비전·가치, 하는 일 3가지, 파트너 모집 |
| `support.html` | 자료실 | 자료 10개 목록, 분류 칩과 이름 검색, 찾는 자료가 없을 때 안내 |
| `platforms.html` | 솔루션 | 여섯 현장(`#sol-cart`, `#sol-truck`, `#sol-forklift`, `#sol-ess`, `#sol-sodium`, `#sol-marine`)과 모듈 구간(WHY 6-M Solutions) |
| `contact.html` | 문의하기 | 이름·회사·전화·이메일·문의 분야·내용 양식, 연락처 카드, 바로가기 |
| `news.html` | (바닥의 회사 › 뉴스·공지) | 글 5개(공지·뉴스), 고정 글, 분류 칩과 검색, 제목을 누르면 본문이 펼쳐짐 |

- **자료 올리기**: PDF를 `assets/downloads/`에 넣고, `support.html`에서 그 자료의 `<li class="doc" … data-file="">`에 `data-file="assets/downloads/파일이름.pdf"`라고 적으면 "준비 중" 표시가 사라지고 미리보기(새 창)와 다운로드가 열립니다. 비어 있으면 누른 자리에 "이 자료는 준비 중입니다." 안내가 뜹니다. 자료를 더 넣을 때는 `li.doc` 하나를 복사하고 `data-cat`(aio, bat, pdu, ctrl, wiring, catalog)과 제목 번역 키를 맞춥니다.
- **바로 열기 주소**: `support.html?cat=wiring`은 그 분류만, `contact.html?topic=partner`는 문의 분야(product, solution, support, partner, etc)를 고른 상태로 엽니다.
- **뉴스·공지 글 올리기**: `news.html`의 `<li class="post">` 하나를 복사해 고정 글 바로 아래에 붙이고, `id`(n6, n7 …), `data-cat`(notice=공지, news=뉴스), 날짜(`<time datetime="2026-12-05">2026.12.05</time>`), 제목, 본문을 바꿉니다. `aria-controls`와 본문의 `id`(n6-body)도 함께 바꿉니다. 영어·중국어는 `js/i18n.js`에 `n6.t`, `n6.p1` 같은 키로 넣습니다. 맨 위에 붙박으려면 `class="post is-pinned"`로 씁니다. `news.html#n6`처럼 주소 끝에 글 번호를 붙이면 그 글이 펼쳐진 채로 열리고, 글을 펼치면 주소창도 그 주소로 바뀌어 그대로 복사해 보낼 수 있습니다. 지금 있는 5개 글은 홈페이지에서 실제로 바뀐 내용으로 쓴 첫 글입니다.
- **문의 양식**: `js/contact.js`에 이메일이 없으면 보내기를 눌러도 "온라인 문의 접수는 준비 중입니다." 안내만 뜹니다. 이메일을 적으면 별표 칸(이름, 전화번호, 문의 분야)을 확인한 뒤, 적은 내용이 담긴 메일 창을 엽니다. 서버로 바로 보내는 기능은 없습니다.
- **회사 정보**: 연혁, 인원, 인증, 엘리트의 정식 명칭 같은 사실은 넣지 않았습니다. 사명·비전·가치 문구와 솔루션별 설명 3줄은 초안이라 확인이 필요합니다.

## 교체가 필요한 항목

- **제품 이미지**: `assets/products/` 의 SVG를 같은 이름의 실제 제품 사진(PNG/WebP, 4:3 투명 배경 권장)으로 바꾸고 `index.html`과 `products.html`의 확장자만 수정
- **현장 사진**: `assets/photos/` 의 10장은 Unsplash 사진(상업적 사용 가능, 출처 표기 의무 없음) — 자체 사진으로 교체 권장
- **연락처**: 아직 정해지지 않아 숨겨 둠. `js/contact.js`에 이메일이나 전화번호를 적으면 모든 페이지의 푸터, 문의 버튼, 안내 문구가 저절로 나타남. 비어 있는 동안 "고객센터" 버튼(상단, 휴대폰 메뉴)은 누른 자리에 준비 중 안내만 띄우고, 연락처가 생기면 문의하기 페이지로 이동. "문의하기" 메뉴는 언제나 문의하기 페이지로 이동
- **스펙 수치**: 6.2kW, 11.8kWh, 3-in-1(인버터·충전·MPPT) 등은 제품명 기반 예시 — 실제 사양으로 확인 필요
- **제품 구성**: `products.html`의 제품 23종(24V·36V 일체형 각 2종·배터리 각 2종 포함)과 필수·선택 구분, 한 줄 설명도 예시 — 실제 판매 제품으로 교체
- **링크**: 뉴스·공지, 보증·A/S 정책, 자주 묻는 질문, 개인정보처리방침, 이용약관, SNS 아이콘은 아직 `#` — 페이지나 주소가 생기면 연결
- **색상**: `css/style.css` 상단 `--accent`(현재 #3bf0a6) 하나로 포인트 컬러 일괄 변경

## 다국어 추가/수정

텍스트 요소에 `data-i18n="키"`가 붙어 있고, `js/i18n.js`의 `en`, `zh` 객체에 같은 키로 번역을 넣으면 됩니다. 선택한 언어는 localStorage에 저장됩니다.

## 운영과 자동 반영 (https://kochi.carup.kr)

**`main` 브랜치에 올리면 5분 안에 사이트에 저절로 반영됩니다.**

- 서버가 5분마다 `main`을 확인해 새 커밋이 있으면 맨 위 폴더의 `.html` 파일과 `css`, `js`, `assets`만 가져갑니다. 다른 브랜치와 나머지 파일은 사이트에 올라가지 않습니다.
- 파일이 빠졌거나 `index.html`이 비어 있으면 반영하지 않고, 반영 뒤 사이트가 새 화면을 내보내지 않으면 직전 버전으로 되돌립니다. 고친 커밋을 올리면 다시 반영합니다.
- 이전 내용으로 돌아가려면 `git revert <커밋>` 후 `main`에 올립니다.
- 빌드가 없는 정적 파일이라 Node·PHP가 필요 없습니다. HTTPS 인증서는 자동 갱신됩니다.

서버 접속 정보는 이 저장소에 적지 않습니다.

**손으로 올리기** (자동 반영을 쓸 수 없을 때, Git Bash에서):

```bash
HOST=<계정>@<서버> DIR=<사이트 폴더> bash deploy/deploy.sh
```

손으로 올린 내용은 `main`에 다음 커밋이 올라오면 그 내용으로 바뀝니다. 다른 서버에 올릴 때는 `.html` 파일과 `css`, `js`, `assets`를 웹 문서 폴더에 그대로 복사하고, nginx 설정은 `deploy/nginx-kochi.conf`를 참고하세요.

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
