# Adaptive Optics Observatory

대기 난류와 적응광학(Adaptive Optics)의 원리를 웹에서 탐색하는 프로젝트입니다.

## 현재 버전
v0.1.0 — React + TypeScript + Vite 기반의 반응형 대시보드, 교육용 위상 교란/격자 보정 프로토타입, 실험 파라미터 조절 UI가 포함되어 있습니다.

> 현재 화면은 완성된 물리 광학 시뮬레이터가 아닙니다. PSF, Shack–Hartmann 센서, SVD 제어 행렬, 실제 폐루프 제어 및 Stellarium 연동은 로드맵에 있는 후속 구현입니다. 현재 표시값은 교육용 근사치로 명시합니다.

## 실행
```bash
npm install
npm run dev
```

## 배포
GitHub Actions가 main 브랜치 push 시 GitHub Pages 배포를 시도합니다. 저장소 Settings → Pages에서 Source를 GitHub Actions로 설정하세요.

예상 주소: https://yjh31415.github.io/AdaptiveOptics5/

## 문서
- [개발 로드맵](docs/ROADMAP.md)
- [물리 모델 명세](docs/PHYSICS.md)
- [GitHub Pages 배포](docs/DEPLOYMENT.md)

## 주요 기술
React · TypeScript · Vite · GitHub Pages

Stellarium Web Engine은 AGPL-3.0 라이선스이므로 실제 통합 전에 라이선스와 API를 검토합니다.
