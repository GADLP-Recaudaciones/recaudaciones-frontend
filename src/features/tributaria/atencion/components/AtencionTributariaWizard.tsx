"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Stack,
  Step,
  StepLabel,
  Stepper,
  Typography,
} from "@mui/material";
import ArrowBackOutlinedIcon from "@mui/icons-material/ArrowBackOutlined";
import ArrowForwardOutlinedIcon from "@mui/icons-material/ArrowForwardOutlined";
import { useAtencionTributariaWizard } from "../hooks/useAtencionTributariaWizard";
import { useToastError } from "../hooks/useToastError";
import type { SubtipoTramiteAtencion } from "../tipos-api";
import type { PersonaSeleccionada } from "./PersonaCatalogoPicker";
import { PASOS_ATENCION } from "../tipos";
import { BienTransmisionStep } from "./steps/BienTransmisionStep";
import { DocumentosStep } from "./steps/DocumentosStep";
import { PagoStep } from "./steps/PagoStep";
import {
  ParticipantesStep,
  type GrupoRol,
  type ParticipanteAtencion,
} from "./steps/ParticipantesStep";
import { PasoPendiente } from "./steps/PasoPendiente";
import { FinalizacionStep } from "./steps/FinalizacionStep";
import { SolicitudPersonaStep } from "./steps/SolicitudPersonaStep";
import { ValoracionStep } from "./steps/ValoracionStep";
import {
  guardarPasoTransmisionActionTR,
  iniciarAtencionTributariaActionTR,
  listarRequisitosAtencionActionTR,
  obtenerCalculoVigenteTributarioActionTR,
  obtenerPagoTributarioActionTR,
} from "../acciones-tributaria";
import { obtenerTransmisionAction } from "../../transmision/acciones";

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
  onParticipantesChange: (
    personas: Record<GrupoRol, ParticipanteAtencion[]>,
  ) => void,
  onParticipantesValidosChange: (valido: boolean) => void,
  transmisionId: string,
  fechaIngreso: string,
  onFechaIngresoChange: (fecha: string) => void,
  observaciones: string,
  onObservacionesChange: (valor: string) => void,
  onBienGuardadoChange: (guardado: boolean) => void,
  pagoConfirmado: boolean,
  onPagoConfirmado: (confirmado: boolean) => void,
  onPagoRegistradoChange: (registrado: boolean) => void,
  onVolverDesdePago: () => void,
  tramiteFinalizado: boolean,
  onTramiteFinalizado: () => void,
  tramiteExento: boolean,
  onTramiteExento: () => void,
) {
  switch (idPaso) {
    case "solicitud":
      return (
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
    case "documentos":
      return <DocumentosStep transmisionId={transmisionId} />;
    case "participantes":
      return (
        <ParticipantesStep
          participantes={participantes}
          onChange={onParticipantesChange}
          transmisionId={transmisionId}
          onValidChange={onParticipantesValidosChange}
        />
      );
    case "bien_servicios":
      return (
        <BienTransmisionStep
          transmisionId={transmisionId}
          onGuardadoChange={onBienGuardadoChange}
        />
      );
    case "liquidacion":
      return (
        <ValoracionStep
          transmisionId={transmisionId}
          onExencionFinalizada={onTramiteExento}
        />
      );
    case "pago":
      return (
        <PagoStep
          transmisionId={transmisionId}
          onPagoConfirmado={onPagoConfirmado}
          onPagoRegistradoChange={onPagoRegistradoChange}
          onVolver={onVolverDesdePago}
        />
      );
    case "finalizacion":
      return (
        <FinalizacionStep
          transmisionId={transmisionId}
          pagoConfirmado={pagoConfirmado}
          exenta={tramiteExento}
          finalizado={tramiteFinalizado}
          onFinalizado={onTramiteFinalizado}
        />
      );
    default:
      return (
        <PasoPendiente
          titulo={
            PASOS_ATENCION.find((item) => item.id === idPaso)?.titulo ??
            "Paso pendiente"
          }
        />
      );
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
  const idSolicitado = modoNuevo
    ? ""
    : idDesdeUrl || transmisionIdInicial?.trim() || "";
  const [transmisionId, setTransmisionId] = useState(idSolicitado);
  const [cargandoTransmision, setCargandoTransmision] = useState(
    Boolean(idSolicitado),
  );
  const [transmisionCargada, setTransmisionCargada] = useState(false);
  const [guardandoProgreso, setGuardandoProgreso] = useState(false);
  const [validandoDocumentos, setValidandoDocumentos] = useState(false);
  const [errorProgreso, setErrorProgreso] = useState("");
  useToastError(errorProgreso);
  const [solicitante, setSolicitante] = useState<PersonaSeleccionada | null>(
    null,
  );
  const [tipoTramiteId, setTipoTramiteId] = useState("");
  const [subtipoTramiteId, setSubtipoTramiteId] = useState("");
  const [fechaIngreso, setFechaIngreso] = useState(fechaHoyLocal);
  const [observaciones, setObservaciones] = useState("");
  const [guardandoSolicitud, setGuardandoSolicitud] = useState(false);
  const [bienServiciosGuardado, setBienServiciosGuardado] = useState(false);
  const [pagoConfirmado, setPagoConfirmado] = useState(false);
  const [pagoRegistrado, setPagoRegistrado] = useState(false);
  const [tramiteFinalizado, setTramiteFinalizado] = useState(false);
  const [tramiteExento, setTramiteExento] = useState(false);
  const [subtiposTramite, setSubtiposTramite] = useState<
    SubtipoTramiteAtencion[]
  >([]);
  const [participantes, setParticipantes] = useState<
    Record<GrupoRol, ParticipanteAtencion[]>
  >({
    ENAJENANTE: [],
    ADQUIRIENTE: [],
  });
  const [participantesValidos, setParticipantesValidos] = useState(false);
  const { indice, paso, pasos, irA } = wizard;
  const actualizarPagoConfirmado = useCallback((confirmado: boolean) => {
    setPagoConfirmado(confirmado);
  }, []);

  function reportarError(mensaje: string) {
    setErrorProgreso("");
    window.setTimeout(() => setErrorProgreso(mensaje), 0);
  }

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
      setPagoRegistrado(false);
      setTramiteFinalizado(false);
      setTramiteExento(false);
      setParticipantes({ ENAJENANTE: [], ADQUIRIENTE: [] });
      setParticipantesValidos(false);
      irA(0);
      return;
    }

    let vigente = true;
    setCargandoTransmision(true);
    setTransmisionCargada(false);
    setPagoConfirmado(false);
    setTramiteExento(false);
    void obtenerTransmisionAction(id)
      .then(async (resultado) => {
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
        if (actual.fecha_ingreso)
          setFechaIngreso(actual.fecha_ingreso.slice(0, 10));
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
          valor
            ?.trim()
            .toUpperCase()
            .replace(/[\s-]+/g, "_") ?? "";
        const estadoGuardado = normalizarPaso(actual.estado_tramite);
        let pasoGuardado =
          estadoGuardado === "FINALIZADO"
            ? pasos.findIndex((item) => item.id === "finalizacion")
            : pasos.findIndex(
                (item) => item.id.toUpperCase() === estadoGuardado,
              );
        setTramiteFinalizado(estadoGuardado === "FINALIZADO");
        const [resultadoCalculo, resultadoPago] = await Promise.all([
          obtenerCalculoVigenteTributarioActionTR(id),
          obtenerPagoTributarioActionTR(actual.tramite_id),
        ]);
        if (!vigente) return;
        if (!resultadoPago.ok) {
          setErrorProgreso(resultadoPago.mensaje);
          setCargandoTransmision(false);
          return;
        }
        const pagado = resultadoPago.pago?.estado_pago === "PAGADO";
        const exento =
          resultadoCalculo.ok &&
          resultadoCalculo.calculo?.parametros_aplicados?.es_exencion === true;
        setPagoConfirmado(pagado);
        setTramiteExento(exento);
        if (pagado || exento) {
          pasoGuardado = pasos.findIndex((item) => item.id === "finalizacion");
        }
        if (pasoGuardado >= 0) {
          irA(pasoGuardado);
          setErrorProgreso("");
        } else {
          setErrorProgreso(
            "No se reconoce el paso guardado de esta transmisión. Se abrió desde el primer paso para evitar perder información.",
          );
        }
        setTransmisionCargada(true);
        setCargandoTransmision(false);
      })
      .catch(() => {
        if (!vigente) return;
        setErrorProgreso("No se pudo recuperar el avance de la transmisión.");
        setCargandoTransmision(false);
      });
    return () => {
      vigente = false;
    };
  }, [idSolicitado, irA, pasos]);

  async function navegarA(indiceDestino: number) {
    setErrorProgreso("");
    if (
      indiceDestino < indice &&
      (pagoConfirmado || tramiteExento || tramiteFinalizado)
    ) {
      setErrorProgreso(
        "El trámite ya está cerrado para edición. Continúe a la finalización.",
      );
      return;
    }
    if (
      indiceDestino < 0 ||
      indiceDestino >= pasos.length ||
      indiceDestino === indice
    )
      return;

    if (pagoRegistrado && indiceDestino < indice) return;

    // Validación del paso de participantes: debe haber al menos una persona
    // en cada grupo para poder avanzar.
    if (
      paso.id === "participantes" &&
      indiceDestino > indice &&
      (!participantes.ENAJENANTE.length || !participantes.ADQUIRIENTE.length)
    ) {
      reportarError(
        "Debe agregar al menos una persona en Personas que transmiten y al menos una en Personas que reciben.",
      );
      return;
    }

    let idAtencion = transmisionId;
    if (indice === 0 && indiceDestino === 1 && !idAtencion) {
      if (
        !tipoTramiteId ||
        !subtipoTramiteId ||
        !solicitante ||
        !fechaIngreso
      ) {
        reportarError(
          "Seleccione el tipo y subtipo, registre la fecha y elija una persona para iniciar la atención.",
        );
        return;
      }
      setGuardandoSolicitud(true);
      setErrorProgreso("");
      const inicio = await iniciarAtencionTributariaActionTR({
        tipo_tramite_id: tipoTramiteId,
        subtipo_tramite_id: subtipoTramiteId,
        ...(solicitante.tipo === "NATURAL"
          ? { persona_natural_id: solicitante.id }
          : { persona_juridica_id: solicitante.id }),
        fecha_ingreso: fechaIngreso,
        observaciones: observaciones.trim() || undefined,
      });
      setGuardandoSolicitud(false);
      if (!inicio.ok) {
        reportarError(inicio.mensaje);
        return;
      }
      idAtencion = inicio.atencion.transmision_id;
      setTransmisionId(idAtencion);
    }
    if (indice === 1 && indiceDestino > indice && idAtencion) {
      setErrorProgreso("");
      setValidandoDocumentos(true);
      let resultadoDocumentos: Awaited<
        ReturnType<typeof listarRequisitosAtencionActionTR>
      >;
      try {
        resultadoDocumentos =
          await listarRequisitosAtencionActionTR(idAtencion);
      } catch {
        setValidandoDocumentos(false);
        reportarError(
          "No se pudieron verificar los documentos. Intente nuevamente.",
        );
        return;
      }
      setValidandoDocumentos(false);
      if (!resultadoDocumentos.ok) {
        reportarError(resultadoDocumentos.mensaje);
        return;
      }
      if (resultadoDocumentos.requisitos.length === 0) {
        reportarError(
          "El tipo de trámite tributario no tiene requisitos configurados. Solicite que se configure al menos uno antes de continuar.",
        );
        return;
      }
      const pendientes = resultadoDocumentos.requisitos.filter(
        (requisito) => requisito.estado_revision !== "VERIFICADO",
      );
      if (pendientes.length > 0) {
        reportarError(
          `Verifique todos los requisitos antes de continuar. Faltan ${pendientes.length}.`,
        );
        return;
      }
    }
    if (indice === 3 && indiceDestino > indice && !bienServiciosGuardado) {
      reportarError(
        "Guarde el bien y los datos de la transmisión antes de continuar.",
      );
      return;
    }
    if (indice === 4 && indiceDestino > indice && idAtencion) {
      const resultadoCalculo =
        await obtenerCalculoVigenteTributarioActionTR(idAtencion);
      if (!resultadoCalculo.ok || !resultadoCalculo.calculo) {
        reportarError(
          resultadoCalculo.ok
            ? "Calcule la liquidación antes de continuar al pago."
            : resultadoCalculo.mensaje,
        );
        return;
      }
      if (
        resultadoCalculo.calculo.puede_pagar === false ||
        !resultadoCalculo.calculo.vigente
      ) {
        reportarError(
          "El plazo venció y los recargos están pendientes. El pago no se habilitará hasta completar esos importes.",
        );
        return;
      }
    }
    if (indice === 5 && indiceDestino > indice && !pagoConfirmado) {
      reportarError(
        "Registre y confirme el pago antes de continuar a la finalización.",
      );
      return;
    }
    // Solo guardamos el progreso en el backend si estamos AVANZANDO.
    // Si estamos retrocediendo (indiceDestino < indice), no guardamos
    // porque el backend no permite retroceder el estado del trámite.
    if (idAtencion && indiceDestino > indice) {
      setGuardandoProgreso(true);
      setErrorProgreso("");
      const resultado = await guardarPasoTransmisionActionTR(
        idAtencion,
        pasos[indiceDestino].id.toUpperCase(),
      );
      setGuardandoProgreso(false);
      if (!resultado.ok) {
        reportarError(resultado.mensaje);
        return;
      }
    }
    irA(indiceDestino);
  }

  const ocupado =
    cargandoTransmision || guardandoProgreso || validandoDocumentos;
  const esPrimero = wizard.esPrimero;
  const esUltimo = wizard.esUltimo;

  return (
    <Box sx={{ width: "100%", minWidth: 0, px: 0, py: 1 }}>
      {/* Stepper horizontal: se mantiene */}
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
          activeStep={indice}
          alternativeLabel
          sx={{ minWidth: { xs: 520, sm: "auto" } }}
        >
          {pasos.map((item) => (
            <Step key={item.id} completed={pasos.indexOf(item) < indice}>
              <StepLabel>{item.titulo}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </Paper>

      {/* Alert para reanudar */}
      {!transmisionId && !cargandoTransmision ? (
        <Alert
          severity="info"
          sx={{ mb: 2 }}
          action={
            <Button
              component={Link}
              href="/tributaria/transmision"
              size="small"
              color="inherit"
              sx={{ textTransform: "none" }}
            >
              Ver transmisiones
            </Button>
          }
        >
          Para reanudar un avance guardado, abra una transmisión desde el
          listado y seleccione «Continuar».
        </Alert>
      ) : null}

      {cargandoTransmision ? (
        <Paper
          variant="outlined"
          sx={{
            p: 4,
            borderRadius: 2,
            display: "flex",
            justifyContent: "center",
            mb: 2,
          }}
        >
          <CircularProgress size={28} />
        </Paper>
      ) : null}

      {!cargandoTransmision && (!idSolicitado || transmisionCargada) ? (
        <Stack spacing={2}>
          {/* Contenido del paso (sin header PASO X DE N) */}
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
            setParticipantesValidos,
            transmisionId,
            fechaIngreso,
            setFechaIngreso,
            observaciones,
            setObservaciones,
            setBienServiciosGuardado,
            pagoConfirmado,
            actualizarPagoConfirmado,
            setPagoRegistrado,
            () => void navegarA(indice - 1),
            tramiteFinalizado,
            () => setTramiteFinalizado(true),
            tramiteExento,
            () => {
              setTramiteExento(true);
              setTramiteFinalizado(true);
              irA(pasos.findIndex((item) => item.id === "finalizacion"));
            },
          )}

          {/* Footer de navegación */}
          <Paper
            variant="outlined"
            elevation={0}
            sx={{
              p: 1.25,
              borderRadius: 2,
              position: { xs: "sticky", md: "static" },
              bottom: { xs: 0, md: "auto" },
              bgcolor: "background.paper",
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
              <Button
                size="small"
                color="inherit"
                disabled={
                  tramiteFinalizado ||
                  tramiteExento ||
                  pagoConfirmado ||
                  esPrimero ||
                  ocupado
                }
                onClick={() => void navegarA(indice - 1)}
                startIcon={<ArrowBackOutlinedIcon />}
                sx={{
                  textTransform: "none",
                  width: { xs: "100%", sm: "auto" },
                }}
              >
                Paso anterior
              </Button>

              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: { xs: "none", sm: "block" } }}
              >
                {tramiteFinalizado
                  ? "Trámite finalizado. Puede ir al listado de transmisiones."
                  : indice === 0
                    ? "Complete la solicitud para continuar."
                    : paso.id === "participantes" && !participantesValidos
                      ? "Debe agregar al menos una persona en cada grupo para continuar."
                      : "Guarde o complete este paso para avanzar."}
              </Typography>

              {tramiteFinalizado ? (
                <Button
                  component={Link}
                  href="/tributaria/transmision"
                  size="small"
                  variant="contained"
                  endIcon={<ArrowForwardOutlinedIcon />}
                  sx={{
                    textTransform: "none",
                    fontWeight: 700,
                    width: { xs: "100%", sm: "auto" },
                  }}
                >
                  Ir a transmisiones
                </Button>
              ) : (
                <Button
                  size="small"
                  variant="contained"
                  disabled={
                    esUltimo ||
                    ocupado ||
                    guardandoSolicitud ||
                    (paso.id === "participantes" && !participantesValidos)
                  }
                  onClick={() => void navegarA(indice + 1)}
                  endIcon={
                    guardandoSolicitud ||
                    validandoDocumentos ||
                    guardandoProgreso ? (
                      <CircularProgress size={14} color="inherit" />
                    ) : (
                      <ArrowForwardOutlinedIcon />
                    )
                  }
                  sx={{
                    textTransform: "none",
                    fontWeight: 700,
                    width: { xs: "100%", sm: "auto" },
                  }}
                >
                  {guardandoSolicitud
                    ? "Registrando…"
                    : validandoDocumentos
                      ? "Verificando documentos…"
                      : guardandoProgreso
                        ? "Guardando…"
                        : "Siguiente paso"}
                </Button>
              )}
            </Stack>
          </Paper>
        </Stack>
      ) : null}
    </Box>
  );
}
