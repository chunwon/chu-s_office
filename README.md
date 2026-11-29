# 추냥님 비서실

🔗 배포 주소: https://chunwon.github.io/chu-s_office/

추냥 님 전용 비서실 대시보드 — 오피스 맵, 주제별 기록, 회의실, 작업실, 비서현황, 연결현황, 메모.

- 정적 단일 페이지 (HTML + CSS + JS, 빌드 없음)
- GitHub Pages 배포: `main` 브랜치 `/`
- 회의실 안건, 작업실 체크 상태, 메모, 주제별 접기/펼치기·필터는 브라우저 `localStorage`에 저장
- 주제별 기록의 내용은 `app.js`의 `TOPICS` 배열에서 수정

## 구조

```
index.html      페이지 마크업
styles.css      warm clay / wood 테마, 반응형
app.js          탭 · 오피스 맵 모달 · 주제별 기록 · 안건/작업/메모 저장
assets/         오피스 맵 이미지 (png 원본, webp/jpg 경량본)
```

## 이름에 대해

화면에 보이는 이름은 '추냥님 비서실' / '추냥 님'입니다. 저장소 이름(`chu-s_office`)과
GitHub 계정(`@chunwon`), 배포 주소는 실제 주소이므로 그대로 둡니다.
