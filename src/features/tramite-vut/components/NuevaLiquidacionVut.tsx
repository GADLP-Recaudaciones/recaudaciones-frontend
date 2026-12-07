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
import { useToast } from "@/common/components/ToastProvider";
import { crearNuevaLiquidacionVutAction } from "../acciones";
import type { ArancelDetalleRelacionItem } from "@/features/aranceles/detalles/tipos";

export function NuevaLiquidacionVut({
  tramiteId,
  opciones,
}: {
  tramiteId: string;
  opciones: ArancelDetalleRelacionItem[];
}) {
  const router = useRouter();
  const toast = useToast();
  const [seleccionado, setSeleccionado] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  async function iniciar() {
    if (!seleccionado) {
      setError("Seleccione el arancel adicional que se liquidará.");
      return;
    }
    setGuardando(true);
    setError("");
    const resultado = await crearNuevaLiquidacionVutAction(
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

  return (
    <Paper
      variant="outlined"
      sx={{ p: { xs: 2, md: 3 }, borderRadius: 2, maxWidth: 900 }}
    >
      <Typography variant="h6" sx={{ fontWeight: 700 }}>
        Arancel adicional
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 2 }}>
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
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "minmax(0, 1fr) auto" },
          gap: 1.5,
          alignItems: "start",
        }}
      >
        <TextField
          select
          fullWidth
          label="Arancel detallado *"
          value={seleccionado}
          onChange={(event) => setSeleccionado(event.target.value)}
          disabled={!opciones.length}
        >
          {opciones.map((item) => (
            <MenuItem key={item.id} value={item.id}>
              {item.nro_arancel} · {item.descripcion} · {item.tipo_relacion}
            </MenuItem>
          ))}
        </TextField>
        <Button
          variant="contained"
          startIcon={<ReceiptLongOutlinedIcon />}
          onClick={() => void iniciar()}
          disabled={guardando || !seleccionado}
        >
          {guardando ? "Creando ingreso…" : "Continuar a documentos"}
        </Button>
      </Box>
      <Stack direction="row" sx={{ justifyContent: "flex-start", mt: 2 }}>
        <Button
          href="/tramite-aranceles/expedientes"
          startIcon={<ArrowBackOutlinedIcon />}
        >
          Volver a trámites
        </Button>
      </Stack>
    </Paper>
  );
}
