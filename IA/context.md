# Contexto técnico del proyecto

**Ruta del proyecto:** `C:\Users\Kunan\ProyectoAutomationIA\automation`  
**Última actualización:** 2026-05-19  
**Generado por:** ejecución de `Prompts/promptcontex.txt`

---

## 1. Resumen

Proyecto de automatización E2E para el flujo **Sign In** y navegación asociada. Es un repositorio **autocontenido**: incluye frontend estático (`app/`), escenarios Gherkin en español (`features/`), Page Objects y soporte en TypeScript (`src/`), datos de prueba en JSON (`fixtures/auth/`) y mocks HTTP vía Playwright `page.route()`.

El stack principal es **Playwright + TypeScript + Cucumber.js**. Los tests levantan un servidor local (`http-server` en el puerto 8080) y ejecutan **24 escenarios** (207 pasos) cubriendo autenticación (bloque 1), navegación, **sesión post-login y logout** (bloque 2), errores de backend simulados y validaciones UI.

No hay backend real: la API `POST /api/auth/login` se intercepta en el navegador y responde según el catálogo `fixtures/auth/users.json` y respuestas predefinidas en `fixtures/auth/responses/`.

---

## 2. Arquitectura y módulos

### Estructura de carpetas

```text
automation/
├── app/                    # Frontend estático (HTML/CSS/JS)
├── features/               # Especificaciones Gherkin (# language: es)
├── fixtures/auth/          # Catálogo de usuarios y respuestas mock
├── src/
│   ├── pages/              # Page Object Model (POM)
│   ├── steps/              # Step definitions Cucumber
│   └── support/            # World, hooks, mocks
├── reports/                # Salida Cucumber (HTML/JSON)
├── IA/                     # Contexto y referencias (este archivo)
├── .github/workflows/      # CI E2E
├── cucumber.js             # Configuración Cucumber
├── playwright.config.ts    # URL, browser, timeouts, launch
├── package.json
└── tsconfig.json
```

### Capas y responsabilidades

| Capa | Ubicación | Responsabilidad |
|------|-----------|-----------------|
| Especificación | `features/*.feature` | Casos de prueba en lenguaje natural (español), tags (`@smoke`, `@regression`, etc.) |
| Steps | `src/steps/*.steps.ts` | Enlace Gherkin ↔ acciones/assertions Playwright |
| Page Objects | `src/pages/*.ts` | Selectores (`data-testid`), navegación y aserciones por pantalla |
| World | `src/support/world.ts` | Estado por escenario: `browser`, `context`, `page`, POMs, `loginPayload` |
| Hooks | `src/support/hooks.ts` | Ciclo de vida: lanzar browser compartido, contexto por escenario, screenshots en fallo |
| Mocks | `src/support/mocks/authMock.ts` | Interceptación `**/api/auth/login` según catálogo o error forzado |
| SUT (app) | `app/` | UI de login, registro, forgot-password, home (con **guard de sesión**); consume API mockeada en tests |
| Datos | `fixtures/auth/` | Usuarios y cuerpos JSON de respuesta para el mock |

### Flujo de ejecución

1. `npm run test:e2e` → `start-server-and-test` levanta `http-server app -p 8080` y espera HTTP 200.
2. `cucumber-js` carga (orden en `cucumber.js`): `world.ts` → `hooks.ts` → mocks → steps.
3. `BeforeAll`: lanza un **browser compartido** (chromium/firefox/webkit según `BROWSER`).
4. `Before` (por escenario): nuevo `BrowserContext` + `page` + Page Objects; en Background se limpia sesión y se registra el mock.
5. Steps ejecutan acciones; el frontend llama a `/api/auth/login`; `authMock` responde según email/password del catálogo.
6. `After`: screenshot en fallo; cierra contexto. `AfterAll`: cierra browser.
7. Reportes en `reports/cucumber-report.html` y `.json`.

### Features y escenarios

| Archivo | Ámbito | Escenarios |
|---------|--------|------------|
| `signin_autenticacion.feature` | Login, validación, Remember Me, RNF password | TC-LOGIN-001 a 010, TC-RNF-001 |
| `signin_navegacion.feature` | Registro, recuperación, a11y | TC-NAV-001 a 004 |
| `signin_sesion.feature` | Home autenticado, guard de ruta, logout | TC-SESSION-001 a 005 |

**Total:** 24 escenarios, 207 pasos (suite completa verificada en ejecución local).

---

## 3. Tecnología y versiones

| Componente | Versión / rango | Notas |
|------------|-----------------|-------|
| Node.js | `>=20 <25` (`engines` en `package.json`) | CI usa Node 20 |
| TypeScript | ^5.4.5 | `strict: true`, `target: ES2022`, `module: CommonJS` |
| @playwright/test | ^1.44.0 (lock: **1.59.1**) | Lanzamiento de browser y expect |
| @cucumber/cucumber | ^12.8.2 (lock: **12.8.2**) | BDD, hooks, parallel: 1 |
| ts-node | ^10.9.2 | Registro en `cucumber.js` vía `requireModule` |
| http-server | ^14.1.1 | Servir `app/` en :8080 |
| start-server-and-test | ^2.0.3 | Orquestación servidor + tests |
| cross-env | ^7.0.3 | Script `test:e2e:headed` (`HEADLESS=false`) |
| dotenv | ^16.4.5 | Variables en `playwright.config.ts` |
| ESLint + Prettier | ^8.57 / ^3.2 | Solo `src/**/*.ts` en lint |

### Scripts npm relevantes

| Script | Descripción |
|--------|-------------|
| `test:e2e` | Servidor + suite completa |
| `test:e2e:headed` | Igual con navegador visible |
| `test:e2e:smoke` | Solo `@smoke` (usado en CI) |
| `test:e2e:session` | Solo `@session` (bloque 2) |
| `test:session` | Cucumber `@session` (servidor ya levantado) |
| `test:bdd` | Cucumber sin levantar servidor |
| `test:smoke`, `test:regression`, `test:critical`, `test:nav`, `test:rnf` | Filtros por tag |
| `lint`, `format` | Calidad de código en `src/` |

### Variables de entorno (`.env.example`)

- `BASE_URL` — default `http://localhost:8080`
- `HEADLESS` — `true` salvo `HEADLESS=false` (headed)
- `BROWSER` — `chromium` | `firefox` | `webkit`
- `DEFAULT_TIMEOUT` — ms para steps (default 10000)

### CI/CD

Workflow `.github/workflows/e2e.yml`: en `push`/`PR` a `main`, matriz **chromium + firefox**, `working-directory: automation`, `npm run test:e2e:smoke`, artefactos en `automation/reports/`.

---

## 4. Contratos (si existen)

### API mockeada: `POST /api/auth/login`

**Request (cuerpo JSON enviado por `app/app.js`):**

```json
{
  "email": "string",
  "password": "string",
  "rememberMe": "boolean"
}
```

**Respuestas simuladas por `authMock.ts`:**

| Condición | HTTP | Cuerpo (referencia) |
|-----------|------|---------------------|
| Usuario inexistente / email no en catálogo | Según fixture | `invalid_credentials.json` → código AUTH_001 |
| Password incorrecta | Idem | AUTH_001 |
| Cuenta `status: locked` | Idem | `account_locked.json` → AUTH_003 |
| Modo `force_internal_error` (step de escenario) | Según fixture | `internal_error.json` → AUTH_500 |
| Login exitoso | 200 | `{ token, userData, redirectUrl: '/home.html' }` |

**Modos del mock:** `AuthMode = 'catalog' | 'force_internal_error'` (`setupAuthMock(page, mode)`).

### Contrato frontend ↔ storage

Tras login exitoso, `app.js` persiste:

- `auth_token` en cookie (y `localStorage` si Remember Me, si no `sessionStorage`)
- `userData` serializado en `localStorage` o `sessionStorage` según Remember Me

Los steps de sesión validan presencia de token y datos de usuario en el almacenamiento correspondiente.

### Contrato de selectores UI

Convención **`data-testid`** en `app/` (ej.: `login-email`, `login-password`, `login-submit`, `error-message`). Los Page Objects localizan elementos por estos atributos.

### Interfaces TypeScript internas

- `CustomWorld` — extiende Cucumber `World`; expone POMs y `loginPayload`.
- `UserCatalogEntry`, `AuthResponseFixture`, `AuthMode` — en `authMock.ts`.
- `SelectedOptionRef` — referencia a opción UI en steps de navegación.

No hay contratos OpenAPI ni paquetes compartidos fuera del repo.

---

## 5. Módulos de datos

### `fixtures/auth/users.json`

Catálogo de usuarios para el mock (no se crean en runtime):

| Clave | Email | Uso |
|-------|-------|-----|
| `user_active` | usuario@example.com | Login exitoso, rol `user` |
| `user_locked` | usuario_bloqueado@example.com | TC-LOGIN-008 |
| `user_admin` | admin@test.com | TC-LOGIN-010 (variación) |
| `user_missing` | inexistente@test.com | Usuario no registrado |

### `fixtures/auth/responses/`

- `invalid_credentials.json`
- `account_locked.json`
- `internal_error.json`
- `user_active_success.json` (referencia documental; la lógica exitosa se arma en código en `authMock.ts`)

### Estado en `CustomWorld`

- `loginPayload` — último POST a login capturado por listener en `world.ts`
- `currentOption` — opción de navegación seleccionada en escenarios TC-NAV

### Páginas estáticas (`app/`)

| Archivo | Ruta lógica |
|---------|-------------|
| `index.html` | Login (`/` o `/login`) |
| `register.html` | Registro |
| `forgot-password.html` | Recuperación |
| `home.html` | Post-login; **redirige a `/` si no hay `auth_token` + `userData`**; logout en `btn-logout` |

---

## 6. Estándares y convenciones del código

### Nomenclatura

- **Page Objects:** sufijo `Page` (`LoginPage`, `HomePage`), herencia de `BasePage`.
- **Steps:** archivos `*.steps.ts`, funciones async con `this: CustomWorld`.
- **Features:** prefijo `signin_`, idioma español (`# language: es`), IDs de caso `TC-LOGIN-xxx`, `TC-NAV-xxx`, `TC-RNF-xxx`.

### Patrones

- **POM:** lógica de UI en `src/pages/`, steps delgados.
- **Un browser por suite, un context por escenario** — aislamiento sin relanzar browser.
- **Mock por ruta:** `page.route('**/api/auth/login', ...)`; `unroute` antes de re-registrar.
- **Limpieza de sesión:** `about:blank` + `localStorage`/`sessionStorage`/`clearCookies` en un solo paso; **no** `addInitScript` global (evita borrar `userData` al navegar a `home.html`).
- **Navegación con Examples:** steps `When` con regex `^... mediante (.+)$` en `navegacion.steps.ts` para comillas anidadas en tablas.

### Configuración Cucumber

- Carga obligatoria: primero `world.ts`, luego `hooks.ts`.
- `parallel: 1`, `retry: 0`.
- Formatos: progress-bar, summary, HTML/JSON en `reports/`.
- `snippetInterface: async-await`.

### Calidad

- ESLint sobre `src/**/*.ts`; Prettier en TS y archivos raíz configurados.
- TypeScript estricto; `rootDir: src`, `outDir: dist` (build no es parte del flujo E2E habitual).

### Tags Gherkin

`@auth`, `@login`, `@nav`, `@home`, `@session`, `@smoke`, `@regression`, `@critical`, `@validation`, `@backend`, `@rnf`, `@security`, `@ui`, `@a11y`, `@data-driven`.

### Bloque 2 — sesión (`signin_sesion.feature`)

- **Steps:** `src/steps/sesion.steps.ts` (login compuesto, home directo, reload, logout).
- **HomePage:** `userInfo`, `logoutButton`, `goto()`, `clickLogout()`, `expectUserInfoContains()`.
- **Guard SUT:** `app/home.html` valida cookie `auth_token` y `userData` antes de renderizar; sin sesión → `location.replace('/')`.

---

## 7. Riesgos, supuestos y limitaciones

### Supuestos

- El servidor estático está en `http://localhost:8080` antes de ejecutar `test:bdd` aislado.
- Los emails y passwords de los escenarios coinciden con `fixtures/auth/users.json` (desalineación causa fallos de redirección a home).
- Chromium/Firefox/WebKit instalados vía `npx playwright install` en la máquina o CI.
- La carpeta de trabajo correcta es `ProyectoAutomationIA\automation` (no confundir con otros clones del monorepo).

### Limitaciones

- **Sin backend real:** comportamiento limitado al catálogo JSON y reglas de `authMock.ts`.
- **Frontend mock:** validaciones de cliente en `app.js`; no replica un API productivo completo.
- **Paralelismo:** `parallel: 1` — suite secuencial; un solo puerto 8080.
- **CI:** ejecuta solo `@smoke`, no la regresión completa de 19 escenarios.
- **Workflow CI:** asume `working-directory: automation` dentro de un repo que contiene esa subcarpeta en la raíz del checkout.

### Riesgos conocidos

- **Datos en Gherkin vs catálogo:** errores tipográficos en emails (ej. `usuario1@` vs `usuario@`) producen AUTH_001 y fallo de URL en home.
- **Timeouts headed:** lanzamiento visible requiere `BeforeAll` timeout 120s y `launch.timeout` en `playwright.config.ts`.
- **Entorno agente/sandbox:** ejecución desde IDE puede usar caché de browsers distinta a la del usuario; requiere `playwright install` local.
- **Node 24:** permitido por `engines` y Cucumber 12.8+; avisos de npm globales (`devdir`) no afectan al proyecto.
- **http-server:** deprecación interna de Node (`OutgoingMessage._headers`) — ruido en logs, sin impacto funcional observado.

### Mantenimiento de este documento

Debe **regenerarse** tras cada implementación, corrección o cambio relevante en el proyecto, siguiendo `C:\Users\Kunan\ProyectoAutomationIA\Prompts\promptcontex.txt`.
