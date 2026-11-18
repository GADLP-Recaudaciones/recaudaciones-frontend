import { Box, Button, MenuItem, Paper, Stack, TextField, Typography } from "@mui/material";

export function SolicitudPersonaStep() {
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
        <Stack spacing={1.5} sx={{ flexDirection: { xs: "column", sm: "row" }, alignItems: { sm: "center" } }}>
          <TextField fullWidth label="Buscar persona por nombre o documento" />
          <Button variant="outlined" sx={{ whiteSpace: "nowrap" }}>Buscar persona</Button>
        </Stack>
        <Typography variant="caption" color="text.secondary">Busque a la persona antes de registrar una nueva.</Typography>
      </Paper>
      <TextField fullWidth multiline minRows={3} label="Observaciones" sx={{ mt: 2.5 }} />
    </Paper>
  );
}
