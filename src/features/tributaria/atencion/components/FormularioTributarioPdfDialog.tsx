"use client";

import { useEffect, useRef, useState } from "react";
import {
  Alert, Button, CircularProgress, Dialog, DialogActions, DialogContent,
  DialogTitle, Stack,
} from "@mui/material";
import PrintOutlinedIcon from "@mui/icons-material/PrintOutlined";
import QrCode2OutlinedIcon from "@mui/icons-material/QrCode2Outlined";

export function FormularioTributarioPdfDialog({
  transmisionId,
  archivoGuardado = false,
  variante = "guardado",
  tipoBien,
  esBorrador = false,
  onClose,
}: {
  transmisionId: string | null;
  archivoGuardado?: boolean;
  variante?: "guardado" | "puntos";
  tipoBien?: "INMUEBLE" | "MUEBLE" | null;
  esBorrador?: boolean;
  onClose: () => void;
}) {
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  const visor = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    setUrl(null);
    setError(null);
    if (!transmisionId) {
      setCargando(false);
      return;
    }
    const controlador = new AbortController();
    let recurso: string | null = null;
    setCargando(true);
    void (async () => {
      try {
        const respuesta = await fetch(
          `/api/tributaria/calculo-tributario/${encodeURIComponent(transmisionId)}/${variante === "puntos" ? "formulario-puntos" : "formulario-declaracion"}`,
          { method: variante === "puntos" || archivoGuardado ? "GET" : "POST", cache: "no-store", signal: controlador.signal },
        );
        if (!respuesta.ok) {
          let mensaje = "No se pudo abrir el formulario PDF.";
          try {
            const datos = await respuesta.json();
            if (Array.isArray(datos.message)) mensaje = datos.message.join(". ");
            else if (typeof datos.message === "string") mensaje = datos.message;
          } catch { /* Se conserva el mensaje predeterminado. */ }
          throw new Error(mensaje);
        }
        const blob = await respuesta.blob();
        if (controlador.signal.aborted) return;
        recurso = URL.createObjectURL(blob);
        setUrl(recurso);
      } catch (causa) {
        if (!controlador.signal.aborted) {
          setError(causa instanceof Error ? causa.message : "No se pudo abrir el formulario PDF.");
        }
      } finally {
        if (!controlador.signal.aborted) setCargando(false);
      }
    })();
    return () => {
      controlador.abort();
      if (recurso) URL.revokeObjectURL(recurso);
    };
  }, [transmisionId, archivoGuardado, variante]);

  return (
    <Dialog open={Boolean(transmisionId)} onClose={onClose} fullWidth maxWidth="xl">
      <DialogTitle>
        {variante === "puntos" ? "Formulario · Diseño original por coordenadas" : tipoBien === "INMUEBLE" ? "Formulario 01 · Inmueble" :
          tipoBien === "MUEBLE" ? "Formulario 02 · Mueble" : "Formulario de declaración jurada"}
      </DialogTitle>
      <DialogContent dividers sx={{ p: url ? 0 : 3, height: { xs: "65vh", md: "76vh" } }}>
        {cargando ? (
          <Stack sx={{ alignItems: "center", justifyContent: "center", height: "100%" }}>
            <CircularProgress aria-label="Preparando PDF" />
          </Stack>
        ) : error ? <Alert severity="error">{error}</Alert> : url ? (
          <iframe ref={visor} title="Formulario tributario PDF" src={url}
            style={{ width: "100%", height: "100%", border: 0 }} />
        ) : null}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 1.5 }}>
        {!esBorrador ? (
          <Button component="a" href={transmisionId ? `/verificacion/${encodeURIComponent(transmisionId)}` : undefined}
            target="_blank" rel="noopener noreferrer" startIcon={<QrCode2OutlinedIcon />}>
            Abrir QR
          </Button>
        ) : null}
        <Button onClick={onClose}>Cerrar</Button>
        <Button variant="contained" disabled={!url} startIcon={<PrintOutlinedIcon />}
          onClick={() => {
            visor.current?.contentWindow?.focus();
            visor.current?.contentWindow?.print();
          }}>
          Imprimir
        </Button>
      </DialogActions>
    </Dialog>
  );
}
