"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  MenuItem,
  Paper,
  Stack,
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
import AttachFileOutlinedIcon from "@mui/icons-material/AttachFileOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import EditNoteOutlinedIcon from "@mui/icons-material/EditNoteOutlined";
import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import { useToast } from "@/common/components/ToastProvider";
import { useToastError } from "../../hooks/useToastError";
import {
  guardarRequisitoAtencionActionTR,
  listarAdjuntosTributariosActionTR,
  listarRequisitosAtencionActionTR,
  obtenerTransmisionActionTR,
  subirAdjuntoTributarioActionTR,
  inactivarAdjuntoTributarioActionTR,
} from "../../acciones-tributaria";
import type { AdjuntoTributario, RequisitoAtencion } from "../../tipos-wizard";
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

const VERDE_BG = "rgba(46, 125, 50, 0.08)";
const ROJO_BG = "rgba(211, 47, 47, 0.06)";

function etiquetaEstado(estado: string) {
  return estado.charAt(0) + estado.slice(1).toLowerCase();
}

function colorEstado(estado: string): "success" | "error" | "warning" {
  if (estado === "VERIFICADO") return "success";
  if (estado === "OBSERVADO") return "error";
  return "warning";
}

function fechaLocal(fecha?: string | null) {
  if (!fecha) return "—";
  const valor = new Date(`${fecha.slice(0, 10)}T12:00:00`);
  return Number.isNaN(valor.getTime())
    ? "—"
    : valor.toLocaleDateString("es-BO");
}

export function DocumentosStep({ transmisionId }: { transmisionId: string }) {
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
  const [archivoVisor, setArchivoVisor] = useState<AdjuntoTributario | null>(null);
  const [cargandoVisor, setCargandoVisor] = useState(false);
  // NUEVO: Estado para el diálogo de eliminar
  const [adjuntoAEliminar, setAdjuntoAEliminar] = useState<string | null>(null);
  const [eliminando, setEliminando] = useState(false);
  /* NUEVO: controla qué requisitos tienen la observación visible (aunque vacía). */
  const [observacionAbierta, setObservacionAbierta] = useState<
    Record<string, boolean>
  >({});
  useToastError(error);

  /* ─────────── cargar (intacto) ─────────── */
  const cargar = useCallback(async () => {
    setError("");
    if (!transmisionId) {
      setError("Primero registre la solicitud para cargar sus requisitos.");
      setCargando(false);
      return;
    }
    setCargando(true);
    const [resultadoRequisitos, resultadoAdjuntos, resultadoTransmision] =
      await Promise.all([
        listarRequisitosAtencionActionTR(transmisionId),
        listarAdjuntosTributariosActionTR(transmisionId),
        obtenerTransmisionActionTR(transmisionId),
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
    if (resultadoTransmision.ok)
      setTransmision(resultadoTransmision.transmision);
    setEdiciones(
      Object.fromEntries(
        resultadoRequisitos.requisitos.map((item) => [
          item.id,
          {
            estado_revision: item.estado_revision,
            observaciones: item.observaciones ?? "",
          },
        ]),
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

  const verificados = requisitos.filter(
    (item) => item.estado_revision === "VERIFICADO",
  ).length;
  const observados = requisitos.filter(
    (item) => item.estado_revision === "OBSERVADO",
  ).length;
  const expedienteCompleto =
    requisitos.length > 0 && verificados === requisitos.length;

  /* ─────────── handlers (intactos) ─────────── */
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
    const resultado = await guardarRequisitoAtencionActionTR(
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
      toast.error(
        "Ingrese una observación; el estado se guardará al completar el motivo.",
      );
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
    const resultado = await subirAdjuntoTributarioActionTR(datos);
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

  const fecha = fechaLocal(transmision?.fecha_ingreso);

  /* ─────────── Render ─────────── */
  return (
    <Box
      sx={{
        width: "100%",
        minWidth: 0,
        mx: "auto",
      }}
    >
      {/* Header */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        sx={{
          justifyContent: "space-between",
          alignItems: { sm: "center" },
          gap: 1.5,
          mb: 2,
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h5" sx={{ fontWeight: 750, mt: 0.5 }}>
            {transmision
              ? `Trámite ${transmision.nro_tramite ?? "—"}`
              : "Documentos de la atención"}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {transmision
              ? `${transmision.subtipo_tramite_nombre ?? "Atención tributaria"} · Recepción ${fecha}`
              : "Requisitos del catálogo tributario asociados al tipo de trámite."}
          </Typography>
        </Box>
        <Chip
          label={`${verificados} de ${requisitos.length} verificados`}
          color={expedienteCompleto ? "success" : "warning"}
          sx={{ fontWeight: 700 }}
        />
      </Stack>

      {error ? (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          onClose={() => setError("")}
          action={
            <Button
              size="small"
              color="inherit"
              onClick={() => setRecarga((actual) => actual + 1)}
              sx={{ textTransform: "none" }}
            >
              Reintentar
            </Button>
          }
        >
          {error}
        </Alert>
      ) : null}

      {/* Loading */}
      {cargando ? (
        <Paper
          variant="outlined"
          sx={{
            p: 5,
            borderRadius: 2,
            display: "flex",
            justifyContent: "center",
            mb: 2,
          }}
        >
          <CircularProgress size={28} />
        </Paper>
      ) : null}

      {/* Sin requisitos */}
      {!cargando && !error && requisitos.length === 0 ? (
        <Paper
          variant="outlined"
          sx={{ p: 5, borderRadius: 2, textAlign: "center", mb: 2 }}
        >
          <DescriptionOutlinedIcon
            color="disabled"
            sx={{ fontSize: 42, mb: 1 }}
          />
          <Typography sx={{ fontWeight: 700 }}>
            El tipo de trámite no tiene requisitos configurados
          </Typography>
          <Typography variant="body2" color="text.secondary">
            No hay documentos por validar en esta atención.
          </Typography>
        </Paper>
      ) : null}

      {/* Lista de requisitos */}
      {!cargando && !error ? (
        <Stack spacing={1.5}>
          {requisitos.map((requisito, index) => {
            const edicion = ediciones[requisito.id] ?? {
              estado_revision: requisito.estado_revision,
              observaciones: requisito.observaciones ?? "",
            };
            const adjuntosDelRequisito =
              adjuntosPorRequisito[requisito.id] ?? [];
            const verificado = edicion.estado_revision === "VERIFICADO";
            const observado = edicion.estado_revision === "OBSERVADO";
            /* El editor de observación se muestra si:
               - ya hay una observación guardada, O
               - el usuario lo abrió manualmente, O
               - el estado es OBSERVADO (obligatoria) */
            const mostrarObservacion =
              Boolean(edicion.observaciones) ||
              observacionAbierta[requisito.id] ||
              observado;

            return (
              <Paper
                key={requisito.id}
                variant="outlined"
                sx={{
                  p: { xs: 1.5, sm: 2 },
                  borderRadius: 2,
                  borderColor: verificado
                    ? "success.main"
                    : observado
                      ? "error.main"
                      : "divider",
                  borderWidth: verificado || observado ? 1.5 : 1,
                  bgcolor: verificado
                    ? VERDE_BG
                    : observado
                      ? ROJO_BG
                      : "background.paper",
                  transition: "all .15s ease",
                }}
              >
                {/* Cabecera */}
                <Stack
                  direction={{ xs: "column", md: "row" }}
                  spacing={{ xs: 1.5, md: 2 }}
                  sx={{
                    justifyContent: "space-between",
                    alignItems: { md: "flex-start" },
                  }}
                >
                  <Stack
                    direction="row"
                    spacing={1.25}
                    sx={{ minWidth: 0, flex: 1 }}
                  >
                    <Box
                      sx={{
                        width: 32,
                        height: 32,
                        flexShrink: 0,
                        borderRadius: 1.5,
                        bgcolor: verificado
                          ? "success.main"
                          : observado
                            ? "error.main"
                            : "action.selected",
                        color:
                          verificado || observado
                            ? "common.white"
                            : "text.secondary",
                        display: "grid",
                        placeItems: "center",
                        fontWeight: 800,
                        fontSize: 13,
                      }}
                    >
                      {index + 1}
                    </Box>
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography sx={{ fontWeight: 700, lineHeight: 1.3 }}>
                        {requisito.requisito_trib_nombre ||
                          requisito.requisito_trib_descripcion ||
                          `Requisito ${index + 1}`}
                      </Typography>
                      {requisito.requisito_trib_descripcion ? (
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ mt: 0.25, overflowWrap: "anywhere" }}
                        >
                          {requisito.requisito_trib_descripcion}
                        </Typography>
                      ) : null}
                      <Stack
                        direction="row"
                        spacing={0.75}
                        sx={{ mt: 0.75, flexWrap: "wrap", gap: 0.75 }}
                      >
                        <Chip
                          size="small"
                          label={etiquetaEstado(edicion.estado_revision)}
                          color={colorEstado(edicion.estado_revision)}
                          sx={{ fontWeight: 700 }}
                        />
                        <Chip
                          size="small"
                          variant="outlined"
                          label={`${adjuntosDelRequisito.length} adjunto(s)`}
                        />
                      </Stack>
                    </Box>
                  </Stack>

                  <TextField
                    select
                    size="small"
                    label="Estado"
                    value={edicion.estado_revision}
                    disabled={guardandoId === requisito.id}
                    onChange={(event) =>
                      cambiarEstado(
                        requisito,
                        event.target
                          .value as EdicionRequisito["estado_revision"],
                      )
                    }
                    sx={{ minWidth: { xs: "100%", md: 200 }, flexShrink: 0 }}
                  >
                    {ESTADOS.map((estado) => (
                      <MenuItem key={estado} value={estado}>
                        {etiquetaEstado(estado)}
                      </MenuItem>
                    ))}
                  </TextField>
                </Stack>

                {/* Editor de observación */}
                {mostrarObservacion ? (
                  <TextField
                    fullWidth
                    multiline
                    minRows={2}
                    size="small"
                    label={
                      observado
                        ? "Observación (obligatoria para observados)"
                        : "Observación"
                    }
                    value={edicion.observaciones}
                    required={observado}
                    disabled={guardandoId === requisito.id}
                    error={observado && !edicion.observaciones.trim()}
                    helperText={
                      observado && !edicion.observaciones.trim()
                        ? "Explique qué debe corregirse para continuar."
                        : undefined
                    }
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
                      if (
                        edicion.estado_revision === "OBSERVADO" &&
                        (requisito.estado_revision !==
                          edicion.estado_revision ||
                          (requisito.observaciones ?? "") !==
                            edicion.observaciones)
                      )
                        void guardar(requisito, edicion);
                    }}
                    sx={{ mt: 1.5 }}
                  />
                ) : (
                  <Box sx={{ mt: 1.5 }}>
                    <Button
                      size="small"
                      variant="text"
                      startIcon={<EditNoteOutlinedIcon fontSize="small" />}
                      onClick={() =>
                        setObservacionAbierta((actual) => ({
                          ...actual,
                          [requisito.id]: true,
                        }))
                      }
                      sx={{ textTransform: "none", fontSize: 13 }}
                    >
                      Agregar observación
                    </Button>
                  </Box>
                )}

                {/* Adjuntos */}
                <Divider sx={{ my: 1.5 }} />
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  sx={{
                    justifyContent: "space-between",
                    alignItems: { sm: "center" },
                    gap: 1,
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
                    sx={{ textTransform: "none" }}
                  >
                    {subiendoId === requisito.id ? "Subiendo…" : "Adjuntar"}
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

                {adjuntosDelRequisito.length ? (
                  <TableContainer
                    sx={{
                      mt: 1,
                      borderRadius: 1.5,
                      border: "1px solid",
                      borderColor: "divider",
                    }}
                  >
                                        <Table size="small">
                      <TableHead>
                        <TableRow sx={{ bgcolor: "grey.50" }}>
                          <TableCell sx={{ fontWeight: 700 }}>Archivo</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Tipo</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700 }}>Acciones</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {adjuntosDelRequisito.map((adjunto) => (
                          <TableRow key={adjunto.id} hover>
                            <TableCell sx={{ overflowWrap: "anywhere" }}>
                              <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
                                {adjunto.mime_type.startsWith("image/") ? (
                                  <Box
                                    component="img"
                                    src={`/api/tributaria/adjuntos/${adjunto.id}/descargar`}
                                    alt="vista previa"
                                    sx={{ width: 96, height: 96, objectFit: "cover", borderRadius: 1, border: "1px solid #ddd" }}
                                  />
                                ) : adjunto.mime_type === "application/pdf" ? (
                                  <Box
                                    component="iframe"
                                    src={`/api/tributaria/adjuntos/${adjunto.id}/descargar#toolbar=0&navpanes=0&scrollbar=0`}
                                    sx={{ width: 96, height: 96, borderRadius: 1, border: "1px solid #ddd", pointerEvents: "none" }}
                                    title={`Vista previa de ${adjunto.nombre_origen}`}
                                  />
                                ) : (
                                  <Box
                                    sx={{
                                      width: 96,
                                      height: 96,
                                      display: "grid",
                                      placeItems: "center",
                                      borderRadius: 1,
                                      bgcolor: adjunto.mime_type.includes("word") ? "#e3f2fd" : "grey.200",
                                      color: adjunto.mime_type.includes("word") ? "#1565c0" : "text.secondary",
                                      fontSize: 14,
                                      fontWeight: 800,
                                    }}
                                  >
                                    {adjunto.mime_type.includes("word") ? "DOC" : "FILE"}
                                  </Box>
                                )}
                                <Typography variant="body2">{adjunto.nombre_origen}</Typography>
                              </Stack>
                            </TableCell>
                            <TableCell>
                              <Typography variant="caption" color="text.secondary">
                                {adjunto.mime_type}
                              </Typography>
                            </TableCell>
                            <TableCell align="right">
                              <Stack direction="row" spacing={1} sx={{ justifyContent: "flex-end" }}>
                                <Tooltip title="Ver documento">
                                  <IconButton
                                    size="small"
                                    color="primary"
                                    onClick={() => {
                                      setArchivoVisor(adjunto);
                                      setCargandoVisor(true);
                                    }}
                                  >
                                    <VisibilityOutlinedIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title="Eliminar documento">
                                  <IconButton
                                    size="small"
                                    color="error"
                                    onClick={() => setAdjuntoAEliminar(adjunto.id)}
                                  >
                                    <DeleteOutlineOutlinedIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                              </Stack>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                ) : null}
              </Paper>
            );
          })}

          <Alert severity="info">
            Cada requisito se controla por trámite. Para avanzar, todos deben
            estar verificados.
          </Alert>
        </Stack>
      ) : null}

      {/* Footer sticky */}
      <Paper
        variant="outlined"
        elevation={0}
        sx={{
          p: 1.25,
          borderRadius: 2,
          mt: 2,
          position: { xs: "sticky", md: "static" },
          bottom: { xs: 0, md: "auto" },
          bgcolor: "background.paper",
          borderTop: { xs: "1px solid", md: undefined },
          borderColor: "divider",
          zIndex: 2,
        }}
      >
        <Stack
          direction={{ xs: "column-reverse", sm: "row" }}
          sx={{
            justifyContent: "space-between",
            alignItems: "center",
            gap: 1,
          }}
        >
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: { xs: "none", sm: "block" } }}
          >
            {expedienteCompleto
              ? "Requisitos completos. Puede avanzar al siguiente paso."
              : "Verifique todos los requisitos para continuar."}
          </Typography>
          <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: "center", width: { xs: "100%", sm: "auto" } }}
          >
            <Button
              variant="outlined"
              size="small"
              onClick={verFaltantes}
              sx={{ textTransform: "none", flex: { xs: 1, sm: "initial" } }}
            >
              Ver qué falta
            </Button>
          </Stack>
        </Stack>
      </Paper>

      {/* VISOR DE DOCUMENTOS (MODAL) */}
      <Dialog
        open={Boolean(archivoVisor)}
        onClose={() => setArchivoVisor(null)}
        maxWidth="lg"
        fullWidth
        slotProps={{ paper: { sx: { height: "90vh" } } }}
      >
        <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", pb: 1 }}>
          {archivoVisor?.nombre_origen}
          <IconButton onClick={() => setArchivoVisor(null)} size="small">
            <CloseOutlinedIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 0, position: "relative", bgcolor: "grey.100", display: "flex", justifyContent: "center" }}>
          {cargandoVisor && (
            <Box sx={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)" }}>
              <CircularProgress />
            </Box>
          )}
          
          {archivoVisor && (
            archivoVisor.mime_type.startsWith("image/") ? (
              <img
                src={`/api/tributaria/adjuntos/${archivoVisor.id}/descargar`}
                alt={archivoVisor.nombre_origen}
                style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                onLoad={() => setCargandoVisor(false)}
              />
            ) : (
              <iframe
                src={`/api/tributaria/adjuntos/${archivoVisor.id}/descargar`}
                title={archivoVisor.nombre_origen}
                style={{ width: "100%", height: "100%", border: "none" }}
                onLoad={() => setCargandoVisor(false)}
              />
            )
          )}
        </DialogContent>
      </Dialog>

      {/* DIÁLOGO DE CONFIRMACIÓN PARA ELIMINAR */}
      <Dialog
        open={Boolean(adjuntoAEliminar)}
        onClose={() => !eliminando && setAdjuntoAEliminar(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>
          Eliminar documento
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            ¿Está seguro de que desea eliminar este documento? Esta acción no se puede deshacer y el archivo dejará de estar disponible en el expediente.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setAdjuntoAEliminar(null)}
            disabled={eliminando}
            sx={{ textTransform: "none" }}
          >
            Cancelar
          </Button>
          <Button
            variant="contained"
            color="error"
            disabled={eliminando}
            onClick={async () => {
              if (!adjuntoAEliminar) return;
              setEliminando(true);
              const res = await inactivarAdjuntoTributarioActionTR(adjuntoAEliminar);
              setEliminando(false);
              if (res.ok) {
                setAdjuntos((actuales) =>
                  actuales.filter((a) => a.id !== adjuntoAEliminar)
                );
                toast.success(res.mensaje || "Documento eliminado.");
                setAdjuntoAEliminar(null);
              } else {
                toast.error(res.mensaje);
              }
            }}
            startIcon={eliminando ? <CircularProgress size={16} color="inherit" /> : <DeleteOutlineOutlinedIcon />}
            sx={{ textTransform: "none", fontWeight: 700 }}
          >
            {eliminando ? "Eliminando…" : "Sí, eliminar"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
