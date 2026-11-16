"use client";

import { MenuItem, TextField } from "@mui/material";

/** Selector de estado reutilizable para las barras de filtros. */
export function SelectorEstado({
  valor,
  onChange,
  etiqueta = "Estado",
  incluirTodos = true,
}: {
  valor: string;
  onChange: (valor: string) => void;
  etiqueta?: string;
  incluirTodos?: boolean;
}) {
  return (
    <TextField
      select
      size="small"
      label={etiqueta}
      value={valor}
      onChange={(evento) => onChange(evento.target.value)}
      sx={{ minWidth: 150 }}
    >
      {incluirTodos ? <MenuItem value="TODOS">Todos</MenuItem> : null}
      <MenuItem value="ACTIVO">Activo</MenuItem>
      <MenuItem value="INACTIVO">Inactivo</MenuItem>
    </TextField>
  );
}
