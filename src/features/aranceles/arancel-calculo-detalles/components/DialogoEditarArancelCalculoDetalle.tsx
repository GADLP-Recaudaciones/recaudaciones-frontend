"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
} from "@mui/material";

import { useToast } from "@/common/components/ToastProvider";
import { actualizarArancelCalculoDetalleAction } from "../../arancel-calculo-detalles/acciones";

interface Detalle {
  id: string;
  desde: number;
  hasta: number | null;
  porcentaje_base: number;
  monto_base: number;
  porcentaje_excedente: number;
}

interface Props {
  detalle: Detalle;
}

export function DialogoEditarArancelCalculoDetalle({ detalle }: Props) {
  const router = useRouter();
  const toast = useToast();

  const [abierto, setAbierto] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  const [formulario, setFormulario] = useState({
    desde: String(detalle.desde),
    hasta: detalle.hasta === null ? "" : String(detalle.hasta),
    porcentaje_base: String(detalle.porcentaje_base),
    monto_base: String(detalle.monto_base),
    porcentaje_excedente: String(detalle.porcentaje_excedente),
  });

  const cambiar = (campo: keyof typeof formulario, valor: string) => {
    setFormulario((actual) => ({
      ...actual,
      [campo]: valor,
    }));
    setError("");
  };

  const guardar = async () => {
    const valores = [
      formulario.desde,
      formulario.porcentaje_base,
      formulario.monto_base,
      formulario.porcentaje_excedente,
    ];

    if (valores.some((v) => v.trim() === "")) {
      setError("Completa todos los campos obligatorios.");
      return;
    }

    const desde = Number(formulario.desde);
    const hasta =
      formulario.hasta.trim() === "" ? null : Number(formulario.hasta);

    const porcentajes = [
      Number(formulario.porcentaje_base),
      Number(formulario.monto_base),
      Number(formulario.porcentaje_excedente),
    ];

    if (
      !Number.isFinite(desde) ||
      desde < 0 ||
      porcentajes.some((v) => !Number.isFinite(v) || v < 0) ||
      (hasta !== null && (!Number.isFinite(hasta) || hasta <= desde))
    ) {
      setError("Verifica los valores ingresados.");
      return;
    }

    setGuardando(true);

    try {
      const resultado = await actualizarArancelCalculoDetalleAction(
        detalle.id,
        {
          desde,
          hasta,
          porcentaje_base: Number(formulario.porcentaje_base),
          monto_base: Number(formulario.monto_base),
          porcentaje_excedente: Number(formulario.porcentaje_excedente),
        },
      );

      if (!resultado.ok) {
        toast.error(resultado.mensaje);
        return;
      }

      toast.success(resultado.mensaje || "Detalle actualizado correctamente.");

      setAbierto(false);
      router.refresh();
    } catch {
      toast.error("No fue posible actualizar el detalle.");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <>
      <Button
        size="small"
        variant="outlined"
        onClick={() => {
          setFormulario({
            desde: String(detalle.desde),
            hasta: detalle.hasta === null ? "" : String(detalle.hasta),
            porcentaje_base: String(detalle.porcentaje_base),
            monto_base: String(detalle.monto_base),
            porcentaje_excedente: String(detalle.porcentaje_excedente),
          });

          setError("");
          setAbierto(true);
        }}
      >
        Editar
      </Button>

      <Dialog
        open={abierto}
        onClose={() => !guardando && setAbierto(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Editar detalle de cálculo</DialogTitle>

        <DialogContent dividers>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              label="Desde"
              type="number"
              value={formulario.desde}
              onChange={(e) => cambiar("desde", e.target.value)}
              disabled={guardando}
              fullWidth
            />

            <TextField
              label="Hasta"
              type="number"
              placeholder="Sin límite"
              value={formulario.hasta}
              onChange={(e) => cambiar("hasta", e.target.value)}
              disabled={guardando}
              fullWidth
            />

            <TextField
              label="Porcentaje base (%)"
              type="number"
              value={formulario.porcentaje_base}
              onChange={(e) => cambiar("porcentaje_base", e.target.value)}
              disabled={guardando}
              fullWidth
            />

            <TextField
              label="Monto base"
              type="number"
              value={formulario.monto_base}
              onChange={(e) => cambiar("monto_base", e.target.value)}
              disabled={guardando}
              fullWidth
            />

            <TextField
              label="Porcentaje excedente (%)"
              type="number"
              value={formulario.porcentaje_excedente}
              onChange={(e) => cambiar("porcentaje_excedente", e.target.value)}
              disabled={guardando}
              fullWidth
            />

            {error && <Alert severity="error">{error}</Alert>}
          </Stack>
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setAbierto(false)} disabled={guardando}>
            Cancelar
          </Button>

          <Button
            variant="contained"
            onClick={() => void guardar()}
            disabled={guardando}
          >
            {guardando ? "Guardando..." : "Guardar cambios"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
