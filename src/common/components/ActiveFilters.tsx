"use client";

import { Box, Chip, Stack, Typography } from "@mui/material";

export interface FiltroActivo {
  key: string;
  label: string;
  onRemove: () => void;
}

/**
 * Resumen visual de los filtros aplicados.
 *
 * Cada chip se puede quitar sin abrir el panel de filtros y deja claro por
 * qué el listado tiene los resultados que muestra.
 */
export function ActiveFilters({ filters }: { filters: FiltroActivo[] }) {
  if (filters.length === 0) return null;

  return (
    <Box sx={{ mb: 1.5 }}>
      <Stack
        direction="row"
        spacing={0.75}
        useFlexGap
        sx={{ alignItems: "center", flexWrap: "wrap" }}
      >
        <Typography variant="caption" color="text.secondary" sx={{ mr: 0.25 }}>
          Filtros activos:
        </Typography>
        {filters.map((filtro) => (
          <Chip
            key={filtro.key}
            label={filtro.label}
            size="small"
            variant="outlined"
            onDelete={filtro.onRemove}
            sx={{ fontWeight: 600 }}
          />
        ))}
      </Stack>
    </Box>
  );
}
