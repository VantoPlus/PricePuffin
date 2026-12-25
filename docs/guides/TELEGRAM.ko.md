# PricePuffin · Telegram 봇 만들기와 프로필 설정

[← PricePuffin](../../docs/languages/README.ko.md)　·　[사용 설명서](GUIDE-0.9.1.ko.md)

[English](TELEGRAM.md) · [Deutsch](TELEGRAM.de.md) · [Français](TELEGRAM.fr.md) · [Español](TELEGRAM.es.md) · [Português](TELEGRAM.pt.md) · [RU](TELEGRAM.ru.md) · [简体中文](TELEGRAM.zh.md) · **한국어** · [日本語](TELEGRAM.ja.md)

Windows 설치 압축 파일을 풀고 PricePuffin 전용 봇을 만드세요.

1. Telegram에서 [@BotFather](https://t.me/BotFather)를 열고 `/newbot` 명령을 보내세요. ‘나의 PricePuffin’ 같은 표시 이름과 bot으로 끝나는 고유 사용자 이름을 지정하세요. 영문자, 숫자, 밑줄만 사용해 5~32자로 입력하세요.
2. 토큰을 복사해 로컬 설치 프로그램에만 붙여 넣으세요. 토큰을 아는 사람은 누구나 봇을 제어할 수 있습니다. 노출되면 BotFather에서 폐기하세요.
3. BotFather에 `/setuserpic` 명령을 보내고 봇을 선택한 후 아래의 정사각형 PricePuffin 이미지를 사진으로 보내세요. 원형으로 자를 때 새가 중앙에 오도록 맞추세요.

[<img src="../images/PricePuffin.png" alt="PricePuffin" width="210">](../images/PricePuffin.png)

[프로필 사진 열기 · PNG · 1254 × 1254](../images/PricePuffin.png)　·　`docs\images\PricePuffin.png`

`/mybots` 메뉴에서 `/setname` 명령으로 이름, `/setabouttext` 명령으로 짧은 소개, `/setdescription` 명령으로 대화 시작 전 설명을 설정하세요. 아래 예시를 사용할 수 있습니다.

**짧은 소개** · `/setabouttext`

> 관심 상품 가격 알림

**설명** · `/setdescription`

> 공개 웹페이지와 가격표를 확인하고 가격이 바뀌거나 목표에 도달하면 알려 드립니다.

## Windows 연결

`Install.cmd` 파일을 관리자 권한으로 실행하세요. Enter로 Windows 시간대를 적용하거나 다른 시간대를 지정하세요. `Ctrl+V`로 토큰을 붙여 넣으세요. 3분 이내에 표시된 링크를 열고 자신의 봇에서 시작을 누르세요. 또는 봇과의 개인 채팅에 코드가 포함된 `/start` 명령 전체를 보내세요. 링크와 코드는 비공개로 유지하세요.

`PASS` 표시와 환영 메시지를 기다리세요. PricePuffin이 개인 채팅을 연결하고 명령을 자동으로 등록합니다. `/language` 명령으로 한국어를 선택하세요. 코드가 만료되면 설치 프로그램을 다시 실행해 새 코드를 사용하세요.

**Telegram** · [@BotFather](https://t.me/BotFather)　·　[Telegram Docs](https://core.telegram.org/bots/features)

## 추적 페이지 관리

보관하면 확인이 중지되고 가격 기록이 유지됩니다. **보관함 보기**에서 페이지와 상품을 차례로 선택하면 모니터링을 재개하지 않고 처음 가격과 변동 기록을 볼 수 있습니다. 다시 시작하려면 **페이지 복원**을 누르세요.

활성 페이지가 없어도 /settings에서 언어와 시간대를 바꿀 수 있습니다. 개별 설정은 /pages에서 페이지를 선택하세요. **테스트 알림**(/push)을 누른 뒤 채팅을 닫고 화면을 잠그세요. 15초 후 봇이 메시지를 보냅니다. 알림이 표시되지 않으면 Telegram 잠금 화면 알림과 이 채팅의 알림을 켜세요.

[**추적 페이지 관리** · **영구 삭제** · **보관함 비우기**](GUIDE-0.9.1.ko.md#tracking)

[CSS 선택기 찾는 방법](GUIDE-0.9.1.ko.md#css-help)

[사용 설명서](GUIDE-0.9.1.ko.md)　·　[← PricePuffin](../../docs/languages/README.ko.md)
