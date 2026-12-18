"use client";

import { useEffect } from "react";
import { Box, Paper, Stack, Typography } from "@mui/material";

interface Props {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  /** Título corto para la pestaña del navegador; por defecto usa `title`. */
  documentTitle?: string;
}

/** Cabecera estándar de página: título, subtítulo y acciones. */
export function PageHeader({
  title,
  subtitle,
  actions,
  documentTitle,
}: Props) {
  useEffect(() => {
    document.title = `${documentTitle ?? title} · SIGAF-GADLP`;
  }, [documentTitle, title]);

  return (
    <Paper
      component="header"
      variant="outlined"
      sx={{
        p: { xs: 1.5, sm: 2, md: 2.5 },
        mb: { xs: 2, md: 3 },
        borderRadius: 2,
        bgcolor: "background.paper",
        minWidth: 0,
      }}
    >
      <Stack
        direction={{ xs: "column", sm: "row" }}
        sx={{
          justifyContent: "space-between",
          alignItems: { xs: "stretch", sm: "flex-start" },
          gap: { xs: 1.5, sm: 2 },
          minWidth: 0,
        }}
      >
        <Box
          sx={{
            minWidth: 0,
            flex: 1,
            pl: { xs: 0, sm: 1.75 },
            borderLeft: { xs: "none", sm: "4px solid" },
            borderColor: "primary.main",
          }}
        >
          <Typography
            component="h1"
            variant="h5"
            sx={{
              fontSize: { xs: 22, sm: 26 },
              fontWeight: 800,
              lineHeight: 1.2,
              letterSpacing: "-0.025em",
              color: "text.primary",
            }}
          >
            {title}
          </Typography>
          {subtitle ? (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                mt: 0.75,
                maxWidth: 720,
                fontSize: 13.5,
                lineHeight: 1.55,
              }}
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
              pt: { sm: 0.5 },
            }}
          >
            {actions}
          </Box>
        ) : null}
      </Stack>
    </Paper>
  );
}