/**
 * Módulo: Seguridad / Usuarios
 * Archivo: tipos.ts
 *
 * Contrato del recurso `seguridad.usuario`.
 *
 * Nota sobre nombres: las respuestas del backend usan snake_case
 * (`apellido_paterno`, `ultimo_acceso`) mientras que los DTO de entrada
 * usan camelCase (`apellidoPaterno`), tal como están declarados con
 * `class-validator`. Se respeta esa asimetría para no romper el contrato.
 */

/** Unidad organizacional resumida. */
export interface UnidadOrganizacionalResumen {
  id: string;
  codigo: string;
  nombre: string;
}

/** Sucursal resumida. */
export interface SucursalResumen {
  id: string;
  nombre: string;
}

/** Usuario tal como lo devuelve `GET /usuarios`. */
export interface UsuarioSeguridad {
  id: string;
  username: string | null;
  email: string;
  ci: string;
  nombres: string | null;
  apellido_paterno: string | null;
  apellido_materno: string | null;
  celular: string | null;
  estado: string;
  ultimo_acceso: string | null;

  /** Sucursal asignada al usuario (resumida). */
  sucursal: SucursalResumen | null;

  /** Ventanilla del usuario dentro de su sucursal. */
  ventanilla: string | null;

  /*
   * La relación usuario <-> unidad organizacional es N:N.
   * El listado devuelve el arreglo vacío por compatibilidad de forma;
   * el detalle se obtiene con `obtenerUnidadesDeUsuarioAction`.
   */
  unidades_organizacionales: UnidadOrganizacionalResumen[];
  responsable_creacion: string | null;
  responsable_actualizacion: string | null;
  responsable_eliminacion: string | null;
  fecha_creacion: string | null;
  fecha_actualizacion: string | null;
}

/** Datos aceptados por `POST /usuarios`. */
export interface CrearUsuarioDto {
  username?: string;
  email: string;
  ci: string;
  nombres?: string;
  apellidoPaterno?: string;
  apellidoMaterno?: string;
  celular?: string;
  /*
   * La relación usuario <-> unidad organizacional es N:N.
   * Se envía únicamente el arreglo de ids.
   */
  unidad_organizacional_ids?: string[];

  /** Sucursal del usuario (opcional). */
  sucursal_id?: string | null;

  /** Ventanilla del usuario dentro de su sucursal. */
  ventanilla?: string | null;
}

/** Datos aceptados por `PATCH /usuarios/:id`. */
export type ActualizarUsuarioDto = Partial<CrearUsuarioDto>;

/** Datos para el endpoint de reasignación de ventanilla. */
export interface ReasignarVentanillaDto {
  sucursal_id: string;
  ventanilla?: string | null;
}

/** Rol resumido que devuelve `GET /usuario-rol/usuario/:id`. */
export interface RolDeUsuario {
  id: string;
  codigo: string;
  descripcion: string;
}

/** Respuesta de `GET /usuario-rol/usuario/:id`. */
export interface RolesDeUsuario {
  usuario_id: string;
  roles: RolDeUsuario[];
}

/**
 * Módulo: Seguridad / Usuarios
 * Unidades organizacionales del usuario (N:N).
 *
 * Todas las unidades viven en la tabla puente
 * `seguridad.usuario_unidad_organizacional`. No existe unidad
 * principal ni secundaria.
 */

/** Unidad organizacional resumida para el diálogo de unidades. */
export interface UnidadDeUsuario {
  id: string;
  codigo: string;
  nombre: string;
  tipo: string;
}

/** Respuesta de GET /usuario-unidad-organizacional/usuario/:id. */
export interface UnidadUsuarioResponse {
  id: string;
  codigo: string;
  nombre: string;
}

/**
 * Alias de compatibilidad. Algunos componentes importan
 * `UnidadesDeUsuario`; ahora es un arreglo plano.
 *
 * @deprecated Usar `UnidadUsuarioResponse[]` directamente.
 */
export type UnidadesDeUsuario = UnidadUsuarioResponse[];