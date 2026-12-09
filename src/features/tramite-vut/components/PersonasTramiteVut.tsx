"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Chip,
  CircularProgress,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import { obtenerResumenPersonasTramiteActionTA } from "../acciones";
import type {
  ResumenPersonasTramite,
  TramitePersona,
} from "../services/servicio-tramite-persona";

function etiquetaTipo(tipo: TramitePersona["tipo_persona"]) {
  if (tipo === "JURIDICA") return "Persona jurídica";
  if (tipo === "NATURAL") return "Persona natural";
  return "—";
}

/**
 * Bloque "Personas del trámite" en modo solo lectura.
 * Se usa en el resumen del expediente. No permite desactivar ni cambiar titular.
 */
export function PersonasTramiteVut({ tramiteId }: { tramiteId: string }) {
  const [resumen, setResumen] = useState<ResumenPersonasTramite | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const cargar = useCallback(async () => {
    setCargando(true);
    const resultado = await obtenerResumenPersonasTramiteActionTA(tramiteId);
    setCargando(false);
    if (!resultado.ok) {
      setError(resultado.mensaje);
      return;
    }
    setError("");
    setResumen(resultado.resumen);
  }, [tramiteId]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  if (cargando) {
    return (
      <Paper
        variant="outlined"
        sx={{
          p: 3,
          borderRadius: 2,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <CircularProgress size={24} />
      </Paper>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  const titular = resumen?.titular ?? null;
  const otros: TramitePersona[] = [
    ...(resumen?.solicitantes ?? []),
    ...(resumen?.representantes ?? []),
  ];

  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        sx={{
          justifyContent: "space-between",
          alignItems: { sm: "center" },
          gap: 1,
          mb: 1.5,
        }}
      >
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Personas del trámite
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Titular: {titular ? (titular.persona ?? "—") : "No registrado"} ·
            Total: {resumen?.total_personas ?? 0}
          </Typography>
        </Box>
        <Chip
          label={titular ? "Titular definido" : "Falta titular"}
          color={titular ? "success" : "warning"}
          size="small"
        />
      </Stack>

      <Box sx={{ width: "100%", overflowX: "auto" }}>
        <Table size="small" aria-label="Personas vinculadas al trámite">
          <TableHead>
            <TableRow>
              <TableCell>Persona</TableCell>
              <TableCell>Tipo</TableCell>
              <TableCell>Rol</TableCell>
              <TableCell>Estado</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {titular ? (
              <TableRow>
                <TableCell>{titular.persona ?? "—"}</TableCell>
                <TableCell>{etiquetaTipo(titular.tipo_persona)}</TableCell>
                <TableCell>
                  <Chip size="small" color="primary" label="Titular" />
                </TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    color={titular.estado === "ACTIVO" ? "success" : "default"}
                    label={titular.estado}
                  />
                </TableCell>
              </TableRow>
            ) : null}
            {otros.map((persona) => (
              <TableRow key={persona.id}>
                <TableCell>{persona.persona ?? "—"}</TableCell>
                <TableCell>{etiquetaTipo(persona.tipo_persona)}</TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    variant="outlined"
                    label="Representante / solicitante"
                  />
                </TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    color={persona.estado === "ACTIVO" ? "success" : "default"}
                    label={persona.estado}
                  />
                </TableCell>
              </TableRow>
            ))}
            {!titular && otros.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4}>
                  <Box sx={{ py: 3, textAlign: "center" }}>
                    <PersonOutlineOutlinedIcon
                      color="disabled"
                      sx={{ mb: 0.5 }}
                    />
                    <Typography variant="body2" color="text.secondary">
                      Sin personas registradas en este trámite.
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </Box>
    </Paper>
  );
}
