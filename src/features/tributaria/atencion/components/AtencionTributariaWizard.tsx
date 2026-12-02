"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Alert, Box, Button, CircularProgress, Paper, Stack, Typography } from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import { useAtencionTributariaWizard } from "../hooks/useAtencionTributariaWizard";
import { useToastError } from "../hooks/useToastError";
import type { SubtipoTramiteAtencion } from "../tipos-api";
import type { PersonaSeleccionada } from "./PersonaCatalogoPicker";
import { PASOS_ATENCION } from "../tipos";
import { BienTransmisionStep } from "./steps/BienTransmisionStep";
import { DocumentosStep } from "./steps/DocumentosStep";
import { PagoStep } from "./steps/PagoStep";
import { ParticipantesStep, type GrupoRol, type ParticipanteAtencion } from "./steps/ParticipantesStep";
import { PasoPendiente } from "./steps/PasoPendiente";
import { FinalizacionStep } from "./steps/FinalizacionStep";
import { SolicitudPersonaStep } from "./steps/SolicitudPersonaStep";
import { ValoracionStep } from "./steps/ValoracionStep";
import { guardarPasoTransmisionAction, obtenerTransmisionAction } from "../../transmision/acciones";
import {
  iniciarAtencionTributariaAction,
  listarRequisitosAtencionAction,
  obtenerCalculoVigenteTributarioAction,
  obtenerPagoTributarioAction,
} from "../acciones-wizard";

function fechaHoyLocal(): string {
  const ahora = new Date();
  return `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, "0")}-${String(ahora.getDate()).padStart(2, "0")}`;
}

function contenidoDelPaso(
  idPaso: string,
  solicitante: PersonaSeleccionada | null,
  onSolicitanteChange: (persona: PersonaSeleccionada | null) => void,
  tipoTramiteId: string,
  onTipoTramiteChange: (id: string) => void,
  subtipoTramiteId: string,
  onSubtipoTramiteChange: (id: string) => void,
  subtiposTramite: SubtipoTramiteAtencion[],
  onSubtiposTramiteChange: (opciones: SubtipoTramiteAtencion[]) => void,
  participantes: Record<GrupoRol, ParticipanteAtencion[]>,
  onParticipantesChange: (personas: Record<GrupoRol, ParticipanteAtencion[]>) => void,
  transmisionId: string,
  fechaIngreso: string,
  onFechaIngresoChange: (fecha: string) => void,
  observaciones: string,
  onObservacionesChange: (valor: string) => void,
  onBienGuardadoChange: (guardado: boolean) => void,
  pagoConfirmado: boolean,
  onPagoConfirmado: (confirmado: boolean) => void,
  onVolverDesdePago: () => void,
  tramiteFinalizado: boolean,
  onTramiteFinalizado: () => void,
) {
  switch (idPaso) {
    case "solicitud": return (
      <SolicitudPersonaStep
        solicitante={solicitante}
        onSolicitanteChange={onSolicitanteChange}
        tipoTramiteId={tipoTramiteId}
        onTipoTramiteChange={onTipoTramiteChange}
        subtipoTramiteId={subtipoTramiteId}
        onSubtipoTramiteChange={onSubtipoTramiteChange}
        subtiposTramite={subtiposTramite}
        onSubtiposTramiteChange={onSubtiposTramiteChange}
        fechaIngreso={fechaIngreso}
        onFechaIngresoChange={onFechaIngresoChange}
        observaciones={observaciones}
        onObservacionesChange={onObservacionesChange}
      />
    );
    case "documentos": return <DocumentosStep transmisionId={transmisionId} />;
    case "participantes": return <ParticipantesStep participantes={participantes} onChange={onParticipantesChange} transmisionId={transmisionId} />;
    case "bien_servicios": return <BienTransmisionStep transmisionId={transmisionId} onGuardadoChange={onBienGuardadoChange} />;
    case "liquidacion": return <ValoracionStep transmisionId={transmisionId} />;
    case "pago": return <PagoStep transmisionId={transmisionId} onPagoConfirmado={onPagoConfirmado} onVolver={onVolverDesdePago} />;
    case "finalizacion": return (
      <FinalizacionStep
        transmisionId={transmisionId}
        pagoConfirmado={pagoConfirmado}
        finalizado={tramiteFinalizado}
        onFinalizado={onTramiteFinalizado}
      />
    );
    default:
      return <PasoPendiente titulo={PASOS_ATENCION.find((item) => item.id === idPaso)?.titulo ?? "Paso pendiente"} />;
  }
}

/** Orquesta navegación y presentación de los pasos de atención tributaria. */
export function AtencionTributariaWizard({
  transmisionIdInicial,
  iniciarNuevo = false,
}: {
  transmisionIdInicial?: string;
  iniciarNuevo?: boolean;
}) {
  const wizard = useAtencionTributariaWizard();
  const searchParams = useSearchParams();
  const modoNuevo = iniciarNuevo || searchParams.get("nuevo") === "1";
  const idDesdeUrl = searchParams.get("transmisionId")?.trim() ?? "";
  const idSolicitado = modoNuevo ? "" : idDesdeUrl || transmisionIdInicial?.trim() || "";
  const [transmisionId, setTransmisionId] = useState(idSolicitado);
  const [cargandoTransmision, setCargandoTransmision] = useState(Boolean(idSolicitado));
  const [transmisionCargada, setTransmisionCargada] = useState(false);
  const [guardandoProgreso, setGuardandoProgreso] = useState(false);
  const [validandoDocumentos, setValidandoDocumentos] = useState(false);
  const [errorProgreso, setErrorProgreso] = useState("");
  useToastError(errorProgreso);
  const [solicitante, setSolicitante] = useState<PersonaSeleccionada | null>(null);
  const [tipoTramiteId, setTipoTramiteId] = useState("");
  const [subtipoTramiteId, setSubtipoTramiteId] = useState("");
  const [fechaIngreso, setFechaIngreso] = useState(fechaHoyLocal);
  const [observaciones, setObservaciones] = useState("");
  const [guardandoSolicitud, setGuardandoSolicitud] = useState(false);
  const [bienServiciosGuardado, setBienServiciosGuardado] = useState(false);
  const [pagoConfirmado, setPagoConfirmado] = useState(false);
  const [tramiteFinalizado, setTramiteFinalizado] = useState(false);
  const [subtiposTramite, setSubtiposTramite] = useState<SubtipoTramiteAtencion[]>([]);
  const [participantes, setParticipantes] = useState<Record<GrupoRol, ParticipanteAtencion[]>>({
    ENAJENANTE: [],
    ADQUIRIENTE: [],
  });
  const { indice, paso, pasos, irA } = wizard;
  const actualizarPagoConfirmado = useCallback((confirmado: boolean) => {
    setPagoConfirmado(confirmado);
  }, []);

  useEffect(() => {
    const id = idSolicitado;
    if (!id) {
      setTransmisionId("");
      setCargandoTransmision(false);
      setTransmisionCargada(false);
      setGuardandoProgreso(false);
      setValidandoDocumentos(false);
      setGuardandoSolicitud(false);
      setErrorProgreso("");
      setSolicitante(null);
      setTipoTramiteId("");
      setSubtipoTramiteId("");
      setSubtiposTramite([]);
      setFechaIngreso(fechaHoyLocal());
      setObservaciones("");
      setBienServiciosGuardado(false);
      setPagoConfirmado(false);
      setTramiteFinalizado(false);
      setParticipantes({ ENAJENANTE: [], ADQUIRIENTE: [] });
      irA(0);
      return;
    }

    let vigente = true;
    setCargandoTransmision(true);
    setTransmisionCargada(false);
    setPagoConfirmado(false);
    void obtenerTransmisionAction(id).then((resultado) => {
      if (!vigente) return;
      if (!resultado.ok) {
        setErrorProgreso(resultado.mensaje);
        setCargandoTransmision(false);
        return;
      }
      setTransmisionId(id);
      const actual = resultado.transmision;
      if (actual.tipo_tramite_id) setTipoTramiteId(actual.tipo_tramite_id);
      setSubtipoTramiteId(actual.subtipo_tramite_id);
      if (actual.fecha_ingreso) setFechaIngreso(actual.fecha_ingreso.slice(0, 10));
      setObservaciones(actual.observaciones ?? "");
      if (actual.persona_natural_id || actual.persona_juridica_id) {
        setSolicitante({
          id: actual.persona_natural_id ?? actual.persona_juridica_id ?? "",
          tipo: actual.persona_natural_id ? "NATURAL" : "JURIDICA",
          documento: actual.persona_documento ?? "",
          nombre: actual.persona_nombre ?? "Persona seleccionada",
        });
      }
      const normalizarPaso = (valor: string | null | undefined) =>
        valor?.trim().toUpperCase().replace(/[\s-]+/g, "_") ?? "";
      const estadoGuardado = normalizarPaso(actual.estado_tramite);
      const pasoGuardado = estadoGuardado === "FINALIZADO"
        ? pasos.findIndex((item) => item.id === "finalizacion")
        : pasos.findIndex((item) => item.id.toUpperCase() === estadoGuardado);
      setTramiteFinalizado(estadoGuardado === "FINALIZADO");
      if (["FINALIZACION", "FINALIZADO"].includes(estadoGuardado)) {
        void obtenerPagoTributarioAction(actual.tramite_id).then((resultadoPago) => {
          if (vigente && resultadoPago.ok) {
            setPagoConfirmado(resultadoPago.pago?.estado_pago === "PAGADO");
          }
        });
      }
      if (pasoGuardado >= 0) {
        irA(pasoGuardado);
        setErrorProgreso("");
      } else {
        setErrorProgreso("No se reconoce el paso guardado de esta transmisión. Se abrió desde el primer paso para evitar perder información.");
      }
      setTransmisionCargada(true);
      setCargandoTransmision(false);
    }).catch(() => {
      if (!vigente) return;
      setErrorProgreso("No se pudo recuperar el avance de la transmisión.");
      setCargandoTransmision(false);
    });
    return () => { vigente = false; };
  }, [idSolicitado, irA, pasos]);

  async function navegarA(indiceDestino: number) {
    if (indiceDestino < 0 || indiceDestino >= pasos.length || indiceDestino === indice) return;
    let idAtencion = transmisionId;
    if (indice === 0 && indiceDestino === 1 && !idAtencion) {
      if (!tipoTramiteId || !subtipoTramiteId || !solicitante || !fechaIngreso) {
        setErrorProgreso("Seleccione el tipo y subtipo, registre la fecha y elija una persona para iniciar la atención.");
        return;
      }
      setGuardandoSolicitud(true);
      setErrorProgreso("");
      const inicio = await iniciarAtencionTributariaAction({
        tipo_tramite_id: tipoTramiteId,
        subtipo_tramite_id: subtipoTramiteId,
        ...(solicitante.tipo === "NATURAL" ? { persona_natural_id: solicitante.id } : { persona_juridica_id: solicitante.id }),
        fecha_ingreso: fechaIngreso,
        observaciones: observaciones.trim() || undefined,
      });
      setGuardandoSolicitud(false);
      if (!inicio.ok) {
        setErrorProgreso(inicio.mensaje);
        return;
      }
      idAtencion = inicio.atencion.transmision_id;
      setTransmisionId(idAtencion);
    }
    if (indice === 1 && indiceDestino > indice && idAtencion) {
      setErrorProgreso("");
      setValidandoDocumentos(true);
      let resultadoDocumentos: Awaited<
        ReturnType<typeof listarRequisitosAtencionAction>
      >;
      try {
        resultadoDocumentos = await listarRequisitosAtencionAction(idAtencion);
      } catch {
        setValidandoDocumentos(false);
        setErrorProgreso("No se pudieron verificar los documentos. Intente nuevamente.");
        return;
      }
      setValidandoDocumentos(false);
      if (!resultadoDocumentos.ok) {
        setErrorProgreso(resultadoDocumentos.mensaje);
        return;
      }
      const pendientes = resultadoDocumentos.requisitos.filter(
        (requisito) => requisito.estado_revision !== "VERIFICADO",
      );
      if (pendientes.length > 0) {
        setErrorProgreso(
          `Verifique todos los requisitos antes de continuar. Faltan ${pendientes.length}.`,
        );
        return;
      }
    }
    if (indice === 3 && indiceDestino > indice && !bienServiciosGuardado) {
      setErrorProgreso("Guarde el bien y los datos de la transmisión antes de continuar.");
      return;
    }
    if (indice === 4 && indiceDestino > indice && idAtencion) {
      const resultadoCalculo = await obtenerCalculoVigenteTributarioAction(idAtencion);
      if (!resultadoCalculo.ok || !resultadoCalculo.calculo) {
        setErrorProgreso(resultadoCalculo.ok ? "Calcule la liquidación antes de continuar al pago." : resultadoCalculo.mensaje);
        return;
      }
      if (resultadoCalculo.calculo.puede_pagar === false || !resultadoCalculo.calculo.vigente) {
        setErrorProgreso("El plazo venció y los recargos están pendientes. El pago no se habilitará hasta completar esos importes.");
        return;
      }
    }
    if (indice === 5 && indiceDestino > indice && !pagoConfirmado) {
      setErrorProgreso("Registre y confirme el pago antes de continuar a la finalización.");
      return;
    }
    if (idAtencion) {
      setGuardandoProgreso(true);
      setErrorProgreso("");
      const resultado = await guardarPasoTransmisionAction(
        idAtencion,
        pasos[indiceDestino].id.toUpperCase(),
      );
      setGuardandoProgreso(false);
      if (!resultado.ok) {
        setErrorProgreso(resultado.mensaje);
        return;
      }
    }
    irA(indiceDestino);
  }

  return (
    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "230px minmax(0, 1fr)" }, gap: 2 }}>
      <Paper variant="outlined" sx={{ p: 1.5, alignSelf: "start", borderRadius: 2 }}>
        <Typography sx={{ mb: 1, px: 0.5, fontWeight: 700 }}>Pasos de esta atención</Typography>
        <Stack spacing={0.25}>
          {pasos.map((item, itemIndex) => (
            <Button
              key={item.id}
              onClick={() => void navegarA(itemIndex)}
              disabled={tramiteFinalizado || itemIndex > indice || cargandoTransmision || guardandoProgreso || validandoDocumentos}
              startIcon={itemIndex < indice ? <CheckCircleOutlineIcon color="success" /> : undefined}
              variant={itemIndex === indice ? "contained" : "text"}
              color={itemIndex === indice ? "primary" : "inherit"}
              sx={{ justifyContent: "flex-start", textAlign: "left", minHeight: 38, px: 1, textTransform: "none" }}
            >
              {itemIndex >= indice ? <Box component="span" sx={{ width: 18, mr: 0.25, fontSize: 12 }}>{itemIndex + 1}</Box> : null}
              {item.titulo}
            </Button>
          ))}
        </Stack>
        <Button component={Link} href="/tributaria/transmision" size="small" sx={{ mt: 1.5 }}>Ver transmisiones</Button>
      </Paper>

      <Box sx={{ minWidth: 0 }}>
        {!transmisionId && !cargandoTransmision ? (
          <Alert severity="info" sx={{ mb: 1.5 }}>
            Para reanudar un avance guardado, abra una transmisión desde el listado y seleccione «Continuar».
            <Button component={Link} href="/tributaria/transmision" size="small" sx={{ ml: 1 }}>
              Ver transmisiones
            </Button>
          </Alert>
        ) : null}
        {cargandoTransmision ? <Alert icon={<CircularProgress size={18} />} severity="info" sx={{ mb: 1.5 }}>Recuperando el paso guardado…</Alert> : null}
        {!cargandoTransmision && (!idSolicitado || transmisionCargada) ? <>
        <Typography variant="overline" color="primary.main" sx={{ fontWeight: 800 }}>PASO {indice + 1} DE {pasos.length}</Typography>
        <Typography variant="h5" sx={{ mb: 0.25, fontWeight: 750 }}>{paso.titulo}</Typography>
        <Typography color="text.secondary" sx={{ mb: 1.5 }}>{paso.descripcion}</Typography>

        {contenidoDelPaso(
          paso.id,
          solicitante,
          setSolicitante,
          tipoTramiteId,
          setTipoTramiteId,
          subtipoTramiteId,
          setSubtipoTramiteId,
          subtiposTramite,
          setSubtiposTramite,
          participantes,
          setParticipantes,
          transmisionId,
          fechaIngreso,
          setFechaIngreso,
          observaciones,
          setObservaciones,
          setBienServiciosGuardado,
          pagoConfirmado,
          actualizarPagoConfirmado,
          () => void navegarA(indice - 1),
          tramiteFinalizado,
          () => setTramiteFinalizado(true),
        )}

        <Paper variant="outlined" sx={{ mt: 1.5, p: 1, borderRadius: 2 }}>
          <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", gap: 1 }}>
              <Button size="small" disabled={tramiteFinalizado || wizard.esPrimero || guardandoProgreso || cargandoTransmision || validandoDocumentos} onClick={() => void navegarA(indice - 1)}>← Paso anterior</Button>
            <Typography variant="caption" color="text.secondary" sx={{ display: { xs: "none", sm: "block" } }}>
              {indice === 0 ? "Complete la solicitud para continuar." : "Guarde o complete este paso para avanzar."}
            </Typography>
              <Button size="small" variant="contained" disabled={wizard.esUltimo || guardandoProgreso || guardandoSolicitud || cargandoTransmision || validandoDocumentos} onClick={() => void navegarA(indice + 1)}>{guardandoSolicitud ? "Registrando…" : validandoDocumentos ? "Verificando documentos…" : guardandoProgreso ? "Guardando…" : "Siguiente paso →"}</Button>
          </Stack>
        </Paper>
        </> : null}
      </Box>
    </Box>
  );
}
