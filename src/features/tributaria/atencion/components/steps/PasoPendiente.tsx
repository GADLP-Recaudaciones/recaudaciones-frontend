import { Paper, Typography } from "@mui/material";

export function PasoPendiente({ titulo }: { titulo: string }) {
  return (
    <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
      <Typography sx={{ mb: 1, fontWeight: 700 }}>{titulo}</Typography>
      <Typography color="text.secondary">Este paso se habilitará al completar y guardar los pasos previos con los endpoints correspondientes.</Typography>
    </Paper>
  );
}
