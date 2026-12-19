# WEET AI

이미지를 생성한 뒤 갤러리에서 결과를 확인하고 필요한 이미지의 해상도를 높입니다. 확대 처리는 별도의 Python 서버가 맡습니다.

[작업 화면](./src/app/page.tsx) → [갤러리](./src/app/gallery) → [확대 화면](./src/app/upscale) → [확대 서버](./backend/server.py)

## 개발 환경

[프런트엔드와 확대 서버 설정](./docs/development.md) · [백엔드 안내](./backend/README.md) · [모의 실행](./MOCK_MODE.md)

```sh
npm ci
npm run dev
```

`NEXT_PUBLIC_`으로 시작하는 값은 브라우저에서도 볼 수 있습니다. 공개 배포에 비밀 키를 넣지 마세요. 확대 서버 주소는 `UPSCALE_BACKEND_URL`로 지정합니다.

MIT
