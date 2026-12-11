"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import QrCode2OutlinedIcon from "@mui/icons-material/QrCode2Outlined";
import ContentCopyOutlinedIcon from "@mui/icons-material/ContentCopyOutlined";
import QrCodeScannerOutlinedIcon from "@mui/icons-material/QrCodeScannerOutlined";
import { useToast } from "@/common/components/ToastProvider";
import type { PagoVut } from "../../services/servicio-pago-vut";
import {
  confirmarPagoQrActionTA,
  generarPagoQrActionTA,
} from "./acciones";
import type { PagoQr } from "./servicios";

/**
 * Bloque del Pago QR (DEMO).
 *
 * Flujo:
 *  1. Eliges cuenta → "Generar código QR".
 *  2. Aparece el QR y el botón "Simular escaneo del QR".
 *  3. Al pulsarlo, el backend confirma el pago (PAGADO) y el trámite
 *     pasa a FINALIZACION.
 *  4. El bloque hace router.refresh() para que el Server Component de la
 *     página del pago recargue `pagoInicial` (ahora PAGADO). Al re-renderizar,
 *     el padre muestra el bloque "Seguimiento del pago" con el chip verde
 *     y el botón "Continuar a finalización".
 *
 * AISLADO: para eliminar el modo QR, borrar esta carpeta + revertir los
 * 4 puntos de PagoAtencionVut.tsx + borrar el controller/service del backend.
 */
export function PagoQrBlock({
  tramiteId,
  ingresoTramiteId,
  montoTotal,
  cuentaId,
  fecha,
  onPagoConfirmado,
}: {
  tramiteId: string;
  ingresoTramiteId?: string;
  montoTotal: string;
  cuentaId: string;
  fecha: string;
  onPagoConfirmado: (pago: PagoVut) => void;
}) {
  const toast = useToast();
  const router = useRouter();
  const [generando, setGenerando] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [qr, setQr] = useState<PagoQr | null>(null);

  async function generar() {
    if (!cuentaId) {
      toast.error("Seleccione la cuenta bancaria destino.");
      return;
    }
    setGenerando(true);
    const resultado = await generarPagoQrActionTA({
      tramite_id: tramiteId,
            ...(ingresoTramiteId ? { ingreso_tramite_id: ingresoTramiteId } : {}),
      cuenta_bancaria_id: cuentaId,
      monto: Number(montoTotal).toFixed(2),
      fecha,
    });
    setGenerando(false);
    if (!resultado.ok) {
      toast.error(resultado.mensaje);
      return;
    }
    setQr(resultado.qr);
    toast.success("QR generado. Puede simular el escaneo del cliente.");
  }

  async function simularEscaneo() {
    if (!qr) return;
    setConfirmando(true);
    const resultado = await confirmarPagoQrActionTA(qr.referencia_pago);
    setConfirmando(false);
    if (!resultado.ok) {
      toast.error(resultado.mensaje);
      return;
    }
    toast.success("Pago QR confirmado.");
    // Avisa al padre para que actualice su estado `pago` y muestre el
    // bloque de seguimiento con el botón "Continuar a finalización".
    onPagoConfirmado(resultado.pago);
  }

  async function copiarUrl() {
    if (!qr) return;
    try {
      await navigator.clipboard.writeText(qr.url_qr);
      toast.success("URL copiada.");
    } catch {
      toast.error("No se pudo copiar la URL.");
    }
  }

  function moneda(valor: number | string) {
    return new Intl.NumberFormat("es-BO", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(valor) || 0);
  }

  if (qr) {
    const expira = new Date(qr.expira_en).toLocaleString("es-BO");
    return (
      <Stack spacing={2}>
        <Alert severity="info">
          QR generado. Muestre el código al cliente o pulse{" "}
          <strong>Simular escaneo</strong> para confirmar el pago en este
          equipo.
        </Alert>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "180px 1fr" },
            gap: 2,
            alignItems: "center",
          }}
        >
          <Paper
            variant="outlined"
            sx={{
              p: 1.5,
              borderRadius: 2,
              display: "grid",
              placeItems: "center",
            }}
          >
            <img
              src={qr.qr_data_url}
              alt="Código QR del pago"
              width={160}
              height={160}
              style={{ display: "block" }}
            />
          </Paper>
          <Stack spacing={1} sx={{ minWidth: 0 }}>
            <Typography variant="body2" color="text.secondary">
              Expira: <strong>{expira}</strong>
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Total: <strong>Bs {moneda(montoTotal)}</strong>
            </Typography>
            <Stack
              direction="row"
              spacing={1}
              sx={{ flexWrap: "wrap", mt: 0.5 }}
            >
              <Button
                size="small"
                startIcon={<ContentCopyOutlinedIcon />}
                onClick={() => void copiarUrl()}
                sx={{ textTransform: "none" }}
              >
                Copiar URL
              </Button>
              <Button
                size="small"
                onClick={() => setQr(null)}
                sx={{ textTransform: "none" }}
              >
                Regenerar
              </Button>
            </Stack>
          </Stack>
        </Box>

        <Button
          variant="contained"
          color="success"
          onClick={() => void simularEscaneo()}
          disabled={confirmando}
          startIcon={
            confirmando ? (
              <CircularProgress size={16} color="inherit" />
            ) : (
              <QrCodeScannerOutlinedIcon />
            )
          }
          sx={{
            textTransform: "none",
            fontWeight: 700,
            alignSelf: "flex-start",
          }}
        >
          {confirmando ? "Confirmando…" : "Simular escaneo del QR"}
        </Button>

        <Alert severity="warning">
          Si el pago no se confirma, no podrá continuar al paso de
          Finalización.
        </Alert>
      </Stack>
    );
  }

  return (
    <Stack spacing={1.5}>
      <Alert severity="warning">
        Se generará un QR por <strong>Bs {moneda(montoTotal)}</strong> en modo
        simulación. El pago se registrará como PAGADO al pulsar{" "}
        <strong>Simular escaneo</strong>.
      </Alert>
      <Button
        variant="contained"
        onClick={() => void generar()}
        disabled={generando || !cuentaId}
        startIcon={
          generando ? (
            <CircularProgress size={16} color="inherit" />
          ) : (
            <QrCode2OutlinedIcon />
          )
        }
        sx={{
          textTransform: "none",
          fontWeight: 700,
          alignSelf: "flex-start",
        }}
      >
        {generando ? "Generando QR…" : "Generar código QR"}
      </Button>
    </Stack>
  );
}