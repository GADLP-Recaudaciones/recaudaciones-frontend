
"use client";

import Link from "next/link";
import {
  Box,
  Card,
  CardContent,
  Typography,
} from "@mui/material";

import HomeWorkOutlinedIcon from "@mui/icons-material/HomeWorkOutlined";
import DirectionsCarOutlinedIcon from "@mui/icons-material/DirectionsCarOutlined";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import AltRouteOutlinedIcon from "@mui/icons-material/AltRouteOutlined";
import PercentOutlinedIcon from "@mui/icons-material/PercentOutlined";
import SwapHorizOutlinedIcon from "@mui/icons-material/SwapHorizOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import ChecklistOutlinedIcon from "@mui/icons-material/ChecklistOutlined";
import RuleOutlinedIcon from "@mui/icons-material/RuleOutlined";
import CalculateOutlinedIcon from "@mui/icons-material/CalculateOutlined";
import AttachFileOutlinedIcon from "@mui/icons-material/AttachFileOutlined";
import PlaylistAddCheckOutlinedIcon from "@mui/icons-material/PlaylistAddCheckOutlined";

import { PageHeader } from "@/common/components/PageHeader";

type Submodulo = {
  href: string;
  titulo: string;
  descripcion: string;
  icono: React.ReactNode;
  color: string;
};

const SUBMODULOS: Submodulo[] = [
  {
    href: "/tributaria/atencion",
    titulo: "Atender en Tributaria",
    descripcion: "Recorrido guiado para registrar el bien y la transmisión.",
    icono: <PlaylistAddCheckOutlinedIcon fontSize="large" />,
    color: "#008577",
  },
  {
    href: "/tributaria/inmueble",
    titulo: "Inmuebles",
    descripcion: "Registro de bienes inmuebles para trámites tributarios.",
    icono: <HomeWorkOutlinedIcon fontSize="large" />,
    color: "#1b5d73",
  },
  {
    href: "/tributaria/mueble",
    titulo: "Muebles",
    descripcion: "Registro de vehículos, maquinaria y otros bienes muebles.",
    icono: <DirectionsCarOutlinedIcon fontSize="large" />,
    color: "#1b5d73",
  },
  {
    href: "/tributaria/tipo-tramite",
    titulo: "Tipos de trámite",
    descripcion: "Clasificación de los trámites tributarios del sistema.",
    icono: <AssignmentOutlinedIcon fontSize="large" />,
    color: "#b48b28",
  },
  {
    href: "/tributaria/subtipo-tramite",
    titulo: "Subtipos de trámite",
    descripcion: "Subtipos asociados a cada tipo de trámite tributario.",
    icono: <AltRouteOutlinedIcon fontSize="large" />,
    color: "#b48b28",
  },
  {
    href: "/tributaria/alicuota",
    titulo: "Alícuotas",
    descripcion: "Porcentajes aplicables al cálculo tributario.",
    icono: <PercentOutlinedIcon fontSize="large" />,
    color: "#b48b28",
  },
  {
    href: "/tributaria/transmision",
    titulo: "Transmisiones",
    descripcion: "Transmisiones patrimoniales de bienes.",
    icono: <SwapHorizOutlinedIcon fontSize="large" />,
    color: "#0f3d4f",
  },
  {
    href: "/tributaria/sujeto-transmision",
    titulo: "Sujetos de transmisión",
    descripcion: "Personas intervinientes en una transmisión.",
    icono: <PeopleAltOutlinedIcon fontSize="large" />,
    color: "#0f3d4f",
  },
  {
    href: "/tributaria/requisito-transmision",
    titulo: "Requisitos de transmisión",
    descripcion: "Documentos exigidos por transmisión.",
    icono: <ChecklistOutlinedIcon fontSize="large" />,
    color: "#0f3d4f",
  },
  {
    href: "/tributaria/requisito-tributario",
    titulo: "Requisitos tributarios",
    descripcion: "Requisitos documentales del área tributaria.",
    icono: <RuleOutlinedIcon fontSize="large" />,
    color: "#0f3d4f",
  },
  {
    href: "/tributaria/calculo-tributario",
    titulo: "Cálculos tributarios",
    descripcion: "Determinación del monto tributario.",
    icono: <CalculateOutlinedIcon fontSize="large" />,
    color: "#0f3d4f",
  },
  {
    href: "/tributaria/tributario-adjunto",
    titulo: "Adjuntos tributarios",
    descripcion: "Documentos adjuntos al expediente tributario.",
    icono: <AttachFileOutlinedIcon fontSize="large" />,
    color: "#0f3d4f",
  },
];

export default function TributariaPage() {
  return (
    <>
      <PageHeader
        title="Tributaria"
        subtitle="Selecciona un submódulo para comenzar."
      />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, 1fr)",
            md: "repeat(3, 1fr)",
            lg: "repeat(4, 1fr)",
          },
          gap: 2,
        }}
      >
        {SUBMODULOS.map((s) => (
          <Card
            key={s.href}
            variant="outlined"
            sx={{
              borderRadius: 3,
              aspectRatio: "1 / 1",
              transition: "transform 0.15s, box-shadow 0.15s",
              "&:hover": {
                transform: "translateY(-2px)",
                boxShadow: "0 8px 24px rgba(15, 61, 79, 0.12)",
              },
            }}
          >
            <Box
              component={Link}
              href={s.href}
              sx={{
                display: "block",
                height: "100%",
                color: "inherit",
                textDecoration: "none",
              }}
            >
              <CardContent
                sx={{
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  p: 3,
                }}
              >
                <Box
                  sx={{
                    width: 64,
                    height: 64,
                    borderRadius: 3,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    bgcolor: `${s.color}14`,
                    color: s.color,
                    mb: 2,
                  }}
                >
                  {s.icono}
                </Box>

                <Typography
                  variant="subtitle1"
                  sx={{ fontWeight: 700, mb: 0.5 }}
                >
                  {s.titulo}
                </Typography>

                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ fontSize: 13 }}
                >
                  {s.descripcion}
                </Typography>
              </CardContent>
            </Box>
          </Card>
        ))}
      </Box>
    </>
  );
}
