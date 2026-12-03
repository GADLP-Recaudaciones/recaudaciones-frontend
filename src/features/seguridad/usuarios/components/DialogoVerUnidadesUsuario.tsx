/* eslint-disable react-hooks/set-state-in-effect -- La carga se inicia al abrir el diálogo. */
"use client";

import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Typography,
} from "@mui/material";
import { FormModal } from "@/common/components/FormModal";
import type { UsuarioSeguridad, UnidadesDeUsuario } from "../tipos";
import { obtenerUnidadesDeUsuarioAction } from "../acciones";

/**
 * Módulo: Seguridad / Usuarios
 * Archivo: DialogoVerUnidadesUsuario.tsx
 *
 * Muestra de forma visual (solo lectura) las unidades organizacionales
 * asignadas a un usuario: la principal y las adicionales.
 */
export function DialogoVerUnidadesUsuario({
  usuario,
  abierto,
  onCerrar,
}: {
  usuario: UsuarioSeguridad | null;
  abierto: boolean;
  onCerrar: () => void;
}) {
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unidades, setUnidades] = useState<UnidadesDeUsuario | null>(null);

  useEffect(() => {
    if (!abierto || !usuario) return;
    let vigente = true;
    setCargando(true);
    setError(null);
    setUnidades(null);

    obtenerUnidadesDeUsuarioAction(usuario.id)
      .then((res) => {
        if (!vigente) return;
        if (res.ok) {
          setUnidades(res.unidades);
        } else {
          setError(res.mensaje);
        }
      })
      .catch(() => {
        if (vigente) setError("No se pudieron cargar las unidades del usuario.");
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });

    return () => {
      vigente = false;
    };
  }, [abierto, usuario]);

  return (
    <FormModal
      open={abierto}
      title={`Unidades de ${usuario?.username ?? "usuario"}`}
      onClose={onCerrar}
      maxWidth="sm"
      actions={
        <Button onClick={onCerrar} variant="contained">
          Cerrar
        </Button>
      }
    >
      {error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}

      {cargando ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
          <CircularProgress size={28} />
        </Box>
      ) : unidades ? (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1, width: "100%" }}>
          {/* Si hay principal, la mostramos primero */}
          {unidades.principal && (
            <Chip
              label={`${unidades.principal.codigo} · ${unidades.principal.nombre}`}
              color="primary"
              variant="outlined"
              sx={{ 
                width: "100%", 
                justifyContent: "flex-start",
                borderRadius: 1 // Un borde un poco más cuadrado para que parezca casilla
              }}
            />
          )}
          
          {/* Recorremos las adicionales y las mostramos una debajo de otra */}
          {unidades.adicionales.map((u) => (
            <Chip
              key={u.id}
              label={`${u.codigo} · ${u.nombre}`}
              color="primary"
              variant="outlined"
              sx={{ 
                width: "100%", 
                justifyContent: "flex-start",
                borderRadius: 1 
              }}
            />
          ))}

          {/* Si no hay nada, mostramos el mensaje */}
          {!unidades.principal && unidades.adicionales.length === 0 && (
            <Typography variant="body2" color="text.secondary">
              Sin unidades organizacionales asignadas.
            </Typography>
          )}
        </Box>
      ) : null}
    </FormModal>
  );
}