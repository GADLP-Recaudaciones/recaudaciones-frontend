"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  MenuItem,
  Paper,
  Stack,
  Step,
  StepLabel,
  Stepper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import ArrowBackOutlinedIcon from "@mui/icons-material/ArrowBackOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import AttachFileOutlinedIcon from "@mui/icons-material/AttachFileOutlined";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import ArrowForwardOutlinedIcon from "@mui/icons-material/ArrowForwardOutlined";
import EditNoteOutlinedIcon from "@mui/icons-material/EditNoteOutlined";
import { useToast } from "@/common/components/ToastProvider";
import {
  actualizarRequisitoEntregadoAction,
  avanzarTramiteVutAction,
  subirAdjuntoAction,
} from "../acciones";
import type { AdjuntoVut, AtencionVut } from "../tipos";

const PASOS = [
  "Solicitud y persona",
  "Documentos",
  "Liquidación",
  "Pago",
  "Finalización",
];
const ESTADOS_REVISION = [
  { valor: "PENDIENTE", etiqueta: "Pendiente" },
  { valor: "OBSERVADO", etiqueta: "Observado" },
  { valor: "VERIFICADO", etiqueta: "Verificado" },
] as const;

const VERDE_BG = "rgba(46, 125, 50, 0.08)";
const ROJO_BG = "rgba(211, 47, 47, 0.06)";

function etiquetaEstado(estado: string) {
  return (
    ESTADOS_REVISION.find((item) => item.valor === estado)?.etiqueta ?? estado
  );
}

function colorEstado(estado: string): "success" | "error" | "warning" {
  if (estado === "VERIFICADO") return "success";
  if (estado === "OBSERVADO") return "error";
  return "warning";
}

function fechaHora(valor: string) {
  const fecha = new Date(valor);
  return Number.isNaN(fecha.getTime()) ? "—" : fecha.toLocaleString("es-BO");
}

export function DetalleAtencionVut({ atencion }: { atencion: AtencionVut }) {
  const router = useRouter();
  const toast = useToast();

  const [requisitos, setRequisitos] = useState(atencion.requisitos);
  const [actualizandoId, setActualizandoId] = useState("");
  const [subiendoId, setSubiendoId] = useState("");
  const [avanzando, setAvanzando] = useState(false);
  const [error, setError] = useState("");
  /* NUEVO: controla qué requisitos tienen el editor de observación visible
     aunque estén vacíos o no observados. */
  const [observacionAbierta, setObservacionAbierta] = useState<
    Record<string, boolean>
  >({});

  const observacionInputs = useRef<
    Record<string, HTMLInputElement | HTMLTextAreaElement | null>
  >({});

  const fecha = atencion.tramite.fecha_ingreso
    ? new Date(`${atencion.tramite.fecha_ingreso}T12:00:00`).toLocaleDateString(
        "es-BO",
      )
    : "—";
  const expedienteCompleto = requisitos.every(
    (i) => i.estado_revision === "VERIFICADO",
  );

  /* ─────────── Actions (intactas) ─────────── */
  async function cambiarEstado(
    id: string,
    estado: (typeof ESTADOS_REVISION)[number]["valor"],
  ) {
    const actual = requisitos.find((item) => item.id === id);
    if (!actual) return;
    const observacionActual =
      observacionInputs.current[id]?.value ?? actual.observacion ?? "";
    setActualizandoId(id);
    const resultado = await actualizarRequisitoEntregadoAction(id, {
      estado_revision: estado,
      ...(estado === "OBSERVADO" ? { observacion: observacionActual } : {}),
    });
    setActualizandoId("");
    if (!resultado.ok) {
      toast.error(resultado.mensaje);
      return;
    }
    setRequisitos((actuales) =>
      actuales.map((item) =>
        item.id === id
          ? {
              ...item,
              estado_revision: estado,
              ...(estado === "OBSERVADO"
                ? { observacion: observacionActual }
                : {}),
            }
          : item,
      ),
    );
    toast.success(resultado.mensaje);
  }

  async function guardarObservacion(id: string, observacion: string) {
    const actual = requisitos.find((item) => item.id === id);
    if (!actual || (actual.observacion ?? "") === observacion) return;
    setActualizandoId(id);
    const resultado = await actualizarRequisitoEntregadoAction(id, {
      observacion,
    });
    setActualizandoId("");
    if (!resultado.ok) {
      toast.error(resultado.mensaje);
      setError(resultado.mensaje);
      return;
    }
    setRequisitos((actuales) =>
      actuales.map((item) =>
        item.id === id ? { ...item, observacion } : item,
      ),
    );
    setError("");
    toast.success(resultado.mensaje);
  }

  async function adjuntar(requisitoId: string, archivo?: File) {
    if (!archivo) return;
    setSubiendoId(requisitoId);
    setError("");
    const datos = new FormData();
    datos.set("requisito_entregado_id", requisitoId);
    datos.set("descripcion", archivo.name);
    datos.set("archivo", archivo);
    const resultado = await subirAdjuntoAction(datos);
    setSubiendoId("");
    if (!resultado.ok) {
      setError(resultado.mensaje);
      toast.error(resultado.mensaje);
      return;
    }
    setRequisitos((actuales) =>
      actuales.map((item) =>
        item.id === requisitoId
          ? { ...item, adjuntos: [...item.adjuntos, resultado.adjunto] }
          : item,
      ),
    );
    toast.success(resultado.mensaje);
  }

  function verFaltantes() {
    const faltantes = requisitos.filter(
      (i) => i.estado_revision !== "VERIFICADO",
    );
    if (faltantes.length) {
      toast.error(
        `Faltan ${faltantes.length} requisito(s) por verificar: ${faltantes.map((i) => i.nombre).join(", ")}.`,
      );
      return;
    }
    toast.success("Todos los requisitos del servicio están verificados.");
  }

  async function continuarALiquidacion() {
    if (!expedienteCompleto) {
      verFaltantes();
      return;
    }
    setAvanzando(true);
    const resultado = await avanzarTramiteVutAction(
      atencion.tramite.id,
      "LIQUIDACION",
    );
    setAvanzando(false);
    if (!resultado.ok) {
      toast.error(resultado.mensaje);
      setError(resultado.mensaje);
      return;
    }
    router.push(
      `/tramite-aranceles/expedientes/${encodeURIComponent(atencion.tramite.id)}/liquidacion?ingreso=${encodeURIComponent(atencion.ingreso_tramite_id)}`,
    );
  }

  return (
    <Box
      sx={{
        width: "100%",
        minWidth: 0,
        mx: "auto",
      }}
    >
      {/* Stepper horizontal */}
      <Paper
        variant="outlined"
        sx={{
          p: { xs: 1, sm: 1.5, md: 2 },
          mb: { xs: 2, md: 3 },
          borderRadius: 2,
          overflowX: "auto",
        }}
      >
        <Stepper
          activeStep={1}
          alternativeLabel
          sx={{ minWidth: { xs: 520, sm: "auto" } }}
        >
          {PASOS.map((paso) => (
            <Step key={paso}>
              <StepLabel>{paso}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </Paper>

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
            Trámite {atencion.tramite.nro_tramite}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {atencion.servicio.nro_arancel} · {atencion.servicio.descripcion} ·
            Recepción {fecha}
          </Typography>
        </Box>
      </Stack>
      {error ? (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
          {error}
        </Alert>
      ) : null}

      {/* Lista de requisitos */}
      {!requisitos.length ? (
        <Paper
          variant="outlined"
          sx={{ p: 5, borderRadius: 2, textAlign: "center" }}
        >
          <DescriptionOutlinedIcon
            color="disabled"
            sx={{ fontSize: 42, mb: 1 }}
          />
          <Typography sx={{ fontWeight: 700 }}>
            El servicio no tiene requisitos configurados
          </Typography>
          <Typography variant="body2" color="text.secondary">
            No hay documentos por validar en este trámite.
          </Typography>
        </Paper>
      ) : (
        <Stack spacing={1.5}>
          {requisitos.map((requisito) => {
            const verificado = requisito.estado_revision === "VERIFICADO";
            const observado = requisito.estado_revision === "OBSERVADO";
            /* El editor de observación se muestra si:
               - ya hay una observación guardada, O
               - el usuario lo abrió manualmente, O
               - el estado es OBSERVADO (ahí es obligatoria) */
            const mostrarObservacion =
              Boolean(requisito.observacion) ||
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
                {/* Cabecera del requisito */}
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
                      {requisito.orden}
                    </Box>
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography sx={{ fontWeight: 700, lineHeight: 1.3 }}>
                        {requisito.nombre}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mt: 0.25, overflowWrap: "anywhere" }}
                      >
                        {requisito.descripcion || requisito.codigo}
                      </Typography>
                      <Stack
                        direction="row"
                        spacing={0.75}
                        sx={{ mt: 0.75, flexWrap: "wrap", gap: 0.75 }}
                      >
                        <Chip
                          size="small"
                          label={etiquetaEstado(requisito.estado_revision)}
                          color={colorEstado(requisito.estado_revision)}
                          sx={{ fontWeight: 700 }}
                        />
                        <Chip
                          size="small"
                          variant="outlined"
                          label={`${requisito.adjuntos.length} adjunto(s)`}
                        />
                      </Stack>
                    </Box>
                  </Stack>

                  <TextField
                    select
                    size="small"
                    label="Estado"
                    value={requisito.estado_revision}
                    disabled={actualizandoId === requisito.id}
                    onChange={(event) =>
                      void cambiarEstado(
                        requisito.id,
                        event.target
                          .value as (typeof ESTADOS_REVISION)[number]["valor"],
                      )
                    }
                    sx={{ minWidth: { xs: "100%", md: 200 }, flexShrink: 0 }}
                  >
                    {ESTADOS_REVISION.map((estado) => (
                      <MenuItem key={estado.valor} value={estado.valor}>
                        {estado.etiqueta}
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
                    value={requisito.observacion ?? ""}
                    inputRef={(
                      element: HTMLInputElement | HTMLTextAreaElement | null,
                    ) => {
                      observacionInputs.current[requisito.id] = element;
                    }}
                    onChange={(event) => {
                      setRequisitos((actuales) =>
                        actuales.map((item) =>
                          item.id === requisito.id
                            ? { ...item, observacion: event.target.value }
                            : item,
                        ),
                      );
                    }}
                    onBlur={(event) =>
                      void guardarObservacion(requisito.id, event.target.value)
                    }
                    error={observado && !requisito.observacion}
                    helperText={
                      observado && !requisito.observacion
                        ? "Agregue una observación y guarde para notificar."
                        : undefined
                    }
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
                    Adjuntos ({requisito.adjuntos.length})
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

                {requisito.adjuntos.length ? (
                  <Box sx={{ width: "100%", overflowX: "auto", mt: 1 }}>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Archivo</TableCell>
                          <TableCell>Descripción</TableCell>
                          <TableCell>Fecha</TableCell>
                          <TableCell align="right">Acción</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {requisito.adjuntos.map((adjunto: AdjuntoVut) => (
                          <TableRow key={adjunto.id}>
                            <TableCell sx={{ overflowWrap: "anywhere" }}>
                              {adjunto.nombre_origen}
                            </TableCell>
                            <TableCell>{adjunto.descripcion || "—"}</TableCell>
                            <TableCell sx={{ whiteSpace: "nowrap" }}>
                              {fechaHora(adjunto.created_at)}
                            </TableCell>
                            <TableCell align="right">
                              <Button
                                component={Link}
                                href={`/api/tramite-vut/adjuntos/${encodeURIComponent(adjunto.id)}/descargar`}
                                size="small"
                                startIcon={<DownloadOutlinedIcon />}
                                sx={{ textTransform: "none" }}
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
          })}

          <Alert severity="info">
            Cada requisito se controla por trámite. Para avanzar, todos deben
            estar verificados.
          </Alert>
        </Stack>
      )}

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
          {/* Vuelve al paso 1 también desde el footer */}
          <Button
            component={Link}
            href="/tramite-aranceles/atencion"
            color="inherit"
            size="small"
            startIcon={<ArrowBackOutlinedIcon />}
            sx={{ textTransform: "none" }}
          >
            Volver al paso 1
          </Button>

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
            <Button
              onClick={() => void continuarALiquidacion()}
              variant="contained"
              disabled={!expedienteCompleto || avanzando}
              endIcon={
                avanzando ? (
                  <Box
                    sx={{
                      width: 14,
                      height: 14,
                      border: "2px solid",
                      borderColor: "common.white",
                      borderTopColor: "transparent",
                      borderRadius: "50%",
                      animation: "spin 0.8s linear infinite",
                      "@keyframes spin": {
                        to: { transform: "rotate(360deg)" },
                      },
                    }}
                  />
                ) : (
                  <ArrowForwardOutlinedIcon />
                )
              }
              sx={{
                textTransform: "none",
                fontWeight: 700,
                flex: { xs: 1, sm: "initial" },
              }}
            >
              {avanzando ? "Guardando…" : "Ir a liquidación"}
            </Button>
          </Stack>
        </Stack>
      </Paper>
    </Box>
  );
}
