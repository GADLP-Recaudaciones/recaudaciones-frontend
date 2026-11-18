"use client";

import { useState } from "react";
import { Box, Button, MenuItem, Paper, Stack, TextField, Typography } from "@mui/material";
import { PersonaCatalogoPicker, type PersonaSeleccionada } from "../PersonaCatalogoPicker";

export function SolicitudPersonaStep({
  solicitante,
  onSolicitanteChange,
}: {
  solicitante: PersonaSeleccionada | null;
  onSolicitanteChange: (persona: PersonaSeleccionada | null) => void;
}) {
  const [cambiarSolicitante, setCambiarSolicitante] = useState(false);

  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
      <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>Solicitud y persona</Typography>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
        <TextField select label="Tipo de atención tributaria" required defaultValue="">
          <MenuItem value=""><em>Seleccione un tipo</em></MenuItem>
        </TextField>
        <TextField label="Fecha de recepción" type="date" slotProps={{ inputLabel: { shrink: true } }} />
        <TextField label="Asunto o referencia" helperText="Opcional. Si se omite, se usará el nombre del servicio." />
      </Box>
      <Paper variant="outlined" sx={{ p: 2, mt: 2.5, bgcolor: "action.hover" }}>
        <Typography sx={{ mb: 1, fontWeight: 700 }}>Solicitante</Typography>
        {solicitante && !cambiarSolicitante ? (
          <Stack direction={{ xs: "column", sm: "row" }} sx={{ alignItems: { sm: "center" }, justifyContent: "space-between", gap: 1 }}>
            <Box>
              <Typography sx={{ fontWeight: 700 }}>{solicitante.nombre}</Typography>
              <Typography variant="body2" color="text.secondary">{solicitante.tipo === "NATURAL" ? "Persona natural" : "Persona jurídica"} · {solicitante.documento}</Typography>
            </Box>
            <Button variant="outlined" onClick={() => setCambiarSolicitante(true)}>Cambiar persona</Button>
          </Stack>
        ) : (
          <>
            <PersonaCatalogoPicker compact onSeleccionar={(persona) => { onSolicitanteChange(persona); setCambiarSolicitante(false); }} />
            {solicitante ? <Button size="small" onClick={() => setCambiarSolicitante(false)}>Cancelar cambio</Button> : null}
            <Typography variant="caption" color="text.secondary">Busque primero por CI o NIT. Si no existe, registre la persona desde aquí.</Typography>
          </>
        )}
      </Paper>
      <TextField fullWidth multiline minRows={3} label="Observaciones" sx={{ mt: 2.5 }} />
    </Paper>
  );
}
