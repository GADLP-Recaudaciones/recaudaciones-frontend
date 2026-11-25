/**
 * Módulo: Seguridad / Permisos
 * Archivo: tipos.ts
 *
 * Contrato del catálogo `seguridad.permiso`. Los permisos son códigos
 * funcionales (`USUARIO_CREAR`, `ROL_ASIGNAR_PERMISO`, …) que pertenecen
 * a un módulo y se asignan a un rol dentro de ese módulo.
 */

/** Permiso tal como lo devuelve `GET /permiso`. */
export interface PermisoSeguridad {
  id: string;
  modulo_id: string;
  modulo_codigo: string;
  modulo_nombre: string;
  codigo: string;
  descripcion: string;
  estado: string;
  responsable_creacion: string | null;
  responsable_actualizacion: string | null;
  fecha_creacion: string | null;
  fecha_actualizacion: string | null;
}

/** Datos aceptados por `POST /permiso` y `PATCH /permiso/:id`. */
export interface CrearPermisoDto {
  modulo_id: string;
  codigo: string;
  descripcion: string;
}