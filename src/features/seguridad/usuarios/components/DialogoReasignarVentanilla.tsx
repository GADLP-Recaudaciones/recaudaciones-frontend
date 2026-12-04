/* eslint-disable react-hooks/set-state-in-effect -- La carga se inicia al abrir el diálogo. */
"use client";

import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  MenuItem,
  TextField,
} from "@mui/material";
import { FormModal } from "@/common/components/FormModal";
import { LoadingButton } from "@/common/components/LoadingButton";
import { useToast } from "@/common/components/ToastProvider";
import type { UsuarioSeguridad } from "../tipos";
import {
  listarSucursalesParaUsuarioAction,
  reasignarVentanillaAction,
} from "../acciones";

/**
 * Módulo: Seguridad / Usuarios
 * Archivo: DialogoReasignarVentanilla.tsx
 *
 * Permite a un supervisor cambiar la sucursal y la ventanilla
 * de un usuario sin modificar el resto de sus datos.
 */
export function DialogoReasignarVentanilla({
  usuario,
  abierto,
  onCerrar,
  onGuardado,
}: {
  usuario: UsuarioSeguridad | null;
  abierto: boolean;
  onCerrar: () => void;
  onGuardado: () => void;
}) {
  const toast = useToast();
  const [cargando, setCargando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sucursales, setSucursales] = useState<
    { valor: string; etiqueta: string }[]
  >([]);
  const [sucursalId, setSucursalId] = useState("");
  const [ventanilla, setVentanilla] = useState("");

  useEffect(() => {
    if (!abierto || !usuario) return;
    let vivo = true;
    setCargando(true);
    setError(null);

    listarSucursalesParaUsuarioAction()
      .then((res) => {
        if (!vivo) return;
        if (res.ok) {
          setSucursales(res.opciones);
        } else {
          setError(res.mensaje);
        }
      })
      .finally(() => {
        if (vivo) {
          setSucursalId(usuario.sucursal?.id ?? "");
          setVentanilla(usuario.ventanilla ?? "");
          setCargando(false);
        }
      });

    return () => {
      vivo = false;
    };
  }, [abierto, usuario]);

  const guardar = async () => {
    if (!usuario) return;
    if (!sucursalId) {
      setError("Debe seleccionar una sucursal.");
      return;
    }
    setGuardando(true);
    setError(null);
    const resultado = await reasignarVentanillaAction(usuario.id, {
      sucursal_id: sucursalId,
      ventanilla,
    });
    setGuardando(false);
    if (resultado.ok) {
      toast.success(resultado.mensaje);
      onGuardado();
      onCerrar();
    } else {
      setError(resultado.mensaje);
    }
  };

  return (
    <FormModal
      open={abierto}
      title={`Reasignar ventanilla de ${usuario?.username ?? "usuario"}`}
      onClose={onCerrar}
      maxWidth="sm"
      actions={
        <>
          <Button onClick={onCerrar} color="inherit" disabled={guardando}>
            Cancelar
          </Button>
          <LoadingButton
            onClick={guardar}
            variant="contained"
            loading={guardando}
            disabled={cargando}
          >
            Guardar
          </LoadingButton>
        </>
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
      ) : (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <TextField
            select
            fullWidth
            size="small"
            label="Sucursal"
            value={sucursalId}
            onChange={(evento) => setSucursalId(evento.target.value)}
            required
          >
            <MenuItem value="">
              <em>Sin seleccionar</em>
            </MenuItem>
            {sucursales.map((sucursal) => (
              <MenuItem key={sucursal.valor} value={sucursal.valor}>
                {sucursal.etiqueta}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            fullWidth
            size="small"
            label="Ventanilla"
            value={ventanilla}
            onChange={(evento) => setVentanilla(evento.target.value)}
            slotProps={{ htmlInput: { maxLength: 20 } }}
            helperText="Opcional. Ej.: 1, 2, CAJA-01."
          />
        </Box>
      )}
    </FormModal>
  );
}