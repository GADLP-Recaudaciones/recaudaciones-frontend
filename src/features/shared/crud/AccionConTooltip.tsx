"use client";

import { Tooltip } from "@mui/material";

/**
 * Módulo: Común / CRUD
 * Archivo: AccionConTooltip.tsx
 *
 * Envuelve el ícono de una acción de fila con un Tooltip. Se debe pasar
 * como `icon` de `GridActionsCellItem` (no envolver la acción completa,
 * porque DataGrid requiere que `GridActionsCellItem` sea hijo directo de
 * `getActions`).
 *
 * Los íconos de MUI (`SvgIcon`) aceptan `ref`, por lo que no se necesita
 * un `<span>` intermedio y el tamaño del ícono no se altera.
 */
export function AccionConTooltip({
  titulo,
  icono,
}: {
  titulo: string;
  icono: React.ReactElement;
}) {
  return <Tooltip title={titulo}>{icono}</Tooltip>;
}