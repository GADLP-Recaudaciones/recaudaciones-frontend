"use client";

import { useState } from "react";
import Link from "next/link";
import { Box, Button, Paper, Stack, Typography } from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import { PASOS_ATENCION } from "../tipos";
import { BienTransmisionStep } from "./steps/BienTransmisionStep";
import { DocumentosStep } from "./steps/DocumentosStep";
import { PagoStep } from "./steps/PagoStep";
import { ParticipantesStep } from "./steps/ParticipantesStep";
import { PasoPendiente } from "./steps/PasoPendiente";
import { SolicitudPersonaStep } from "./steps/SolicitudPersonaStep";
import { ValoracionStep } from "./steps/ValoracionStep";

function contenidoDelPaso(paso: number) {
  switch (paso) {
    case 0: return <SolicitudPersonaStep />;
    case 1: return <BienTransmisionStep />;
    case 2: return <ParticipantesStep />;
    case 3: return <DocumentosStep />;
    case 4: return <ValoracionStep />;
    case 5: return <PagoStep />;
    default: return <PasoPendiente titulo={PASOS_ATENCION[paso]} />;
  }
}

/** Orquesta navegación y presentación de los pasos de atención tributaria. */
export function AtencionTributariaWizard() {
  const [paso, setPaso] = useState(0);

  return (
    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "230px minmax(0, 1fr)" }, gap: 2 }}>
      <Paper variant="outlined" sx={{ p: 1.5, alignSelf: "start", borderRadius: 2 }}>
        <Typography sx={{ mb: 1, px: 0.5, fontWeight: 700 }}>Pasos de esta atención</Typography>
        <Stack spacing={0.25}>
          {PASOS_ATENCION.map((titulo, indice) => (
            <Button
              key={titulo}
              onClick={() => setPaso(indice)}
              startIcon={indice < paso ? <CheckCircleOutlineIcon color="success" /> : undefined}
              variant={indice === paso ? "contained" : "text"}
              color={indice === paso ? "primary" : "inherit"}
              sx={{ justifyContent: "flex-start", textAlign: "left", minHeight: 38, px: 1, textTransform: "none" }}
            >
              {indice >= paso ? <Box component="span" sx={{ width: 18, mr: 0.25, fontSize: 12 }}>{indice + 1}</Box> : null}
              {titulo}
            </Button>
          ))}
        </Stack>
        <Button component={Link} href="/tributaria/transmision" size="small" sx={{ mt: 1.5 }}>Ver transmisiones</Button>
      </Paper>

      <Box sx={{ minWidth: 0 }}>
        <Typography variant="overline" color="primary.main" sx={{ fontWeight: 800 }}>PASO {paso + 1} DE {PASOS_ATENCION.length}</Typography>
        <Typography variant="h5" sx={{ mb: 0.25, fontWeight: 750 }}>{PASOS_ATENCION[paso]}</Typography>
        <Typography color="text.secondary" sx={{ mb: 1.5 }}>
          {paso === 1 ? "Registre el bien y los datos del hecho generador." : "Complete la información de la atención tributaria."}
        </Typography>

        {contenidoDelPaso(paso)}

        <Paper variant="outlined" sx={{ mt: 1.5, p: 1, borderRadius: 2 }}>
          <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", gap: 1 }}>
            <Button size="small" disabled={paso === 0} onClick={() => setPaso((actual) => actual - 1)}>← Paso anterior</Button>
            <Typography variant="caption" color="text.secondary" sx={{ display: { xs: "none", sm: "block" } }}>
              {paso < 2 ? "Complete los datos para continuar." : "Paso aún no disponible"}
            </Typography>
            <Button size="small" variant="contained" onClick={() => setPaso((actual) => Math.min(actual + 1, PASOS_ATENCION.length - 1))}>Siguiente paso →</Button>
          </Stack>
        </Paper>
      </Box>
    </Box>
  );
}
