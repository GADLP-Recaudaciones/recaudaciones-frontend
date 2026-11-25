"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Alert, Box, Button, CircularProgress, Paper, Stack, Typography } from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import { useAtencionTributariaWizard } from "../hooks/useAtencionTributariaWizard";
import type { SubtipoTramiteAtencion } from "../tipos-api";
import type { PersonaSeleccionada } from "./PersonaCatalogoPicker";
import { PASOS_ATENCION } from "../tipos";
import { BienTransmisionStep } from "./steps/BienTransmisionStep";
import { DocumentosStep } from "./steps/DocumentosStep";
import { PagoStep } from "./steps/PagoStep";
import { ParticipantesStep, type GrupoRol, type ParticipanteAtencion } from "./steps/ParticipantesStep";
import { PasoPendiente } from "./steps/PasoPendiente";
import { SolicitudPersonaStep } from "./steps/SolicitudPersonaStep";
import { ValoracionStep } from "./steps/ValoracionStep";
import { guardarPasoTransmisionAction, obtenerTransmisionAction } from "../../transmision/acciones";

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
      />
    );
    case "bien": return <BienTransmisionStep />;
    case "participantes": return <ParticipantesStep participantes={participantes} onChange={onParticipantesChange} />;
    case "documentos": return <DocumentosStep />;
    case "valoracion": return <ValoracionStep />;
    case "pago": return <PagoStep />;
    default:
      return <PasoPendiente titulo={PASOS_ATENCION.find((item) => item.id === idPaso)?.titulo ?? "Paso pendiente"} />;
  }
}

/** Orquesta navegación y presentación de los pasos de atención tributaria. */
export function AtencionTributariaWizard({
  transmisionIdInicial,
}: {
  transmisionIdInicial?: string;
}) {
  const wizard = useAtencionTributariaWizard();
  const [transmisionId] = useState(transmisionIdInicial ?? "");
  const [cargandoTransmision, setCargandoTransmision] = useState(Boolean(transmisionIdInicial));
  const [guardandoProgreso, setGuardandoProgreso] = useState(false);
  const [errorProgreso, setErrorProgreso] = useState("");
  const [solicitante, setSolicitante] = useState<PersonaSeleccionada | null>(null);
  const [tipoTramiteId, setTipoTramiteId] = useState("");
  const [subtipoTramiteId, setSubtipoTramiteId] = useState("");
  const [subtiposTramite, setSubtiposTramite] = useState<SubtipoTramiteAtencion[]>([]);
  const [participantes, setParticipantes] = useState<Record<GrupoRol, ParticipanteAtencion[]>>({
    ENAJENANTE: [],
    ADQUIRIENTE: [],
  });
  const { indice, paso, pasos, irA } = wizard;

  useEffect(() => {
    if (!transmisionId) return;

    let vigente = true;
    void obtenerTransmisionAction(transmisionId).then((resultado) => {
      if (!vigente) return;
      if (!resultado.ok) {
        setErrorProgreso(resultado.mensaje);
        setCargandoTransmision(false);
        return;
      }
      const pasoGuardado = pasos.findIndex(
        (item) => item.id.toUpperCase() === resultado.transmision.paso_actual,
      );
      if (pasoGuardado >= 0) irA(pasoGuardado);
      setErrorProgreso("");
      setCargandoTransmision(false);
    }).catch(() => {
      if (!vigente) return;
      setErrorProgreso("No se pudo recuperar el avance de la transmisión.");
      setCargandoTransmision(false);
    });
    return () => { vigente = false; };
  }, [irA, pasos, transmisionId]);

  async function navegarA(indiceDestino: number) {
    if (indiceDestino < 0 || indiceDestino >= pasos.length || indiceDestino === indice) return;
    if (transmisionId) {
      setGuardandoProgreso(true);
      setErrorProgreso("");
      const resultado = await guardarPasoTransmisionAction(
        transmisionId,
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
              disabled={itemIndex > indice || cargandoTransmision || guardandoProgreso}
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
        {errorProgreso ? <Alert severity="error" sx={{ mb: 1.5 }}>{errorProgreso}</Alert> : null}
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
        )}

        <Paper variant="outlined" sx={{ mt: 1.5, p: 1, borderRadius: 2 }}>
          <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", gap: 1 }}>
              <Button size="small" disabled={wizard.esPrimero || guardandoProgreso || cargandoTransmision} onClick={() => void navegarA(indice - 1)}>← Paso anterior</Button>
            <Typography variant="caption" color="text.secondary" sx={{ display: { xs: "none", sm: "block" } }}>
              {indice < 2 ? "Complete los datos para continuar." : "Paso aún no disponible"}
            </Typography>
              <Button size="small" variant="contained" disabled={wizard.esUltimo || guardandoProgreso || cargandoTransmision} onClick={() => void navegarA(indice + 1)}>{guardandoProgreso ? "Guardando…" : "Siguiente paso →"}</Button>
          </Stack>
        </Paper>
      </Box>
    </Box>
  );
}
