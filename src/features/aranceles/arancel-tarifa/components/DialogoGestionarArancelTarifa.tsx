"use client";

import { useState } from "react";

import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import "dayjs/locale/es";

import { SaveOutlined } from "@mui/icons-material";

import { useToast } from "@/common/components/ToastProvider";

import type { ArancelTarifaDto } from "../tipos";

import {
  crearArancelTarifaAction,
  actualizarArancelTarifaAction,
} from "../acciones";

/**
 * Tipo de la tarifa que el diálogo necesita para editar.
 */
export type TarifaFormulario = {
  id: string;
  vigente_desde: string;
  vigente_hasta: string | null;
  monto: number;
  tipo: string;
  descripcion: string | null;
  tipo_moneda: string;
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
  tipo: string;
  descripcion: string;
  tipo_moneda: string;
}

/** Devuelve la fecha de hoy en formato YYYY-MM-DD (zona horaria local). */
function fechaHoy(): string {
  const ahora = new Date();
  const y = ahora.getFullYear();
  const m = String(ahora.getMonth() + 1).padStart(2, "0");
  const d = String(ahora.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const FORMULARIO_INICIAL: FormularioTarifa = {
  vigente_desde: "",
  vigente_hasta: "",
  monto: "",
  tipo: "FIJO",
  descripcion: "",
  tipo_moneda: "Bs",
};

const TIPOS_TARIFA = [
  { valor: "FIJO", etiqueta: "Fijo" },
  { valor: "PORCENTAJE", etiqueta: "Porcentaje" },
  { valor: "CALCULABLE", etiqueta: "Calculable" },
];

const TIPOS_MONEDA = [
  { valor: "Bs", etiqueta: "Bs" },
  { valor: "$us", etiqueta: "$us" },
];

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
    // 👇 En creación, fecha de hoy. En edición, la del registro.
    vigente_desde: tarifa?.vigente_desde?.slice(0, 10) ?? fechaHoy(),
    vigente_hasta: tarifa?.vigente_hasta?.slice(0, 10) ?? "",
    monto: tarifa?.monto != null ? String(tarifa.monto) : "",
    tipo: tarifa?.tipo ?? "FIJO",
    descripcion: tarifa?.descripcion ?? "",
    tipo_moneda:
      tarifa?.tipo === "CALCULABLE"
        ? "0"
        : tarifa?.tipo === "PORCENTAJE"
          ? ""
          : (tarifa?.tipo_moneda ?? "Bs"),
  }));

  const esEdicion = Boolean(tarifa);

  const esPorcentaje = formulario.tipo === "PORCENTAJE";
  const esCalculable = formulario.tipo === "CALCULABLE";
  const sinMoneda = esPorcentaje; // solo PORCENTAJE oculta el select

  const cambiarCampo = (campo: keyof FormularioTarifa, valor: string) => {
    setFormulario((previo) => {
      const siguiente = { ...previo, [campo]: valor };

      if (campo === "tipo") {
        if (valor === "PORCENTAJE") {
          siguiente.tipo_moneda = ""; // no aplica
        } else if (valor === "CALCULABLE") {
          siguiente.tipo_moneda = "0"; // se envía "0"
        } else if (valor === "FIJO" && !previo.tipo_moneda) {
          siguiente.tipo_moneda = "Bs";
        }
      }

      return siguiente;
    });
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

    if (!Number.isFinite(monto) || monto < 0) {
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
        tipo: formulario.tipo || "FIJO",
        descripcion: formulario.descripcion || null,
        // Solo FIJO lleva moneda; CALCULABLE manda "0"; PORCENTAJE no manda
        tipo_moneda:
          formulario.tipo === "PORCENTAJE"
            ? undefined
            : formulario.tipo === "CALCULABLE"
              ? "0"
              : formulario.tipo_moneda || "Bs",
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

  const fechaDesde =
    formulario.vigente_desde && dayjs(formulario.vigente_desde).isValid()
      ? dayjs(formulario.vigente_desde)
      : null;

  const fechaHasta =
    formulario.vigente_hasta && dayjs(formulario.vigente_hasta).isValid()
      ? dayjs(formulario.vigente_hasta)
      : null;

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
        <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
          <Stack spacing={2.5}>
            <Typography variant="body2" color="text.secondary">
              {esEdicion
                ? "Modifica la información de la tarifa seleccionada."
                : "Completa los datos para registrar una nueva tarifa de arancel."}
            </Typography>

            <TextField
              select
              fullWidth
              required
              size="small"
              label="Tipo"
              value={formulario.tipo}
              onChange={(evento) => cambiarCampo("tipo", evento.target.value)}
              disabled={guardando}
            >
              {TIPOS_TARIFA.map((opcion) => (
                <MenuItem key={opcion.valor} value={opcion.valor}>
                  {opcion.etiqueta}
                </MenuItem>
              ))}
            </TextField>

            {!sinMoneda && (
              <TextField
                select
                fullWidth
                required
                size="small"
                label="Moneda"
                value={formulario.tipo_moneda}
                onChange={(evento) =>
                  cambiarCampo("tipo_moneda", evento.target.value)
                }
                disabled={guardando || esCalculable}
              >
                {TIPOS_MONEDA.map((opcion) => (
                  <MenuItem key={opcion.valor} value={opcion.valor}>
                    {opcion.etiqueta}
                  </MenuItem>
                ))}
              </TextField>
            )}

            <DatePicker
              label="Vigente desde"
              value={fechaDesde}
              onChange={(nuevaFecha) => {
                cambiarCampo(
                  "vigente_desde",
                  nuevaFecha && nuevaFecha.isValid()
                    ? nuevaFecha.format("YYYY-MM-DD")
                    : "",
                );
              }}
              disabled={guardando}
              slotProps={{
                textField: {
                  fullWidth: true,
                  required: true,
                  size: "small",
                },
              }}
            />

            <DatePicker
              label="Vigente hasta"
              value={fechaHasta}
              onChange={(nuevaFecha) => {
                cambiarCampo(
                  "vigente_hasta",
                  nuevaFecha && nuevaFecha.isValid()
                    ? nuevaFecha.format("YYYY-MM-DD")
                    : "",
                );
              }}
              disabled={guardando}
              slotProps={{
                textField: {
                  fullWidth: true,
                  size: "small",
                  helperText:
                    "Deja este campo vacío si la tarifa no tiene fecha de finalización.",
                },
              }}
            />

            <TextField
              fullWidth
              required
              type="number"
              size="small"
              label={esPorcentaje ? "Porcentaje" : "Monto"}
              placeholder={esPorcentaje ? "Ej. 15" : "Ej. 150.00"}
              value={formulario.monto}
              onChange={(evento) => cambiarCampo("monto", evento.target.value)}
              disabled={guardando}
              slotProps={{
                htmlInput: {
                  min: 0,
                  step: esPorcentaje ? "0.01" : "0.01",
                  max: esPorcentaje ? 100 : undefined,
                },
              }}
            />

            <TextField
              fullWidth
              multiline
              rows={3}
              size="small"
              label="Descripción de la tarifa"
              placeholder="Opcional"
              value={formulario.descripcion}
              onChange={(evento) =>
                cambiarCampo("descripcion", evento.target.value)
              }
              disabled={guardando}
              slotProps={{
                htmlInput: { maxLength: 1000 },
              }}
            />
          </Stack>
        </LocalizationProvider>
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
