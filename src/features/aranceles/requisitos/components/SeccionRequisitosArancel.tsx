"use client";

import { useMemo, useState } from "react";
import {
  Box,
  Chip,
  CircularProgress,
  IconButton,
  Paper,
  Tooltip,
  Typography,
} from "@mui/material";
import { Block, CheckCircle } from "@mui/icons-material";

import { useRouter } from "next/navigation";
import { useToast } from "@/common/components/ToastProvider";
import { cambiarEstadoArancelRequisitoAction } from "../acciones";

export interface RequisitoArancelItem {
  id: string;
  orden: number;
  nombre: string;
  descripcion: string | null;
  estado: string;
  codigo?: string | null;
}

interface Props {
  requisitos: RequisitoArancelItem[];
  titulo?: string;
  accion?: React.ReactNode;
}

const esActivo = (estado: string) => estado?.toUpperCase() === "ACTIVO";

export function SeccionRequisitosArancel({
  requisitos,
  titulo = "Requisitos",
  accion,
}: Props) {
  const router = useRouter();
  const toast = useToast();

  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());

  const requisitosOrdenados = useMemo(
    () => [...(requisitos ?? [])].sort((a, b) => a.orden - b.orden),
    [requisitos],
  );

  const cambiarEstado = async (id: string) => {
    setPendingIds((prev) => new Set(prev).add(id));

    try {
      const resultado = await cambiarEstadoArancelRequisitoAction(id);

      if (!resultado.ok) {
        toast.error(resultado.mensaje);
        return;
      }

      toast.success(resultado.mensaje);
      router.refresh();
    } catch {
      toast.error("No fue posible cambiar el estado del requisito.");
    } finally {
      setPendingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1,
          mb: 1.5,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
            {titulo}
          </Typography>

          <Chip
            label={requisitosOrdenados.length}
            size="small"
            sx={{
              height: 20,
              fontSize: "0.7rem",
              fontWeight: 700,
              bgcolor: "action.selected",
            }}
          />
        </Box>

        {accion}
      </Box>
      {requisitosOrdenados.length === 0 ? (
        <Box
          sx={{
            py: 3,
            px: 2,
            textAlign: "center",
            border: "1px dashed",
            borderColor: "divider",
            borderRadius: 2,
            bgcolor: "action.hover",
          }}
        >
          <Typography variant="body2" color="text.secondary">
            Sin requisitos registrados.
          </Typography>
        </Box>
      ) : (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
          {requisitosOrdenados.map((r) => {
            const pendiente = pendingIds.has(r.id);
            const activo = esActivo(r.estado);

            return (
              <Paper
                key={r.id}
                variant="outlined"
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  opacity: pendiente ? 0.7 : 1,
                  "&:hover": {
                    borderColor: "primary.main",
                  },
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 2,
                  }}
                >
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {r.orden}. {r.nombre}
                    </Typography>

                    {r.descripcion && (
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ display: "block" }}
                      >
                        {r.descripcion}
                      </Typography>
                    )}
                  </Box>

                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      flexShrink: 0,
                    }}
                  >
                    <Chip
                      label={r.estado}
                      size="small"
                      variant={activo ? "filled" : "outlined"}
                      color={activo ? "success" : "default"}
                    />

                    <Tooltip title={activo ? "Desactivar" : "Activar"}>
                      <span>
                        <IconButton
                          size="small"
                          color={activo ? "error" : "success"}
                          disabled={pendiente}
                          onClick={() => void cambiarEstado(r.id)}
                        >
                          {pendiente ? (
                            <CircularProgress size={16} />
                          ) : activo ? (
                            <Block fontSize="small" />
                          ) : (
                            <CheckCircle fontSize="small" />
                          )}
                        </IconButton>
                      </span>
                    </Tooltip>
                  </Box>
                </Box>
              </Paper>
            );
          })}
        </Box>
      )}
    </Box>
  );
}
