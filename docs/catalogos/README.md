# Catálogos y Aranceles — Fase 2

Implementación frontend de los esquemas `catalogo` y `arancel` sobre el
backend NestJS existente, reutilizando la arquitectura de la fase 1.

## 1. Catálogos

| Recurso | Ruta frontend | Endpoints backend |
| --- | --- | --- |
| Bancos | `/catalogos/bancos` | `GET/POST /banco`, `PATCH /banco/:id`, `PATCH /banco/:id/estado` |
| Cuentas bancarias | `/catalogos/cuentas-bancarias` | `GET/POST /cuenta-bancaria`, `PATCH /cuenta-bancaria/:id`, `PATCH /cuenta-bancaria/:id/estado` |
| Dependencias | `/catalogos/dependencias` | `GET/POST /dependencia`, `PATCH /dependencia/:id`, `PATCH /dependencia/estado/:id` |
| Intereses | `/catalogos/intereses` | `GET/POST /interes`, `PATCH /interes/:id`, `PATCH /interes/:id/estado` |
| Calendario | `/catalogos/calendario` | `GET/POST /catalogos/calendario`, `PATCH /catalogos/calendario/:id`, `PATCH /catalogos/calendario/:id/estado` |
| Personas naturales | `/catalogos/personas-naturales` | `GET/POST /catalogos/personas-naturales`, … |
| Personas jurídicas | `/catalogos/personas-juridicas` | `GET/POST /catalogos/personas-juridicas`, … |
| Requisitos | `/catalogos/requisitos` | `GET/POST /requisito`, … |
| UFV | `/catalogos/ufv` | `GET/POST /ufv`, `POST /ufv/sincronizar`, … |

## 2. Aranceles

| Recurso | Ruta frontend | Endpoints backend |
| --- | --- | --- |
| Tipos de trámite | `/aranceles/tipos-tramite` | `GET/POST /tipo-tramite-catalogo`, … |
| Aranceles generales | `/aranceles/aranceles` | `GET/POST /arancel-general`, … |
| Detalles de arancel | `/aranceles/detalles` | `GET/POST /arancel-detalle`, … |
| Tarifas | `/aranceles/tarifas` | `GET/POST /tarifa`, … |
| Rangos | `/aranceles/rangos` | `GET/POST /arancel-rango`, … |
| Requisitos del trámite | `/aranceles/requisitos` | `GET/POST /arancel-requisito`, … |

## 3. Permisos

Cada recurso usa dos códigos:

- `X_VER`: consultar el listado y las opciones de los selects.
- `X_GESTIONAR`: crear, editar y cambiar estado.

El seed [`docs/seguridad/seed-fase2.sql`](../seguridad/seed-fase2.sql) crea los
30 permisos, los módulos `CATALOGOS` y `ARANCELES`, y los asigna a
`ADMINISTRADOR`.

## 4. Estructura

```
src/features/catalogos/
├── bancos/
│   ├── components/TablaBancos.tsx
│   ├── schemas/banco.schema.ts
│   ├── services/servicio-bancos.ts
│   ├── tipos.ts
│   └── acciones.ts
├── dependencias/
├── cuentas-bancarias/
├── intereses/
├── calendario/
├── personas-naturales/
├── personas-juridicas/
├── requisitos/
├── ufv/
└── comun/components/CatalogoOpciones.tsx

src/features/aranceles/
├── tipos-tramite/
│   ├── components/TablaTiposTramite.tsx
│   ├── schemas/tipo-tramite.schema.ts
│   ├── services/servicio-tipos-tramite.ts
│   ├── tipos.ts
│   └── acciones.ts
├── aranceles-generales/
├── detalles/
├── tarifas/
│   ├── components/TablaTarifas.tsx
│   ├── schemas/tarifa.schema.ts
│   ├── services/servicio-tarifas.ts
│   ├── tipos.ts
│   ├── acciones.ts
│   └── utils/calculadora-arancel.ts
├── rangos/
├── requisitos/
└── comun/components/ArancelOpciones.tsx

src/features/shared/crud/
├── tipos.ts                    # CampoFormulario, ValoresFormulario
├── DialogoFormulario.tsx       # formulario genérico + errores Zod
└── TablaRecurso.tsx            # listado + diálogos + estado

src/features/shared/schemas/campos.ts    # normalización compartida
src/features/shared/schemas/zod.ts       # helpers Zod + validarFormulario
src/features/shared/utils/opciones.ts    # etiquetas de selects
src/features/seguridad/                  # auth, usuarios, roles, módulos, permisos, sesiones
src/types/audit.types.ts                 # tipo Auditoria compartido
```

Cada subdominio repite la estructura de Seguridad:

- `components/` → tabla y formulario del recurso.
- `schemas/` → esquema Zod del formulario.
- `services/` → llamadas HTTP server-only.
- `tipos.ts` → entidad y DTO.
- `acciones.ts` → Server Actions con validación de permiso y Zod.

Las páginas solo importan el componente; no contienen lógica de datos.

## 5. Validación con Zod

Cada formulario declara su esquema en `<recurso>/schemas/*.schema.ts`. El
diálogo genérico valida antes de llamar a la Server Action y muestra el error
debajo de cada campo:

```tsx
<TablaRecurso<Banco>
  cargar={listarBancosAction}
  esquema={bancoSchema}
  ...
/>
```

La misma validación se ejecuta en la Server Action, por lo que no se puede
saltar llamando la acción directamente. `validarFormulario` devuelve
`{ ok: false, mensaje, errores }` y `TablaRecurso` pinta esos errores por
campo.

Los helpers (`textoRequerido`, `idRequerido`, `numeroRequerido`,
`fechaRequerida`, etc.) viven en `features/shared/schemas/zod.ts`.

Cada página `page.tsx` es un Server Component que exige `X_VER` antes de
renderizar. Las tablas son client components que consumen Server Actions; el
JWT sigue en cookie httpOnly.

## 6. Decisiones

- Los selects de relaciones se cargan una vez en el layout del área
  (`CatalogoOpcionesProvider` / `ArancelOpcionesProvider`), no por fila.
- Las columnas de relación muestran el nombre legible usando esas opciones;
  si no se encuentra, muestran el UUID.
- `TablaRecurso` centraliza búsqueda, paginación, orden, alta, edición,
  confirmación de estado y mensajes.
- La auditoría de todas las escrituras se resolvió en el backend con un
  subscriber global (ver `CAMBIOS-BACKEND.md`), porque el UUID fijo de los
  controladores no existía en la base.

## 7. Pendientes conscientes

- El endpoint `POST /catalogos/calendario/rango` existe pero la interfaz solo
  da de alta fechas individuales; falta el diálogo de rango.
- La sincronización de UFV recarga la página al terminar; puede convertirse en
  una recarga de tabla sin `window.location.reload()`.
- El backend aún no valida permisos por endpoint: la protección de esta fase
  es de frontend (páginas + Server Actions). Ver riesgos en la entrega.
