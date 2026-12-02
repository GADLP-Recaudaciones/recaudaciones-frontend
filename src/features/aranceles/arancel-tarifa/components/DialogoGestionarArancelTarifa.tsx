"use client";

import { useState } from "react";

import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import { SaveOutlined } from "@mui/icons-material";

import { useToast } from "@/common/components/ToastProvider";

import type { ArancelTarifaDto } from "../tipos";

import {
  crearArancelTarifaAction,
  actualizarArancelTarifaAction,
} from "../acciones";

/**
 * Tipo de la tarifa que el diálogo necesita para editar.
 * Solo los campos que realmente usa el formulario.
 */
export type TarifaFormulario = {
  id: string;
  vigente_desde: string;
  vigente_hasta: string | null;
  monto: number;
};

interface Props {
  abierto: boolean;
  tarifa?: TarifaFormulario | null;
  arancelDetalleId: string;
  onCerrar: () => void;
  onGuardado: () => void;
}

interface FormularioTarifa {
  vigente_desde: string;
  vigente_hasta: string;
  monto: string;
}

const FORMULARIO_INICIAL: FormularioTarifa = {
  vigente_desde: "",
  vigente_hasta: "",
  monto: "",
};

export function DialogoGestionarArancelTarifa({
  abierto,
  tarifa,
  arancelDetalleId,
  onCerrar,
  onGuardado,
}: Props) {
  const toast = useToast();

  const [guardando, setGuardando] = useState(false);

  const [formulario, setFormulario] = useState<FormularioTarifa>(() => ({
    vigente_desde: tarifa?.vigente_desde?.slice(0, 10) ?? "",
    vigente_hasta: tarifa?.vigente_hasta?.slice(0, 10) ?? "",
    monto: tarifa?.monto != null ? String(tarifa.monto) : "",
  }));

  const esEdicion = Boolean(tarifa);

  const cambiarCampo = (campo: keyof FormularioTarifa, valor: string) => {
    setFormulario((previo) => ({
      ...previo,
      [campo]: valor,
    }));
  };

  const cerrarDialogo = () => {
    if (guardando) return;

    setFormulario(FORMULARIO_INICIAL);
    onCerrar();
  };

  const guardarTarifa = async () => {
    if (guardando) return;

    if (!formulario.vigente_desde || !formulario.monto) {
      toast.error("Completa los campos obligatorios.");
      return;
    }

    const monto = Number(formulario.monto);

    if (!Number.isFinite(monto) || monto <= 0) {
      toast.error("El monto debe ser un número mayor a cero.");
      return;
    }

    if (
      formulario.vigente_hasta &&
      formulario.vigente_hasta < formulario.vigente_desde
    ) {
      toast.error(
        "La fecha de finalización no puede ser anterior a la fecha de inicio.",
      );
      return;
    }

    setGuardando(true);

    try {
      const valores: ArancelTarifaDto = {
        arancel_detalle_id: arancelDetalleId,
        vigente_desde: formulario.vigente_desde,
        vigente_hasta: formulario.vigente_hasta || null,
        monto,
      };

      const resultado = esEdicion
        ? await actualizarArancelTarifaAction(tarifa!.id, valores)
        : await crearArancelTarifaAction(valores);

      if (!resultado.ok) {
        toast.error(resultado.mensaje);
        return;
      }

      toast.success(resultado.mensaje);

      setFormulario(FORMULARIO_INICIAL);
      onGuardado();
      onCerrar();
    } catch {
      toast.error(
        esEdicion
          ? "No fue posible actualizar la tarifa."
          : "No fue posible registrar la tarifa.",
      );
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Dialog
      open={abierto}
      onClose={guardando ? undefined : cerrarDialogo}
      fullWidth
      maxWidth="sm"
    >
      <DialogTitle>
        {esEdicion ? "Editar tarifa de arancel" : "Nueva tarifa de arancel"}
      </DialogTitle>

      <DialogContent dividers>
        <Stack spacing={2.5}>
          <Typography variant="body2" color="text.secondary">
            {esEdicion
              ? "Modifica la información de la tarifa seleccionada."
              : "Completa los datos para registrar una nueva tarifa de arancel."}
          </Typography>

          <TextField
            fullWidth
            required
            type="date"
            size="small"
            label="Vigente desde"
            value={formulario.vigente_desde}
            onChange={(evento) =>
              cambiarCampo("vigente_desde", evento.target.value)
            }
            disabled={guardando}
            slotProps={{
              inputLabel: { shrink: true },
            }}
          />

          <TextField
            fullWidth
            type="date"
            size="small"
            label="Vigente hasta"
            value={formulario.vigente_hasta}
            onChange={(evento) =>
              cambiarCampo("vigente_hasta", evento.target.value)
            }
            disabled={guardando}
            slotProps={{
              inputLabel: { shrink: true },
            }}
            helperText="Deja este campo vacío si la tarifa no tiene fecha de finalización."
          />

          <TextField
            fullWidth
            required
            type="number"
            size="small"
            label="Monto"
            placeholder="Ej. 150.00"
            value={formulario.monto}
            onChange={(evento) => cambiarCampo("monto", evento.target.value)}
            disabled={guardando}
            slotProps={{
              htmlInput: {
                min: 0,
                step: "0.01",
              },
            }}
          />
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button color="inherit" disabled={guardando} onClick={cerrarDialogo}>
          Cancelar
        </Button>

        <Button
          variant="contained"
          startIcon={
            guardando ? (
              <CircularProgress size={18} color="inherit" />
            ) : (
              <SaveOutlined />
            )
          }
          disabled={guardando}
          onClick={() => void guardarTarifa()}
        >
          {guardando
            ? "Guardando..."
            : esEdicion
              ? "Guardar cambios"
              : "Registrar tarifa"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
