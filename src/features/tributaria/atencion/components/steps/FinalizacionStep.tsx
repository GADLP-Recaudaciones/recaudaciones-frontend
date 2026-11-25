import { Alert, Paper, Stack, Typography } from "@mui/material";

export function FinalizacionStep() {
  return (
    <Stack spacing={2}>
      <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>Finalización de la atención</Typography>
        <Typography color="text.secondary">Revise los documentos, la liquidación y el pago antes de cerrar el trámite.</Typography>
        <Alert severity="info" sx={{ mt: 2 }}>El cierre se habilitará cuando el backend registre el pago y el estado final del trámite.</Alert>
      </Paper>
    </Stack>
  );
}
