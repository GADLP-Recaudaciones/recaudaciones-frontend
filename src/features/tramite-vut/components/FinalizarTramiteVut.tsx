"use client";

import { useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import { useToast } from "@/common/components/ToastProvider";
import { avanzarTramiteVutActionTA } from "../acciones";

export function FinalizarTramiteVut({
  tramiteId,
  nroTramite,
  onFinalizado,
}: {
  tramiteId: string;
  nroTramite: string;
  onFinalizado: () => void;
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
      <Dialog open={abierto} onClose={() => !guardando && setAbierto(false)}>
        <DialogTitle>Finalizar trámite</DialogTitle>
        <DialogContent>
          <DialogContentText>
            ¿Confirma la finalización definitiva del trámite {nroTramite}?
            Después de finalizarlo no podrá continuar la atención ni crear
            nuevas liquidaciones.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAbierto(false)} disabled={guardando}>
            Cancelar
          </Button>
          <Button
            onClick={() => void finalizar()}
            variant="contained"
            color="success"
            disabled={guardando}
          >
            {guardando ? "Finalizando…" : "Confirmar finalización"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
