/* ---------- Contenido de un detalle (reducido) ---------- */

import { Box, Paper, Typography } from "@mui/material";
import { ArancelDetalleRelacionResponse } from "../tipos";

export function SeccionRelaciones({
  titulo,
  relaciones,
}: {
  titulo: string;
  relaciones: ArancelDetalleRelacionResponse[];
}) {
  return (
    <Box>
      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5 }}>
        {titulo} ({relaciones.length})
      </Typography>

      {relaciones.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          No existen relaciones registradas.
        </Typography>
      ) : (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
          {relaciones.map((relacion, index) => (
            <Paper key={index} variant="outlined" sx={{ p: 1.5 }}>
              {/* Aquí debes colocar los campos reales de la relación */}
              <Typography variant="body2">Relación {index + 1}</Typography>
            </Paper>
          ))}
        </Box>
      )}
    </Box>
  );
}
