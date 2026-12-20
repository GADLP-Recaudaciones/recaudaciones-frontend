"use client";

import { useState } from "react";
import { Button, IconButton, Tooltip } from "@mui/material";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import { ConfirmDialog } from "@/common/components/ConfirmDialog";
import { useToast } from "@/common/components/ToastProvider";
import { avanzarTramiteVutActionTA } from "../acciones";

export function FinalizarTramiteVut({
  tramiteId,
  nroTramite,
  onFinalizado,
  compact = false,
}: {
  tramiteId: string;
  nroTramite: string;
  onFinalizado: () => void;
  /** Botón solo-icono para tablas con poco espacio horizontal. */
  compact?: boolean;
}) {
  const toast = useToast();
  const [abierto, setAbierto] = useState(false);
  const [guardando, setGuardando] = useState(false);

  async function finalizar() {
    setGuardando(true);
    const resultado = await avanzarTramiteVutActionTA(tramiteId, "FINALIZADO");
    setGuardando(false);
    if (!resultado.ok) {
      toast.error(resultado.mensaje);
      return;
    }
    setAbierto(false);
    toast.success(resultado.mensaje);
    onFinalizado();
  }

  return (
    <>
      {compact ? (
        <Tooltip title="Finalizar trámite">
          <IconButton
            size="small"
            color="success"
            onClick={() => setAbierto(true)}
            aria-label={`Finalizar trámite ${nroTramite}`}
          >
            <CheckCircleOutlineOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      ) : (
        <Button
          size="small"
          color="success"
          variant="outlined"
          startIcon={<CheckCircleOutlineOutlinedIcon />}
          onClick={() => setAbierto(true)}
          aria-label={`Finalizar trámite ${nroTramite}`}
        >
          Finalizar
        </Button>
      )}
      <ConfirmDialog
        open={abierto}
        title="Finalizar trámite"
        message={`¿Confirma la finalización definitiva del trámite ${nroTramite}? Después de finalizarlo no podrá continuar la atención ni crear nuevas liquidaciones.`}
        confirmLabel="Confirmar finalización"
        confirmColor="success"
        loading={guardando}
        onCancel={() => {
          if (!guardando) setAbierto(false);
        }}
        onConfirm={() => void finalizar()}
      />
    </>
  );
}
