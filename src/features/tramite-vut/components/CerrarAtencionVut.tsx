"use client";

import { useState } from "react";
import { Alert, Button, Chip, Stack } from "@mui/material";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import { useToast } from "@/common/components/ToastProvider";
import { avanzarTramiteVutActionTA } from "../acciones";

export function CerrarAtencionVut({
  tramiteId,
  estado,
}: {
  tramiteId: string;
  estado: string;
}) {
  const toast = useToast();
  const finalizado = estado === "FINALIZADO";
  const [concluido, setConcluido] = useState(
    estado === "CONCLUIDO" || finalizado,
  );
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  async function finalizar() {
    setGuardando(true);
    setError("");
    const resultado = await avanzarTramiteVutActionTA(tramiteId, "CONCLUIDO");
    setGuardando(false);
    if (!resultado.ok) {
      setError(resultado.mensaje);
      toast.error(resultado.mensaje);
      return;
    }
    setConcluido(true);
    toast.success(resultado.mensaje);
  }

  return (
    <Stack sx={{ alignItems: "flex-start", mt: 3, gap: 1.5 }}>
      {error ? <Alert severity="error">{error}</Alert> : null}
      {concluido ? (
        <Chip
          icon={<CheckCircleOutlineOutlinedIcon />}
          color="success"
          label={finalizado ? "Trámite finalizado" : "Atención concluida"}
        />
      ) : (
        <Button
          variant="contained"
          onClick={() => void finalizar()}
          disabled={guardando}
        >
          {guardando ? "Guardando estado…" : "Concluir atención"}
        </Button>
      )}
    </Stack>
  );
}
