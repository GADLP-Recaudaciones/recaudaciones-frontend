/* eslint-disable react-hooks/set-state-in-effect -- La carga se inicia al abrir el diálogo. */
"use client";

import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { FormModal } from "@/common/components/FormModal";
import type { Sucursal } from "../tipos";
import type { UsuarioSeguridad } from "@/features/seguridad/usuarios/tipos";
import { listarUsuariosPorSucursalAction } from "@/features/seguridad/usuarios/acciones";

/**
 * Módulo: Catálogos / Sucursal
 * Archivo: DialogoUsuariosSucursal.tsx
 *
 * Muestra en solo lectura los usuarios activos de una sucursal,
 * en una tabla compacta con scroll vertical.
 */
export function DialogoUsuariosSucursal({
  sucursal,
  abierto,
  onCerrar,
}: {
  sucursal: Sucursal | null;
  abierto: boolean;
  onCerrar: () => void;
}) {
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [usuarios, setUsuarios] = useState<UsuarioSeguridad[] | null>(null);

  useEffect(() => {
    if (!abierto || !sucursal) return;
    let vivo = true;
    setCargando(true);
    setError(null);
    setUsuarios(null);

    listarUsuariosPorSucursalAction(sucursal.id)
      .then((res) => {
        if (!vivo) return;
        if (res.ok) {
          setUsuarios(res.usuarios);
        } else {
          setError(res.mensaje);
        }
      })
      .catch(() => {
        if (vivo) {
          setError("No se pudieron cargar los usuarios de la sucursal.");
        }
      })
      .finally(() => {
        if (vivo) setCargando(false);
      });

    return () => {
      vivo = false;
    };
  }, [abierto, sucursal]);

  const nombreCompleto = (usuario: UsuarioSeguridad) =>
    [usuario.nombres, usuario.apellido_paterno, usuario.apellido_materno]
      .filter(Boolean)
      .join(" ")
      .trim() ||
    usuario.username ||
    "—";

  return (
    <FormModal
      open={abierto}
      title={`Usuarios de ${sucursal?.nombre ?? "sucursal"}`}
      onClose={onCerrar}
      maxWidth="md"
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
      ) : usuarios ? (
        usuarios.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            Sin usuarios asignados a esta sucursal.
          </Typography>
        ) : (
          <TableContainer
            sx={{
              maxHeight: 420,
              border: 1,
              borderColor: "divider",
              borderRadius: 1,
            }}
          >
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell>Nombre completo</TableCell>
                  <TableCell>Usuario</TableCell>
                  <TableCell>CI</TableCell>
                  <TableCell>Ventanilla</TableCell>
                  <TableCell>Estado</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {usuarios.map((usuario) => (
                  <TableRow key={usuario.id} hover>
                    <TableCell>{nombreCompleto(usuario)}</TableCell>
                    <TableCell>{usuario.username ?? "—"}</TableCell>
                    <TableCell>{usuario.ci ?? "—"}</TableCell>
                    <TableCell>{usuario.ventanilla ?? "—"}</TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={usuario.estado}
                        color={
                          usuario.estado === "ACTIVO" ? "success" : "default"
                        }
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )
      ) : null}
    </FormModal>
  );
}