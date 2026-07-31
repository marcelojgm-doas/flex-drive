# Sistema de Solicitudes de Conductor

## Arquitectura General

```
be-a-driver.tsx              ← Page pública del usuario
  └─ DriverForm              ← Formulario reutilizable
       └─ useBeADriver       ← Hook: pick, upload, submit
            ├─ useUpload               ← Subida a Supabase Storage
            ├─ pickImageFromGallery     ← Imagen desde galería
            └─ pickDocumentFromFileSystem ← PDF desde dispositivo

driver-requests.tsx          ← Page admin: listado de solicitudes
driver-requests/[id].tsx     ← Page admin: detalle + aprobar/rechazar

driver_requests (table)      ← Supabase: almacena solicitudes + admin_notes
```

---

## Flujo de Solicitud

### 1. El usuario accede a "Conviértete en Conductor" (`be-a-driver.tsx`)

- Consulta `driver_requests` del usuario actual:
  `.eq("user_id", user.id).order("created_at", false).limit(1).maybeSingle()`
- **Sin solicitud previa** → muestra `DriverForm`
- **PENDING** → card amarilla (`bg-warning/15`) con mensaje "Ya tienes una solicitud en revisión". No muestra formulario.
- **REJECTED** → card roja (`bg-error/15`) con `admin_notes` visibles + formulario debajo para re-intentar.

### 2. El usuario llena el formulario (`DriverForm`)

4 secciones con `FormSection`:

| Sección | Campos |
|---------|--------|
| Datos Personales | Cédula de Identidad |
| Detalles del Vehículo | Licencia, Vencimiento, Placa, Marca, Modelo, Color |
| Datos de Pago | Teléfono de Pago, Banco (Picker `@expo/ui/community/picker`) |
| Subidas de Archivos | Foto Licencia, Foto Vehículo, Foto Cédula, Selfie, Documentos Vehículo |

Los archivos se **seleccionan** al hacer tap (picker), pero **no se suben** hasta el submit. Quedan en `pendingFiles`.

### 3. Submit (`useBeADriver.handleSubmit`)

1. Itera `pendingFiles` (archivos seleccionados)
2. Sube cada uno a Supabase Storage con `useUpload` → obtiene URL pública
3. Reemplaza URIs locales por URLs públicas
4. Si `existingRequestId` existe → `supabase.from("driver_requests").update(payload).eq("id", existingRequestId)` con `admin_notes: null`
5. Si no existe → `supabase.from("driver_requests").insert(payload)` con `user_id`
6. Limpia `pendingFiles`
7. Muestra Alert de éxito

### 4. Admin revisa listado (`driver-requests.tsx`)

- Ruta protegida: si `role !== "ADMIN"`, redirige a `/(main)/(tabs)/profile`
- Lista todas las `driver_requests` con perfil del usuario
- Cada item: avatar, nombre, email, badge de estado
- Pull-to-refresh
- Tap → navega a `driver-requests/[id]`

### 5. Admin detalle + acciones (`[id].tsx`)

6 secciones informativas:

| Sección | Contenido |
|---------|-----------|
| Solicitante | Avatar, nombre, email, teléfono |
| Documentación | Cédula, Licencia, Vencimiento |
| Vehículo | Placa, Marca, Modelo, Color |
| Pago | Teléfono de pago, Banco |
| Archivos Subidos | 5 archivos clickeables (imágenes con thumbnail, PDF con icono) |
| Estado | Badge + `admin_notes` si existe + acciones |

**Acciones cuando el estado es PENDING**:
- **APROBAR**: `driver_requests.status → "APPROVED"` y `profiles.role → "DRIVER"`
- **RECHAZAR**: abre Modal con TextInput multiline para `admin_notes`. Al confirmar: `status → "REJECTED"` con `admin_notes`.

Si `request.admin_notes` existe, se muestra en una card dentro de la sección ESTADO.

---

## Tipos

```ts
// src/types/driver.ts
type DriverRequest = {
  id: string;
  user_id: string;
  identity_card: string;
  license_number: string;
  expiration_date: string;
  plate: string;
  brand: string;
  model: string;
  color: string;
  payment_phone: string;
  bank_code: string;
  license_image: string;
  car_image: string;
  identity_image: string;
  driver_selfie: string;
  car_documents: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  admin_notes?: string;
  created_at: string;
  profile: {
    display_name: string;
    email: string;
    phone_number: string;
    profile_picture: string | null;
  };
};
```

```ts
// src/types/file.ts
type PickedFile = {
  file: FileInfo;  // expo-file-system File cast como FileInfo
};
```

---

## Componentes y Hooks

### `src/components/forms/driverForm.tsx`

- Props: `existingRequestId?: string`
- Usa `@tanstack/react-form` con `DriverSchema` (Zod)
- Campos de texto con `FormInput`, campos de archivo con picker + preview
- Botón submit con spinner; deshabilitado si no válido o enviando

### `src/lib/hooks/useDriverForm.ts`

- `useBeADriver(existingRequestId?)` → `{ handleSubmit, isSubmitting, pickFileField }`
- `pickFileField(fieldName)`: detecta si es imagen o PDF por `FILE_CONFIG`, llama al picker correspondiente, guarda en `pendingFiles`, retorna URI
- `handleSubmit(values)`: sube archivos pendientes, inserta o actualiza en DB

### `src/lib/hooks/useUpload.ts`

- `useUpload()` → `{ uploadFile }`
- `uploadFile(fileName, file, mimeType)`: crea `FormData`, hace `fetch` a Supabase Storage REST API, retorna URL pública con `?t=Date.now()` para cache busting

### `src/app/(main)/driver-requests.tsx`

- FlatList con datos de Supabase
- Cada item: avatar + nombre + email + badge de estado
- Badge coloreado: PENDING → amarillo, APPROVED → verde, REJECTED → rojo
- Pull-to-refresh

### `src/app/(main)/driver-requests/[id].tsx`

- ScrollView con 6 `InfoSection`
- Modal de rechazo con TextInput multiline
- Botón RECHAZAR deshabilitado si el motivo está vacío
- Muestra `admin_notes` en card si existe

---

## Constantes y Schemas

### `src/constants/banks.ts`

25 bancos venezolanos con formato `{ code: string, name: string }`.

### `src/schemas/driver.ts` (Zod)

```ts
const DriverSchema = z.object({
  identityCard: z.string().min(7, "Mínimo 7 caracteres"),
  licenseNumber: z.string().min(1, "Requerido"),
  expirationDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Formato: YYYY-MM-DD"),
  plate: z.string().min(1, "Requerido"),
  brand: z.string().min(1, "Requerido"),
  model: z.string().min(1, "Requerido"),
  color: z.string().min(1, "Requerido"),
  paymentPhone: z.string().min(10, "Mínimo 10 dígitos"),
  bankCode: z.string().min(1, "Selecciona un banco"),
  licenseImage: z.string().url("Debes subir la foto de la licencia"),
  carImage: z.string().url("Debes subir la foto del vehículo"),
  identityImage: z.string().url("Debes subir la foto de la cédula"),
  driverSelfie: z.string().url("Debes subir el selfie"),
  carDocuments: z.string().url("Debes subir los documentos del vehículo"),
});
```

---

## Decisiones Técnicas

| Decisión | Justificación |
|----------|---------------|
| Archivos se suben solo en submit | Evita archivos huérfanos si el usuario abandona el formulario |
| `upsert` en Storage + `?t=timestamp` | Mismo filename siempre, cache busting en vez de UUIDs únicos |
| Update en lugar de insert al re-enviar | No acumula filas REJECTED huérfanas; `admin_notes` se limpia |
| `maybeSingle()` en la consulta de `be-a-driver` | Si no hay solicitud, `data` es `null` sin error |
| `useEffect` incluye `router` en dependencias | Satisfacer lint; Expo Router confirma que es seguro |
| `expo-image-picker` con `allowsEditing, quality: 0.2` | Comprime y fuerza JPEG sin depender de `expo-image-manipulator` |
| `Picker` de `@expo/ui/community/picker` | Selector nativo de banco, no custom Pressables |
| File config hardcodeado por campo | El hook nunca adivina MIME type o filename del archivo real |
