import { Alert, Box, Button, Chip, Paper, Stack, Typography } from "@mui/material";

export function PagoStep() {
  return (
    <Stack spacing={2}>
      <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
        <Stack direction="row" sx={{ justifyContent: "space-between" }}>
          <Box><Typography variant="h6" sx={{ fontWeight: 700 }}>Documento de origen del cobro</Typography><Typography color="text.secondary">La valoración tributaria determina el importe; este paso no acredita el pago.</Typography></Box>
          <Chip label="Por preparar" color="warning" />
        </Stack>
        <Box sx={{ textAlign: "center", py: 2 }}>
          <Typography sx={{ fontWeight: 700 }}>Prepare el documento de origen</Typography>
          <Typography color="text.secondary" variant="body2" sx={{ my: 1 }}>Complete la valoración antes de emitir la proforma.</Typography>
          <Button disabled variant="contained">Ir a valoración</Button>
        </Box>
      </Paper>
      <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
        <Stack direction="row" sx={{ justifyContent: "space-between" }}>
          <Box><Typography variant="h6" sx={{ fontWeight: 700 }}>Proforma para ir a pagar</Typography><Typography color="text.secondary">Debe presentarse al realizar el pago.</Typography></Box>
          <Chip label="Por emitir" color="warning" />
        </Stack>
        <Box sx={{ textAlign: "center", py: 2 }}>
          <Typography sx={{ fontWeight: 700 }}>Emita la proforma antes de ir al banco</Typography>
          <Typography color="text.secondary" variant="body2" sx={{ my: 1 }}>La emisión de proforma no está disponible para Tributaria en los endpoints actuales.</Typography>
          <Button disabled variant="contained">Completar valoración / cargo</Button>
        </Box>
      </Paper>
      <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>Comprobantes y comparación SIGEP</Typography>
        <Alert severity="info">El backend aún no expone el flujo de comprobante, contraste SIGEP y aplicación de pago para este expediente.</Alert>
      </Paper>
    </Stack>
  );
}
