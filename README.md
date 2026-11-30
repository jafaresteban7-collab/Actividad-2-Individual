# LogiTrack Express · Recepción de paquetes

App Ionic 8 + Angular 22 (standalone, signals) para que los operarios de almacén
reciban, inspeccionen y clasifiquen paquetes. Actividad 2 de Desarrollo de Interfaces (0488).

## Desarrollo
```bash
npm ci
npx ionic serve          # http://localhost:8100
npx ng test --no-watch   # pruebas unitarias (Vitest)
npx ng lint
```

## Despliegue local con Docker + AWS emulado
```bash
npm run docker:up        # nginx en http://localhost:8080 + LocalStack en :4566
npm run deploy:local     # build y subida al bucket S3 "logitrack-web" de LocalStack
```
Web estática en S3 emulado: http://logitrack-web.s3-website.localhost.localstack.cloud:4566

## CI/CD (GitHub Actions)
`.github/workflows/ci-cd.yml`: lint + tests + build → imagen Docker con smoke test →
despliegue en S3 (LocalStack) → producción en Vercel (solo `main`, con los secretos
`VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`).
