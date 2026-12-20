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
  Typography,
} from "@mui/material";

import { useToast } from "@/common/components/ToastProvider";
import type { OpcionSelect } from "@/features/shared/crud/tipos";
import type { ArancelRequisitoBulkDto } from "../tipos";

type Fila = {
  requisito_id: string;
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

const FILA_INICIAL: Fila[] = [{ requisito_id: "" }];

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
    setFilas((prev) => [...prev, { requisito_id: "" }]);
    setErrorLocal(null);
  };

  const quitarFila = (index: number) => {
    setFilas((prev) => prev.filter((_, i) => i !== index));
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
    setFilas([{ requisito_id: "" }]);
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
        requisitos: filas.map((fila) => ({
          requisito_id: fila.requisito_id,
          // 👇 sin orden: lo calcula el backend
        })),
      });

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
            renderOption={(props, opcion) => {
              const { key, ...opcionProps } = props;
              const datos = opcion as OpcionSelect & {
                nro_arancel?: string;
                descripcion?: string;
                grupo?: string;
              };
              return (
                <Box
                  component="li"
                  key={key}
                  {...opcionProps}
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                    justifyContent: "flex-start",
                    textAlign: "left",
                    width: "100%",
                    gap: 0.25,
                    py: 1,
                    px: 1.5,
                    "& .MuiTypography-root": { textAlign: "left" },
                  }}
                >
                  {datos.nro_arancel ? (
                    <Typography
                      sx={{
                        fontWeight: 800,
                        fontSize: 14,
                        color: "primary.main",
                        lineHeight: 1.3,
                        textAlign: "left",
                        width: "100%",
                      }}
                    >
                      {datos.nro_arancel}
                    </Typography>
                  ) : null}
                  <Typography
                    variant="body2"
                    color="text.primary"
                    sx={{
                      lineHeight: 1.35,
                      textAlign: "left",
                      width: "100%",
                    }}
                  >
                    {datos.descripcion ?? opcion.etiqueta}
                  </Typography>
                  {datos.grupo ? (
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{
                        lineHeight: 1.2,
                        textAlign: "left",
                        width: "100%",
                      }}
                    >
                      {datos.grupo}
                    </Typography>
                  ) : null}
                </Box>
              );
            }}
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
                alignItems: "center",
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
