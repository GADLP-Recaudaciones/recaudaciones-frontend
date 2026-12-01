"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import {
  Autocomplete,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import {
  Add,
  DeleteOutlineOutlined,
  RestoreFromTrashOutlined,
  SaveOutlined,
} from "@mui/icons-material";

import { useToast } from "@/common/components/ToastProvider";

import type {
  ArancelDetalle,
  ArancelDetalleRelacionItem,
  TipoRelacionArancel,
} from "../../detalles/tipos";

import {
  listarArancelesDetalleAction,
  obtenerHijosPorPadreAction,
  crearRelacionArancelDetalleAction,
  actualizarRelacionArancelDetalleAction,
  cambiarEstadoRelacionArancelDetalleAction,
} from "../../detalles/acciones";

interface Props {
  abierto: boolean;
  padreId: string;
  onCerrar: () => void;
}

type HijoRelacionado = ArancelDetalleRelacionItem;

const TIPOS_RELACION: {
  valor: TipoRelacionArancel;
  etiqueta: string;
}[] = [
  { valor: "SECUNDARIO", etiqueta: "Secundario" },
  { valor: "OPCIONAL", etiqueta: "Opcional" },
  { valor: "VALORES", etiqueta: "Valores" },
];

export function DialogoGestionarHijosArancel({
  abierto,
  padreId,
  onCerrar,
}: Props) {
  const toast = useToast();

  const [cargando, setCargando] = useState(false);
  const [cargandoDetalles, setCargandoDetalles] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const [detallesDisponibles, setDetallesDisponibles] = useState<
    ArancelDetalle[]
  >([]);

  const [hijos, setHijos] = useState<HijoRelacionado[]>([]);

  const [hijoSeleccionado, setHijoSeleccionado] =
    useState<ArancelDetalle | null>(null);

  const [tipoNuevo, setTipoNuevo] = useState<TipoRelacionArancel>("SECUNDARIO");

  const [tiposEditados, setTiposEditados] = useState<
    Record<string, TipoRelacionArancel>
  >({});

  const [hijoACambiarEstado, setHijoACambiarEstado] =
    useState<HijoRelacionado | null>(null);

  const cerrarDialogo = useCallback(() => {
    onCerrar();
  }, [onCerrar]);

  const cargarHijos = useCallback(async () => {
    setCargando(true);

    try {
      const resultado = await obtenerHijosPorPadreAction(padreId);

      if (!resultado.ok) {
        toast.error(resultado.mensaje);
        return;
      }

      const datos = resultado.datos as HijoRelacionado[];
      setHijos(datos);
      setTiposEditados(
        Object.fromEntries(
          datos.map((hijo) => [
            hijo.id,
            hijo.tipo_relacion as TipoRelacionArancel,
          ]),
        ),
      );
    } catch {
      toast.error("No fue posible cargar los hijos del arancel.");
    } finally {
      setCargando(false);
    }
  }, [padreId, toast]);

  useEffect(() => {
    if (!abierto) return;

    let cancelado = false;

    const inicializar = async () => {
      try {
        setCargando(true);
        setCargandoDetalles(true);

        const [resultadoHijos, resultadoDetalles] = await Promise.all([
          obtenerHijosPorPadreAction(padreId),
          // ✅ "TODOS" para traer activos e inactivos
          listarArancelesDetalleAction({
            page: 1,
            limit: 100,
            status: "TODOS",
          }),
        ]);

        if (cancelado) return;

        if (!resultadoHijos.ok) {
          toast.error(resultadoHijos.mensaje);
        } else {
          const datos = resultadoHijos.datos as HijoRelacionado[];
          setHijos(datos);
          setTiposEditados(
            Object.fromEntries(
              datos.map((hijo) => [
                hijo.id,
                hijo.tipo_relacion as TipoRelacionArancel,
              ]),
            ),
          );
        }

        if (!resultadoDetalles.ok) {
          toast.error(resultadoDetalles.mensaje);
        } else {
          // Mostrar todos los detalles, excepto el arancel padre.
          setDetallesDisponibles(
            resultadoDetalles.pagina.items.filter(
              (detalle: ArancelDetalle) => detalle.id !== padreId,
            ),
          );
        }
      } catch {
        if (!cancelado) {
          toast.error("No fue posible cargar la información del diálogo.");
        }
      } finally {
        if (!cancelado) {
          setCargando(false);
          setCargandoDetalles(false);
        }
      }
    };

    void inicializar();

    return () => {
      cancelado = true;
    };
  }, [abierto, padreId, toast]);

  /**
   * Excluir solo los hijos con relación ACTIVA (los inactivos pueden
   * volver a ofrecerse para relacionar).
   */
  const opcionesHijos = useMemo(() => {
    const relacionadosActivos = new Set(
      hijos.filter((hijo) => hijo.estado === "ACTIVO").map((hijo) => hijo.id),
    );
    return detallesDisponibles.filter(
      (detalle) => !relacionadosActivos.has(detalle.id),
    );
  }, [detallesDisponibles, hijos]);

  const agregarHijo = async () => {
    if (!hijoSeleccionado || guardando) return;

    setGuardando(true);

    try {
      const resultado = await crearRelacionArancelDetalleAction({
        padre_id: padreId,
        hijo_id: hijoSeleccionado.id,
        tipo_relacion: tipoNuevo,
      });

      if (!resultado.ok) {
        toast.error(resultado.mensaje);
        return;
      }

      toast.success(resultado.mensaje);
      setHijoSeleccionado(null);
      setTipoNuevo("SECUNDARIO");
      await cargarHijos();
    } catch {
      toast.error("No fue posible registrar la relación.");
    } finally {
      setGuardando(false);
    }
  };

  const actualizarHijo = async (hijo: HijoRelacionado) => {
    if (guardando) return;

    const nuevoTipo = tiposEditados[hijo.id];

    if (!nuevoTipo || nuevoTipo === hijo.tipo_relacion) {
      return;
    }

    setGuardando(true);

    try {
      const resultado = await actualizarRelacionArancelDetalleAction(
        hijo.relacion_id,
        {
          padre_id: padreId,
          hijo_id: hijo.id,
          tipo_relacion: nuevoTipo,
        },
      );

      if (!resultado.ok) {
        toast.error(resultado.mensaje);
        return;
      }

      toast.success(resultado.mensaje);
      await cargarHijos();
    } catch {
      toast.error("No fue posible actualizar la relación.");
    } finally {
      setGuardando(false);
    }
  };

  const solicitarCambiarEstado = (hijo: HijoRelacionado) => {
    if (guardando) return;
    setHijoACambiarEstado(hijo);
  };

  const cancelarCambiarEstado = useCallback(() => {
    if (guardando) return;
    setHijoACambiarEstado(null);
  }, [guardando]);

  const confirmarCambiarEstado = async () => {
    if (!hijoACambiarEstado || guardando) return;

    const hijo = hijoACambiarEstado;

    setGuardando(true);

    try {
      const resultado = await cambiarEstadoRelacionArancelDetalleAction(
        hijo.relacion_id,
      );

      if (!resultado.ok) {
        toast.error(resultado.mensaje);
        return;
      }

      toast.success(resultado.mensaje);
      setHijoACambiarEstado(null);
      await cargarHijos();
    } catch {
      toast.error("No fue posible cambiar el estado de la relación.");
    } finally {
      setGuardando(false);
    }
  };

  const hijoEsInactivo = hijoACambiarEstado?.estado !== "ACTIVO";

  return (
    <>
      <Dialog
        open={abierto}
        onClose={guardando ? undefined : cerrarDialogo}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle>Gestionar aranceles hijos</DialogTitle>

        <DialogContent dividers>
          <Stack spacing={3}>
            <Paper
              variant="outlined"
              sx={{ p: { xs: 2, sm: 2.5 }, borderRadius: 2 }}
            >
              <Stack spacing={2}>
                <Box>
                  <Typography variant="subtitle1">
                    Agregar arancel hijo
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Busca un arancel y configura el tipo de relación.
                  </Typography>
                </Box>

                <Autocomplete
                  fullWidth
                  size="small"
                  options={opcionesHijos}
                  value={hijoSeleccionado}
                  loading={cargandoDetalles}
                  disabled={guardando || cargandoDetalles}
                  getOptionLabel={(opcion) =>
                    `${opcion.nro_arancel} - ${opcion.descripcion}`
                  }
                  isOptionEqualToValue={(opcion, valor) =>
                    opcion.id === valor.id
                  }
                  onChange={(_, valor) => setHijoSeleccionado(valor)}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Buscar arancel hijo"
                      placeholder="Escribe el número o descripción..."
                    />
                  )}
                  noOptionsText="No hay aranceles disponibles"
                  loadingText="Cargando aranceles..."
                />

                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "row",
                    gap: 1.5,
                    alignItems: "center",
                    width: "100%",
                  }}
                >
                  <FormControl
                    size="small"
                    disabled={guardando}
                    sx={{ flex: 1, minWidth: 0 }}
                  >
                    <InputLabel id="tipo-relacion-nueva">
                      Tipo de relación
                    </InputLabel>
                    <Select
                      labelId="tipo-relacion-nueva"
                      label="Tipo de relación"
                      value={tipoNuevo}
                      onChange={(evento) =>
                        setTipoNuevo(evento.target.value as TipoRelacionArancel)
                      }
                    >
                      {TIPOS_RELACION.map((tipo) => (
                        <MenuItem key={tipo.valor} value={tipo.valor}>
                          {tipo.etiqueta}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <Button
                    variant="contained"
                    startIcon={<Add />}
                    disabled={!hijoSeleccionado || guardando}
                    onClick={() => void agregarHijo()}
                    sx={{
                      minWidth: { xs: 105, sm: 135 },
                      height: 40,
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                      textTransform: "none",
                      fontWeight: 600,
                    }}
                  >
                    Agregar
                  </Button>
                </Box>

                <Typography variant="caption" color="text.secondary">
                  Se muestran todos los aranceles disponibles, excepto el
                  actual. Los aranceles con relación activa no aparecerán
                  nuevamente.
                </Typography>
              </Stack>
            </Paper>

            <Divider />

            <Box>
              <Stack
                direction="row"
                sx={{
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 2,
                }}
              >
                <Typography variant="subtitle1">
                  Aranceles relacionados ({hijos.length})
                </Typography>
                {cargando && <CircularProgress size={20} />}
              </Stack>

              {!cargando && hijos.length === 0 && (
                <Paper variant="outlined" sx={{ p: 3, textAlign: "center" }}>
                  <Typography color="text.secondary">
                    Este arancel todavía no tiene hijos registrados.
                  </Typography>
                </Paper>
              )}

              <Stack spacing={1.5}>
                {hijos.map((hijo) => {
                  const activo = hijo.estado === "ACTIVO";

                  return (
                    <Paper
                      key={hijo.relacion_id}
                      variant="outlined"
                      sx={{ p: 2, opacity: activo ? 1 : 0.7 }}
                    >
                      <Stack
                        spacing={2}
                        sx={{
                          flexDirection: { xs: "column", sm: "row" },
                          alignItems: { xs: "stretch", sm: "center" },
                        }}
                      >
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Stack
                            direction="row"
                            spacing={1}
                            sx={{ alignItems: "center" }}
                          >
                            <Typography sx={{ fontWeight: 600 }}>
                              {hijo.nro_arancel}
                            </Typography>
                            <Chip
                              label={hijo.estado}
                              size="small"
                              variant="outlined"
                              color={activo ? "success" : "default"}
                            />
                          </Stack>
                          <Typography variant="body2" color="text.secondary">
                            {hijo.descripcion}
                          </Typography>
                        </Box>

                        <FormControl
                          size="small"
                          sx={{ minWidth: { xs: "100%", sm: 160 } }}
                          disabled={guardando || !activo}
                        >
                          <InputLabel id={`tipo-${hijo.relacion_id}`}>
                            Tipo
                          </InputLabel>
                          <Select
                            labelId={`tipo-${hijo.relacion_id}`}
                            label="Tipo"
                            value={tiposEditados[hijo.id] ?? hijo.tipo_relacion}
                            onChange={(evento) =>
                              setTiposEditados((previos) => ({
                                ...previos,
                                [hijo.id]: evento.target
                                  .value as TipoRelacionArancel,
                              }))
                            }
                          >
                            {TIPOS_RELACION.map((tipo) => (
                              <MenuItem key={tipo.valor} value={tipo.valor}>
                                {tipo.etiqueta}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>

                        <Stack
                          direction="row"
                          spacing={0.5}
                          sx={{
                            justifyContent: {
                              xs: "flex-end",
                              sm: "flex-start",
                            },
                          }}
                        >
                          <IconButton
                            color="primary"
                            disabled={
                              guardando ||
                              !activo ||
                              !tiposEditados[hijo.id] ||
                              tiposEditados[hijo.id] === hijo.tipo_relacion
                            }
                            title="Guardar cambios"
                            onClick={() => void actualizarHijo(hijo)}
                          >
                            <SaveOutlined />
                          </IconButton>

                          <IconButton
                            color={activo ? "error" : "success"}
                            disabled={guardando}
                            title={
                              activo
                                ? "Desactivar relación"
                                : "Activar relación"
                            }
                            onClick={() => solicitarCambiarEstado(hijo)}
                          >
                            {activo ? (
                              <DeleteOutlineOutlined />
                            ) : (
                              <RestoreFromTrashOutlined />
                            )}
                          </IconButton>
                        </Stack>
                      </Stack>
                    </Paper>
                  );
                })}
              </Stack>
            </Box>
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button color="inherit" disabled={guardando} onClick={cerrarDialogo}>
            Cerrar
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={hijoACambiarEstado !== null}
        onClose={guardando ? undefined : cancelarCambiarEstado}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>
          {hijoEsInactivo ? "Activar relación" : "Desactivar relación"}
        </DialogTitle>

        <DialogContent>
          <DialogContentText>
            ¿Deseas {hijoEsInactivo ? "activar" : "desactivar"} la relación con{" "}
            <strong>
              {hijoACambiarEstado?.nro_arancel} -{" "}
              {hijoACambiarEstado?.descripcion}
            </strong>
            ?
          </DialogContentText>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button
            color="inherit"
            disabled={guardando}
            onClick={cancelarCambiarEstado}
          >
            Cancelar
          </Button>

          <Button
            color={hijoEsInactivo ? "success" : "error"}
            variant="contained"
            disabled={guardando}
            onClick={() => void confirmarCambiarEstado()}
            startIcon={guardando ? <CircularProgress size={16} /> : undefined}
          >
            {hijoEsInactivo ? "Activar" : "Desactivar"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
