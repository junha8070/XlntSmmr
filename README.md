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
