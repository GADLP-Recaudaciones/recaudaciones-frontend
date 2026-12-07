"use client";

import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Paper,
  Stack,
  Step,
  StepLabel,
  Stepper,
  Typography,
} from "@mui/material";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import ArrowBackOutlinedIcon from "@mui/icons-material/ArrowBackOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import { useToast } from "@/common/components/ToastProvider";
import { guardarPasoTransmisionAction } from "@/features/tributaria/transmision/acciones";

const VERDE_BG = "rgba(46, 125, 50, 0.06)";

const PASOS = [
  "Solicitud y persona",
  "Documentos",
  "Liquidación",
  "Pago",
  "Finalización",
];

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

  /* ─────────── Handler (intacto) ─────────── */
  async function finalizar() {
    setGuardando(true);
    const resultado = await guardarPasoTransmisionAction(
      transmisionId,
      "FINALIZADO",
    );
    setGuardando(false);
    if (!resultado.ok) {
      toast.error(resultado.mensaje);
      return;
    }
    setConfirmacionAbierta(false);
    onFinalizado();
    toast.success("El trámite tributario se finalizó correctamente.");
  }

  /* ─────────── Render ─────────── */
  return (
    <Box
      sx={{
        width: "100%",
        minWidth: 0,
        mx: "auto",
      }}
    >
      <Stack spacing={2}>
        {/* Hero / Card principal */}
        <Paper
          variant="outlined"
          sx={{
            p: { xs: 2.5, sm: 3, md: 4 },
            borderRadius: 2,
            borderColor: finalizado ? "success.main" : "divider",
            bgcolor: finalizado ? VERDE_BG : "background.paper",
            textAlign: finalizado ? "center" : "left",
          }}
        >
          {finalizado ? (
            <>
              <Box
                sx={{
                  width: 64,
                  height: 64,
                  borderRadius: "50%",
                  bgcolor: "success.main",
                  color: "common.white",
                  display: "grid",
                  placeItems: "center",
                  mx: "auto",
                  mb: 2,
                  boxShadow: 3,
                }}
              >
                <CheckCircleOutlineOutlinedIcon sx={{ fontSize: 38 }} />
              </Box>
              <Typography
                variant="h4"
                sx={{ fontWeight: 800, color: "success.dark", lineHeight: 1.2 }}
              >
                Atención finalizada
              </Typography>
              <Typography
                color="text.secondary"
                sx={{ mt: 1, maxWidth: 560, mx: "auto" }}
              >
                La atención tributaria quedó finalizada. Ya no se puede
                continuar ni modificar su progreso.
              </Typography>

              <Alert
                severity="info"
                icon={false}
                sx={{
                  mt: 2.5,
                  maxWidth: 560,
                  mx: "auto",
                  textAlign: "left",
                  bgcolor: "background.paper",
                  border: "1px solid",
                  borderColor: "info.light",
                }}
              >
                <Typography variant="body2">
                  El estado <strong>PAGADO</strong> proviene del modo
                  demostración; no se consultó ni se realizó una transacción con
                  Banco Unión.
                </Typography>
              </Alert>
            </>
          ) : pagoConfirmado ? (
            <>
              <Alert severity="success" sx={{ mb: 2 }}>
                Pago confirmado. Puede finalizar el trámite.
              </Alert>
              <Box
                sx={{
                  p: { xs: 1.5, sm: 2 },
                  borderRadius: 2,
                  border: "1px solid",
                  borderColor: "success.light",
                  bgcolor: VERDE_BG,
                }}
              >
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={1.5}
                  sx={{ alignItems: { sm: "center" } }}
                >
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: 2,
                      bgcolor: "success.main",
                      color: "common.white",
                      display: "grid",
                      placeItems: "center",
                      flexShrink: 0,
                    }}
                  >
                    <CheckCircleOutlineOutlinedIcon fontSize="small" />
                  </Box>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ fontWeight: 700, fontSize: 14 }}>
                      Todo listo para finalizar
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      La documentación y el pago están verificados. Puede cerrar
                      el trámite.
                    </Typography>
                  </Box>
                </Stack>
              </Box>
              <Button
                variant="contained"
                color="success"
                startIcon={<CheckCircleOutlineOutlinedIcon />}
                disabled={guardando || !transmisionId}
                onClick={() => setConfirmacionAbierta(true)}
                fullWidth
                sx={{
                  mt: 2,
                  textTransform: "none",
                  fontWeight: 700,
                  py: 1.2,
                }}
              >
                Finalizar trámite
              </Button>
            </>
          ) : (
            <>
              <Alert
                severity="warning"
                icon={<LockOutlinedIcon />}
                sx={{ mb: 2 }}
              >
                Registre y confirme el pago antes de finalizar el trámite.
              </Alert>
              <Button
                variant="contained"
                color="success"
                startIcon={<CheckCircleOutlineOutlinedIcon />}
                disabled
                fullWidth
                sx={{
                  textTransform: "none",
                  fontWeight: 700,
                  py: 1.2,
                }}
              >
                Finalizar trámite
              </Button>
            </>
          )}
        </Paper>
      </Stack>

      {/* Diálogo de confirmación (intacto) */}
      <Dialog
        open={confirmacionAbierta}
        onClose={() => !guardando && setConfirmacionAbierta(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle sx={{ fontWeight: 750 }}>
          Confirmar finalización
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            ¿Confirma la finalización definitiva de este trámite? Después de
            finalizarlo no podrá reanudar la atención.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setConfirmacionAbierta(false)}
            disabled={guardando}
            sx={{ textTransform: "none" }}
          >
            Cancelar
          </Button>
          <Button
            onClick={() => void finalizar()}
            variant="contained"
            color="success"
            disabled={guardando}
            startIcon={
              guardando ? <CircularProgress size={16} color="inherit" /> : null
            }
            sx={{ textTransform: "none", fontWeight: 700 }}
          >
            {guardando ? "Finalizando…" : "Confirmar finalización"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
