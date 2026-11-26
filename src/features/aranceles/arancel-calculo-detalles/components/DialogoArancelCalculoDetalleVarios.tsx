"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";

import AddIcon from "@mui/icons-material/Add";
import PlaylistAddIcon from "@mui/icons-material/PlaylistAdd";

import { useToast } from "@/common/components/ToastProvider";

import {
  crearVariosArancelCalculoDetalleAction,
  actualizarArancelCalculoDetalleAction,
} from "../../arancel-calculo-detalles/acciones";

interface DetalleExistente {
  id: string;
  desde: number;
  hasta: number | null;
  porcentaje_base: number;
  monto_base: number;
  porcentaje_excedente: number;
}

interface Props {
  arancelCalculoId: string;
  detalles?: DetalleExistente[];
  modo?: "crear" | "editar";
}

interface FilaRango {
  id?: string;
  desde: string;
  hasta: string;
  porcentaje_base: string;
  monto_base: string;
  porcentaje_excedente: string;
}

const FILA_INICIAL: FilaRango = {
  desde: "",
  hasta: "",
  porcentaje_base: "",
  monto_base: "",
  porcentaje_excedente: "",
};

export function DialogoArancelCalculoDetalleVarios({
  arancelCalculoId,
  detalles = [],
  modo = "crear",
}: Props) {
  const router = useRouter();
  const toast = useToast();

  const [abierto, setAbierto] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [filas, setFilas] = useState<FilaRango[]>([{ ...FILA_INICIAL }]);
  const [errorLocal, setErrorLocal] = useState<string | null>(null);

  const esEdicion = modo === "editar";

  const agregarFila = () => {
    setFilas((actuales) => [...actuales, { ...FILA_INICIAL }]);
    setErrorLocal(null);
  };

  const eliminarFila = (index: number) => {
    setFilas((actuales) => actuales.filter((_, i) => i !== index));
    setErrorLocal(null);
  };

  const actualizarFila = (
    index: number,
    campo: keyof FilaRango,
    valor: string,
  ) => {
    setFilas((actuales) =>
      actuales.map((fila, i) =>
        i === index ? { ...fila, [campo]: valor } : fila,
      ),
    );

    setErrorLocal(null);
  };

  const reiniciarFormulario = () => {
    setFilas([{ ...FILA_INICIAL }]);
    setErrorLocal(null);
  };

  const abrir = () => {
    if (esEdicion) {
      setFilas(
        detalles.map((detalle) => ({
          id: detalle.id,
          desde: String(detalle.desde),
          hasta: detalle.hasta === null ? "" : String(detalle.hasta),
          porcentaje_base: String(detalle.porcentaje_base),
          monto_base: String(detalle.monto_base),
          porcentaje_excedente: String(detalle.porcentaje_excedente),
        })),
      );
    } else {
      setFilas([{ ...FILA_INICIAL }]);
    }

    setErrorLocal(null);
    setAbierto(true);
  };

  const cerrar = () => {
    if (guardando) return;

    reiniciarFormulario();
    setAbierto(false);
  };

  const validarFilas = (): boolean => {
    if (filas.length === 0) {
      setErrorLocal("Debes registrar al menos un rango.");
      return false;
    }

    for (let i = 0; i < filas.length; i++) {
      const fila = filas[i];

      if (
        fila.desde.trim() === "" ||
        fila.porcentaje_base.trim() === "" ||
        fila.monto_base.trim() === "" ||
        fila.porcentaje_excedente.trim() === ""
      ) {
        setErrorLocal(
          `Completa todos los campos obligatorios del rango ${i + 1}.`,
        );
        return false;
      }

      const desde = Number(fila.desde);
      const hasta = fila.hasta.trim() === "" ? null : Number(fila.hasta);

      const valores = [
        desde,
        Number(fila.porcentaje_base),
        Number(fila.monto_base),
        Number(fila.porcentaje_excedente),
      ];

      if (
        valores.some((valor) => !Number.isFinite(valor) || valor < 0) ||
        (hasta !== null && (!Number.isFinite(hasta) || hasta <= desde))
      ) {
        setErrorLocal(`Los valores del rango ${i + 1} no son válidos.`);
        return false;
      }

      if (esEdicion && !fila.id) {
        setErrorLocal(`No se identificó el ID del rango ${i + 1}.`);
        return false;
      }
    }

    const ordenados = filas
      .map((fila, index) => ({
        index,
        desde: Number(fila.desde),
        hasta: fila.hasta.trim() === "" ? null : Number(fila.hasta),
      }))
      .sort((a, b) => a.desde - b.desde);

    for (let i = 1; i < ordenados.length; i++) {
      const anterior = ordenados[i - 1];
      const actual = ordenados[i];

      if (anterior.hasta === null || actual.desde < anterior.hasta) {
        setErrorLocal(
          `Los rangos ${anterior.index + 1} y ${actual.index + 1} se superponen.`,
        );
        return false;
      }
    }

    return true;
  };

  const guardar = async () => {
    if (!arancelCalculoId) {
      toast.error("No se identificó la configuración de cálculo.");
      return;
    }

    if (!validarFilas()) return;

    setGuardando(true);

    try {
      if (esEdicion) {
        // Actualizar cada rango utilizando su ID.
        for (const fila of filas) {
          const resultado = await actualizarArancelCalculoDetalleAction(
            fila.id!,
            {
              desde: Number(fila.desde),
              hasta: fila.hasta.trim() === "" ? null : Number(fila.hasta),
              porcentaje_base: Number(fila.porcentaje_base),
              monto_base: Number(fila.monto_base),
              porcentaje_excedente: Number(fila.porcentaje_excedente),
            },
          );

          if (!resultado.ok) {
            toast.error(resultado.mensaje);
            return;
          }
        }

        toast.success("Rangos actualizados correctamente.");
      } else {
        const datos = {
          arancel_calculo_id: arancelCalculoId,
          detalles: filas.map((fila) => ({
            arancel_calculo_id: arancelCalculoId,
            desde: Number(fila.desde),
            hasta: fila.hasta.trim() === "" ? null : Number(fila.hasta),
            porcentaje_base: Number(fila.porcentaje_base),
            monto_base: Number(fila.monto_base),
            porcentaje_excedente: Number(fila.porcentaje_excedente),
          })),
        };

        const resultado = await crearVariosArancelCalculoDetalleAction(datos);

        if (!resultado.ok) {
          toast.error(resultado.mensaje);
          return;
        }

        toast.success(resultado.mensaje || "Rangos registrados correctamente.");
      }

      reiniciarFormulario();
      setAbierto(false);
      router.refresh();
    } catch {
      toast.error(
        esEdicion
          ? "No fue posible actualizar los rangos."
          : "No fue posible registrar los rangos.",
      );
    } finally {
      setGuardando(false);
    }
  };

  return (
    <>
      <Button
        variant={esEdicion ? "outlined" : "contained"}
        color="primary"
        startIcon={esEdicion ? undefined : <PlaylistAddIcon />}
        onClick={abrir}
        disabled={esEdicion && detalles.length === 0}
      >
        {esEdicion ? "Editar rangos" : "Agregar rangos"}
      </Button>

      <Dialog open={abierto} onClose={cerrar} fullWidth maxWidth="xl">
        <DialogTitle>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              {esEdicion
                ? "Editar rangos de cálculo"
                : "Registrar rangos de cálculo"}
            </Typography>

            <Typography variant="body2" color="text.secondary">
              {esEdicion
                ? "Modifica los valores de los rangos existentes."
                : "Cada fila representa un rango de cálculo."}
            </Typography>
          </Box>
        </DialogTitle>

        <DialogContent dividers>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 2,
              mt: 1,
            }}
          >
            <Alert severity="info">
              Si un rango no tiene límite superior, deja vacío el campo Hasta.
            </Alert>

            <TableContainer
              component={Paper}
              variant="outlined"
              sx={{ overflowX: "auto" }}
            >
              <Table
                size="small"
                sx={{
                  minWidth: 1050,
                  "& th": {
                    fontWeight: 600,
                    whiteSpace: "nowrap",
                  },
                  "& td": {
                    py: 1.5,
                  },
                }}
              >
                <TableHead>
                  <TableRow>
                    <TableCell width={65}>Orden</TableCell>
                    <TableCell>Desde</TableCell>
                    <TableCell>Hasta</TableCell>
                    <TableCell>Porcentaje base (%)</TableCell>
                    <TableCell>Monto base</TableCell>
                    <TableCell>Porcentaje excedente (%)</TableCell>
                    {!esEdicion && <TableCell align="center">Acción</TableCell>}
                  </TableRow>
                </TableHead>

                <TableBody>
                  {filas.map((fila, index) => (
                    <TableRow key={fila.id ?? index}>
                      <TableCell>
                        <Typography sx={{ fontWeight: 600 }}>
                          {index + 1}
                        </Typography>
                      </TableCell>

                      {(
                        [
                          ["desde", "0"],
                          ["hasta", "Sin límite"],
                          ["porcentaje_base", "0.00"],
                          ["monto_base", "0.00"],
                          ["porcentaje_excedente", "0.00"],
                        ] as const
                      ).map(([campo, placeholder]) => (
                        <TableCell key={campo}>
                          <TextField
                            fullWidth
                            size="small"
                            type="number"
                            placeholder={placeholder}
                            value={fila[campo]}
                            onChange={(e) =>
                              actualizarFila(index, campo, e.target.value)
                            }
                            disabled={guardando}
                            slotProps={{
                              htmlInput: {
                                min: 0,
                                step: "any",
                              },
                            }}
                          />
                        </TableCell>
                      ))}

                      {!esEdicion && (
                        <TableCell align="center">
                          <Tooltip title="Eliminar rango">
                            <span>
                              <IconButton
                                color="error"
                                onClick={() => eliminarFila(index)}
                                disabled={guardando || filas.length === 1}
                                size="small"
                              >
                                ×
                              </IconButton>
                            </span>
                          </Tooltip>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            {!esEdicion && (
              <Box>
                <Button
                  variant="outlined"
                  startIcon={<AddIcon />}
                  onClick={agregarFila}
                  disabled={guardando}
                >
                  Agregar otra fila
                </Button>
              </Box>
            )}

            {errorLocal && <Alert severity="error">{errorLocal}</Alert>}

            <Typography variant="caption" color="text.secondary">
              Total de rangos: {filas.length}
            </Typography>
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={cerrar} disabled={guardando}>
            Cancelar
          </Button>

          <Button
            variant="contained"
            onClick={() => void guardar()}
            disabled={guardando || filas.length === 0}
          >
            {guardando
              ? "Guardando..."
              : esEdicion
                ? "Guardar cambios"
                : "Registrar rangos"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
