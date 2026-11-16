/**
 * Tipo compartido de auditoría.
 *
 * Refleja las columnas de auditoría que repiten las tablas de los esquemas
 * `seguridad`, `catalogo` y `arancel`. Se usa como referencia para tipar
 * respuestas y no duplicar la explicación en cada entidad.
 */
export interface Auditoria {
  /** Identificador UUID del registro. */
  id: string;
  /** Estado lógico del registro. */
  estado: string;
  /** Fecha de creación (ISO 8601). */
  _created_at: string;
  /** Fecha de la última actualización. */
  _updated_at: string | null;
  /** Fecha de eliminación lógica, si aplica. */
  _deleted_at: string | null;
  /** UUID del usuario que creó el registro. */
  _user_created: string;
  /** UUID del usuario que actualizó el registro. */
  _user_update: string | null;
  /** UUID del usuario que eliminó el registro. */
  _user_delete: string | null;
}
