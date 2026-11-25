// @/features/shared/crud/AcordeonRecurso.tsx
"use client";

import { useState, type ReactNode } from "react";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Chip,
  Typography,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";

export interface AcordeonRecursoItem {
  id: string;
  titulo: string;
  subtitulo?: string;
  estado?: string;
  /** Chip extra opcional a la derecha (ej: "3 requisitos") */
  chipExtra?: ReactNode;
  /** Acciones inline en el header (ej: botón "Agregar requisito") */
  acciones?: ReactNode;
}

interface Props<T extends AcordeonRecursoItem> {
  items: T[];
  /** Render del contenido colapsado */
  renderContenido: (item: T) => ReactNode;
  /** Mensaje si no hay items */
  vacio?: string;
  /** Permite varios abiertos a la vez (default: uno solo) */
  multiple?: boolean;
  /** id inicialmente abierto */
  idInicial?: string | null;
}

export function AcordeonRecurso<T extends AcordeonRecursoItem>({
  items,
  renderContenido,
  vacio = "No hay registros.",
  multiple = false,
  idInicial = null,
}: Props<T>) {
  const [abiertos, setAbiertos] = useState<string[]>(
    idInicial ? [idInicial] : [],
  );

  const estaAbierto = (id: string) => abiertos.includes(id);

  const toggle = (id: string) => {
    setAbiertos((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      return multiple ? [...prev, id] : [id];
    });
  };

  if (items.length === 0) {
    return (
      <Box sx={{ p: 3, textAlign: "center" }}>
        <Typography variant="body2" color="text.secondary">
          {vacio}
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
      {items.map((item) => (
        <Accordion
          key={item.id}
          variant="outlined"
          disableGutters
          expanded={estaAbierto(item.id)}
          onChange={() => toggle(item.id)}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              pr: 1, // un poco de padding para que no se pegue el botón
            }}
          >
            <AccordionSummary
              expandIcon={<ExpandMoreIcon />}
              sx={{ flex: 1, minWidth: 0 }}
            >
              <Box
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", sm: "row" },
                  justifyContent: "space-between",
                  alignItems: { xs: "flex-start", sm: "center" },
                  gap: 1,
                  width: "100%",
                }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                    {item.titulo}
                  </Typography>
                  {item.subtitulo && (
                    <Typography variant="body2" color="text.secondary">
                      {item.subtitulo}
                    </Typography>
                  )}
                </Box>
                {/* Chip de estado sí puede ir dentro (no es <button>) */}
                {item.estado && (
                  <Chip
                    label={item.estado}
                    size="small"
                    variant="outlined"
                    color={item.estado === "ACTIVO" ? "success" : "default"}
                  />
                )}
              </Box>
            </AccordionSummary>

            {/* Fuera del <button> del summary */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                flexShrink: 0,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {item.chipExtra}
              {item.acciones}
            </Box>
          </Box>

          <AccordionDetails>{renderContenido(item)}</AccordionDetails>
        </Accordion>
      ))}
    </Box>
  );
}
