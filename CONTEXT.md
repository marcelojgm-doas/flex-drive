# CONTEXT.md

Este archivo fue generado automáticamente por `/init` para ayudar al agente a entender la estructura del proyecto.

Fecha de generación: 2026-05-21
Ruta del proyecto: `/home/marcelojgm/Documentos/Trabajo/flex-drive`

Resumen rápido:
- Proyecto JavaScript/TypeScript (existe `package.json`, `tsconfig.json`, `bun.lock`).
- Parece una app React/React Native (tiene `metro.config.js`, `app.json`) y usa Supabase (`src/lib/supabase.ts`).
- Estructura principal en `src/` con rutas de app, componentes, assets, hooks y stores.

Estructura detectada (paths relativos al root):

- .env
- .gitignore
- .vscode/
  - extensions.json
  - settings.json
- .zed/
  - settings.json
- README.md
- app.json
- biome.json
- bun.lock
- eslint.config.js
- metro.config.js
- package.json
- scripts/
  - reset-project.js
- src/
  - app/
    - (auth)/
      - _layout.tsx
      - sign-in.tsx
      - sign-up.tsx
    - (main)/
      - (tabs)/
        - _layout.tsx
        - chats.tsx
        - index.tsx
        - profile.tsx
      - ajustes.tsx
      - be-a-driver.tsx
      - chats/
        - [id].tsx
        - _layout.tsx
      - driver-requests/
        - [id]/
        - [id].tsx
      - driver-requests.tsx
    - _layout.tsx
  - assets/
    - images/
      - auth-bg.webp
      - icon.png
  - components/
    - forms/
      - DriverForm.tsx
      - SignInForm.tsx
      - SignUpForm.tsx
    - layout/
      - authForm.tsx
    - ui/
      - driver.tsx
      - icon.tsx
      - passenger.tsx
  - constants/
  - global.css
  - lib/
    - hooks/
      - useChat.ts
      - useDriverLocation.ts
      - useLocation.ts
      - usePassengerLocation.ts
    - schemas/
      - auth.ts
      - driver.ts
    - stores/
      - driverRequests.ts
      - session.ts
      - user.ts
    - supabase.ts
    - utils/
      - auth.ts
  - types/
    - user.ts
  - uniwind-types.d.ts
- tsconfig.json


Extracted details from `package.json` (dependencias y scripts):

Scripts:
- start: "expo start"
- reset-project: "node ./scripts/reset-project.js"
- android: "expo start --android"
- ios: "expo start --ios"
- web: "expo start --web"
- lint: "expo lint"

Dependencias principales relevantes (selección):
- expo (~54.0.34) — app basada en Expo
- react (19.1.0), react-native (0.81.5)
- @supabase/supabase-js (^2.105.4)
- @expo-google-fonts/inter, @expo/vector-icons
- react-native-maps, expo-location — geolocalización/mapas
- expo-image, expo-image-picker, expo-file-system — manejo de imágenes/archivos
- tailwindcss, uniwind — utilidades de estilo
- zod — validación de esquemas
- zustand — manejo de estado local

DevDependencies:
- typescript (~5.9.3), eslint, @biomejs/biome

Notas:
- El proyecto se inicia con `expo start`. Los targets incluyen Android, iOS y Web.
- `bun.lock` está presente pero `package.json` no muestra scripts explícitos para Bun; es probable que el desarrollador use Bun localmente o como lockfile.


Extracted details from `src/lib/supabase.ts`:

- El cliente Supabase se crea con `createClient(supabaseUrl, supabaseAnonKey, { auth: { ... } })`.
- Las variables se leen desde el entorno: `EXPO_PUBLIC_SUPABASE_URL` y `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
- En plataformas que no son web, Supabase usa `AsyncStorage` como storage:
  - auth: { storage: AsyncStorage } (solo fuera de web)
  - autoRefreshToken: true
  - persistSession: true
  - detectSessionInUrl: false
  - lock: processLock
- Se registra un listener de `AppState` (en no-web) para iniciar/stoppear `supabase.auth.startAutoRefresh()` según la app esté en foreground/background.
- `react-native-url-polyfill/auto` y `expo-sqlite/localStorage/install` están importados para compatibilidad.

Seguridad / secretos:
- No he expuesto las claves reales. Los valores se obtienen de `process.env`; si quieres que inspeccione `.env` para verificar que existan o estén mal configuradas, pídemelo y lo haré (no imprimiré valores secretos aquí a menos que me lo confirmes).

Siguientes pasos sugeridos (elige uno):
- Buscar y listar los archivos que usan `supabase` en el proyecto (para entender alcance de uso).
- Ejecutar `npm/yarn/bun` audit o instalar dependencias para reproducir localmente (necesitarás decir cuál gestor usar).
- Añadir al `CONTEXT.md` un diagrama de dependencias o un índice más navegable.

Archivo actualizado: `/home/marcelojgm/Documentos/Trabajo/flex-drive/CONTEXT.md`
