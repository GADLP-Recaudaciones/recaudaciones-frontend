import { Alert, Box, Button, Paper, Stack, Typography } from "@mui/material";

export function ValoracionStep() {
  return (
    <Stack spacing={2}>
      <Alert severity="warning">El cálculo oficial requiere fórmulas, parámetros y vigencias aprobadas. No se emitirán importes tributarios ficticios.</Alert>
      <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>Resumen previo a la liquidación</Typography>
        <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
          <Box><Typography variant="caption" color="text.secondary">BIEN REGISTRADO</Typography><Typography>Pendiente</Typography></Box>
          <Box><Typography variant="caption" color="text.secondary">PARTICIPANTES</Typography><Typography>Pendiente</Typography></Box>
        </Box>
        <Stack direction="row" spacing={1} sx={{ mt: 2 }}><Button variant="outlined" disabled>Revisar bien</Button><Button variant="outlined" disabled>Revisar participantes</Button></Stack>
      </Paper>
      <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2, textAlign: "center" }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>Liquidación tributaria</Typography>
        <Typography color="text.secondary" sx={{ my: 1 }}>Aún no existe un cálculo oficial para esta atención. El recálculo se habilitará al contar con las reglas y el endpoint de liquidación.</Typography>
        <Button variant="contained" disabled>Recalcular liquidación</Button>
      </Paper>
    </Stack>
  );
}
