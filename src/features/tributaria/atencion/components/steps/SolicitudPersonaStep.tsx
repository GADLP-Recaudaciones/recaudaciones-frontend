"use client";

import { useEffect, useRef, useState } from "react";
import { Box, Button, Card, CardActionArea, CardContent, CircularProgress, Paper, Stack, TextField, Typography } from "@mui/material";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import RadioButtonUncheckedOutlinedIcon from "@mui/icons-material/RadioButtonUncheckedOutlined";
import { DateField } from "@/common/components/DateField";
import { PersonaCatalogoPicker, type PersonaSeleccionada } from "../PersonaCatalogoPicker";
import { useToastError } from "../../hooks/useToastError";
import { listarSubtiposTramiteAtencionAction, listarTiposTramiteAtencionAction } from "../../acciones";
import type { SubtipoTramiteAtencion, TipoTramiteAtencion } from "../../tipos-api";

function EncabezadoSeleccion({ numero, titulo, detalle }: { numero: string; titulo: string; detalle: string }) {
  return (
    <Stack direction="row" spacing={1.25} sx={{ alignItems: "center", mb: 1.25 }}>
      <Box sx={{ width: 30, height: 30, borderRadius: "50%", display: "grid", placeItems: "center", bgcolor: "primary.main", color: "primary.contrastText", fontSize: 13, fontWeight: 800, flexShrink: 0 }}>
        {numero}
      </Box>
      <Box>
        <Typography variant="subtitle1" sx={{ fontWeight: 750, lineHeight: 1.25 }}>{titulo}</Typography>
        <Typography variant="caption" color="text.secondary">{detalle}</Typography>
      </Box>
    </Stack>
  );
}

export function SolicitudPersonaStep({
  solicitante,
  onSolicitanteChange,
  tipoTramiteId,
  onTipoTramiteChange,
  subtipoTramiteId,
  onSubtipoTramiteChange,
  subtiposTramite,
  onSubtiposTramiteChange,
  fechaIngreso,
  onFechaIngresoChange,
  observaciones,
  onObservacionesChange,
}: {
  solicitante: PersonaSeleccionada | null;
  onSolicitanteChange: (persona: PersonaSeleccionada | null) => void;
  tipoTramiteId: string;
  onTipoTramiteChange: (id: string) => void;
  subtipoTramiteId: string;
  onSubtipoTramiteChange: (id: string) => void;
  subtiposTramite: SubtipoTramiteAtencion[];
  onSubtiposTramiteChange: (subtipos: SubtipoTramiteAtencion[]) => void;
  fechaIngreso: string;
  onFechaIngresoChange: (fecha: string) => void;
  observaciones: string;
  onObservacionesChange: (observaciones: string) => void;
}) {
  const [cambiarSolicitante, setCambiarSolicitante] = useState(false);
  const [tiposTramite, setTiposTramite] = useState<TipoTramiteAtencion[]>([]);
  const [cargandoTipos, setCargandoTipos] = useState(true);
  const [cargandoSubtipos, setCargandoSubtipos] = useState(false);
  const [errorTipos, setErrorTipos] = useState("");
  const [errorSubtipos, setErrorSubtipos] = useState("");
  useToastError(errorTipos || errorSubtipos);
  const [recargaTipos, setRecargaTipos] = useState(0);
  const solicitudSubtipos = useRef(0);
  const tipoCargadoEnSubtipos = useRef("");
  const tipoSeleccionado = tiposTramite.find((tipo) => tipo.id === tipoTramiteId);
  const subtipoSeleccionado = subtiposTramite.find((subtipo) => subtipo.id === subtipoTramiteId);

  useEffect(() => {
    let vigente = true;
    setCargandoTipos(true);
    setErrorTipos("");
    const temporizador = setTimeout(() => {
      if (!vigente) return;
      setErrorTipos("La carga está tardando demasiado. Revise la conexión e intente nuevamente.");
      setCargandoTipos(false);
    }, 10_000);

    void listarTiposTramiteAtencionAction().then((resultado) => {
      if (!vigente) return;
      if (resultado.ok) {
        setTiposTramite(resultado.opciones);
        setErrorTipos("");
      } else {
        setErrorTipos(resultado.mensaje);
      }
    }).catch(() => {
      if (!vigente) return;
      setErrorTipos("No se pudieron cargar los tipos de trámite.");
    }).finally(() => {
      clearTimeout(temporizador);
      if (vigente) setCargandoTipos(false);
    });
    return () => {
      vigente = false;
      clearTimeout(temporizador);
    };
  }, [recargaTipos]);

  useEffect(() => {
    if (!tipoTramiteId || tipoCargadoEnSubtipos.current === tipoTramiteId) return;
    tipoCargadoEnSubtipos.current = tipoTramiteId;
    void cambiarTipoTramite(tipoTramiteId, true);
  // La carga inicial también debe restaurar los subtipos al reanudar un borrador.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tipoTramiteId]);

  async function cambiarTipoTramite(id: string, restaurar = false) {
    tipoCargadoEnSubtipos.current = id;
    onTipoTramiteChange(id);
    if (!restaurar) onSubtipoTramiteChange("");
    onSubtiposTramiteChange([]);
    const solicitud = ++solicitudSubtipos.current;
    if (!id) {
      onSubtiposTramiteChange([]);
      setErrorSubtipos("");
      setCargandoSubtipos(false);
      return;
    }
    setCargandoSubtipos(true);
    setErrorSubtipos("");
    try {
      const resultado = await listarSubtiposTramiteAtencionAction(id);
      if (solicitud !== solicitudSubtipos.current) return;
      if (resultado.ok) {
        onSubtiposTramiteChange(resultado.opciones);
        setErrorSubtipos("");
      } else {
        onSubtiposTramiteChange([]);
        setErrorSubtipos(resultado.mensaje);
      }
      setCargandoSubtipos(false);
    } catch {
      if (solicitud !== solicitudSubtipos.current) return;
      onSubtiposTramiteChange([]);
      setErrorSubtipos("No se pudieron cargar los subtipos.");
      setCargandoSubtipos(false);
    }
  }

  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
      <Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 0.5 }}>
        <Typography variant="h6" sx={{ fontWeight: 750 }}>Solicitud y persona</Typography>
      </Stack>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2.25 }}>
        Complete cada sección en orden para registrar correctamente la atención tributaria.
      </Typography>
      <Stack spacing={2.5}>
        <Box>
          <EncabezadoSeleccion numero="1" titulo="Tipo de atención tributaria *" detalle={tiposTramite.length ? `${tiposTramite.length} opciones disponibles · Elija la categoría del trámite.` : "Elija la categoría del trámite."} />
          {cargandoTipos ? (
            <Paper variant="outlined" sx={{ p: 2, display: "flex", alignItems: "center", gap: 1 }}>
              <CircularProgress size={18} />
              <Typography variant="body2" color="text.secondary">Cargando tipos de atención…</Typography>
            </Paper>
          ) : errorTipos ? (
            <Paper variant="outlined" sx={{ p: 1.5, borderColor: "error.light" }}>
              <Typography color="error.main" variant="body2">No se pudieron cargar los tipos de atención.</Typography>
              <Button size="small" onClick={() => setRecargaTipos((actual) => actual + 1)}>Reintentar</Button>
            </Paper>
          ) : tiposTramite.length ? (
            <Box role="radiogroup" aria-label="Tipo de atención tributaria" sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))", lg: "repeat(3, minmax(0, 1fr))" }, gap: 1.25 }}>
              {tiposTramite.map((tipo) => {
                const seleccionado = tipo.id === tipoTramiteId;
                return (
                  <Card key={tipo.id} variant="outlined" sx={{ borderColor: seleccionado ? "primary.main" : "divider", borderWidth: seleccionado ? 2 : 1, bgcolor: seleccionado ? "primary.50" : "background.paper", boxShadow: seleccionado ? 1 : 0, transition: "all 150ms ease", minHeight: 76, overflow: "hidden", "&:hover": { borderColor: "primary.main", boxShadow: 1 } }}>
                    <CardActionArea role="radio" aria-checked={seleccionado} onClick={() => void cambiarTipoTramite(tipo.id)} sx={{ height: "100%" }}>
                      <CardContent sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1.5, p: 1.75, "&:last-child": { pb: 1.75 } }}>
                        <Box>
                          <Typography sx={{ fontWeight: 750 }}>{tipo.nombre}</Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.35, lineHeight: 1.35 }}>
                            {tipo.descripcion?.trim() || "Atención y servicios tributarios."}
                          </Typography>
                        </Box>
                        {seleccionado ? <CheckCircleOutlineOutlinedIcon color="primary" /> : <RadioButtonUncheckedOutlinedIcon color="disabled" />}
                      </CardContent>
                    </CardActionArea>
                  </Card>
                );
              })}
            </Box>
          ) : (
            <Paper variant="outlined" sx={{ p: 1.5 }}><Typography variant="body2" color="text.secondary">No hay tipos de atención tributaria activos.</Typography></Paper>
          )}
        </Box>

        <Box>
          <EncabezadoSeleccion numero="2" titulo="Subtipo de trámite *" detalle={tipoTramiteId && !cargandoSubtipos ? `${subtiposTramite.length} opciones disponibles · Seleccione el servicio específico.` : "Primero elija un tipo de atención."} />
          {cargandoSubtipos ? (
            <Paper variant="outlined" sx={{ p: 2, display: "flex", alignItems: "center", gap: 1 }}>
              <CircularProgress size={18} />
              <Typography variant="body2" color="text.secondary">Cargando subtipos disponibles…</Typography>
            </Paper>
          ) : errorSubtipos ? (
            <Paper variant="outlined" sx={{ p: 1.5, borderColor: "error.light" }}>
              <Typography color="error.main" variant="body2">No se pudieron cargar los subtipos de este tipo de atención.</Typography>
              <Button size="small" onClick={() => void cambiarTipoTramite(tipoTramiteId)}>Reintentar</Button>
            </Paper>
          ) : !tipoTramiteId ? (
            <Paper variant="outlined" sx={{ p: 1.5, bgcolor: "action.hover" }}>
              <Typography variant="body2" color="text.secondary">Primero seleccione un tipo de atención para ver sus subtipos.</Typography>
            </Paper>
          ) : subtiposTramite.length ? (
            <Box role="radiogroup" aria-label="Subtipo de trámite" sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" }, gap: 1.25, maxHeight: 320, overflowY: "auto", p: 0.5, border: "1px solid", borderColor: "divider", borderRadius: 2, bgcolor: "grey.50" }}>
              {subtiposTramite.map((subtipo) => {
                const seleccionado = subtipo.id === subtipoTramiteId;
                return (
                  <Card key={subtipo.id} variant="outlined" sx={{ borderColor: seleccionado ? "primary.main" : "divider", borderWidth: seleccionado ? 2 : 1, bgcolor: seleccionado ? "primary.50" : "background.paper", boxShadow: seleccionado ? 1 : 0, transition: "all 150ms ease", minHeight: 56, "&:hover": { borderColor: "primary.main", boxShadow: 1 } }}>
                    <CardActionArea role="radio" aria-checked={seleccionado} onClick={() => onSubtipoTramiteChange(subtipo.id)} sx={{ height: "100%" }}>
                      <CardContent sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1, p: 1.5, "&:last-child": { pb: 1.5 } }}>
                        <Typography variant="body2" sx={{ fontWeight: seleccionado ? 700 : 550, lineHeight: 1.35 }}>{subtipo.nombre}</Typography>
                        {seleccionado ? <CheckCircleOutlineOutlinedIcon color="primary" fontSize="small" /> : <RadioButtonUncheckedOutlinedIcon color="disabled" fontSize="small" />}
                      </CardContent>
                    </CardActionArea>
                  </Card>
                );
              })}
            </Box>
          ) : (
            <Paper variant="outlined" sx={{ p: 1.5 }}><Typography variant="body2" color="text.secondary">Este tipo de atención no tiene subtipos activos configurados.</Typography></Paper>
          )}
          {tipoSeleccionado && subtipoSeleccionado ? (
            <Paper variant="outlined" sx={{ mt: 1.25, p: 1.25, borderColor: "success.light", bgcolor: "rgba(46, 125, 50, 0.035)" }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                <CheckCircleOutlineOutlinedIcon color="success" fontSize="small" />
                <Typography variant="body2"><strong>Atención seleccionada:</strong> {tipoSeleccionado.nombre} · {subtipoSeleccionado.nombre}</Typography>
              </Stack>
            </Paper>
          ) : null}
        </Box>

        <Box>
        <EncabezadoSeleccion numero="3" titulo="Fecha de recepción *" detalle="Indique el día en que se recibe la solicitud." />
        <DateField label="Fecha de recepción" required value={fechaIngreso} onChange={onFechaIngresoChange} sx={{ width: { xs: "100%", sm: 360 } }} />
        </Box>
      </Stack>
      <Paper variant="outlined" sx={{ p: { xs: 1.5, md: 2 }, mt: 2.5, borderRadius: 2, bgcolor: "grey.50" }}>
        <EncabezadoSeleccion numero="4" titulo="Solicitante" detalle="Busque una persona registrada o cree su ficha." />
        {solicitante && !cambiarSolicitante ? (
          <Paper
            variant="outlined"
            sx={{
              p: 1.5,
              borderColor: "success.main",
              borderRadius: 1.5,
              bgcolor: "rgba(46, 125, 50, 0.035)",
            }}
          >
            <Stack direction={{ xs: "column", sm: "row" }} sx={{ alignItems: { sm: "center" }, justifyContent: "space-between", gap: 1.5 }}>
              <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", minWidth: 0 }}>
                <CheckCircleOutlineOutlinedIcon color="success" />
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="caption" color="success.dark" sx={{ display: "block", fontWeight: 800, letterSpacing: 0.35 }}>
                    TITULAR SELECCIONADO
                  </Typography>
                  <Typography sx={{ fontWeight: 750, textTransform: "uppercase", overflowWrap: "anywhere" }}>
                    {solicitante.nombre}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {solicitante.tipo === "NATURAL" ? "Persona natural" : "Persona jurídica"} · {solicitante.documento}
                  </Typography>
                </Box>
              </Stack>
              <Button variant="outlined" onClick={() => setCambiarSolicitante(true)} sx={{ flexShrink: 0 }}>
                Cambiar persona
              </Button>
            </Stack>
          </Paper>
        ) : (
          <>
            <PersonaCatalogoPicker compact onSeleccionar={(persona) => { onSolicitanteChange(persona); setCambiarSolicitante(false); }} />
            {solicitante ? <Button size="small" onClick={() => setCambiarSolicitante(false)}>Cancelar cambio</Button> : null}
            <Typography variant="caption" color="text.secondary">Busque primero por CI o NIT. Si no existe, registre la persona desde aquí.</Typography>
          </>
        )}
      </Paper>
      <TextField fullWidth multiline minRows={3} label="Observaciones (opcional)" value={observaciones} onChange={(event) => onObservacionesChange(event.target.value)} helperText="Agregue información útil para la atención." sx={{ mt: 2.5 }} />
    </Paper>
  );
}
