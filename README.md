# XlntSmmr

황준하(xlntsmmr) 포트폴리오 사이트와 한눈 소개 페이지예요. 빌드 과정 없이 HTML·CSS·JS만으로 되어 있어요.

| 주소 | 파일 |
|---|---|
| `https://junha8070.github.io/XlntSmmr/` | `index.html` (포트폴리오) |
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

## 한눈 다운로드 버튼 켜기

지금은 설치 파일을 올리지 않아서 버튼이 "준비 중"으로 보여요.

1. 설치 파일을 GitHub Releases에 올려요. 파일 이름은 버전 없이 고정해 두면 편해요 (`Hannun.dmg`, `Hannun.msi`).
2. `hannun/index.html`에서 `HANNUN_DOWNLOADS`를 찾아 주소를 넣어요.

```js
const HANNUN_DOWNLOADS = {
  mac: "https://github.com/junha8070/hannun/releases/latest/download/Hannun.dmg",
  win: ""   // Windows 파일이 생기면 여기에
};
```

주소가 들어간 버튼만 켜지고, 빈 칸은 계속 "준비 중"으로 보여요. 첫 화면 버튼은 접속한 컴퓨터가 Windows인지 Mac인지 보고 알맞은 쪽을 보여 줘요.

## 올리면 안 되는 것

- 한눈 소스 폴더(`hannun/` 프로젝트 원본), `local.properties`
- `한눈-상태서명키(공유금지)/` 안의 `status_private.pem`
- 설치 파일(.dmg / .msi)을 이 저장소에 직접 넣기 (100MB 제한) → Releases에 올리기
