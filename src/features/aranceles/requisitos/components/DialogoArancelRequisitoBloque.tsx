"use client";

import { useState } from "react";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
} from "@mui/material";

import { useToast } from "@/common/components/ToastProvider";
import type { OpcionSelect } from "@/features/shared/crud/tipos";
import type { ArancelRequisitoBulkDto } from "../tipos";

type Fila = {
  requisito_id: string;
  orden: number;
};

type Props = {
  abierto: boolean;
  arancelesDetalle: OpcionSelect[];
  cargandoDetalle: boolean;
  requisitosCatalogo: OpcionSelect[];
  cargandoRequisitos: boolean;
  onBuscarDetalle: (search: string) => void;
  onBuscarRequisitos: (search: string) => void;
  guardando: boolean;
  error: string | null;
  erroresCampo: Record<string, string>;
  onCerrar: () => void;
  onGuardar: (payload: ArancelRequisitoBulkDto) => Promise<void>;
};

const FILA_INICIAL: Fila[] = [{ requisito_id: "", orden: 1 }];

export function DialogoArancelRequisitoBloque({
  abierto,
  arancelesDetalle,
  cargandoDetalle,
  requisitosCatalogo,
  cargandoRequisitos,
  onBuscarDetalle,
  onBuscarRequisitos,
  guardando,
  erroresCampo,
  onCerrar,
  onGuardar,
}: Props) {
  const [arancelDetalleId, setArancelDetalleId] = useState("");
  const [filas, setFilas] = useState<Fila[]>(FILA_INICIAL);
  const [errorLocal, setErrorLocal] = useState<string | null>(null);
  const toast = useToast();

  const cerrar = () => {
    if (guardando) return;
    reiniciarFormulario();
    onCerrar();
  };

  const agregarFila = () => {
    setFilas((prev) => [
      ...prev,
      {
        requisito_id: "",
        orden: prev.length + 1,
      },
    ]);
    setErrorLocal(null);
  };

  const quitarFila = (index: number) => {
    setFilas((prev) =>
      prev
        .filter((_, i) => i !== index)
        .map((fila, i) => ({
          ...fila,
          orden: i + 1,
        })),
    );
    setErrorLocal(null);
  };

  const actualizarFila = (index: number, cambios: Partial<Fila>) => {
    setFilas((prev) =>
      prev.map((fila, i) => (i === index ? { ...fila, ...cambios } : fila)),
    );
    setErrorLocal(null);
  };

  const reiniciarFormulario = () => {
    setArancelDetalleId("");
    setFilas([{ requisito_id: "", orden: 1 }]);
    setErrorLocal(null);
  };

  const guardar = async () => {
    if (!arancelDetalleId) {
      toast.error("Debes seleccionar un detalle de arancel.");
      return;
    }

    if (filas.length === 0) {
      toast.error("Debes agregar al menos un requisito.");
      return;
    }

    if (filas.some((fila) => !fila.requisito_id)) {
      toast.error("Debes seleccionar todos los requisitos.");
      return;
    }

    const ids = filas.map((fila) => fila.requisito_id);

    if (new Set(ids).size !== ids.length) {
      toast.error("No puedes seleccionar requisitos duplicados.");
      return;
    }

    if (filas.length > 32767) {
      toast.error("No puedes registrar más de 32767 requisitos.");
      return;
    }

    try {
      await onGuardar({
        arancel_detalle_id: arancelDetalleId,
        requisitos: filas.map((fila, index) => ({
          requisito_id: fila.requisito_id,
          orden: index + 1,
        })),
      });

      // Limpiar formulario después del registro exitoso
      reiniciarFormulario();
      onCerrar();
    } catch {
      toast.error("Ocurrió un error al registrar los requisitos.");
    }
  };

  return (
    <Dialog open={abierto} onClose={cerrar} fullWidth maxWidth="md">
      <DialogTitle>Asociar requisitos al arancel</DialogTitle>

      <DialogContent dividers>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
          <Autocomplete
            options={arancelesDetalle}
            loading={cargandoDetalle}
            value={
              arancelesDetalle.find(
                (opcion) => opcion.valor === arancelDetalleId,
              ) ?? null
            }
            onChange={(_e, opcion) => {
              setArancelDetalleId(opcion?.valor ?? "");
              setErrorLocal(null);
            }}
            onInputChange={(_e, valor, motivo) => {
              if (motivo === "input") onBuscarDetalle(valor);
            }}
            getOptionLabel={(opcion) => opcion.etiqueta}
            isOptionEqualToValue={(opcion, valor) =>
              opcion.valor === valor.valor
            }
            renderInput={(params) => (
              <TextField
                {...params}
                label="Detalle del arancel"
                placeholder="Buscar detalle de arancel..."
                required
                error={Boolean(erroresCampo["arancel_detalle_id"])}
                helperText={erroresCampo["arancel_detalle_id"]}
              />
            )}
          />

          <Box sx={{ fontSize: "1rem", fontWeight: 600, mt: 1, mb: 0.5 }}>
            Requisitos
          </Box>

          {filas.map((fila, index) => (
            <Box
              key={index}
              sx={{
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                alignItems: { xs: "stretch", sm: "center" },
                gap: 1,
                width: "100%",
              }}
            >
              <Autocomplete
                fullWidth
                options={requisitosCatalogo.filter(
                  (opcion) =>
                    !filas.some(
                      (otraFila, otroIndex) =>
                        otroIndex !== index &&
                        otraFila.requisito_id === opcion.valor,
                    ),
                )}
                loading={cargandoRequisitos}
                value={
                  requisitosCatalogo.find(
                    (opcion) => opcion.valor === fila.requisito_id,
                  ) ?? null
                }
                onChange={(_e, opcion) =>
                  actualizarFila(index, {
                    requisito_id: opcion?.valor ?? "",
                  })
                }
                onInputChange={(_e, valor, motivo) => {
                  if (motivo === "input") onBuscarRequisitos(valor);
                }}
                getOptionLabel={(opcion) => opcion.etiqueta}
                isOptionEqualToValue={(opcion, valor) =>
                  opcion.valor === valor.valor
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label={`Requisito #${index + 1}`}
                    placeholder="Buscar requisito..."
                    required
                    error={Boolean(
                      erroresCampo[`requisitos.${index}.requisito_id`],
                    )}
                    helperText={
                      erroresCampo[`requisitos.${index}.requisito_id`]
                    }
                  />
                )}
              />

              <TextField
                label="Orden"
                type="number"
                value={fila.orden === 0 ? "" : fila.orden}
                onChange={(e) =>
                  actualizarFila(index, {
                    orden: e.target.value === "" ? 0 : Number(e.target.value),
                  })
                }
                sx={{ width: { xs: "100%", sm: 130 }, flexShrink: 0 }}
                required
                error={Boolean(erroresCampo[`requisitos.${index}.orden`])}
                helperText={erroresCampo[`requisitos.${index}.orden`]}
              />

              <IconButton
                color="error"
                aria-label={`Eliminar requisito ${index + 1}`}
                onClick={() => quitarFila(index)}
                disabled={filas.length === 1 || guardando}
                sx={{
                  alignSelf: { xs: "flex-end", sm: "center" },
                  fontSize: 22,
                }}
              >
                ×
              </IconButton>
            </Box>
          ))}

          <Box>
            <Button
              onClick={agregarFila}
              variant="outlined"
              disabled={guardando}
              startIcon={
                <Box component="span" sx={{ fontSize: 20 }}>
                  +
                </Box>
              }
            >
              Agregar requisito
            </Button>
          </Box>

          {errorLocal && <Alert severity="error">{errorLocal}</Alert>}
        </Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={cerrar} disabled={guardando}>
          Cancelar
        </Button>

        <Button
          variant="contained"
          onClick={guardar}
          disabled={guardando || !arancelDetalleId}
        >
          {guardando ? "Guardando..." : "Registrar requisitos"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
