// app/verificacion/[idTransmision]/page.tsx

import { Suspense } from "react";
import {
  Box,
  Card,
  CardContent,
  Container,
  Divider,
  Typography,
} from "@mui/material";
import VerifiedRoundedIcon from "@mui/icons-material/VerifiedRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import BadgeRoundedIcon from "@mui/icons-material/BadgeRounded";
import PhoneRoundedIcon from "@mui/icons-material/PhoneRounded";
import EventRoundedIcon from "@mui/icons-material/EventRounded";
import ErrorOutlineRoundedIcon from "@mui/icons-material/ErrorOutlineRounded";

import { verificarFormularioTransmision } from "@/features/tributaria/transmision/services/servicio-transmisiones";

export default function VerificacionPage({
  params,
}: {
  params: Promise<{ idTransmision: string }>;
}) {
  return (
    <Suspense
      fallback={
        <Box
          sx={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            bgcolor: "grey.50",
          }}
        >
          <Typography
            variant="body1"
            component="p"
            sx={{ color: "text.secondary" }}
          >
            Cargando formulario...
          </Typography>
        </Box>
      }
    >
      <ContenidoVerificacion params={params} />
    </Suspense>
  );
}

async function ContenidoVerificacion({
  params,
}: {
  params: Promise<{ idTransmision: string }>;
}) {
  const { idTransmision } = await params;

  if (!idTransmision || idTransmision === "undefined") {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          bgcolor: "grey.50",
          p: 2,
        }}
      >
        <Card
          sx={{
            maxWidth: 420,
            width: "100%",
            textAlign: "center",
            p: 3,
            borderRadius: 4,
            boxShadow: 6,
          }}
        >
          <Box
            sx={{
              mx: "auto",
              mb: 2,
              width: 56,
              height: 56,
              borderRadius: "50%",
              bgcolor: "#fef2f2",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ErrorOutlineRoundedIcon sx={{ color: "#dc2626", fontSize: 32 }} />
          </Box>
          <Typography
            variant="h6"
            component="h1"
            sx={{ fontWeight: 700, mb: 1 }}
          >
            Enlace inválido
          </Typography>
          <Typography
            variant="body2"
            component="p"
            sx={{ color: "text.secondary" }}
          >
            El enlace de verificación no contiene un ID de transmisión válido.
          </Typography>
        </Card>
      </Box>
    );
  }

  let formulario;
  try {
    formulario = await verificarFormularioTransmision(idTransmision);
  } catch {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          bgcolor: "grey.50",
          p: 2,
        }}
      >
        <Card
          sx={{
            maxWidth: 420,
            width: "100%",
            textAlign: "center",
            p: 3,
            borderRadius: 4,
            boxShadow: 6,
          }}
        >
          <Box
            sx={{
              mx: "auto",
              mb: 2,
              width: 56,
              height: 56,
              borderRadius: "50%",
              bgcolor: "#fef2f2",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ErrorOutlineRoundedIcon sx={{ color: "#dc2626", fontSize: 32 }} />
          </Box>
          <Typography
            variant="h6"
            component="h1"
            sx={{ fontWeight: 700, mb: 1 }}
          >
            Formulario no encontrado
          </Typography>
          <Typography
            variant="body2"
            component="p"
            sx={{ color: "text.secondary" }}
          >
            No se encontró el formulario solicitado. Verifica el enlace o
            contacta al área tributaria.
          </Typography>
        </Card>
      </Box>
    );
  }

  const esFormulario01 = formulario.tipoFormulario === "FORMULARIO 01";

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background:
          "linear-gradient(135deg, #f8fafc 0%, #ffffff 40%, #ecfdf5 100%)",
        py: { xs: 4, md: 8 },
        px: 2,
      }}
    >
      <Container maxWidth="md">
        {/* Encabezado */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 1.5,
            mb: 4,
            textAlign: "center",
          }}
        >
          <Box
            sx={{
              width: 64,
              height: 64,
              borderRadius: 3,
              bgcolor: "success.main",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: 4,
            }}
          >
            <VerifiedRoundedIcon sx={{ color: "white", fontSize: 38 }} />
          </Box>
          <Typography
            variant="overline"
            component="p"
            sx={{
              color: "#047857",
              fontWeight: 700,
              letterSpacing: 1.5,
              display: "block",
            }}
          >
            Verificación de formulario
          </Typography>
          <Typography
            variant="h4"
            component="h1"
            sx={{ fontWeight: 800, color: "text.primary" }}
          >
            {formulario.titulo}
          </Typography>

          {/* Reemplazo del Chip de tipo de formulario (sin Chip) */}
          <Box
            sx={{
              display: "inline-flex",
              alignItems: "center",
              px: 1.5,
              py: 0.5,
              borderRadius: 2,
              border: "1px solid",
              borderColor: esFormulario01 ? "primary.main" : "secondary.main",
              color: esFormulario01 ? "primary.main" : "secondary.dark",
              fontSize: 12,
              fontWeight: 600,
              lineHeight: 1.5,
            }}
          >
            {formulario.tipoFormulario}
          </Box>
        </Box>

        {/* Tarjeta principal */}
        <Card
          sx={{
            borderRadius: 4,
            overflow: "hidden",
            boxShadow: "0 12px 40px -12px rgba(15,23,42,0.25)",
            border: "1px solid",
            borderColor: "grey.200",
          }}
        >
          {/* Franja superior */}
          <Box
            sx={{
              bgcolor: "grey.900",
              px: { xs: 3, sm: 4 },
              py: 2.5,
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              alignItems: { xs: "flex-start", sm: "center" },
              justifyContent: "space-between",
              gap: 2,
            }}
          >
            <Box>
              <Typography
                variant="caption"
                component="p"
                sx={{
                  color: "grey.400",
                  textTransform: "uppercase",
                  letterSpacing: 1,
                  fontWeight: 600,
                  display: "block",
                }}
              >
                N° de trámite
              </Typography>
              <Typography
                variant="h6"
                component="p"
                sx={{
                  color: "white",
                  fontFamily: "monospace",
                  fontWeight: 700,
                }}
              >
                {formulario.numeroTramite}
              </Typography>
            </Box>

            {/* Reemplazo del Chip de mensaje VERIFICADO (sin Chip) */}
            <Box
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 1,
                px: 1.5,
                py: 0.5,
                borderRadius: 2,
                bgcolor: "rgba(16,185,129,0.15)",
                color: "#34d399",
                border: "1px solid rgba(16,185,129,0.35)",
                fontSize: 12,
                fontWeight: 700,
                lineHeight: 1.5,
              }}
            >
              <Box
                sx={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  bgcolor: "#34d399",
                }}
              />
              {formulario.mensaje}
            </Box>
          </Box>

          {/* Datos */}
          <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
            <Box
              sx={{
                display: "grid",
                gap: 3,
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
              }}
            >
              <Dato
                label="Beneficiario"
                valor={formulario.beneficiario}
                icono={<PersonRoundedIcon />}
              />
              <Dato
                label="Cédula de identidad"
                valor={formulario.ci}
                icono={<BadgeRoundedIcon />}
              />
              <Dato
                label="Teléfono"
                valor={formulario.telefono}
                icono={<PhoneRoundedIcon />}
              />
              <Dato
                label="Fecha de liquidación"
                valor={formulario.fechaLiquidacion ?? "No registrada"}
                icono={<EventRoundedIcon />}
              />
            </Box>
          </CardContent>

          <Divider />

          {/* Pie */}
          <Box sx={{ bgcolor: "grey.50", px: { xs: 3, sm: 4 }, py: 2 }}>
            <Typography
              variant="caption"
              component="p"
              sx={{
                color: "text.secondary",
                display: "block",
                textAlign: "center",
              }}
            >
              Este documento fue verificado contra los registros del sistema
              tributario. Si detecta alguna inconsistencia, contacte al área
              correspondiente.
            </Typography>
          </Box>
        </Card>

        <Typography
          variant="caption"
          component="p"
          sx={{
            color: "text.disabled",
            display: "block",
            textAlign: "center",
            mt: 3,
            fontFamily: "monospace",
          }}
        >
          ID de transmisión: {idTransmision}
        </Typography>
      </Container>
    </Box>
  );
}

function Dato({
  label,
  valor,
  icono,
}: {
  label: string;
  valor: string;
  icono: React.ReactNode;
}) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 1.5,
      }}
    >
      <Box
        sx={{
          mt: 0.25,
          width: 36,
          height: 36,
          borderRadius: 2,
          bgcolor: "grey.100",
          color: "grey.600",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        {icono}
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography
          variant="caption"
          component="p"
          sx={{
            display: "block",
            textTransform: "uppercase",
            letterSpacing: 0.8,
            color: "text.disabled",
            fontWeight: 600,
          }}
        >
          {label}
        </Typography>
        <Typography
          variant="body1"
          component="p"
          sx={{
            fontWeight: 600,
            color: "text.primary",
            wordBreak: "break-word",
          }}
        >
          {valor}
        </Typography>
      </Box>
    </Box>
  );
}
