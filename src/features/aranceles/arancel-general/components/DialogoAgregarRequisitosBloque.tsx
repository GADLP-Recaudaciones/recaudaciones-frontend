"use client";

import { useState } from "react";
import {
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
import type { ArancelRequisitoBulkDto } from "../../requisitos/tipos";

type Fila = { requisito_id: string };

const FILA_INICIAL: Fila[] = [{ requisito_id: "" }];

type Props = {
  abierto: boolean;
  /** Detalle del acordeón al que se le agregarán los requisitos */
  arancelDetalleId: string;
  requisitosCatalogo: OpcionSelect[];
  cargandoRequisitos: boolean;
  onBuscarRequisitos: (search: string) => void;
  guardando: boolean;
  onCerrar: () => void;
  onGuardar: (payload: ArancelRequisitoBulkDto) => Promise<void>;
};

export function DialogoAgregarRequisitosBloque({
  abierto,
  arancelDetalleId,
  requisitosCatalogo,
  cargandoRequisitos,
  onBuscarRequisitos,
  guardando,
  onCerrar,
  onGuardar,
}: Props) {
  const toast = useToast();
  const [filas, setFilas] = useState<Fila[]>(FILA_INICIAL);

  const reiniciar = () => setFilas(FILA_INICIAL);

  const cerrar = () => {
    if (guardando) return;
    reiniciar();
    onCerrar();
  };

  const agregarFila = () => setFilas((prev) => [...prev, { requisito_id: "" }]);

  const quitarFila = (index: number) =>
    setFilas((prev) => prev.filter((_, i) => i !== index));

  const actualizarFila = (index: number, cambios: Partial<Fila>) =>
    setFilas((prev) =>
      prev.map((fila, i) => (i === index ? { ...fila, ...cambios } : fila)),
    );

  const guardar = async () => {
    if (!arancelDetalleId) {
      toast.error("No hay un detalle de arancel seleccionado.");
      return;
    }
    if (filas.length === 0) {
      toast.error("Debes agregar al menos un requisito.");
      return;
    }
    if (filas.some((f) => !f.requisito_id)) {
      toast.error("Debes seleccionar todos los requisitos.");
      return;
    }
    const ids = filas.map((f) => f.requisito_id);
    if (new Set(ids).size !== ids.length) {
      toast.error("No puedes seleccionar requisitos duplicados.");
      return;
    }

    try {
      await onGuardar({
        arancel_detalle_id: arancelDetalleId,
        requisitos: filas.map((f) => ({ requisito_id: f.requisito_id })),
      });
      reiniciar();
      onCerrar();
    } catch {
      toast.error("Ocurrió un error al registrar los requisitos.");
    }
  };

  return (
    <Dialog open={abierto} onClose={cerrar} fullWidth maxWidth="md">
      <DialogTitle>Agregar requisitos al detalle</DialogTitle>

      <DialogContent dividers>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
          <Box sx={{ fontSize: "1rem", fontWeight: 600 }}>Requisitos</Box>

          {filas.map((fila, index) => (
            <Box
              key={index}
              sx={{ display: "flex", alignItems: "center", gap: 1 }}
            >
              <Autocomplete
                fullWidth
                options={requisitosCatalogo.filter(
                  (opcion) =>
                    !filas.some(
                      (otra, otroIndex) =>
                        otroIndex !== index &&
                        otra.requisito_id === opcion.valor,
                    ),
                )}
                loading={cargandoRequisitos}
                value={
                  requisitosCatalogo.find(
                    (o) => o.valor === fila.requisito_id,
                  ) ?? null
                }
                onChange={(_e, opcion) =>
                  actualizarFila(index, { requisito_id: opcion?.valor ?? "" })
                }
                onInputChange={(_e, valor, motivo) => {
                  if (motivo === "input") onBuscarRequisitos(valor);
                }}
                getOptionLabel={(o) => o.etiqueta}
                isOptionEqualToValue={(o, v) => o.valor === v.valor}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label={`Requisito #${index + 1}`}
                    placeholder="Buscar requisito..."
                    required
                  />
                )}
              />

              <IconButton
                color="error"
                aria-label={`Eliminar requisito ${index + 1}`}
                onClick={() => quitarFila(index)}
                disabled={filas.length === 1 || guardando}
                sx={{ fontSize: 22 }}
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
        </Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={cerrar} disabled={guardando}>
          Cancelar
        </Button>
        <Button variant="contained" onClick={guardar} disabled={guardando}>
          {guardando ? "Guardando..." : "Registrar requisitos"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
