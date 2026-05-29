# FlexDrive — Guía de Diseño

## Filosofía

Diseño oscuro moderno con acento en verde lima/amarillo neón (`#dfff00`). Interfaces limpias, tipografía expresiva para títulos y legible para contenido. Inspirado en dashboards premium y apps de transporte.

---

## Paleta de Colores

### Primary — Verde lima (acento principal)
| Token | Hex | Uso |
|---|---|---|
| `--color-primary` | `#dfff00` | Botones principales, acentos, iconos activos, bordes focus |
| `--color-primary-400` | `#d0ff00` | Hover/estados |
| `--color-primary-600` | `#c2e600` | Presionado |

### Neutral — Escala de grises moderna
| Token | Hex | Uso |
|---|---|---|
| `--color-neutral-950` | `#0f0f10` | Fondo más oscuro (texto en botones primarios) |
| `--color-neutral-900` | `#1c1c1e` | Fondo principal de pantallas |
| `--color-neutral-800` | `#2a2a2e` | Fondo de inputs, cards, botones secundarios |
| `--color-neutral-700` | `#3f3f46` | Bordes por defecto, fondos elevados |
| `--color-neutral-500` | `#71717a` | Placeholder de inputs |
| `--color-neutral-400` | `#a1a1aa` | Texto secundario, labels |
| `--color-neutral-300` | `#d4d4d8` | Subtítulos |
| `--color-neutral-200` | `#e5e5ea` | Texto de links en profile |
| `--color-neutral-50` | `#ffffff` | Texto principal |

### Feedback
| Token | Hex | Uso |
|---|---|---|
| `--color-success` | `#10b981` | Estados exitosos |
| `--color-warning` | `#f59e0b` | Advertencias |
| `--color-error` | `#ef4444` | Errores, botón cerrar sesión |
| `--color-info` | `#3b82f6` | Información |

### Gradiente del botón principal
```
LinearGradient(from: #FFF48B, to: #E1FF2A, direction: left→right)
```

---

## Tipografía

### Familias
- **SpaceGrotesk** — Títulos y headlings (Bold, SemiBold)
- **Inter** — Texto general (Light, Regular, Medium, SemiBold)

### Jerarquía

| Elemento | Font | Size | Tracking | Color |
|---|---|---|---|---|
| Título de pantalla | SpaceGrotesk-Bold | 36px (text-4xl) | tight | `neutral-50` |
| Subtítulo | Inter-Light | 20px (text-xl) | normal | `neutral-300` |
| Label de sección | Inter-Medium | 12px (text-xs) | wider uppercase | `neutral-400` |
| Texto de link/item | Inter-Medium | 16px (text-base) | normal | `neutral-200` |
| Texto de botón | SpaceGrotesk-SemiBold | 16px (text-base) | wide | `neutral-950` |
| Error de formulario | Inter-Medium | 12px (text-xs) | normal | `error` |
| Placeholder | Inter-Regular | 16px | normal | `neutral-500` |

---

## Componentes Clave

### AuthFormContainer (pantallas auth)
```
┌────────────────────────────────┐
│  ┃                             │  <- w-12 h-1 bg-primary rounded-full
│  ┃  Título                     │  <- SpaceGrotesk-Bold text-4xl
│  ┃  Subtítulo                  │  <- Inter-Light text-xl
│                                │
│  ┌──────────────────────────┐  │
│  │  LABEL (uppercase)       │  │  <- Inter-Medium text-xs tracking-wider
│  │  ┌────────────────────┐  │  │
│  │  │ Input              │  │  │  <- bg-neutral-800 border-neutral-700
│  │  └────────────────────┘  │  │
│  │  ⚠ Error msg            │  │  <- text-error text-xs
│  └──────────────────────────┘  │
│                                │
│  ┌──────────────────────────┐  │
│  │     BOTÓN PRINCIPAL  →  │  │  <- LinearGradient(primary), py-4
│  └──────────────────────────┘  │
│                                │
│  ──────── w-20 h-px ────────  │
│                                │
│  ◉ link de navegación →       │  <- bg-neutral-800/50 rounded-full
└────────────────────────────────┘
```

### ProfileLink (en tab Perfil)
```
┌───────────────────────────────┐
│ LABEL DE SECCIÓN (uppercase)  │  <- Inter-Medium text-xs tracking-wider
│                               │
│ ┌───────────────────────────┐ │
│ │ 🟡 icon  Label         > │ │  <- bg-neutral-800/50 rounded-full
│ └───────────────────────────┘ │
└───────────────────────────────┘
```

### Botón de Cerrar Sesión
```
┌───────────────────────────────┐
│  🚪  CERRAR SESIÓN           │  <- rounded-full, border-error/40
└───────────────────────────────┘
   Icon: log-out-outline (#ef4444)
   Text: Inter-SemiBold text-sm text-error
```

### Input de formulario
- Background: `bg-neutral-800`
- Border: `border-neutral-700` (por defecto), `border-red-500` (error), `border-primary` (focus)
- Border radius: `rounded-2xl` (16px)
- Padding: `p-4`
- Text color: `text-neutral-50`, placeholder: `#71717a`
- Font: `Inter-Regular` 16px

### Botón principal (AuthForm)
- Fondo: `LinearGradient(#FFF48B → #E1FF2A)`
- Border radius: `rounded-2xl`
- Padding: `py-4`
- Sombra: `shadow-lg shadow-primary/20`
- Texto: `SpaceGrotesk-SemiBold text-base` color `#0f0f10`
- Icono: `arrow-forward` 16px
- Deshabilitado/cargando: opacidad 0.7 + `ActivityIndicator`

---

## Layout & Espaciado

- **Padding lateral pantallas**: `28px` (px-7)
- **Padding vertical**: `top + 40`, `bottom + 40` (usando SafeAreaInsets)
- **Gap entre secciones**: `gap-6` (24px)
- **Gap entre items**: `gap-2` (8px)
- **Gap en formularios**: `gap-8` (32px) entre grupos

### Línea separadora
```tsx
<View className="w-20 h-px bg-neutral-700" />
```

### Línea de acento decorativa (encabezados)
```tsx
<View className="w-12 h-1 bg-primary rounded-full mb-4" />
```

---

## Navegación (Bottom Tabs)

| Tab | Icon | Color activo | Color inactivo |
|---|---|---|---|
| Home | `home-outline` | `#dfff00` | `#C8C6C7` |
| Viajes | `car-sport-outline` | `#dfff00` | `#C8C6C7` |
| Chats | `chatbubble-outline` | `#dfff00` | `#C8C6C7` |
| Perfil | `people-circle-outline` | `#dfff00` | `#C8C6C7` |

---

## Estados de carga

- Botón principal: `isLoading` → deshabilita y muestra `ActivityIndicator(size="small", color="#0f0f10")`
- Pantallas: `ActivityIndicator(size="large", color="#dfff00")` centrado
- Pull-to-refresh: `RefreshControl(tintColor="#dfff00")`

---

## Animaciones
- Transición entre tabs: `shift`
- Touch feedback: `activeOpacity={0.8}` en links, `activeOpacity={0.85}` en botones
- Input focus: `transition-all duration-200` (vía Tailwind)
