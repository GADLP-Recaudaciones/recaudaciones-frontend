"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Checkbox,
  Chip,
  CircularProgress,
  FormControlLabel,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import ArrowForwardOutlinedIcon from "@mui/icons-material/ArrowForwardOutlined";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import { useToast } from "@/common/components/ToastProvider";
import {
  PersonaCatalogoPicker,
  type PersonaSeleccionada,
} from "@/features/tributaria/atencion/components/PersonaCatalogoPicker";
import type { ArancelGeneral } from "@/features/aranceles/arancel-general/tipos";
import { listarArancelesGeneralesPorUnidadesAction } from "@/features/aranceles/arancel-general/acciones";
import type { ArancelDetalle } from "@/features/aranceles/detalles/tipos";
import { listarTiposTramitePorUnidadAction } from "@/features/tramites/acciones";
import {
  crearTramiteAction,
  listarDetallesArancelVutAction,
} from "../acciones";
import type { TipoTramite } from "../tipos";
import { obtenerMisUnidadesAction } from "@/features/seguridad/auth/acciones-auth-usuario";
import { UnidadUsuarioResponse } from "@/features/seguridad/usuarios/tipos";

function fechaLocalActual(): string {
  const ahora = new Date();
  return `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, "0")}-${String(ahora.getDate()).padStart(2, "0")}`;
}

export function SolicitudTramiteVut() {
  const router = useRouter();
  const toast = useToast();
  const [tipos, setTipos] = useState<TipoTramite[]>([]);
  const [tipoId, setTipoId] = useState("");
  const [tipoSeleccionado, setTipoSeleccionado] = useState<TipoTramite | null>(
    null,
  );
  const [aranceles, setAranceles] = useState<ArancelGeneral[]>([]);
  const [cargandoAranceles, setCargandoAranceles] = useState(false);
  const [detalles, setDetalles] = useState<ArancelDetalle[]>([]);
  const [cargandoDetalles, setCargandoDetalles] = useState(false);
  const [arancelGeneralId, setArancelGeneralId] = useState("");
  const [arancelDetalleId, setArancelDetalleId] = useState("");
  const [persona, setPersona] = useState<PersonaSeleccionada | null>(null);
  const [esRepresentante, setEsRepresentante] = useState(false);
  const [representantes, setRepresentantes] = useState<PersonaSeleccionada[]>(
    [],
  );
  const [agregandoRepresentante, setAgregandoRepresentante] = useState(false);
  const [fecha, setFecha] = useState(fechaLocalActual);
  const [observaciones, setObservaciones] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [version, setVersion] = useState(0);
  const [unidades, setUnidades] = useState<UnidadUsuarioResponse[]>([]);

  useEffect(() => {
    let vigente = true;

    async function cargarDatos() {
      setCargando(true);
      setError("");

      try {
        // 1. Obtener unidades del usuario autenticado
        const resultadoUnidades = await obtenerMisUnidadesAction();

        if (!resultadoUnidades.ok) {
          throw new Error(resultadoUnidades.mensaje);
        }

        const unidadesUsuario = resultadoUnidades.unidades;

        if (!vigente) return;

        setUnidades(unidadesUsuario);

        // 2. Extraer IDs de las unidades organizacionales
        const unidadesIds = unidadesUsuario.map((unidad) => unidad.id);

        if (unidadesIds.length === 0) {
          setTipos([]);
          throw new Error(
            "El usuario no tiene unidades organizacionales asignadas.",
          );
        }

        // 3. Consultar tipos de trámite según las unidades
        const resultadoTipos =
          await listarTiposTramitePorUnidadAction(unidadesIds);

        if (!vigente) return;

        if (!resultadoTipos.ok) {
          throw new Error(resultadoTipos.mensaje);
        }

        // 4. Guardar resultados
        const tiposVut = resultadoTipos.tipos.filter(
          (tipo) => tipo.grupo === "ARANCEL",
        );

        setTipos(tiposVut);

        // Reset de dependientes
        setAranceles([]);
        setArancelGeneralId("");
        setArancelDetalleId("");
        setDetalles([]);

        if (tiposVut.length === 1) {
          void seleccionarTipo(tiposVut[0]);
        }
      } catch (error) {
        if (vigente) {
          setError(
            error instanceof Error
              ? error.message
              : "No se pudieron cargar las opciones para iniciar la atención.",
          );
        }
      } finally {
        if (vigente) setCargando(false);
      }
    }

    void cargarDatos();

    return () => {
      vigente = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version]);

  const detallesVisibles = useMemo(
    () =>
      detalles.filter(
        (detalle) =>
          detalle.arancel_general_id === arancelGeneralId &&
          detalle.grupo?.trim().toLocaleUpperCase() === "REQUISITOS",
      ),
    [arancelGeneralId, detalles],
  );
  const detalleSeleccionado = detalles.find(
    (detalle) => detalle.id === arancelDetalleId,
  );
  const pasos = [
    "Solicitud y persona",
    "Documentos",
    "Liquidación",
    "Pago",
    "Finalización",
  ];

  async function seleccionarTipo(tipo: TipoTramite) {
    setTipoId(tipo.id);
    setTipoSeleccionado(tipo);

    // Reset de aranceles/detalles dependientes
    setAranceles([]);
    setArancelGeneralId("");
    setArancelDetalleId("");
    setDetalles([]);
    setError("");

    const unidadId = tipo.unidad_organizacional_id;
    if (!unidadId) {
      setError("El tipo de trámite no tiene unidad ejecutora asociada.");
      return;
    }

    setCargandoAranceles(true);
    try {
      const resultado = await listarArancelesGeneralesPorUnidadesAction([
        unidadId,
      ]);

      if (!resultado.ok) {
        setError(resultado.mensaje);
        return;
      }

      setAranceles(resultado.aranceles);

      // Si solo hay uno, lo seleccionamos automáticamente
      if (resultado.aranceles.length === 1) {
        await seleccionarArancelGeneral(resultado.aranceles[0]);
      }
    } catch {
      setError("No se pudieron cargar los aranceles de esta unidad.");
    } finally {
      setCargandoAranceles(false);
    }
  }

  async function seleccionarArancelGeneral(arancel: ArancelGeneral | null) {
    setArancelGeneralId(arancel?.id ?? "");
    setArancelDetalleId("");
    setDetalles([]);
    setError("");
    if (!arancel) return;
    setCargandoDetalles(true);
    try {
      const resultado = await listarDetallesArancelVutAction(arancel.id);
      if (!resultado.ok) setError(resultado.mensaje);
      else setDetalles(resultado.opciones);
    } catch {
      setError(
        "No se pudieron cargar los requisitos del arancel seleccionado.",
      );
    } finally {
      setCargandoDetalles(false);
    }
  }

  async function registrar() {
    if (
      !tipoId ||
      !fecha ||
      !arancelGeneralId ||
      !arancelDetalleId ||
      !persona
    ) {
      toast.error("Complete el tipo de atención, fecha, servicio y titular.");
      return;
    }
    if (esRepresentante && representantes.length === 0) {
      setError(
        "Agregue al menos una persona natural como representante o solicitante.",
      );
      return;
    }
    setGuardando(true);
    setError("");
    const resultado = await crearTramiteAction({
      tipo_tramite_id: tipoId,
      arancel_detalle_id: arancelDetalleId,
      persona_natural_id: persona.tipo === "NATURAL" ? persona.id : undefined,
      persona_juridica_id: persona.tipo === "JURIDICA" ? persona.id : undefined,
      fecha_ingreso: fecha,
      observaciones: observaciones.trim() || undefined,
      representantes_naturales_ids: esRepresentante
        ? representantes.map(({ id }) => id)
        : [],
    });
    setGuardando(false);
    if (!resultado.ok) {
      setError(resultado.mensaje);
      toast.error(resultado.mensaje);
      return;
    }
    toast.success(`Se inició la atención ${resultado.tramite.nro_tramite}.`);
    router.push(
      `/tramite-aranceles/expedientes/${encodeURIComponent(resultado.tramite.id)}`,
    );
  }

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "230px minmax(0, 1fr)" },
        gap: 2,
      }}
    >
      <Paper
        variant="outlined"
        sx={{ p: 1.5, alignSelf: "start", borderRadius: 2 }}
      >
        <Typography sx={{ mb: 1, px: 0.5, fontWeight: 700 }}>
          Pasos de esta atención
        </Typography>
        <Stack spacing={0.25}>
          {pasos.map((paso, index) => (
            <Button
              key={paso}
              disabled={index > 0 || guardando}
              variant={index === 0 ? "contained" : "text"}
              color={index === 0 ? "primary" : "inherit"}
              startIcon={
                <Box component="span" sx={{ fontSize: 12, width: 18 }}>
                  {index + 1}
                </Box>
              }
              sx={{
                justifyContent: "flex-start",
                textAlign: "left",
                minHeight: 38,
                px: 1,
                textTransform: "none",
              }}
            >
              {paso}
            </Button>
          ))}
        </Stack>
      </Paper>

      <Box sx={{ minWidth: 0 }}>
        <Typography
          variant="overline"
          color="primary.main"
          sx={{ fontWeight: 800 }}
        >
          PASO 1 DE 5
        </Typography>
        <Typography variant="h5" sx={{ mb: 0.25, fontWeight: 750 }}>
          Solicitud y persona
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 1.5 }}>
          Complete la solicitud para registrar el trámite e iniciar la atención
          VUT.
        </Typography>
        <Stack spacing={2}>
          {error ? (
            <Alert
              severity="error"
              action={
                <Button
                  color="inherit"
                  size="small"
                  onClick={() => {
                    setCargando(true);
                    setError("");
                    setVersion((value) => value + 1);
                  }}
                >
                  Reintentar
                </Button>
              }
            >
              {error}
            </Alert>
          ) : null}
          {cargando ? (
            <Paper
              variant="outlined"
              sx={{ p: 4, display: "flex", justifyContent: "center" }}
            >
              <CircularProgress size={28} />
            </Paper>
          ) : (
            <>
              <Paper
                variant="outlined"
                sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}
              >
                <Typography variant="h6" sx={{ mb: 1.5, fontWeight: 700 }}>
                  Solicitud y persona
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 2 }}
                >
                  Seleccione el tipo de atención y el servicio que se
                  registrarán en el trámite VUT.
                </Typography>
                {tipos.length ? (
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: {
                        xs: "1fr",
                        sm: "repeat(2, minmax(0, 1fr))",
                      },
                      gap: 1.5,
                      mb: 2,
                    }}
                  >
                    {tipos.map((tipo) => (
                      <Card
                        key={tipo.id}
                        variant="outlined"
                        sx={{
                          borderColor:
                            tipoId === tipo.id ? "primary.main" : "divider",
                          bgcolor:
                            tipoId === tipo.id
                              ? "action.selected"
                              : "background.paper",
                        }}
                      >
                        <CardActionArea
                          onClick={() => void seleccionarTipo(tipo)}
                          disabled={cargandoAranceles}
                        >
                          <CardContent sx={{ p: 1.5 }}>
                            <Typography sx={{ fontWeight: 700 }}>
                              {tipo.nombre}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {tipo.descripcion ||
                                "Atención de trámites y servicios."}
                            </Typography>
                          </CardContent>
                        </CardActionArea>
                      </Card>
                    ))}
                  </Box>
                ) : (
                  <Alert severity="warning" sx={{ mb: 2 }}>
                    No hay tipos de atención configurados.
                  </Alert>
                )}
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                    gap: 2,
                  }}
                >
                  <TextField
                    required
                    type="date"
                    label="Fecha de recepción"
                    value={fecha}
                    onChange={(event) => setFecha(event.target.value)}
                    slotProps={{ inputLabel: { shrink: true } }}
                  />
                  <Autocomplete
                    options={aranceles}
                    value={
                      aranceles.find(
                        (arancel) => arancel.id === arancelGeneralId,
                      ) ?? null
                    }
                    onChange={(_, arancel) => {
                      void seleccionarArancelGeneral(arancel);
                    }}
                    getOptionLabel={(arancel) => arancel.nombre}
                    isOptionEqualToValue={(opcion, valor) =>
                      opcion.id === valor.id
                    }
                    disabled={!tipoId || cargandoAranceles}
                    loading={cargandoAranceles}
                    noOptionsText={
                      !tipoId
                        ? "Primero seleccione el tipo de atención."
                        : cargandoAranceles
                          ? "Cargando aranceles…"
                          : "No hay aranceles generales para esta unidad."
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        required
                        label="Arancel general"
                        placeholder="Buscar arancel general…"
                        helperText={
                          cargandoAranceles
                            ? "Cargando aranceles de la unidad…"
                            : tipoId
                              ? "Aranceles de la unidad ejecutora del tipo seleccionado."
                              : undefined
                        }
                      />
                    )}
                  />
                  <Autocomplete
                    options={detallesVisibles}
                    value={
                      detallesVisibles.find(
                        (detalle) => detalle.id === arancelDetalleId,
                      ) ?? null
                    }
                    onChange={(_, detalle) =>
                      setArancelDetalleId(detalle?.id ?? "")
                    }
                    getOptionLabel={(detalle) =>
                      `${detalle.nro_arancel} · ${detalle.descripcion}`
                    }
                    isOptionEqualToValue={(opcion, valor) =>
                      opcion.id === valor.id
                    }
                    groupBy={(detalle) => detalle.grupo}
                    disabled={!arancelGeneralId}
                    loading={cargandoDetalles}
                    noOptionsText={
                      arancelGeneralId
                        ? "No hay detalles del grupo REQUISITOS para este arancel."
                        : "Primero seleccione el arancel general."
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        required
                        label="Arancel detallado / requisito"
                        placeholder="Buscar por número o descripción…"
                        helperText={
                          cargandoDetalles
                            ? "Cargando requisitos…"
                            : "Se muestran los detalles del grupo REQUISITOS."
                        }
                      />
                    )}
                  />
                </Box>
                {detalleSeleccionado ? (
                  <Alert severity="info" sx={{ mt: 2 }}>
                    Servicio seleccionado: {detalleSeleccionado.descripcion}
                    {detalleSeleccionado.monto != null
                      ? ` · Bs ${detalleSeleccionado.monto}`
                      : ""}
                  </Alert>
                ) : null}
                {tipoId && !cargandoAranceles && aranceles.length === 0 ? (
                  <Alert severity="warning" sx={{ mt: 2 }}>
                    No hay aranceles generales activos para la unidad del tipo
                    seleccionado.
                  </Alert>
                ) : null}
              </Paper>

              <Paper
                variant="outlined"
                sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}
              >
                <Typography variant="h6" sx={{ mb: 1.5, fontWeight: 700 }}>
                  Titular del trámite
                </Typography>
                {persona ? (
                  <Paper
                    variant="outlined"
                    sx={{
                      p: 1.75,
                      borderColor: "success.main",
                      bgcolor: "action.hover",
                    }}
                  >
                    <Stack
                      direction={{ xs: "column", sm: "row" }}
                      sx={{
                        alignItems: { sm: "center" },
                        justifyContent: "space-between",
                        gap: 1.5,
                      }}
                    >
                      <Stack
                        direction="row"
                        spacing={1.25}
                        sx={{ alignItems: "center" }}
                      >
                        <CheckCircleOutlinedIcon color="success" />
                        <Box>
                          <Typography
                            variant="caption"
                            color="success.dark"
                            sx={{ fontWeight: 800, textTransform: "uppercase" }}
                          >
                            Titular seleccionado
                          </Typography>
                          <Typography sx={{ fontWeight: 700 }}>
                            {persona.nombre}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {persona.tipo === "NATURAL"
                              ? "Persona natural"
                              : "Persona jurídica"}{" "}
                            · {persona.documento}
                          </Typography>
                        </Box>
                      </Stack>
                      <Button
                        variant="outlined"
                        onClick={() => {
                          setPersona(null);
                          setEsRepresentante(false);
                          setRepresentantes([]);
                          setAgregandoRepresentante(false);
                        }}
                      >
                        Cambiar persona
                      </Button>
                    </Stack>
                  </Paper>
                ) : (
                  <>
                    <PersonaCatalogoPicker compact onSeleccionar={setPersona} />
                    <Typography variant="caption" color="text.secondary">
                      Busque antes de registrar una nueva persona. La ficha
                      podrá reutilizarse en cualquier atención.
                    </Typography>
                  </>
                )}

                <FormControlLabel
                  sx={{ mt: 2 }}
                  control={
                    <Checkbox
                      checked={esRepresentante}
                      onChange={(event) => {
                        setEsRepresentante(event.target.checked);
                        if (event.target.checked)
                          setAgregandoRepresentante(true);
                        else {
                          setRepresentantes([]);
                          setAgregandoRepresentante(false);
                        }
                      }}
                    />
                  }
                  label="Agregar representantes o solicitantes adicionales (personas naturales)"
                />

                {esRepresentante ? (
                  <Box sx={{ mt: 1.5 }}>
                    <Stack
                      direction={{ xs: "column", sm: "row" }}
                      sx={{
                        alignItems: { sm: "center" },
                        justifyContent: "space-between",
                        gap: 1,
                        mb: 1,
                      }}
                    >
                      <Box>
                        <Typography
                          variant="subtitle2"
                          sx={{ fontWeight: 700 }}
                        >
                          Representantes / solicitantes
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Agregue una o más personas naturales.
                        </Typography>
                      </Box>
                      {!agregandoRepresentante ? (
                        <Button
                          variant="outlined"
                          onClick={() => setAgregandoRepresentante(true)}
                        >
                          Agregar persona
                        </Button>
                      ) : null}
                    </Stack>
                    <Stack spacing={1}>
                      {representantes.map((representante) => (
                        <Paper
                          key={representante.id}
                          variant="outlined"
                          sx={{
                            p: 1.25,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 1,
                          }}
                        >
                          <Box>
                            <Typography sx={{ fontWeight: 700 }}>
                              {representante.nombre}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Persona natural · {representante.documento}
                            </Typography>
                          </Box>
                          <Chip
                            label="Quitar"
                            onDelete={() =>
                              setRepresentantes((actuales) =>
                                actuales.filter(
                                  ({ id }) => id !== representante.id,
                                ),
                              )
                            }
                          />
                        </Paper>
                      ))}
                      {agregandoRepresentante ? (
                        <PersonaCatalogoPicker
                          soloNatural
                          compact
                          onSeleccionar={(seleccionada) => {
                            if (
                              seleccionada.id === persona?.id ||
                              representantes.some(
                                ({ id }) => id === seleccionada.id,
                              )
                            ) {
                              toast.error(
                                "Esta persona ya está seleccionada como titular o representante.",
                              );
                              return;
                            }
                            setRepresentantes((actuales) => [
                              ...actuales,
                              seleccionada,
                            ]);
                            setAgregandoRepresentante(false);
                          }}
                        />
                      ) : null}
                    </Stack>
                  </Box>
                ) : null}
              </Paper>

              <Paper
                variant="outlined"
                sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}
              >
                <Typography variant="h6" sx={{ mb: 1.5, fontWeight: 700 }}>
                  Información adicional
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  minRows={3}
                  label="Observaciones"
                  value={observaciones}
                  onChange={(event) => setObservaciones(event.target.value)}
                />
              </Paper>

              <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                <Stack
                  direction={{ xs: "column-reverse", sm: "row" }}
                  sx={{
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 1,
                  }}
                >
                  <Button href="/tramite-aranceles" color="inherit">
                    Cancelar
                  </Button>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: { xs: "none", sm: "block" } }}
                  >
                    Complete la solicitud para continuar a documentos.
                  </Typography>
                  <Button
                    variant="contained"
                    onClick={() => void registrar()}
                    disabled={
                      guardando ||
                      cargandoAranceles ||
                      tipos.length === 0 ||
                      aranceles.length === 0
                    }
                    endIcon={
                      guardando ? (
                        <CircularProgress size={16} color="inherit" />
                      ) : (
                        <ArrowForwardOutlinedIcon />
                      )
                    }
                  >
                    {guardando ? "Registrando atención…" : "Siguiente paso →"}
                  </Button>
                </Stack>
              </Paper>
            </>
          )}
        </Stack>
      </Box>
    </Box>
  );
}
