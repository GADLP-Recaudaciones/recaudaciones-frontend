import { Alert, Box, Button, Chip, Divider, Paper, Stack, Typography } from "@mui/material";

const DOCUMENTOS = ["Identidad de participantes", "Documento de la transmisión", "Respaldo del bien"];

export function DocumentosStep() {
  return (
    <Stack spacing={2}>
      <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
        <Stack direction="row" sx={{ mb: 1, justifyContent: "space-between", alignItems: "center" }}>
          <Box><Typography variant="h6" sx={{ fontWeight: 700 }}>Documentos de la atención</Typography><Typography color="text.secondary">Reciba y verifique los documentos antes de continuar.</Typography></Box>
          <Chip label="0 verificados" color="warning" />
        </Stack>
        {DOCUMENTOS.map((nombre, index) => (
          <Box key={nombre} sx={{ py: 1.5, borderBottom: 1, borderColor: "divider" }}>
            <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", gap: 2 }}>
              <Box>
                <Typography sx={{ fontWeight: 650 }}>{nombre}</Typography>
                <Stack direction="row" spacing={1} sx={{ mt: 0.5 }}>
                  <Chip label={index < 2 ? "Obligatorio" : "Opcional"} />
                  <Chip label="Pendiente" color="warning" />
                </Stack>
              </Box>
              <Button variant="outlined" disabled>Revisar documento</Button>
            </Stack>
          </Box>
        ))}
        <Stack direction="row" spacing={1} sx={{ mt: 2, justifyContent: "flex-end" }}>
          <Button disabled>Observar expediente</Button><Button variant="contained" disabled>Ver qué falta</Button>
        </Stack>
      </Paper>
      <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
        <Typography variant="h6" sx={{ mb: 1, fontWeight: 700 }}>Revise en este orden</Typography>
        <Stack spacing={1}><Typography>1. Registre si se recibió el documento.</Typography><Divider /><Typography>2. Adjunte la referencia o marque respaldo físico.</Typography><Divider /><Typography>3. Verifique el contenido u observe indicando el motivo.</Typography></Stack>
        <Alert severity="info" sx={{ mt: 2 }}>Los requisitos obligatorios deben estar verificados para continuar.</Alert>
      </Paper>
    </Stack>
  );
}
