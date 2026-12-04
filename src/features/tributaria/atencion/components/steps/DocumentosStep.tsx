"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  LinearProgress,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import AttachFileOutlinedIcon from "@mui/icons-material/AttachFileOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import { useToast } from "@/common/components/ToastProvider";
import { useToastError } from "../../hooks/useToastError";
import { obtenerTransmisionAction } from "@/features/tributaria/transmision/acciones";
import {
  guardarRequisitoAtencionAction,
  listarAdjuntosTributariosAction,
  listarRequisitosAtencionAction,
  subirAdjuntoTributarioAction,
} from "../../acciones-wizard";
import type {
  AdjuntoTributario,
  RequisitoAtencion,
} from "../../tipos-wizard";
import type { Transmision } from "@/features/tributaria/transmision/tipos";

interface EdicionRequisito {
  estado_revision: RequisitoAtencion["estado_revision"];
  observaciones: string;
}

const ESTADOS: RequisitoAtencion["estado_revision"][] = [
  "PENDIENTE",
  "OBSERVADO",
  "VERIFICADO",
];

function etiquetaEstado(estado: string) {
  return estado.charAt(0) + estado.slice(1).toLowerCase();
}

function fechaLocal(fecha?: string | null) {
  if (!fecha) return "—";
  const valor = new Date(`${fecha.slice(0, 10)}T12:00:00`);
  return Number.isNaN(valor.getTime()) ? "—" : valor.toLocaleDateString("es-BO");
}

export function DocumentosStep({
  transmisionId,
}: {
  transmisionId: string;
}) {
  const toast = useToast();
  const [requisitos, setRequisitos] = useState<RequisitoAtencion[]>([]);
  const [adjuntos, setAdjuntos] = useState<AdjuntoTributario[]>([]);
  const [transmision, setTransmision] = useState<Transmision | null>(null);
  const [ediciones, setEdiciones] = useState<Record<string, EdicionRequisito>>(
    {},
  );
  const [cargando, setCargando] = useState(true);
  const [guardandoId, setGuardandoId] = useState("");
  const [subiendoId, setSubiendoId] = useState("");
  const [error, setError] = useState("");
  const [recarga, setRecarga] = useState(0);
  useToastError(error);

  const cargar = useCallback(async () => {
    if (!transmisionId) {
      setError("Primero registre la solicitud para cargar sus requisitos.");
      setCargando(false);
      return;
    }
    setCargando(true);
    const [resultadoRequisitos, resultadoAdjuntos, resultadoTransmision] =
      await Promise.all([
        listarRequisitosAtencionAction(transmisionId),
        listarAdjuntosTributariosAction(transmisionId),
        obtenerTransmisionAction(transmisionId),
      ]);

    if (!resultadoRequisitos.ok) {
      setError(resultadoRequisitos.mensaje);
      setCargando(false);
      return;
    }
    if (!resultadoAdjuntos.ok) {
      setError(resultadoAdjuntos.mensaje);
      setCargando(false);
      return;
    }

    setRequisitos(resultadoRequisitos.requisitos);
    setAdjuntos(resultadoAdjuntos.adjuntos);
    if (resultadoTransmision.ok) setTransmision(resultadoTransmision.transmision);
    setEdiciones(
      Object.fromEntries(
        resultadoRequisitos.requisitos.map((item) => [item.id, {
          estado_revision: item.estado_revision,
          observaciones: item.observaciones ?? "",
        }]),
      ),
    );
    setError("");
    setCargando(false);
  }, [transmisionId]);

  useEffect(() => {
    void Promise.resolve().then(cargar);
  }, [cargar, recarga]);

  const adjuntosPorRequisito = useMemo(() => {
    const agrupados: Record<string, AdjuntoTributario[]> = {};
    for (const adjunto of adjuntos) {
      if (!adjunto.requisito_entregado_id) continue;
      agrupados[adjunto.requisito_entregado_id] ??= [];
      agrupados[adjunto.requisito_entregado_id].push(adjunto);
    }
    return agrupados;
  }, [adjuntos]);

  const verificados = requisitos.filter((item) => item.estado_revision === "VERIFICADO").length;
  const observados = requisitos.filter((item) => item.estado_revision === "OBSERVADO").length;
  const expedienteCompleto =
    requisitos.length > 0 && verificados === requisitos.length;
  const progreso = requisitos.length ? (verificados / requisitos.length) * 100 : 0;

  async function guardar(
    requisito: RequisitoAtencion,
    edicion: EdicionRequisito,
  ) {
    if (
      edicion.estado_revision === "OBSERVADO" &&
      !edicion.observaciones.trim()
    ) {
      toast.error(
        "Ingrese una observación antes de marcar el requisito como observado.",
      );
      return;
    }
    setGuardandoId(requisito.id);
    const resultado = await guardarRequisitoAtencionAction(
      requisito.id,
      edicion.estado_revision,
      edicion.observaciones,
    );
    setGuardandoId("");
    if (!resultado.ok) {
      toast.error(resultado.mensaje);
      setEdiciones((actuales) => ({
        ...actuales,
        [requisito.id]: {
          estado_revision: requisito.estado_revision,
          observaciones: requisito.observaciones ?? "",
        },
      }));
      return;
    }
    const edicionGuardada = {
      ...edicion,
      observaciones: edicion.observaciones.trim(),
    };
    setEdiciones((actuales) => ({
      ...actuales,
      [requisito.id]: edicionGuardada,
    }));
    setRequisitos((actuales) =>
      actuales.map((item) =>
        item.id === requisito.id
          ? {
              ...item,
              estado_revision: edicion.estado_revision,
              observaciones: edicion.observaciones.trim() || null,
            }
          : item,
      ),
    );
    toast.success(resultado.mensaje);
  }

  function cambiarEstado(
    requisito: RequisitoAtencion,
    estado: RequisitoAtencion["estado_revision"],
  ) {
    const actual = ediciones[requisito.id];
    if (!actual) return;
    const siguiente = { ...actual, estado_revision: estado };
    setEdiciones((actuales) => ({ ...actuales, [requisito.id]: siguiente }));
    if (estado === "OBSERVADO" && !actual.observaciones.trim()) {
      toast.error("Ingrese una observación; el estado se guardará al completar el motivo.");
      return;
    }
    void guardar(requisito, siguiente);
  }

  async function adjuntar(requisitoId: string, archivo?: File) {
    if (!archivo) return;
    setSubiendoId(requisitoId);
    const datos = new FormData();
    datos.set("requisito_entregado_id", requisitoId);
    datos.set("descripcion", archivo.name);
    datos.set("archivo", archivo);
    const resultado = await subirAdjuntoTributarioAction(datos);
    setSubiendoId("");
    if (!resultado.ok) {
      toast.error(resultado.mensaje);
      return;
    }
    setAdjuntos((actuales) => [...actuales, resultado.adjunto]);
    toast.success(resultado.mensaje);
  }

  function verFaltantes() {
    const faltantes = requisitos.filter(
      (item) => item.estado_revision !== "VERIFICADO",
    );
    if (faltantes.length) {
      toast.error(
        `Faltan ${faltantes.length} requisito(s) por verificar: ${faltantes
          .map((item) => item.requisito_trib_nombre || "Sin nombre")
          .join(", ")}.`,
      );
      return;
    }
    toast.success("Todos los requisitos del trámite están verificados.");
  }

  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        sx={{
          mb: 1.5,
          justifyContent: "space-between",
          alignItems: { sm: "flex-start" },
          gap: 1,
        }}
      >
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Documentos de la atención
          </Typography>
          {transmision ? (
            <>
              <Typography variant="body2" color="text.secondary">
                Trámite {transmision.nro_tramite ?? "—"} · Recepción {fechaLocal(transmision.fecha_ingreso)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {transmision.subtipo_tramite_nombre ?? "Atención tributaria"}
              </Typography>
            </>
          ) : (
            <Typography variant="body2" color="text.secondary">
              Requisitos del catálogo tributario asociados al tipo de trámite.
            </Typography>
          )}
        </Box>
        <Chip label={`${verificados} de ${requisitos.length} verificados`} color={expedienteCompleto ? "success" : "warning"} />
      </Stack>

      {!cargando && !error && requisitos.length > 0 ? (
        <Paper variant="outlined" sx={{ p: 1.5, mb: 2, borderRadius: 2, bgcolor: "grey.50" }}>
          <Stack direction={{ xs: "column", sm: "row" }} sx={{ justifyContent: "space-between", alignItems: { sm: "center" }, gap: 1, mb: 1 }}>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>Avance de revisión</Typography>
            <Stack direction="row" spacing={1}>
              {observados > 0 ? <Chip size="small" color="error" label={`${observados} observados`} /> : null}
              <Chip size="small" color={expedienteCompleto ? "success" : "default"} variant="outlined" label={`${requisitos.length - verificados} sin verificar`} />
            </Stack>
          </Stack>
          <LinearProgress variant="determinate" value={progreso} color={expedienteCompleto ? "success" : "primary"} sx={{ height: 8, borderRadius: 8 }} />
          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.75 }}>
            Seleccione el estado en el combo. Los cambios se guardan automáticamente; si observa un requisito, complete también el motivo.
          </Typography>
        </Paper>
      ) : null}

      {cargando ? (
        <Stack
          direction="row"
          spacing={1}
          sx={{ py: 4, justifyContent: "center", alignItems: "center" }}
        >
          <CircularProgress size={20} />
          <Typography>Cargando requisitos…</Typography>
        </Stack>
      ) : null}
      {error ? <Button size="small" onClick={() => setRecarga((actual) => actual + 1)}>Reintentar carga</Button> : null}
      {!cargando && !error && requisitos.length === 0 ? (
        <Box sx={{ py: 5, textAlign: "center" }}>
          <DescriptionOutlinedIcon color="disabled" sx={{ mb: 1 }} />
          <Typography sx={{ fontWeight: 700 }}>
            El tipo de trámite no tiene requisitos configurados
          </Typography>
          <Typography variant="body2" color="text.secondary">
            No hay documentos por validar en esta atención.
          </Typography>
        </Box>
      ) : null}

      {!cargando && !error
        ? requisitos.map((requisito, index) => {
            const edicion = ediciones[requisito.id] ?? {
              estado_revision: requisito.estado_revision,
              observaciones: requisito.observaciones ?? "",
            };
            const adjuntosDelRequisito =
              adjuntosPorRequisito[requisito.id] ?? [];
            return (
              <Paper
                key={requisito.id}
                variant="outlined"
                sx={{ p: { xs: 1.5, md: 2 }, mb: 1.5, borderRadius: 2, borderLeft: "4px solid", borderLeftColor: edicion.estado_revision === "VERIFICADO" ? "success.main" : edicion.estado_revision === "OBSERVADO" ? "error.main" : "warning.main", boxShadow: 0 }}
              >
                <Stack
                  direction={{ xs: "column", md: "row" }}
                  spacing={1.5}
                  sx={{
                    justifyContent: "space-between",
                    alignItems: { md: "flex-start" },
                  }}
                >
                  <Box sx={{ display: "flex", gap: 1.25, minWidth: 0 }}>
                    <DescriptionOutlinedIcon color="action" sx={{ mt: 0.25 }} />
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="overline" color="text.secondary" sx={{ lineHeight: 1.5 }}>
                        Requisito {index + 1} de {requisitos.length}
                      </Typography>
                      <Typography sx={{ fontWeight: 700 }}>
                        {requisito.requisito_trib_nombre ||
                          requisito.requisito_trib_descripcion ||
                          `Requisito ${index + 1}`}
                      </Typography>
                      {requisito.requisito_trib_descripcion ? (
                        <Typography variant="body2" color="text.secondary">
                          {requisito.requisito_trib_descripcion}
                        </Typography>
                      ) : null}
                      <Chip
                        size="small"
                        sx={{ mt: 0.5 }}
                        label={etiquetaEstado(edicion.estado_revision)}
                        color={
                          edicion.estado_revision === "VERIFICADO"
                            ? "success"
                            : edicion.estado_revision === "OBSERVADO"
                              ? "error"
                              : "warning"
                        }
                      />
                    </Box>
                  </Box>
                  <TextField
                    select
                    size="small"
                    label="Estado de revisión"
                    value={edicion.estado_revision}
                    disabled={guardandoId === requisito.id}
                    onChange={(event) =>
                      cambiarEstado(
                        requisito,
                        event.target.value as EdicionRequisito["estado_revision"],
                      )
                    }
                    sx={{ minWidth: { xs: "100%", md: 190 } }}
                  >
                    {ESTADOS.map((estado) => (
                      <MenuItem key={estado} value={estado}>
                        {etiquetaEstado(estado)}
                      </MenuItem>
                    ))}
                  </TextField>
                </Stack>

                <TextField
                  fullWidth
                  multiline
                  minRows={2}
                  size="small"
                  label="Observación"
                  value={edicion.observaciones}
                  required={edicion.estado_revision === "OBSERVADO"}
                  disabled={guardandoId === requisito.id}
                  helperText={edicion.estado_revision === "OBSERVADO" ? "Explique qué debe corregirse para continuar." : "Opcional. Añada una nota para aclarar la revisión."}
                  onChange={(event) =>
                    setEdiciones((actuales) => ({
                      ...actuales,
                      [requisito.id]: {
                        ...edicion,
                        observaciones: event.target.value,
                      },
                    }))
                  }
                  onBlur={() => {
                    if (edicion.estado_revision === "OBSERVADO" && (
                      requisito.estado_revision !== edicion.estado_revision ||
                      (requisito.observaciones ?? "") !== edicion.observaciones
                    )) void guardar(requisito, edicion);
                  }}
                  sx={{ mt: 1 }}
                />

                <Stack direction={{ xs: "column", sm: "row" }} sx={{ alignItems: { sm: "center" }, justifyContent: "space-between", gap: 1, mt: 1.25 }}>
                  <Typography variant="caption" color="text.secondary">
                    {guardandoId === requisito.id
                      ? "Guardando revisión…"
                      : requisito.estado_revision === edicion.estado_revision && (requisito.observaciones ?? "") === edicion.observaciones
                        ? "La revisión está guardada."
                        : edicion.estado_revision === "OBSERVADO" && !edicion.observaciones.trim()
                          ? "Ingrese el motivo; se guardará al salir del campo."
                          : "Cambio pendiente; se guardará automáticamente."}
                  </Typography>
                </Stack>

                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  sx={{
                    alignItems: { sm: "center" },
                    justifyContent: "space-between",
                    gap: 1,
                    mt: 1,
                  }}
                >
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                    Adjuntos ({adjuntosDelRequisito.length})
                  </Typography>
                  <Button
                    component="label"
                    size="small"
                    variant="outlined"
                    startIcon={<AttachFileOutlinedIcon />}
                    disabled={subiendoId === requisito.id}
                  >
                    {subiendoId === requisito.id ? "Subiendo…" : "Adjuntar archivo"}
                    <input
                      hidden
                      type="file"
                      onChange={(event) => {
                        void adjuntar(requisito.id, event.target.files?.[0]);
                        event.currentTarget.value = "";
                      }}
                    />
                  </Button>
                </Stack>

                {adjuntosDelRequisito.length > 0 ? (
                  <Box sx={{ width: "100%", overflowX: "auto", mt: 0.75 }}>
                    <Table size="small" aria-label={`Adjuntos de ${requisito.requisito_trib_nombre ?? "requisito"}`}>
                      <TableHead>
                        <TableRow>
                          <TableCell>Archivo</TableCell>
                          <TableCell>Tipo</TableCell>
                          <TableCell align="right">Acción</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {adjuntosDelRequisito.map((adjunto) => (
                          <TableRow key={adjunto.id}>
                            <TableCell>{adjunto.nombre_origen}</TableCell>
                            <TableCell>{adjunto.mime_type}</TableCell>
                            <TableCell align="right">
                              <Button
                                component={Link}
                                href={`/api/tributaria/adjuntos/${encodeURIComponent(adjunto.id)}/descargar`}
                                size="small"
                                startIcon={<DownloadOutlinedIcon />}
                              >
                                Descargar
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </Box>
                ) : null}
              </Paper>
            );
          })
        : null}

      <Alert severity="info" sx={{ mt: 1.5 }}>
        La revisión se guarda al cambiar el estado o salir del campo Observación. Para continuar al siguiente paso, todos los requisitos deben quedar verificados.
      </Alert>
      <Stack direction="row" sx={{ mt: 1.5, justifyContent: "flex-end" }}>
        <Button variant="outlined" onClick={verFaltantes}>
          Ver qué falta
        </Button>
      </Stack>
    </Paper>
  );
}
