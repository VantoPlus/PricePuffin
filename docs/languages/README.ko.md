![PricePuffin — Price alerts in Telegram by VantoPlus](../images/PricePuffin-cover.png)

<p align="center">
  <a href="https://github.com/VantoPlus/PricePuffin/releases/download/v0.9.2/PricePuffin-0.9.2-PublicPreview.zip"><img src="https://img.shields.io/badge/PricePuffin%200.9.2%20%EB%8B%A4%EC%9A%B4%EB%A1%9C%EB%93%9C-00796B?style=for-the-badge" alt="PricePuffin 0.9.2 다운로드"></a><br>
  <a href="https://github.com/VantoPlus/PricePuffin/releases/download/v0.9.2/PricePuffin-0.9.2-PublicPreview.zip"><strong>Windows x64 · ZIP</strong></a>
</p>

<p align="center">
  <img alt="Windows x64" src="https://img.shields.io/badge/Windows-x64-102041">
  <img alt="Node.js included" src="https://img.shields.io/badge/Node.js-included-07796c">
  <img alt="9 languages" src="https://img.shields.io/badge/Languages-9-102041">
  <a href="../../LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/License-MIT-07796c"></a>
</p>

🌐 [English](../../README.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [简体中文](README.zh.md) · **한국어** · [日&#8288;本&#8288;語](README.ja.md)

# PricePuffin · 가격 변동을 텔레그램으로 받아보세요

**0.9.2 · 미리보기**　 [사용 설명서](../guides/GUIDE-0.9.2.ko.md)　·　[Telegram 봇 설정 방법](../guides/TELEGRAM.ko.md)　·　[MIT](../../LICENSE)

공급업체가 웹페이지나 Excel 파일에서 가격표를 자주 바꾸나요? 비트코인이나 이더의 시세를 확인하시나요? 가격 변동을 매번 직접 확인하기 번거로우신가요?

공개 링크를 입력하고 가격을 추적할 품목을 지정하세요. PricePuffin이 처음 확인한 가격을 보내고 이후 가격이 바뀌면 알려 드립니다. 공개 웹페이지도 추적할 수 있습니다.

### 알림 예시

> **차 · 공급업체 가격표**  
> ▼ **$12.50 → $10.50**　(−16.00%)  
> 📈 가격 기록　 · 　↗ 원본 열기

100봉을 구입하면 $200을 절약할 수 있습니다. 원본에서 거래 조건을 확인하세요.

`/coincodex` 명령으로 비트코인과 이더의 달러 시세를 확인하세요. 저장하면 5분마다 확인합니다.

## 링크 등록부터 첫 보고서까지

1. 봇과의 개인 채팅에서 `/newpage` 명령을 보냅니다. 이름과 HTTPS 링크를 입력하고 확인 간격과 통화를 선택합니다.
2. 추천 목록에는 최대 20개 품목이 표시됩니다. 원하는 품목이 없으면 이름을 직접 입력하세요. 저장 전에 가격을 확인하세요. 구조가 복잡한 웹페이지에는 CSS 선택자를 지정할 수 있습니다.
3. `/hours` 명령으로 매일 확인할 시간을 정합니다. 예를 들어 05:00부터 21:00까지 30분마다 가격표를 확인하거나 17:00부터 다음 날 02:00까지 야간 요금을 추적할 수 있습니다.

## 언제 알림을 받을까요?

`/target` 명령으로 품목을 선택하세요. 처음 기록한 가격이 $100인 경우를 예로 들어 보겠습니다.

| 설정 | 알림 조건 |
| --- | --- |
| ↕ 모든 변동 | 가격이 오르거나 내릴 때마다 알립니다. 기본 설정입니다. |
| **≤ $85** | 85 이하로 내려갈 때 알립니다. 바로 82로 떨어져도 알립니다. |
| **≥ $120** | 120 이상으로 오르면 알립니다. |
| **= $100** | 정확히 100으로 돌아오면 알립니다. |

가격이 목표 범위를 벗어났다가 다시 들어올 때만 알림을 반복합니다. 확인된 모든 변동은 기록에 남습니다. 품목이 사라지거나 다시 나타나면 별도로 알립니다. 가격이 없을 때는 0으로 기록하지 않습니다.

## 확인할 수 있는 항목

📦 구매 비용　·　🏷️ 경쟁사 가격　·　🖥️ 호스팅 및 구독료　·　🛒 개인 쇼핑　·　📈 가격 기록

## 일정과 출처

출처마다 5분에서 7일 사이로 간격을 설정할 수 있습니다. 기본값은 24시간이며 종료 시각은 포함하지 않습니다. 확인을 멈추거나 출처를 보관해도 기록은 유지됩니다. 설치 시 Windows 시간대를 제안합니다. `/timezone` 명령으로 모든 출처의 시간대를 변경할 수 있습니다.

**HTML　·　XLS　·　XLSX　·　CSV　·　TSV　·　JSON**

이제 PricePuffin은 같은 사이트에서 삽입한 페이지가 로드된 후 기본 페이지에 표시되는 가격도 인식할 수 있습니다.

로그인이나 CAPTCHA가 없는 공개 페이지를 사용하세요. 파일은 확장자가 있고 리디렉션이 없는 직접 링크가 필요합니다. 첫 시트에 Name과 Price 열을 사용하세요. JSON은 name과 price 필드가 있는 객체 배열을 지원합니다. 수식은 다시 계산하지 않습니다.

📄 XLS / XLSX / CSV / TSV / JSON　·　≤ 5 MiB　·　≤ 20 000 행

## 추적 페이지 관리

보관하면 확인이 중지되고 가격 기록이 유지됩니다. **보관함 보기**에서 페이지와 상품을 차례로 선택하면 모니터링을 재개하지 않고 처음 가격과 변동 기록을 볼 수 있습니다. 다시 시작하려면 **페이지 복원**을 누르세요.

활성 페이지가 없어도 /settings에서 언어와 시간대를 바꿀 수 있습니다. 개별 설정은 /pages에서 페이지를 선택하세요. **테스트 알림**(/push)을 누른 뒤 채팅을 닫고 화면을 잠그세요. 15초 후 봇이 메시지를 보냅니다. 알림이 표시되지 않으면 Telegram 잠금 화면 알림과 이 채팅의 알림을 켜세요.

0.9.0 또는 0.9.1이 실행 중일 때 0.9.2를 별도 폴더에 풀고 Install.cmd를 관리자 권한으로 실행하세요. 교체할 파일과 설정, 기록을 백업한 후 기존 봇을 다시 시작합니다. 백업은 공유하지 마세요.

[**추적 페이지 관리** · **영구 삭제** · **보관함 비우기**](../guides/GUIDE-0.9.2.ko.md#tracking)

[CSS 선택기 찾는 방법](../guides/GUIDE-0.9.2.ko.md#css-help)

## Windows PC 또는 VPS에서 실행

컴퓨터가 절전 모드로 전환되지 않도록 하고 인터넷 연결을 유지하세요. 설정과 기록은 컴퓨터에 저장되며 명령과 알림은 텔레그램을 통해 전달됩니다.

- Windows 11 x64 / Windows Server 2022 x64
- Google Chrome / Microsoft Edge
- [Telegram 봇 설정 방법](../guides/TELEGRAM.ko.md)

**관리자 권한으로 `Install.cmd`를 실행하세요. Node.js와 Python이 포함되어 있으므로 두 프로그램과 Microsoft Excel을 따로 설치할 필요가 없습니다.**

[사용 설명서 →](../guides/GUIDE-0.9.2.ko.md)

---

[English](../../README.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [简体中文](README.zh.md) · **한국어** · [日&#8288;本&#8288;語](README.ja.md)
