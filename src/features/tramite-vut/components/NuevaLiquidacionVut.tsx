"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Box,
  Button,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import ArrowBackOutlinedIcon from "@mui/icons-material/ArrowBackOutlined";
import ArrowForwardOutlinedIcon from "@mui/icons-material/ArrowForwardOutlined";
import { useToast } from "@/common/components/ToastProvider";
import { crearNuevaLiquidacionVutActionTA } from "../acciones";
import { ArancelDetalleOpcionItem } from "../services/servicio-tramites";

export function NuevaLiquidacionVut({
  tramiteId,
  opciones,
}: {
  tramiteId: string;
  opciones: ArancelDetalleOpcionItem[];
}) {
  const router = useRouter();
  const toast = useToast();
  const [seleccionado, setSeleccionado] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  /* ─────────── Handler (intacto) ─────────── */
  async function iniciar() {
    if (!seleccionado) {
      setError("Seleccione el arancel adicional que se liquidará.");
      return;
    }
    setGuardando(true);
    setError("");
    const resultado = await crearNuevaLiquidacionVutActionTA(
      tramiteId,
      seleccionado,
    );
    setGuardando(false);
    if (!resultado.ok) {
      setError(resultado.mensaje);
      toast.error(resultado.mensaje);
      return;
    }
    toast.success(resultado.mensaje);
    router.push(
      `/tramite-aranceles/expedientes/${encodeURIComponent(tramiteId)}?ingreso=${encodeURIComponent(resultado.ingreso.ingreso_tramite_id)}`,
    );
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
      {/* Header */}
      <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", mb: 2 }}>
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: 2,
            bgcolor: "primary.main",
            color: "common.white",
            display: "grid",
            placeItems: "center",
            flexShrink: 0,
          }}
        >
          <ReceiptLongOutlinedIcon />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="overline"
            color="primary.main"
            sx={{ fontWeight: 800, lineHeight: 1 }}
          >
            ARANCEL ADICIONAL
          </Typography>
          <Typography variant="h6" sx={{ fontWeight: 750, lineHeight: 1.2 }}>
            Nueva liquidación
          </Typography>
        </Box>
      </Stack>

      {/* Card principal */}
      <Paper
        variant="outlined"
        sx={{ p: { xs: 2, sm: 2.5, md: 3 }, borderRadius: 2 }}
      >
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Solo se muestran los aranceles relacionados como secundarios u
          opcionales al servicio seleccionado en la solicitud inicial.
        </Typography>

        {error ? (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        ) : null}
        {!opciones.length ? (
          <Alert severity="info" sx={{ mb: 2 }}>
            El servicio original no tiene aranceles secundarios u opcionales
            activos.
          </Alert>
        ) : null}

        <Paper
          variant="outlined"
          sx={{
            p: { xs: 1.5, sm: 2 },
            borderRadius: 2,
            bgcolor: "grey.50",
            borderColor: "divider",
          }}
        >
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{
              display: "block",
              fontSize: 11,
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: 0.4,
              mb: 1.5,
            }}
          >
            Seleccione el arancel
          </Typography>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "minmax(0, 1fr) auto" },
              gap: 1.5,
              alignItems: "stretch",
            }}
          >
            <TextField
              select
              fullWidth
              size="small"
              label="Arancel detallado"
              value={seleccionado}
              onChange={(event) => setSeleccionado(event.target.value)}
              disabled={!opciones.length}
            >
              {opciones.map((item) => (
                <MenuItem
                  key={item.id}
                  value={item.id}
                  disabled={!item.disponible}
                >
                  {item.nro_arancel} · {item.descripcion} · {item.tipo_relacion}
                </MenuItem>
              ))}
            </TextField>
            <Button
              variant="contained"
              startIcon={<ReceiptLongOutlinedIcon />}
              onClick={() => void iniciar()}
              disabled={guardando || !seleccionado}
              sx={{
                textTransform: "none",
                fontWeight: 700,
                px: 3,
                whiteSpace: "nowrap",
                width: { xs: "100%", sm: "auto" },
              }}
            >
              {guardando ? "Creando ingreso…" : "Continuar a documentos"}
            </Button>
          </Box>
        </Paper>
      </Paper>

      {/* Footer */}
      <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 2, mt: 2 }}>
        <Stack
          direction={{ xs: "column-reverse", sm: "row" }}
          sx={{
            justifyContent: "space-between",
            alignItems: "center",
            gap: 1,
          }}
        >
          <Button
            href="/tramite-aranceles/expedientes"
            color="inherit"
            size="small"
            startIcon={<ArrowBackOutlinedIcon />}
            sx={{ textTransform: "none" }}
          >
            Volver a trámites
          </Button>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: { xs: "none", sm: "block" } }}
          >
            Al continuar se creará un nuevo ingreso para este trámite.
          </Typography>
          <Button
            variant="contained"
            onClick={() => void iniciar()}
            disabled={guardando || !seleccionado || !opciones.length}
            endIcon={<ArrowForwardOutlinedIcon />}
            sx={{
              textTransform: "none",
              fontWeight: 700,
              px: 3,
              display: { xs: "none", sm: "inline-flex" },
            }}
          >
            Continuar
          </Button>
        </Stack>
      </Paper>
    </Box>
  );
}
