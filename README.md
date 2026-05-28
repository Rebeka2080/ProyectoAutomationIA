# Sign In — Automation E2E

Proyecto autocontenido: **Playwright + TypeScript + Cucumber.js**, frontend en `app/`, mocks con `page.route()`, datos en `fixtures/auth/`.

## Si ves `ENOENT package.json`

Asegurate de estar en **esta** carpeta (debe existir `package.json` al mismo nivel que `app/` y `features/`):

```text
C:\Users\Kunan\ProyectoAutomationIA\automation\
```

No confundir con `Repositorio\automation\` (es otro proyecto).

Verificación rápida en PowerShell:

```powershell
Test-Path .\package.json
Get-ChildItem
```

## Setup

```powershell
cd C:\Users\Kunan\ProyectoAutomationIA\automation
npm install
npx playwright install chromium firefox
npm run test:e2e
```

**Node:** 20 LTS, 22 o **24** (Cucumber **≥12.8** declara soporte probado para Node 24; ya no debe aparecer el aviso de versión no testeada).

Tras actualizar Cucumber, reinstalá dependencias:

```powershell
Remove-Item -Recurse -Force node_modules, package-lock.json -ErrorAction SilentlyContinue
npm install
```

## Scripts

| Comando | Descripción |
|---|---|
| `npm run test:e2e` | Levanta `http-server` en `:8080` y ejecuta todos los escenarios |
| `npm run test:e2e:smoke` | Solo `@smoke` |
| `npm run test:e2e:session` | Solo bloque `@session` (sesión y logout) |
| `npm run test:bdd` | Cucumber (requiere el servidor ya levantado) |

## Estructura

- `app/` — HTML estático del login y páginas relacionadas
- `features/` — Gherkin en español (`signin_autenticacion`, `signin_navegacion`, `signin_sesion`)
- `fixtures/auth/` — `users.json` + respuestas JSON del mock
- `src/pages/` — Page Objects
- `src/support/` — `world.ts`, `hooks.ts`, `mocks/authMock.ts`
- `src/steps/` — Step definitions

## Reportes

Tras correr tests: `reports/cucumber-report.html`

## Notas

- Los pasos de navegación con comillas en los `Examples` se resuelven con regex en `navegacion.steps.ts`.
- No se usa `addInitScript` para limpiar storage (borraba `userData` al ir a `home.html`); la limpieza es una vez en `about:blank` en el Background.
