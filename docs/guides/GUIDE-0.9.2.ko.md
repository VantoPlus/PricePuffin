# PricePuffin 0.9.2 · 사용 설명서

[← PricePuffin](../../docs/languages/README.ko.md)　·　[Telegram 봇 설정 방법](TELEGRAM.ko.md)

[English](GUIDE-0.9.2.md) · [Deutsch](GUIDE-0.9.2.de.md) · [Français](GUIDE-0.9.2.fr.md) · [Español](GUIDE-0.9.2.es.md) · [Português](GUIDE-0.9.2.pt.md) · [RU](GUIDE-0.9.2.ru.md) · [简体中文](GUIDE-0.9.2.zh.md) · **한국어** · [日本語](GUIDE-0.9.2.ja.md)

## 작동 방식

봇과의 개인 채팅에서 링크를 추가하고 상품을 선택하세요. 출처별로 통화, 확인 주기, 확인 시간대를 설정할 수 있습니다.

<picture>
  <source media="(max-width: 720px)" srcset="../images/guide/cycle-mobile.ko.svg">
  <img src="../images/guide/cycle.ko.svg" width="100%" alt="설정 → 가격 확인 → 알림 · 설정한 일정에 따라">
</picture>

기본적으로 봇은 가격이 바뀔 때마다 알려 줍니다. 목표 가격을 설정하면 해당 조건이 충족될 때만 알림을 받습니다. 모든 가격 변동은 내역에 기록됩니다.

<p align="center">
  <img src="../images/PricePuffin.ko.gif" width="600" alt="Telegram 알림 예시 · SSD, BTC, ETH">
</p>

## 처음 시작하기

가격을 확인할 PC 또는 VPS에 [Windows용 PricePuffin](https://github.com/VantoPlus/PricePuffin/releases/download/v0.9.2/PricePuffin-0.9.2-PublicPreview.zip)을 다운로드하세요. 컴퓨터를 켜 둔 채 인터넷 연결을 유지하고 절전 모드를 끄세요. 휴대폰으로 봇을 관리할 수 있습니다.

<picture>
  <source media="(max-width: 720px)" srcset="../images/guide/start-mobile.ko.svg">
  <img src="../images/guide/start.ko.svg" width="100%" alt="PC 또는 VPS — 가격 확인 및 내역 저장 · Telegram — 외출 중에도 휴대폰으로 관리">
</picture>

토큰은 설치 프로그램에만 붙여 넣으세요. Windows를 다시 시작하면 PricePuffin이 자동으로 실행됩니다. 봇에게 `/language`를 보내 한국어를 선택하세요.

## 설치

Windows 11 x64 · Windows Server 2022 x64 · Chrome / Edge

모든 사용자용 Chrome 또는 Edge를 설치하세요. 컴퓨터를 인터넷에 연결하고 절전 모드를 끄세요. Node.js, Playwright Core, Python은 포함되어 있어 별도로 설치할 필요가 없으며 Excel도 필요 없습니다. PATH는 변경되지 않습니다. 위 안내로 봇을 설정하세요. 처음에는 등록된 소스가 없으며 기본 언어는 영어입니다.

**[Telegram 봇 설정 방법](TELEGRAM.ko.md)**

## 첫 확인

`/coincodex` 명령으로 비트코인과 이더의 달러 시세를 확인하세요. 저장하면 5분마다 확인하고 취소하면 등록하지 않습니다. 시세는 확인할 때마다 가져옵니다.

`/newpage` 명령으로 이름, 공개 HTTPS 링크, 5~10080분의 간격과 통화를 지정하세요. 우선 자동 인식을 시도하세요. 추천은 최대 20개입니다. 나머지 이름이나 고유한 일부 문자열을 한 줄에 하나씩 입력하세요. 여러 메시지로 나눌 수 있습니다. 일치 결과를 확인한 후 저장하세요. 뒤로 가면 이전 단계로 돌아가고 `/cancel` 명령은 입력을 취소합니다.

## 가격 인식

이제 PricePuffin은 같은 사이트에서 삽입한 페이지가 로드된 후 기본 페이지에 표시되는 가격도 인식할 수 있습니다.

기호가 없으면 지정한 통화를 사용하며 다른 통화가 명시된 값은 제외합니다. 소수점 아래 0~8자리를 유지하며 텍스트 끝의 0도 보존합니다. 더 정밀한 값은 제외합니다. 형식만 바뀌면 알림을 보내지 않습니다. 금액이 여러 개이거나 수량과 혼동되면 상품 영역, 이름, 가격의 CSS 선택자를 세 줄로 입력하세요. 자동 인식은 취소선 가격과 모호한 결과를 제외합니다. 로그인이나 CAPTCHA가 필요한 페이지는 지원하지 않습니다. HTTP 403이면 다른 링크를 시도하세요.

## 확인 일정

`/pages` 명령으로 소스를 선택하고 `/interval 15` 명령으로 15분 간격을 설정하세요. 기본은 24시간입니다. `/hours 05:00-21:00` 설정은 시작을 포함하고 끝은 제외합니다. 17:00-02:00은 자정을 넘깁니다. 시작과 끝은 달라야 합니다. 24/7을 선택하면 제한이 해제됩니다. `/timezone` 명령은 모든 소스에 적용됩니다. 시스템 시간대를 복사하거나 UTC 시차 또는 일광 절약 시간을 반영하는 IANA 시간대를 지정하세요. 감지 실패 시 UTC를 사용합니다. 간격과 일시 정지는 유지됩니다. 누락된 확인은 다시 실행하지 않고 진행 중인 확인은 종료 시각 이후에도 완료할 수 있습니다.

확인은 순차적으로 진행합니다. `/check` 및 `/checkall` 명령을 포함해 같은 URL은 5분에 한 번만 방문합니다. 그사이 원래 시각이 표시된 로컬 사본을 사용할 수 있습니다. 시간대 밖에서도 직접 확인할 수 있습니다. `/test2` 명령은 모든 결과를 알리고 완료 2분 후 다시 확인합니다. 모두 성공하거나 30분이 지나거나 `/normal` 명령을 보내면 종료합니다.

## 알림과 기록

첫 기록 후 `/target` 명령으로 소수점 아래 최대 8자리의 양수 목표를 입력하세요. 시작 가격이 100이면 목표 90은 90 이하, 110은 110 이상, 100은 정확히 일치할 때 알립니다. 범위를 벗어났다가 다시 진입해야 재알림을 보냅니다. 모든 가격 변동을 선택하면 목표가 해제됩니다. 각 상품은 별도로 알리며 보관 후에도 기록과 원본 페이지를 열 수 있습니다. 전송 확인이 누락되면 중복 알림이 올 수 있습니다.

> **PricePuffin** · Tea　▼ $12.50 → $10.50 (−16.00%)

## 수집 상태

`/availability` 명령은 한 번에 6개 이벤트를 표시합니다. 가격이 없으면 0으로 기록하지 않으며 다른 상품은 계속 확인합니다. 복구 시 마지막 정상 가격과 비교합니다. `/reminders 12` 명령은 12시간 후 문제가 확인되는 첫 시점에 알립니다. 1~168시간, 기본 24시간이며 0은 반복 해제입니다. 7일간 찾지 못하면 확인 후 `/remove` 명령으로 제거하거나 마지막 상품은 `/pause` 명령으로 중지하도록 한 번 제안합니다. 자동 삭제하지 않습니다.

페이지 전체에 장애가 있으면 개별 판단을 보류합니다. 간격이 10분이면 재시도 대기 시간은 10, 10, 20, 40, 80, 160, 320분이며 이후 360분입니다. 일부 가격이 없어도 페이지 복구를 알립니다.

## 가격표 파일

`/newpage` 명령에 리디렉션 없는 HTTPS 직접 링크를 입력하세요. 쿼리 매개변수는 허용합니다. 형식과 제한은 아래에 있습니다. 암호화되지 않은 첫 시트를 읽고 수식은 다시 계산하지 않습니다. 첫 두 열에 상품과 가격을 넣거나 Name 및 Price 헤더를 사용하세요. Currency는 선택 사항입니다. Excel은 A~Z열을 사용하고 끝의 0을 유지하려면 텍스트로 저장하세요. CSV는 쉼표나 세미콜론, TSV는 탭으로 구분합니다. UTF-8과 Windows-1251을 지원합니다.

XLS · XLSX · CSV · TSV · JSON　≤ 5 MiB · ≤ 20 000　·　XLSX (ZIP → ≤ 24 MiB)

~~~json
[{"name":"Tea","price":12.50,"currency":"USD"}]
~~~

## 운영과 보안

로그인 없이 시작 시 LOCAL SERVICE로 작업을 실행하며 종료되면 매분 재시작을 시도합니다. `Install.cmd` 파일을 관리자로 다시 실행해 상태를 확인하세요. Windows DPAPI가 이 컴퓨터에서만 사용할 수 있도록 `config.json`의 토큰을 암호화합니다. 관리자, SYSTEM, LOCAL SERVICE가 읽을 수 있습니다. 설정, 백업, data 폴더를 보호하세요. `data/prices.json` 파일에 기록, 설정 및 전송 대기 알림을 저장합니다. `languages.gz` 파일은 번역과 인식 규칙을 저장합니다.

공개 링크만 사용하세요. 봇은 답변에서 쿼리와 프래그먼트를 생략합니다. 페이지를 삭제해도 이미 보낸 Telegram 메시지와 외부 백업은 남습니다.

Windows · `C:\Program Files\PricePuffin`　·　`PricePuffin`　·　LOCAL SERVICE

## 소스에서 빌드

소스에는 Windows 런타임이 없습니다. Linux에서 아래 명령을 사용하고 `PRICE_TEST_CHROMIUM`에 Chromium 경로를 지정하세요. GitHub 수동 워크플로는 공개하지 않고 ZIP을 만듭니다. Git에 비밀 정보를 넣지 마세요. 설치 시 Python 압축 파일의 SHA-256과 XLS 및 XLSX 읽기를 확인합니다. `tables.pyz` 파일을 ZIP으로 열면 소스와 xlrd 라이선스를 볼 수 있습니다. 각 구성 요소의 라이선스는 유지됩니다.

Linux · Node.js ≥ 22 · Python ≥ 3.10 · [GitHub Actions](../../.github/workflows/verify.yml)

~~~sh
npm ci --prefix src --ignore-scripts
npm --prefix src test
python3 src/package_windows.py
~~~

Windows x64 · Node.js 24.24.0 · NODE-LICENSE.txt · [CPython 3.14.11](https://www.python.org/ftp/python/3.14.11/python-3.14.11-embed-amd64.zip) · runtime314/LICENSE.txt · xlrd 2.0.1

[MIT](../../LICENSE) · © 2026 VantoPlus

## 이미지

[프로필 사진 열기](../images/PricePuffin.png)　·　[PricePuffin-mark.png](../images/PricePuffin-mark.png)　·　[PricePuffin-cover.png](../images/PricePuffin-cover.png)

## 페이지 통화

페이지마다 통화 하나를 선택하세요. $, ¥, ₩ 기호는 선택한 통화로 해석합니다. 저장 전에 코드를 확인하세요. 환율 변환은 하지 않습니다.

**추천 통화** · KR→KRW · KP→KPW · CN→CNY · JP→JPY · US→USD · CA→CAD · AU→AUD · KZ→KZT · UZ→UZS · RU→RUB

**모든 통화** · AMD, AOA, ARS, AUD, BRL, BYN, CAD, CHF, CLP, CNY, COP, CRC, CVE, DOP, EUR, GBP, GEL, HKD, INR, JPY, KGS, KPW, KRW, KZT, MAD, MDL, MOP, MXN, MYR, MZN, NZD, PEN, PHP, PLN, RUB, SGD, STN, THB, TJS, TWD, UAH, USD, UYU, UZS, XAF, XOF, ZAR

<a id="css-help"></a>

## CSS 선택기 찾는 방법

선택기는 봇이 정보를 찾을 위치를 알려 줍니다. 먼저 자동 인식을 시도하세요. 상품이 보이지 않으면 가격 인식 설정 → CSS 사용을 선택하세요.

1. 컴퓨터의 Chrome 또는 Edge에서 같은 공개 페이지를 여세요. 상품 이름을 마우스 오른쪽 버튼으로 클릭하고 검사를 선택하세요. Ctrl+Shift+C를 누른 다음 상품 이름을 클릭해도 됩니다. 요소 탭에서 해당 줄이 강조됩니다.

2. 상품 카드를 찾으세요. 위쪽으로 들여쓰기가 더 작은 줄에 마우스를 올려 보세요. 상품 하나의 이름과 가격만 함께 강조되는 줄을 찾으면 됩니다. class="product featured"라면 점 뒤에 클래스 이름 하나만 붙인 .product를 써 보세요.

3. 카드 안의 이름과 현재 가격도 같은 방식으로 검사하세요. class="title"에는 .title을, class="price"에는 .price를 씁니다. 취소선이 있는 가격이나 할부금, 배송비는 피하세요. 판매 항목이 하나뿐인 페이지에서는 main을 카드로 써 볼 수 있습니다.

```html
<article class="product featured">
  <h2 class="title">Tea</h2>
  <del>15.00 USD</del>
  <span class="price">12.50 USD</span>
</article>
```

4. 요소 탭에서 Ctrl+F를 누르고 .product, .product .title, .product .price를 각각 검색하세요. 검색 결과를 차례로 확인하세요. 카드마다 이름과 현재 가격이 하나씩 보여야 합니다. 복사한 긴 선택기는 첫 번째 카드만 찾을 수 있습니다.

5. Telegram에서 CSS 사용을 선택하세요. 카드, 이름, 가격 순서로 세 줄을 한 메시지에 보내세요. 둘째 줄과 셋째 줄에는 카드 선택기를 반복하지 마세요. 예시의 클래스 이름을 실제 사이트에 맞게 바꾸세요.

```text
.product
.title
.price
```

6. 상품을 선택하고 확인을 누르세요. 사이트와 이름, 금액, 통화가 일치하면 저장하세요. 다르면 가격 인식 설정으로 돌아가세요. 목록이 비었다면 다른 클래스나 더 작은 영역을 선택하세요. HTTP 403 오류나 로그인 요구는 CSS로 해결할 수 없습니다.

**선택기만 보내세요. 페이지 소스, 쿠키, 비밀번호, 토큰은 보내지 마세요.**

<a id="tracking"></a>

## 추적 페이지 관리

**페이지 목록**에서 페이지를 선택하세요. **항목 삭제**를 누르면 한 항목의 추적이 중단되고 기록은 유지됩니다. 마지막 항목은 확인을 일시 중지하거나 페이지를 보관하세요.

보관하면 확인이 중지되고 가격 기록이 유지됩니다. **보관함 보기**에서 페이지와 상품을 차례로 선택하면 모니터링을 재개하지 않고 처음 가격과 변동 기록을 볼 수 있습니다. 다시 시작하려면 **페이지 복원**을 누르세요.

활성 페이지가 없어도 /settings에서 언어와 시간대를 바꿀 수 있습니다. 개별 설정은 /pages에서 페이지를 선택하세요. **테스트 알림**(/push)을 누른 뒤 채팅을 닫고 화면을 잠그세요. 15초 후 봇이 메시지를 보냅니다. 알림이 표시되지 않으면 Telegram 잠금 화면 알림과 이 채팅의 알림을 켜세요.

0.9.0 또는 0.9.1이 실행 중일 때 0.9.2를 별도 폴더에 풀고 Install.cmd를 관리자 권한으로 실행하세요. 교체할 파일과 설정, 기록을 백업한 후 기존 봇을 다시 시작합니다. 백업은 공유하지 마세요.

**보관함 보기**에서 페이지 옆의 **영구 삭제**를 누르고 확인하세요. 다른 화면에 있는 페이지까지 모두 삭제하려면 **보관함 비우기** → **모두 영구 삭제**를 선택하세요.

페이지 이름이나 전체 개수를 확인하세요. 3분 안에 확인하거나 **취소**를 누르세요. 봇에서 선택한 페이지와 가격 기록이 영구 삭제됩니다. 활성 페이지는 유지됩니다.

## 전체 명령

| Telegram | 기능 |
|---|---|
| `/menu` | 메인 메뉴 |
| `/language` | 언어 선택 |
| `/timezone` | 시간대 |
| `/test2` | 2분마다 테스트 |
| `/normal` | 기본 일정 복원 |
| `/status` | 모든 페이지 상태 보기 |
| `/pages` | 페이지 선택 |
| `/newpage` | 페이지 추가 |
| `/coincodex` | CoinCodex · BTC + ETH · 5 min |
| `/settings` | 앱 설정 |
| `/push` | 테스트 알림 |
| `/items` | 페이지에서 모니터링할 항목 선택 |
| `/editpage` | 페이지 및 가격 인식 설정 수정 |
| `/rename` | 페이지 이름 변경 |
| `/archive` | 페이지 보관 |
| `/restore` | 보관한 페이지 복원 |
| `/checkall` | 일시 중지한 페이지를 제외하고 모두 확인 |
| `/detail` | 선택한 페이지 상태 보기 |
| `/prices` | 최신 가격 보기 |
| `/check` | 현재 페이지 바로 확인 |
| `/availability` | 가용성 기록 |
| `/reminders` | 알림 주기 |
| `/history` | 최근 가격 변동 내역 보기 |
| `/interval` | 확인 주기 변경 |
| `/hours` | 스캔 시간대 |
| `/target` | 가격 알림 |
| `/add` | 항목 추가 |
| `/remove` | 항목 모니터링 중단 |
| `/url` | 페이지 URL 변경 |
| `/pause` | 확인 일시 중지 |
| `/resume` | 확인 재개 |
| `/cancel` | 입력 취소 |
| `/help` | 전체 명령어 보기 |

[Telegram 봇 설정 방법](TELEGRAM.ko.md)　·　[← PricePuffin](../../docs/languages/README.ko.md)
