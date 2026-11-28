# ♠ Card Dealer

Spring Boot와 Thymeleaf를 활용한 웹 기반 카드 딜러 서비스입니다.

기존 카드 딜러 실습을 Java 웹 애플리케이션으로 구현하고, 실제 카드 게임처럼 카드를 섞고 배분하고 뒤집을 수 있도록 UI와 인터랙션을 확장했습니다. 서버에서는 중복 없는 카드 조합을 생성하고, 브라우저에서는 셔플과 배분 과정을 애니메이션으로 표현합니다.

## 🛠️ Tech Stack

![Java](https://img.shields.io/badge/Java_25-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot_4.2.0-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)
![Thymeleaf](https://img.shields.io/badge/Thymeleaf-005F0F?style=for-the-badge&logo=thymeleaf&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Gradle](https://img.shields.io/badge/Gradle-02303A?style=for-the-badge&logo=gradle&logoColor=white)

## 📸 Preview

### 동작 시연

카드 셔플 → 배분 → 개별·전체 공개 → 회수 → 재배분 과정을 담은 실제 실행 화면입니다.

![카드 딜러 동작 시연](docs/screenshots/card-dealer-demo.gif)

### 데스크톱 화면

카드 5장을 배분한 뒤 모두 공개한 실행 화면입니다.

![카드 딜러 데스크톱 실행 화면](docs/screenshots/card-dealer-desktop.png)

<details>
<summary>초기 화면·배분 직후·일부 공개 화면 보기</summary>

**초기 화면**

![카드 배분 전 초기 화면](docs/screenshots/card-dealer-initial.png)

**배분 직후**

![카드 5장을 뒷면으로 배분한 화면](docs/screenshots/card-dealer-dealt.png)

**일부 카드 공개**

![카드 2장을 공개한 화면](docs/screenshots/card-dealer-partial.png)

</details>

<details>
<summary>모바일 화면 보기</summary>

<img src="docs/screenshots/card-dealer-mobile.png" alt="카드 딜러 모바일 실행 화면" width="390">

</details>

## 🃏 주요 기능

### Random Card

- 4가지 문양과 13가지 숫자·그림으로 구성된 52장 중 중복 없이 5장 선택
- 서버의 `Collections.shuffle()`로 무작위 추출 후 카드 번호순으로 정렬
- 재배분 시 Fetch API로 새로운 카드 조합을 요청하고, 페이지 새로고침 없이 이미지 갱신

### Riffle Shuffle

- 카드 더미를 양쪽으로 나눈 뒤 번갈아 합치는 리플 셔플 애니메이션
- 화면 연출용 카드 16장을 사용하여 셔플 동작을 두 차례 반복
- 셔플 완료 후 카드 더미를 하나로 정리

### Card Animation

- 카드 덱에서 5개 슬롯으로 카드를 순차 배분
- 실제 HTML 요소의 좌표를 기반으로 카드 위치와 크기 계산
- 재배분 시 공개된 카드를 덮고 기존 카드를 회수한 뒤 다시 배분

### Card Flip

- 개별 카드 클릭으로 앞면과 뒷면 전환
- 전체 카드 뒤집기 및 덮기
- 공개된 카드 수와 덱의 남은 카드 수 표시

### Sound Effect

- 셔플·배분·회수·뒤집기에 맞춘 효과음
- 별도 음원 파일 없이 Web Audio API로 효과음 생성
- 효과음 ON/OFF 설정을 `localStorage`에 저장

### UI / UX

- 딥그린과 골드 색상의 카지노 테마
- 화면 크기에 따른 반응형 레이아웃
- 애니메이션 진행 중 중복 조작 방지
- 카드 요청 실패 시 기존 카드 상태 복구 및 안내 문구 표시
- 동작 줄이기 설정(`prefers-reduced-motion`) 반영

## 🔄 Service Flow

```mermaid
flowchart TD
    A[페이지 접속] --> B[서버에서 카드 5장 선택]
    B --> C[카드 덱 또는 카드 받기 클릭]
    C --> D[리플 셔플 애니메이션]
    D --> E[카드 5장 배분]
    E --> F[개별 또는 전체 카드 뒤집기]
    F --> G[카드 섞기 클릭]
    G --> H[기존 카드 덮기 및 회수]
    H --> I[리플 셔플 애니메이션]
    I --> J[서버에 새 카드 요청 및 이미지 로딩]
    J --> E
```

첫 배분에서는 페이지 접속 시 서버가 선택한 카드를 사용하고, 두 번째 배분부터 새로운 카드 조합을 요청합니다. 리플 셔플은 브라우저의 시각적 연출이며, 실제 카드 선택은 서버에서 처리합니다.

## 📁 Project Structure

```text
src/main
├── java/kr/ac/kumoh/s20230625/w26w12_carddealer_java
│   ├── controller
│   │   └── CardController.java
│   ├── model
│   │   └── Card.java
│   ├── repository
│   │   ├── CardRepository.java
│   │   └── InMemoryCardRepository.java
│   ├── service
│   │   └── CardService.java
│   └── W26w12CarddealerJavaApplication.java
└── resources
    ├── static
    │   ├── css/card-dealer.css
    │   ├── js/card-dealer.js
    │   └── images/                  # 카드 이미지 별도 준비
    ├── templates/cards.html
    └── application.yaml
```

| 구성 요소 | 역할 |
| --- | --- |
| `CardController` | `/cards/random` 요청을 처리하고 카드 이미지 파일명을 뷰에 전달 |
| `CardService` | 카드 52장 중 무작위 선택 및 정렬 |
| `CardRepository` | 카드 조회·저장·초기화 인터페이스 정의 |
| `InMemoryCardRepository` | 선택한 카드를 메모리에 저장하고 중복 저장 방지 |
| `Card` | Java Record로 카드의 숫자와 문양 표현 및 이미지 파일명 생성 |
| `cards.html` | Thymeleaf로 초기 카드 화면 렌더링 |
| `card-dealer.js` | 카드 조작, 애니메이션, 효과음 및 재배분 요청 처리 |

## 🚀 Getting Started

### 1. 실행 환경

- JDK 25
- Gradle Wrapper 사용 — 별도 Gradle 설치 불필요
- JavaScript를 지원하는 최신 웹 브라우저
- Tailwind CSS CDN 로딩을 위한 인터넷 연결

### 2. 카드 이미지 준비

카드 이미지는 `.gitignore`에 의해 저장소에서 제외됩니다. 실행 전 `src/main/resources/static/images/`에 카드 앞면 이미지 52장을 준비합니다.

| 구분 | 파일명 예시 |
| --- | --- |
| 숫자 카드·에이스 | `2_of_clubs.png`, `10_of_hearts.png`, `ace_of_spades.png` |
| 잭·퀸·킹 | `jack_of_clubs2.png`, `queen_of_diamonds2.png`, `king_of_spades2.png` |

문양 이름은 `spades`, `diamonds`, `hearts`, `clubs`를 사용합니다. 카드 뒷면은 CSS로 표현합니다.

### 3. 프로젝트 실행

IntelliJ IDEA에서 프로젝트 SDK를 JDK 25로 설정하고 `W26w12CarddealerJavaApplication`의 `main()`을 실행합니다.

또는 `JAVA_HOME`이 JDK 25를 가리키는 터미널에서 다음 명령어를 실행합니다.

Windows PowerShell:

```powershell
.\gradlew.bat bootRun
```

macOS / Linux:

```bash
./gradlew bootRun
```

### 4. 서비스 접속

브라우저에서 다음 주소로 접속합니다.

```text
http://localhost:8080/cards/random
```

1. 카드 덱 또는 **카드 받기** 버튼을 눌러 카드 5장을 받습니다.
2. 개별 카드나 **모두 뒤집기** 버튼으로 앞면을 확인합니다.
3. **카드 섞기** 버튼을 눌러 새로운 카드를 받습니다.
4. 우측 상단 버튼으로 효과음을 켜거나 끕니다.

## 📝 Development Points

- **계층 분리**: Controller, Service, Repository의 역할을 나누어 요청 처리·카드 선택·저장 책임 분리
- **Java Record**: 카드의 숫자와 문양을 불변 데이터로 표현하고 값 기반 동등성 비교 활용
- **서버 사이드 렌더링**: Thymeleaf로 서버가 선택한 카드 정보를 초기 HTML에 반영
- **비동기 화면 갱신**: Fetch API로 받은 HTML에서 카드 이미지 주소를 추출하고 미리 로딩한 뒤 화면에 반영
- **브라우저 애니메이션**: Web Animations API로 셔플을, `requestAnimationFrame()`과 요소 좌표로 카드 이동을 구현
- **파일 분리**: HTML, CSS, JavaScript를 분리하여 화면 구조·스타일·동작을 각각 관리

현재 선택한 카드는 별도 데이터베이스 없이 서버 메모리에 저장합니다. 사용자별 게임 세션이나 승패 판정은 구현 범위에 포함하지 않습니다.
