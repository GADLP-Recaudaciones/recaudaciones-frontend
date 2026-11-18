import { Alert, Box, Button, Chip, Divider, Paper, Stack, Typography } from "@mui/material";

const GRUPOS = [
  { title: "Personas que transmiten", role: "ENAJENANTE" },
  { title: "Personas que reciben", role: "ADQUIRIENTE" },
];

export function ParticipantesStep() {
  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
      <Typography variant="h6" sx={{ mb: 0.5, fontWeight: 700 }}>¿Quiénes transmiten y quiénes reciben?</Typography>
      <Typography color="text.secondary" variant="body2" sx={{ mb: 2 }}>Seleccione personas ya registradas. Una persona puede aparecer en roles diferentes si corresponde.</Typography>
      {GRUPOS.map((grupo, index) => (
        <Box key={grupo.role} sx={{ py: 1.5 }}>
          {index ? <Divider sx={{ mb: 2 }} /> : null}
          <Stack direction="row" sx={{ mb: 1.5, justifyContent: "space-between", alignItems: "center" }}>
            <Box><Typography sx={{ fontWeight: 700 }}>{grupo.title}</Typography><Typography variant="body2" color="text.secondary">Todavía no hay personas agregadas a este grupo.</Typography></Box>
            <Chip label="Total: 0 %" color="warning" />
          </Stack>
          <Button variant="outlined" disabled>＋ Agregar persona</Button>
        </Box>
      ))}
      <Alert severity="info" sx={{ mt: 1 }}>Cada grupo debe sumar 100 %. Para registrar personas aquí primero debe guardarse la transmisión.</Alert>
    </Paper>
  );
}
