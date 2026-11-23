import { Paper, Stack, Typography } from "@mui/material";

import type { ArancelGeneralDetalleResponse } from "../tipos";

interface Props {
  datos: ArancelGeneralDetalleResponse;
}

export function DetalleArancelGeneral({ datos }: Props) {
  return (
    <Paper sx={{ p: 3 }}>
      <Stack spacing={2}>
        <Typography variant="h5">Detalle del arancel general</Typography>

        <Typography>
          <strong>Nro. Arancel:</strong> {datos.nro_arancel}
        </Typography>

        <Typography>
          <strong>Grupo:</strong> {datos.grupo}
        </Typography>

        <Typography>
          <strong>Descripción:</strong> {datos.descripcion || "—"}
        </Typography>
      </Stack>
    </Paper>
  );
}
