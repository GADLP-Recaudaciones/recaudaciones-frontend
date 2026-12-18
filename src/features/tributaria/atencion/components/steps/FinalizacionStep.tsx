"use client";

import { useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  FormControlLabel,
  Paper,
  Stack,
  Switch,
  Typography,
} from "@mui/material";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import PrintOutlinedIcon from "@mui/icons-material/PrintOutlined";
import QrCode2OutlinedIcon from "@mui/icons-material/QrCode2Outlined";
import { useToast } from "@/common/components/ToastProvider";
import {
  guardarPasoTransmisionActionTR,
  obtenerFormularioDeclaracionTributariaActionTR,
} from "../../acciones-tributaria";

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
  exenta,
  finalizado,
  onFinalizado,
}: {
  transmisionId: string;
  pagoConfirmado: boolean;
  exenta: boolean;
  finalizado: boolean;
  onFinalizado: () => void;
}) {
  const toast = useToast();
  const [confirmacionAbierta, setConfirmacionAbierta] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [formularioAbierto, setFormularioAbierto] = useState(false);
  const [cargandoFormulario, setCargandoFormulario] = useState(false);
  const [htmlFormulario, setHtmlFormulario] = useState("");
  const [papelFormulario, setPapelFormulario] = useState<"oficio" | "carta">("oficio");
  const iframeFormulario = useRef<HTMLIFrameElement>(null);

  async function abrirFormulario() {
    if (!transmisionId) return;
    setCargandoFormulario(true);
    const resultado = await obtenerFormularioDeclaracionTributariaActionTR(
      transmisionId,
    );
    setCargandoFormulario(false);
    if (!resultado.ok) {
      toast.error(resultado.mensaje);
      return;
    }
    setHtmlFormulario(resultado.html);
    setPapelFormulario("oficio");
    setFormularioAbierto(true);
  }

  async function finalizar() {
    setGuardando(true);
    const resultado = await guardarPasoTransmisionActionTR(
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

  return (
    <Box
      sx={{
        width: "100%",
        minWidth: 0,
        mx: "auto",
      }}
    >
      <Stack spacing={2}>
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
                  {exenta ? (
                    <>El trámite fue finalizado por exención. No se registró ningún pago y el total a pagar es <strong>Bs 0,00</strong>.</>
                  ) : (
                    <>El estado <strong>PAGADO</strong> proviene del modo demostración; no se consultó ni se realizó una transacción con Banco Unión.</>
                  )}
                </Typography>
              </Alert>
              {pagoConfirmado || exenta ? (
                <Button
                  variant="contained"
                  startIcon={
                    cargandoFormulario ? (
                      <CircularProgress size={16} color="inherit" />
                    ) : (
                      <PrintOutlinedIcon />
                    )
                  }
                  onClick={() => void abrirFormulario()}
                  disabled={cargandoFormulario || !transmisionId}
                  sx={{ mt: 2, textTransform: "none", fontWeight: 700 }}
                >
                  {cargandoFormulario
                    ? "Preparando formulario…"
                    : "Imprimir formulario de declaración jurada"}
                </Button>
              ) : null}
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

      <Dialog
        open={formularioAbierto}
        onClose={() => setFormularioAbierto(false)}
        fullWidth
        maxWidth="xl"
      >
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          Declaración jurada tributaria
          <Button
            onClick={() => setFormularioAbierto(false)}
            size="small"
            sx={{ minWidth: 0, textTransform: "none" }}
          >
            Cerrar
          </Button>
        </DialogTitle>
        <DialogContent dividers sx={{ p: 0, height: { xs: "68vh", md: "78vh" } }}>
          <iframe
            ref={iframeFormulario}
            title="Formulario tributario de declaración jurada"
            srcDoc={htmlFormulario}
            style={{ width: "100%", height: "100%", border: 0 }}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 1.5, gap: 1 }}>
          <FormControlLabel
            control={
              <Switch
                checked={papelFormulario === "carta"}
                onChange={(_, checked) => {
                  const nuevo = checked ? "carta" : "oficio";
                  setPapelFormulario(nuevo);
                  const doc = iframeFormulario.current?.contentDocument;
                  if (doc) {
                    const style = doc.getElementById("page-size") as HTMLStyleElement | null;
                    if (style) {
                      const size =
                        nuevo === "carta" ? "279.4mm 215.9mm" : "330mm 216mm";
                      style.textContent = `@page{size:${size};margin:0}`;
                    }
                  }
                }}
                color="primary"
              />
            }
            label={
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {papelFormulario === "carta" ? "Carta horizontal" : "Oficio horizontal"}
              </Typography>
            }
            sx={{ mr: 2 }}
          />
          <Box sx={{ flex: 1 }} />
          <Button
            variant="outlined"
            onClick={() => {
              if (!transmisionId) return;
              const url = `${window.location.origin}/verificacion/${encodeURIComponent(transmisionId)}`;
              window.open(url, "_blank", "noopener,noreferrer");
            }}
            disabled={!transmisionId}
            startIcon={<QrCode2OutlinedIcon />}
            sx={{ textTransform: "none" }}
          >
            Abrir QR
          </Button>
          <Button
            onClick={() => setFormularioAbierto(false)}
            sx={{ textTransform: "none" }}
          >
            Cerrar
          </Button>
          <Divider orientation="vertical" flexItem />
          <Button
            variant="contained"
            onClick={() => iframeFormulario.current?.contentWindow?.print()}
            startIcon={<PrintOutlinedIcon />}
            sx={{ textTransform: "none", fontWeight: 700 }}
          >
            Imprimir formulario
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
