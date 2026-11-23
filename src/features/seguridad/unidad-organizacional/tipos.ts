/**
 * Módulo: Seguridad / Unidad Organizacional
 * Archivo: tipos.ts
 *
 * Contrato del recurso `seguridad.unidad_organizacional`.
 */

/** Unidad superior resumida. */
export interface UnidadSuperiorResponse {
  id: string;
  codigo: string;
  nombre: string;
}

/** Unidad organizacional tal como la devuelve el backend. */
export interface UnidadOrganizacional {
  id: string;
  codigo: string;
  nombre: string;
  tipo: string;
  gestion: string;
  unidad_superior_id: string | null;
  unidad_superior: UnidadSuperiorResponse | null;
  estado: string;
  responsable_creacion: string | null;
  responsable_actualizacion: string | null;
  fecha_creacion: string | null;
  fecha_actualizacion: string | null;
}

/** Datos aceptados por POST /unidad-organizacional. */
export interface CrearUnidadOrganizacionalDto {
  codigo: string;
  nombre: string;
  tipo: string;
  gestion: string;
  unidad_superior_id?: string | null;
}

/** Datos aceptados por PATCH /unidad-organizacional/:id. */
export type ActualizarUnidadOrganizacionalDto =
  Partial<CrearUnidadOrganizacionalDto>;

/** Respuesta de creación, actualización y cambio de estado. */
export interface UnidadOrganizacionalMessageResponse {
  message: string;
}