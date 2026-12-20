// app/verificacion/[idTransmision]/page.tsx

import { Suspense } from "react";
import { Box, Container, Typography } from "@mui/material";
import VerifiedRoundedIcon from "@mui/icons-material/VerifiedRounded";
import ErrorOutlineRoundedIcon from "@mui/icons-material/ErrorOutlineRounded";

import {
  obtenerFormularioVerificacion,
  verificarFormularioTransmision,
} from "@/features/tributaria/transmision/services/servicio-transmisiones";

type Props = { params: Promise<{ idTransmision: string }> };

const FONDO = "#f3f6f5";
const ACENTO = "#f2b705"; // Amarillo GADLP
const ACENTO_OSCURO = "#b8860b"; // Amarillo oscuro para texto sobre blanco
const HERO = "linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 55%, #3d3d3d 100%)";

export default function VerificacionPage({ params }: Props) {
  return (
    <Suspense fallback={<Pantalla>Cargando formulario...</Pantalla>}>
      <ContenidoVerificacion params={params} />
    </Suspense>
  );
}

async function ContenidoVerificacion({ params }: Props) {
  const { idTransmision } = await params;

  if (!idTransmision || idTransmision === "undefined") {
    return (
      <EstadoError
        titulo="Enlace inválido"
        mensaje="El enlace de verificación no contiene un ID de transmisión válido."
      />
    );
  }

  let formulario;
  try {
    formulario = await verificarFormularioTransmision(idTransmision);
  } catch {
    return (
      <EstadoError
        titulo="Formulario no encontrado"
        mensaje="No se encontró el formulario solicitado. Verifica el enlace o contacta al área tributaria."
      />
    );
  }

  let htmlFormulario = "";
  try {
    const res = await obtenerFormularioVerificacion(idTransmision);
    htmlFormulario = res.html;
  } catch {
    htmlFormulario = "";
  }

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: FONDO, pb: { xs: 5, md: 8 } }}>
      {/* Encabezado */}
      <Box
        component="header"
        sx={{
          position: "relative",
          zIndex: 1,
          background: HERO,
          color: "white",
          textAlign: "center",
          px: 3,
          pt: { xs: 6, md: 8 },
          pb: { xs: 12, md: 14 },
          overflow: "hidden",
        }}
      >
        {/* Marca de agua en el hero */}
        <Box
          component="img"
          src="/logo-marca-agua.png"
          alt=""
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: "min(70vw, 420px)",
            maxHeight: "70vh",
            objectFit: "contain",
            opacity: 0.08,
            pointerEvents: "none",
            userSelect: "none",
            zIndex: 0,
          }}
        />
        <Box sx={{ position: "relative", zIndex: 1 }}>
          <VerifiedRoundedIcon sx={{ fontSize: 72, color: ACENTO }} />
          <Typography component="p" sx={{ color: ACENTO, fontWeight: 700 }}>
            {formulario.mensaje}
          </Typography>
          <Typography
            component="h1"
            sx={{
              maxWidth: 720,
              mx: "auto",
              my: 2,
              fontSize: { xs: 24, md: 34 },
              fontWeight: 800,
              lineHeight: 1.3,
            }}
          >
            {formulario.titulo}
          </Typography>
          <Typography component="p" variant="body2" sx={{ opacity: 0.8 }}>
            {formulario.tipoFormulario}
          </Typography>
        </Box>
      </Box>

      {/* Card con el formulario */}
      <Container
        maxWidth="md"
        sx={{ position: "relative", zIndex: 1, mt: { xs: -7, md: -8 } }}
      >
        <Box
          sx={{
            position: "relative",
            bgcolor: "white",
            borderRadius: 3,
            overflow: "hidden",
            boxShadow: "0 20px 50px -28px rgba(0,0,0,0.45)",
          }}
        >
          {/* Marca de agua dentro del card */}
          <Box
            component="img"
            src="/logo-marca-agua.png"
            alt=""
            sx={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: "min(70%, 420px)",
              maxHeight: "70%",
              objectFit: "contain",
              opacity: 0.07,
              pointerEvents: "none",
              userSelect: "none",
              zIndex: 0,
            }}
          />

          <Box sx={{ position: "relative", zIndex: 1 }}>
            <Box
              sx={{
                px: { xs: 2, sm: 3 },
                py: { xs: 2, sm: 2.5 },
                borderBottom: "1px solid #e2e8f0",
              }}
            >
              <Typography
                variant="h6"
                component="h2"
                sx={{ fontWeight: 800, color: ACENTO_OSCURO }}
              >
                {formulario.tipoFormulario}
              </Typography>
            </Box>

            {htmlFormulario ? (
              <Box
                component="iframe"
                title={formulario.tipoFormulario}
                srcDoc={htmlFormulario}
                sx={{
                  width: "100%",
                  height: { xs: 420, sm: 560, md: 680 },
                  border: 0,
                  display: "block",
                }}
              />
            ) : (
              <Typography sx={{ p: 3 }} color="text.secondary">
                No se pudo cargar el formulario.
              </Typography>
            )}
          </Box>
        </Box>
      </Container>
    </Box>
  );
}

/* ---------- Componentes auxiliares ---------- */

function Pantalla({ children }: { children: React.ReactNode }) {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: FONDO,
        p: 3,
      }}
    >
      {children}
    </Box>
  );
}

function EstadoError({ titulo, mensaje }: { titulo: string; mensaje: string }) {
  return (
    <Pantalla>
      <Box sx={{ maxWidth: 420, textAlign: "center" }}>
        <ErrorOutlineRoundedIcon sx={{ color: "#dc2626", fontSize: 64 }} />
        <Typography variant="h5" component="h1" sx={{ fontWeight: 800, my: 2 }}>
          {titulo}
        </Typography>
        <Typography component="p" color="text.secondary">
          {mensaje}
        </Typography>
      </Box>
    </Pantalla>
  );
}
