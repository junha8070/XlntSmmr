# XlntSmmr

황준하(xlntsmmr) 포트폴리오 사이트와 한눈 소개 페이지예요. 빌드 과정 없이 HTML·CSS·JS만으로 되어 있어요.

| 주소 | 파일 |
|---|---|
| `https://junha8070.github.io/XlntSmmr/` | `index.html` (포트폴리오) |
| `https://junha8070.github.io/XlntSmmr/notes/` | `notes/index.html` (공부 노트) |
| `https://junha8070.github.io/XlntSmmr/hannun/` | `hannun/index.html` (한눈 소개) |

## 내 컴퓨터에서 미리 보기

이 폴더에서 터미널을 열고 아래 명령을 실행한 뒤 브라우저에서 `http://localhost:8000` 을 열어요.

```
python3 -m http.server 8000
```

> `index.html`을 더블클릭해서 열면 상단 탭 이동(`hannun/`)이 폴더 목록으로 보일 수 있어요. 위처럼 열면 실제 사이트와 똑같이 동작해요.

## 배포 (GitHub Pages)

이 저장소(`junha8070/XlntSmmr`)의 `main` 브랜치 루트가 GitHub Pages로 배포돼요 (**Settings → Pages**, Source: `Deploy from a branch`, `main` / `/(root)`).
`main`에 커밋하면 1~2분 뒤 사이트에 반영돼요.

> 나중에 `junha8070.github.io` 저장소를 만들어 이 파일들을 옮기면 주소가 `https://junha8070.github.io/` 로 짧아져요. 경로는 전부 상대경로라 고칠 곳이 없어요.

## 공부 노트 올리기

`notes/` 폴더 안에 **카테고리 폴더**를 만들고, 그 안에 **md 파일**을 넣으면 공부 노트 탭에 자동으로 나타나요. 목록을 따로 고칠 필요는 없어요.

```
notes/
├── 코틀린/                  ← 폴더 이름 = 왼쪽 카테고리 이름
│   ├── 01-변수와-타입.md      ← 노트 하나 = md 파일 하나
│   ├── 02-널-안전성.md
│   └── images/              ← 노트에 넣을 사진 (선택)
│       └── 사진.png
└── 안드로이드/
    └── 01-액티비티-생명주기.md
```

- **카테고리 이름**: 폴더 이름이 그대로 보여요. 앞에 `01-`, `02-`를 붙이면 그 순서로 정렬되고, 화면에서는 번호가 빠져요 (`01-코틀린` → "코틀린").
- **노트 순서**: 파일 이름 순서예요. 마찬가지로 `01-`, `02-`로 순서를 정할 수 있어요.
- **노트 제목**: 아래 순서로 정해져요.
  1. 맨 위 front matter의 `title`
  2. 본문의 첫 번째 `# 제목`
  3. 파일 이름
- **날짜(선택)**: 맨 위에 적으면 목록과 본문에 보여요.

````markdown
---
title: 널 안전성
date: 2026-12-07
---

# 널 안전성

`String?`처럼 물음표를 붙이면 null을 담을 수 있어요.

```kotlin
val name: String? = null
println(name?.length ?: 0)
```
````

- 코드 블록에 언어 이름(`kotlin`, `java`, `xml`, `json`, `bash` 등)을 붙이면 색이 입혀져요.
- 다른 노트 링크: `[널 안전성](02-널-안전성.md)`처럼 md 파일 경로를 쓰면 사이트 안에서 열려요.
- 사진: 노트 옆 `images/` 폴더에 넣고 `![설명](images/사진.png)`.
- `_`나 `.`로 시작하는 폴더·파일은 목록에서 빠져요 (임시 메모용).
- 올린 뒤 1~2분이면 사이트에 반영돼요. 같은 브라우저에서는 목록을 3분간 기억하니, 바로 안 보이면 잠시 뒤 새로고침하세요.
- 목록은 GitHub API(방문자 IP당 시간당 60회)로 읽어요. 개인 사이트 방문량으로는 충분해요.

### 올리는 방법
- **웹에서**: 저장소 → `notes` 폴더 → **Add file → Create new file** → 이름 칸에 `코틀린/03-제목.md`처럼 폴더까지 적으면 폴더도 같이 만들어져요 → 내용 작성 → **Commit changes**.
- **내 컴퓨터에서**: 저장소를 clone해서 `notes/카테고리/파일.md`를 만들고 commit·push.

`notes/코틀린/00-노트-작성-예시.md`는 형식 예시예요. 첫 노트를 올린 뒤 지워도 돼요.

## 한눈 다운로드

| 플랫폼 | 링크 |
|---|---|
| macOS | `https://github.com/junha8070/XlntSmmr/releases/latest/download/Hannun-mac.dmg` |
| Windows | `https://github.com/junha8070/XlntSmmr/releases/latest/download/Hannun-windows-setup.exe` |
| Android | `https://play.google.com/store/apps/details?id=com.xlntsmmr.invest` |

- 설치 파일은 이 저장소의 **Releases**에 올려요. 파일 이름을 위와 똑같이(`Hannun-mac.dmg`, `Hannun-windows-setup.exe`) 두면 새 버전을 올려도 페이지는 고칠 필요가 없어요.
- 주소는 `hannun/index.html`의 `HANNUN_DOWNLOADS`에 있어요. 비워 두면 그 버튼은 "준비 중"으로 보여요.
- 첫 화면 버튼은 접속 기기에 맞춰 바뀌어요 (Android → Google Play, Windows → exe, 그 밖 → dmg).

## 올리면 안 되는 것

- 한눈 소스 폴더(`hannun/` 프로젝트 원본), `local.properties`
- `한눈-상태서명키(공유금지)/` 안의 `status_private.pem`
- 설치 파일(.dmg / .msi)을 이 저장소에 직접 넣기 (100MB 제한) → Releases에 올리기
