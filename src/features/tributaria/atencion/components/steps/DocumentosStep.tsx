"use client";

import { useCallback, useEffect, useState } from "react";
import { Alert, Box, Button, Chip, CircularProgress, MenuItem, Paper, Stack, TextField, Typography } from "@mui/material";
import { useToast } from "@/common/components/ToastProvider";
import { guardarRequisitoAtencionAction, listarRequisitosAtencionAction } from "../../acciones-wizard";
import type { RequisitoAtencion } from "../../tipos-wizard";

interface EdicionRequisito {
  estado_revision: RequisitoAtencion["estado_revision"];
  observaciones: string;
}

const ESTADOS: RequisitoAtencion["estado_revision"][] = ["PENDIENTE", "OBSERVADO", "VERIFICADO"];

export function DocumentosStep({ transmisionId }: { transmisionId: string }) {
  const toast = useToast();
  const [requisitos, setRequisitos] = useState<RequisitoAtencion[]>([]);
  const [ediciones, setEdiciones] = useState<Record<string, EdicionRequisito>>({});
  const [cargando, setCargando] = useState(true);
  const [guardandoId, setGuardandoId] = useState("");
  const [error, setError] = useState("");
  const [recarga, setRecarga] = useState(0);

  const cargar = useCallback(async () => {
    if (!transmisionId) {
      setError("Primero registre la solicitud para cargar sus requisitos.");
      setCargando(false);
      return;
    }
    setCargando(true);
    const resultado = await listarRequisitosAtencionAction(transmisionId);
    if (resultado.ok) {
      setRequisitos(resultado.requisitos);
      setEdiciones(Object.fromEntries(resultado.requisitos.map((item) => [item.id, {
        estado_revision: item.estado_revision,
        observaciones: item.observaciones ?? "",
      }])));
      setError("");
    } else {
      setError(resultado.mensaje);
    }
    setCargando(false);
  }, [transmisionId]);

  useEffect(() => { void Promise.resolve().then(cargar); }, [cargar, recarga]);

  async function guardar(requisito: RequisitoAtencion) {
    const edicion = ediciones[requisito.id];
    if (!edicion) return;
    if (edicion.estado_revision === "OBSERVADO" && !edicion.observaciones.trim()) {
      toast.error("Ingrese una observación antes de marcar el requisito como observado.");
      return;
    }
    setGuardandoId(requisito.id);
    const resultado = await guardarRequisitoAtencionAction(requisito.id, edicion.estado_revision, edicion.observaciones);
    setGuardandoId("");
    if (!resultado.ok) {
      toast.error(resultado.mensaje);
      return;
    }
    toast.success(resultado.mensaje);
    setRecarga((actual) => actual + 1);
  }

  const verificados = requisitos.filter((item) => (ediciones[item.id]?.estado_revision ?? item.estado_revision) === "VERIFICADO").length;

  return (
    <Stack spacing={2}>
      <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
        <Stack direction={{ xs: "column", sm: "row" }} sx={{ mb: 1, justifyContent: "space-between", alignItems: { sm: "center" }, gap: 1 }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>Documentos de la atención</Typography>
            <Typography color="text.secondary">Los requisitos provienen del catálogo tributario asociado al tipo de trámite.</Typography>
          </Box>
          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
            <Chip label={`${verificados} de ${requisitos.length} verificados`} color={verificados === requisitos.length && requisitos.length > 0 ? "success" : "warning"} />
            <Button size="small" onClick={() => setRecarga((actual) => actual + 1)} disabled={cargando}>Actualizar</Button>
          </Stack>
        </Stack>

        {cargando ? <Stack direction="row" spacing={1} sx={{ py: 4, justifyContent: "center" }}><CircularProgress size={20} /><Typography>Cargando requisitos…</Typography></Stack> : null}
        {error ? <Alert severity="error" action={<Button color="inherit" size="small" onClick={() => setRecarga((actual) => actual + 1)}>Reintentar</Button>}>{error}</Alert> : null}
        {!cargando && !error && requisitos.length === 0 ? <Alert severity="info">Este tipo de trámite no tiene requisitos tributarios activos configurados.</Alert> : null}

        {!cargando && !error ? requisitos.map((requisito, index) => {
          const edicion = ediciones[requisito.id] ?? { estado_revision: requisito.estado_revision, observaciones: requisito.observaciones ?? "" };
          const sucio = edicion.estado_revision !== requisito.estado_revision || edicion.observaciones !== (requisito.observaciones ?? "");
          return (
            <Box key={requisito.id} sx={{ py: 1.5, borderBottom: index < requisitos.length - 1 ? 1 : 0, borderColor: "divider" }}>
              <Stack direction={{ xs: "column", md: "row" }} sx={{ justifyContent: "space-between", alignItems: { md: "flex-start" }, gap: 1.5 }}>
                <Box sx={{ flex: 1 }}>
                  <Typography sx={{ fontWeight: 650 }}>{requisito.requisito_trib_nombre || requisito.requisito_trib_descripcion || `Requisito ${index + 1}`}</Typography>
                  {requisito.requisito_trib_nombre && requisito.requisito_trib_descripcion ? <Typography variant="body2" color="text.secondary">{requisito.requisito_trib_descripcion}</Typography> : null}
                </Box>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ minWidth: { md: 390 } }}>
                  <TextField select size="small" label="Estado de revisión" value={edicion.estado_revision} onChange={(event) => setEdiciones((actual) => ({ ...actual, [requisito.id]: { ...edicion, estado_revision: event.target.value as EdicionRequisito["estado_revision"] } }))} sx={{ minWidth: 165 }}>
                    {ESTADOS.map((estado) => <MenuItem key={estado} value={estado}>{estado.charAt(0) + estado.slice(1).toLowerCase()}</MenuItem>)}
                  </TextField>
                  <Button variant="outlined" onClick={() => void guardar(requisito)} disabled={!sucio || guardandoId === requisito.id}>
                    {guardandoId === requisito.id ? <CircularProgress size={18} /> : "Guardar"}
                  </Button>
                </Stack>
              </Stack>
              {edicion.estado_revision === "OBSERVADO" || edicion.observaciones ? (
                <TextField fullWidth multiline minRows={2} size="small" label="Observación" value={edicion.observaciones} required={edicion.estado_revision === "OBSERVADO"} onChange={(event) => setEdiciones((actual) => ({ ...actual, [requisito.id]: { ...edicion, observaciones: event.target.value } }))} sx={{ mt: 1.25 }} />
              ) : null}
              <Chip size="small" sx={{ mt: 1 }} label={edicion.estado_revision.charAt(0) + edicion.estado_revision.slice(1).toLowerCase()} color={edicion.estado_revision === "VERIFICADO" ? "success" : edicion.estado_revision === "OBSERVADO" ? "error" : "warning"} />
            </Box>
          );
        }) : null}
      </Paper>
      <Alert severity="info">Los requisitos requeridos quedan registrados en <code>tributaria.requisito_entregado</code>, relacionados con la liquidación borrador de esta atención.</Alert>
    </Stack>
  );
}
