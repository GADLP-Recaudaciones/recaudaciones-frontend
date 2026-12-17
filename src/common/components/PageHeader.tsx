"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Box, Breadcrumbs, Stack, Typography } from "@mui/material";

interface Props {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  /** Título corto para la pestaña del navegador; por defecto usa `title`. */
  documentTitle?: string;
}

const MODULOS_MIGAS: Record<string, string> = {
  arancel: "Aranceles",
  aranceles: "Aranceles",
  catalogo: "Catálogos",
  catalogos: "Catálogos",
  tramites: "Gestión de Trámites",
  "tramite-aranceles": "Liquidación de Aranceles",
  tributaria: "Tributaria",
  seguridad: "Seguridad",
};

/** Cabecera estándar de página: título, subtítulo y acciones. */
export function PageHeader({
  title,
  subtitle,
  actions,
  documentTitle,
}: Props) {
  const pathname = usePathname();
  const segmentos = pathname.split("/").filter(Boolean);
  const modulo = segmentos[0] ?? "";
  const nombreModulo = MODULOS_MIGAS[modulo];
  const mostrarMigas = Boolean(nombreModulo) && segmentos.length >= 2;

  useEffect(() => {
    document.title = `${documentTitle ?? title} · SIGAF-GADLP`;
  }, [documentTitle, title]);

  return (
    <Stack
      component="header"
      direction={{ xs: "column", sm: "row" }}
      sx={{
        justifyContent: "space-between",
        alignItems: { xs: "stretch", sm: "center" },
        mb: { xs: 2, md: 3 },
        gap: { xs: 1.5, sm: 2 },
        minWidth: 0,
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        {mostrarMigas ? (
          <Breadcrumbs
            aria-label="Ruta de navegación"
            sx={{
              mb: 0.5,
              "& .MuiBreadcrumbs-separator": { mx: 0.5 },
            }}
          >
            <Typography
              component={Link}
              href="/"
              variant="caption"
              color="text.secondary"
              sx={{ "&:hover": { color: "primary.main" } }}
            >
              Inicio
            </Typography>
            <Typography
              component={Link}
              href={`/${modulo}`}
              variant="caption"
              color="text.secondary"
              sx={{ "&:hover": { color: "primary.main" } }}
            >
              {nombreModulo}
            </Typography>
            <Typography
              variant="caption"
              color="text.primary"
              aria-current="page"
            >
              {title}
            </Typography>
          </Breadcrumbs>
        ) : null}
        <Typography
          component="h1"
          variant="h5"
          sx={{
            fontSize: { xs: 22, sm: 26 },
            lineHeight: 1.2,
            letterSpacing: "-0.02em",
          }}
        >
          {title}
        </Typography>
        {subtitle ? (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mt: 0.75, maxWidth: 760, lineHeight: 1.55 }}
          >
            {subtitle}
          </Typography>
        ) : null}
      </Box>
      {actions ? (
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            gap: 1,
            alignItems: "center",
            justifyContent: { xs: "flex-start", sm: "flex-end" },
            flexShrink: 0,
          }}
        >
          {actions}
        </Box>
      ) : null}
    </Stack>
  );
}
