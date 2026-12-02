"use client";

import { useState } from "react";
import {
  Alert,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import { useToast } from "@/common/components/ToastProvider";
import { guardarPasoTransmisionAction } from "@/features/tributaria/transmision/acciones";

export function FinalizacionStep({
  transmisionId,
  pagoConfirmado,
  finalizado,
  onFinalizado,
}: {
  transmisionId: string;
  pagoConfirmado: boolean;
  finalizado: boolean;
  onFinalizado: () => void;
}) {
  const toast = useToast();
  const [confirmacionAbierta, setConfirmacionAbierta] = useState(false);
  const [guardando, setGuardando] = useState(false);

  async function finalizar() {
    setGuardando(true);
    const resultado = await guardarPasoTransmisionAction(transmisionId, "FINALIZADO");
    setGuardando(false);
    if (!resultado.ok) {
      toast.error(resultado.mensaje);
      return;
    }
    setConfirmacionAbierta(false);
    onFinalizado();
    toast.success("El trámite tributario se finalizó correctamente.");
  }

  return (
    <Stack spacing={2}>
      <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
        <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", gap: 2, mb: 1 }}>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>Finalización de la atención</Typography>
          {finalizado ? <Chip icon={<CheckCircleOutlineIcon />} color="success" label="Trámite finalizado" /> : null}
        </Stack>
        <Typography color="text.secondary">
          Revise que la documentación y la liquidación estén completas antes de cerrar el trámite.
        </Typography>
        {finalizado ? (
          <Alert severity="success" sx={{ mt: 2 }}>La atención tributaria quedó finalizada. Ya no se puede continuar ni modificar su progreso.</Alert>
        ) : pagoConfirmado ? (
          <Alert severity="success" sx={{ mt: 2 }}>Pago confirmado. Puede finalizar el trámite.</Alert>
        ) : (
          <Alert severity="warning" sx={{ mt: 2 }}>Registre y confirme el pago antes de finalizar el trámite.</Alert>
        )}
        {!finalizado ? (
          <Stack direction="row" sx={{ justifyContent: "flex-end", mt: 2 }}>
            <Button
              variant="contained"
              color="success"
              startIcon={<CheckCircleOutlineIcon />}
              disabled={!pagoConfirmado || guardando || !transmisionId}
              onClick={() => setConfirmacionAbierta(true)}
            >
              Finalizar trámite
            </Button>
          </Stack>
        ) : null}
      </Paper>

      <Dialog open={confirmacionAbierta} onClose={() => !guardando && setConfirmacionAbierta(false)}>
        <DialogTitle>Confirmar finalización</DialogTitle>
        <DialogContent>
          <DialogContentText>
            ¿Confirma la finalización definitiva de este trámite? Después de finalizarlo no podrá reanudar la atención.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmacionAbierta(false)} disabled={guardando}>Cancelar</Button>
          <Button onClick={() => void finalizar()} variant="contained" color="success" disabled={guardando}>
            {guardando ? "Finalizando…" : "Confirmar finalización"}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
