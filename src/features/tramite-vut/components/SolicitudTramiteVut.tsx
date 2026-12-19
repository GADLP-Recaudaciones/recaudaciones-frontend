"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Autocomplete,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  Step,
  StepLabel,
  Stepper,
  TextField,
  Typography,
} from "@mui/material";
import ArrowBackIosNewOutlinedIcon from "@mui/icons-material/ArrowBackIosNewOutlined";
import ArrowForwardIosOutlinedIcon from "@mui/icons-material/ArrowForwardIosOutlined";
import ArrowForwardOutlinedIcon from "@mui/icons-material/ArrowForwardOutlined";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";
import PersonAddAltOutlinedIcon from "@mui/icons-material/PersonAddAltOutlined";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import { useToast } from "@/common/components/ToastProvider";
import {
  PersonaCatalogoPicker,
  type PersonaSeleccionada,
} from "@/features/tributaria/atencion/components/PersonaCatalogoPicker";
import type { ArancelGeneral } from "@/features/aranceles/arancel-general/tipos";
import type { ArancelDetalle } from "@/features/aranceles/detalles/tipos";
import {
  actualizarTramiteCompletoActionTA,
  crearTramiteActionTA,
  listarArancelesGeneralesPorUnidadesActionTA,
  listarDetallesArancelVutActionTA,
  listarTiposTramitePorUnidadActionTA,
  obtenerMisUnidadesActionTA,
  obtenerTramiteParaEdicionActionTA,
} from "../acciones";
import type { TipoTramite } from "../tipos";
import { UnidadUsuarioResponse } from "@/features/seguridad/usuarios/tipos";

const PASOS = [
  "Solicitud y persona",
  "Documentos",
  "Liquidación",
  "Pago",
  "Finalización",
];

const VERDE_BG = "rgba(46, 125, 50, 0.08)";
const VERDE_BORDE = "success.main";

function fechaLocalActual(): string {
  const ahora = new Date();
  return `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, "0")}-${String(ahora.getDate()).padStart(2, "0")}`;
}

function normalizar(texto: string): string {
  return texto
    .toLocaleLowerCase("es")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/* ─────────────── Tarjeta de tipo ─────────────── */
function TarjetaTipo({
  tipo,
  seleccionado,
  onSelect,
  disabled,
}: {
  tipo: TipoTramite;
  seleccionado: boolean;
  onSelect: () => void;
  disabled?: boolean;
}) {
  return (
    <Paper
      variant="outlined"
      onClick={disabled ? undefined : onSelect}
      sx={{
        p: 2,
        height: "100%",
        minHeight: 145,
        width: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.6 : 1,
        borderRadius: 2,
        borderWidth: seleccionado ? 2 : 1,
        borderColor: seleccionado ? "success.main" : "divider",
        bgcolor: seleccionado ? "rgba(46, 125, 50, 0.06)" : "background.paper",
        boxShadow: seleccionado
          ? "0 4px 14px rgba(46, 125, 50, 0.12)"
          : "0 2px 8px rgba(0,0,0,0.035)",
        transition: "all .2s ease",
        position: "relative",
        overflow: "hidden",
        "&:hover": disabled
          ? undefined
          : {
              transform: "translateY(-3px)",
              borderColor: "success.main",
              boxShadow: "0 7px 18px rgba(0,0,0,0.09)",
            },
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          mb: 2,
        }}
      >
        {seleccionado ? (
          <Chip
            size="small"
            color="success"
            icon={<CheckCircleOutlineOutlinedIcon />}
            label="Seleccionado"
            sx={{ fontWeight: 700, fontSize: 12 }}
          />
        ) : (
          <Typography
            variant="caption"
            color="text.disabled"
            sx={{ fontWeight: 600 }}
          >
            Seleccionar
          </Typography>
        )}
      </Box>

      <Box sx={{ flex: 1 }}>
        <Typography
          sx={{
            fontWeight: 800,
            fontSize: 14,
            lineHeight: 1.4,
            color: seleccionado ? "success.dark" : "text.primary",
            mb: 0.75,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {tipo.nombre}
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            fontSize: 12,
            lineHeight: 1.5,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {tipo.descripcion || "Atención de trámites y servicios."}
        </Typography>
      </Box>
    </Paper>
  );
}

export function SolicitudTramiteVut({ tramiteId }: { tramiteId?: string }) {
  const router = useRouter();
  const toast = useToast();
  const modoEdicion = Boolean(tramiteId);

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
  // Representantes (no titulares)
  const [esRepresentante, setEsRepresentante] = useState(false);
  const [representantes, setRepresentantes] = useState<PersonaSeleccionada[]>(
    [],
  );
  const [agregandoRepresentante, setAgregandoRepresentante] = useState(false);

  // Titulares adicionales (múltiples titulares)
  const [esTitularAdicional, setEsTitularAdicional] = useState(false);
  const [titularesAdicionales, setTitularesAdicionales] = useState<
    PersonaSeleccionada[]
  >([]);
  const [agregandoTitularAdicional, setAgregandoTitularAdicional] =
    useState(false);
  const [fecha, setFecha] = useState(fechaLocalActual);
  const [observaciones, setObservaciones] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [version, setVersion] = useState(0);
  const [unidades, setUnidades] = useState<UnidadUsuarioResponse[]>([]);
  const [busquedaTipo, setBusquedaTipo] = useState("");

  /* Carrusel */
  const carruselRef = useRef<HTMLDivElement | null>(null);
  const [puedeIzq, setPuedeIzq] = useState(false);
  const [puedeDer, setPuedeDer] = useState(false);

  /* ─────────── Carga inicial ─────────── */
  useEffect(() => {
    let vigente = true;

    async function cargarDatos() {
      setCargando(true);
      setError("");

      try {
        const resultadoUnidades = await obtenerMisUnidadesActionTA();
        if (!resultadoUnidades.ok) throw new Error(resultadoUnidades.mensaje);
        const unidadesUsuario = resultadoUnidades.unidades;
        if (!vigente) return;
        setUnidades(unidadesUsuario);

        const unidadesIds = unidadesUsuario.map((u) => u.id);
        if (unidadesIds.length === 0) {
          setTipos([]);
          throw new Error(
            "El usuario no tiene unidades organizacionales asignadas.",
          );
        }

        const resultadoTipos =
          await listarTiposTramitePorUnidadActionTA(unidadesIds);
        if (!vigente) return;
        if (!resultadoTipos.ok) throw new Error(resultadoTipos.mensaje);

        const tiposVut = resultadoTipos.tipos.filter(
          (tipo) => tipo.grupo === "ARANCEL" && tipo.estado === "ACTIVO",
        );
        setTipos(tiposVut);

        setAranceles([]);
        setArancelGeneralId("");
        setArancelDetalleId("");
        setDetalles([]);

        if (!tramiteId && tiposVut.length === 1) {
          void seleccionarTipo(tiposVut[0]);
        }

        // precarga en edición SIN usar seleccionarTipo,
        // porque seleccionarTipo resetea arancelGeneralId / detalles.
        if (tramiteId) {
          const edicion = await obtenerTramiteParaEdicionActionTA(tramiteId);
          if (!vigente) return;
          if (!edicion.ok) {
            setError(edicion.mensaje);
            return;
          }
          const t = edicion.tramite;

          // 1) Tipo
          const tipoEncontrado = tiposVut.find(
            (x) => x.id === t.tipo_tramite_id,
          );
          if (!tipoEncontrado) {
            setError(
              "El tipo de trámite del expediente ya no está disponible.",
            );
            return;
          }
          setTipoId(tipoEncontrado.id);
          setTipoSeleccionado(tipoEncontrado);

          // 2) Aranceles generales de la unidad (sin resetear IDs)
          if (tipoEncontrado.unidad_organizacional_id) {
            setCargandoAranceles(true);
            const arr = await listarArancelesGeneralesPorUnidadesActionTA([
              tipoEncontrado.unidad_organizacional_id,
            ]);
            if (!vigente) return;
            let lista = arr.ok ? arr.aranceles : [];

            // si el arancel_general_id del trámite no está en la lista
            // (p. ej. relación cruzada), lo agregamos como placeholder para que
            // el Autocomplete lo pinte y el usuario pueda guardar sin tocar.
            if (
              t.arancel_general_id &&
              !lista.some((a) => a.id === t.arancel_general_id)
            ) {
              lista = [
                {
                  id: t.arancel_general_id,
                  nombre: `Arancel general ${t.arancel_general_id.slice(0, 8)}…`,
                  // rellena los campos mínimos que use ArancelGeneral
                  // (estado, descripcion, etc.) según tu tipo
                } as ArancelGeneral,
                ...lista,
              ];
            }

            setAranceles(lista);
            setCargandoAranceles(false);
          }

          // 3) Arancel general + detalle
          if (t.arancel_general_id) {
            setArancelGeneralId(t.arancel_general_id);
            setCargandoDetalles(true);
            const det = await listarDetallesArancelVutActionTA(
              t.arancel_general_id,
            );
            if (!vigente) return;
            if (det.ok) setDetalles(det.opciones);
            setCargandoDetalles(false);
            if (t.arancel_detalle_id) {
              setArancelDetalleId(t.arancel_detalle_id);
            }
          }

          // 4) Titular principal
          if (t.titular) {
            setPersona({
              id:
                t.titular.persona_natural_id ??
                t.titular.persona_juridica_id ??
                "",
              tipo: t.titular.tipo,
              nombre: t.titular.nombre,
              documento: t.titular.documento ?? "",
            });
          }

          // 4.1) Titulares adicionales
          if (t.titulares_adicionales && t.titulares_adicionales.length > 0) {
            setEsTitularAdicional(true);
            setTitularesAdicionales(
              t.titulares_adicionales.map((r) => ({
                id: r.persona_natural_id ?? r.persona_juridica_id ?? "",
                tipo: r.tipo,
                nombre: r.nombre,
                documento: r.documento ?? "",
              })),
            );
          }

          // 5) Representantes
          if (t.representantes.length) {
            setEsRepresentante(true);
            setRepresentantes(
              t.representantes.map((r) => ({
                id: r.persona_natural_id ?? "",
                tipo: r.tipo,
                nombre: r.nombre,
                documento: r.documento ?? "",
              })),
            );
          }

          // 6) Fecha y observaciones
          setFecha(t.fecha_ingreso);
          setObservaciones(t.observaciones ?? "");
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
  }, [version, tramiteId]);

  /* ─────────── Derivados ─────────── */
  const detallesVisibles = useMemo(
    () =>
      detalles.filter(
        (detalle) =>
          detalle.arancel_general_id === arancelGeneralId &&
          detalle.grupo?.trim().toLocaleUpperCase() === "REQUISITOS",
      ),
    [arancelGeneralId, detalles],
  );

  const tiposFiltrados = useMemo(() => {
    const consulta = normalizar(busquedaTipo.trim());
    if (!consulta) return tipos;
    return tipos.filter((tipo) => {
      const texto = normalizar(`${tipo.nombre} ${tipo.descripcion ?? ""}`);
      return texto.includes(consulta);
    });
  }, [busquedaTipo, tipos]);

  /* ─────────── Flechas carrusel ─────────── */
  useEffect(() => {
    const el = carruselRef.current;
    if (!el) return;
    const actualizar = () => {
      setPuedeIzq(el.scrollLeft > 4);
      setPuedeDer(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    };
    actualizar();
    el.addEventListener("scroll", actualizar);
    window.addEventListener("resize", actualizar);
    return () => {
      el.removeEventListener("scroll", actualizar);
      window.removeEventListener("resize", actualizar);
    };
  }, [tiposFiltrados]);

  function scrollCarrusel(dir: "izq" | "der") {
    const el = carruselRef.current;
    if (!el) return;
    const paso = el.clientWidth * 0.85;
    el.scrollBy({
      left: dir === "der" ? paso : -paso,
      behavior: "smooth",
    });
  }

  /* ─────────── Acciones ─────────── */
  async function seleccionarTipo(tipo: TipoTramite) {
    setTipoId(tipo.id);
    setTipoSeleccionado(tipo);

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
      const resultado = await listarArancelesGeneralesPorUnidadesActionTA([
        unidadId,
      ]);
      if (!resultado.ok) {
        setError(resultado.mensaje);
        return;
      }
      setAranceles(resultado.aranceles);

      if (!tramiteId && resultado.aranceles.length === 1) {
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
      const resultado = await listarDetallesArancelVutActionTA(arancel.id);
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
    if (!tipoId || !fecha || !persona) {
      toast.error("Complete el tipo de atención, fecha y titular.");
      return;
    }

    // validar por objetos, no solo por IDs. Así no se pinta verde
    // ni se permite guardar si el Autocomplete está vacío aunque el ID exista.
    const generalSeleccionado = aranceles.find(
      (a) => a.id === arancelGeneralId,
    );
    const detalleSeleccionado = detallesVisibles.find(
      (d) => d.id === arancelDetalleId,
    );
    if (!generalSeleccionado || !detalleSeleccionado) {
      toast.error(
        "Seleccione el arancel general y el arancel detalle antes de guardar.",
      );
      return;
    }

    // si el switch de "agregar personas" está activo pero vacío,
    // se desactiva solo + toast informativo. No bloquea el guardado.
    const representantesFinales = esRepresentante
      ? representantes.map(({ id }) => id)
      : [];
    if (esRepresentante && representantesFinales.length === 0) {
      setEsRepresentante(false);
      setAgregandoRepresentante(false);
    }

    setGuardando(true);
    setError("");

    const titularesAdicionalesPayload = esTitularAdicional
      ? titularesAdicionales.map((t) => ({ id: t.id, tipo: t.tipo }))
      : [];

    const payloadBase = {
      tipo_tramite_id: tipoId,
      arancel_detalle_id: arancelDetalleId,
      fecha_ingreso: fecha,
      observaciones: observaciones.trim() || undefined,
      persona_natural_id: persona.tipo === "NATURAL" ? persona.id : undefined,
      persona_juridica_id: persona.tipo === "JURIDICA" ? persona.id : undefined,
      representantes_naturales_ids: representantesFinales,
      titulares_adicionales: titularesAdicionalesPayload,
    };

    const resultado = modoEdicion
      ? await actualizarTramiteCompletoActionTA({
          tramite_id: tramiteId!,
          ...payloadBase,
          // enviar el general solo si hay objeto seleccionado.
          arancel_general_id: generalSeleccionado.id,
        })
      : await crearTramiteActionTA(payloadBase);

    setGuardando(false);
    if (!resultado.ok) {
      setError(resultado.mensaje);
      toast.error(resultado.mensaje);
      return;
    }
    toast.success(
      modoEdicion
        ? "Los cambios se guardaron correctamente."
        : `Se inició la atención ${resultado.tramite.nro_tramite}.`,
    );
    router.push(
      `/tramite-aranceles/expedientes/${encodeURIComponent(resultado.tramite.id)}`,
    );
  }

  /* ─────────── Render ─────────── */
  return (
    <Box sx={{ width: "100%", minWidth: 0, mx: "auto" }}>
      {/* Stepper */}
      <Paper
        variant="outlined"
        sx={{
          p: { xs: 1, sm: 1.5, md: 2 },
          mb: { xs: 2, md: 3 },
          borderRadius: 2,
          overflowX: "auto",
        }}
      >
        <Stepper
          activeStep={0}
          alternativeLabel
          sx={{ minWidth: { xs: 520, sm: "auto" } }}
        >
          {PASOS.map((paso) => (
            <Step key={paso}>
              <StepLabel>{paso}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </Paper>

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
            sx={{ p: 5, display: "flex", justifyContent: "center" }}
          >
            <CircularProgress size={28} />
          </Paper>
        ) : (
          <>
            {/* ─────────── Tipo de atención ─────────── */}
            <Paper
              variant="outlined"
              sx={{ p: { xs: 1.5, sm: 2, md: 2.5 }, borderRadius: 2 }}
            >
              <Stack
                direction="row"
                sx={{
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 1,
                  mb: 1.5,
                }}
              >
                <Typography variant="h6" sx={{ fontWeight: 700, fontSize: 16 }}>
                  Tipo de atención
                </Typography>
                <Chip
                  size="small"
                  color={tipoSeleccionado ? "success" : "warning"}
                  label={tipoSeleccionado ? "Seleccionado" : "Sin seleccionar"}
                />
              </Stack>

              {tipos.length ? (
                <>
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Buscar tipo de atención…"
                    value={busquedaTipo}
                    onChange={(event) => setBusquedaTipo(event.target.value)}
                    slotProps={{
                      input: {
                        startAdornment: (
                          <InputAdornment position="start">
                            <SearchOutlinedIcon fontSize="small" />
                          </InputAdornment>
                        ),
                      },
                    }}
                    sx={{ mb: 1.5 }}
                  />

                  {tiposFiltrados.length ? (
                    <Box sx={{ position: "relative" }}>
                      {puedeIzq ? (
                        <IconButton
                          aria-label="Anterior"
                          onClick={() => scrollCarrusel("izq")}
                          size="small"
                          sx={{
                            position: "absolute",
                            top: "50%",
                            left: -12,
                            transform: "translateY(-50%)",
                            zIndex: 2,
                            bgcolor: "background.paper",
                            boxShadow: 1,
                            border: "1px solid",
                            borderColor: "divider",
                            "&:hover": { bgcolor: "background.paper" },
                          }}
                        >
                          <ArrowBackIosNewOutlinedIcon sx={{ fontSize: 14 }} />
                        </IconButton>
                      ) : null}

                      <Box
                        ref={carruselRef}
                        sx={{
                          display: "grid",
                          gridAutoFlow: "column",
                          gridAutoColumns: {
                            xs: "minmax(200px, 88%)",
                            sm: "minmax(200px, 46%)",
                            md: "minmax(200px, 31%)",
                          },
                          gap: 1.25,
                          overflowX: "auto",
                          scrollSnapType: "x mandatory",
                          pb: 0.5,
                          px: { xs: 0, sm: 0.5 },
                          scrollbarWidth: "thin",
                          "&::-webkit-scrollbar": { height: 6 },
                          "&::-webkit-scrollbar-thumb": {
                            bgcolor: "divider",
                            borderRadius: 3,
                          },
                        }}
                      >
                        {tiposFiltrados.map((tipo) => (
                          <Box
                            key={tipo.id}
                            sx={{ scrollSnapAlign: "start", display: "flex" }}
                          >
                            <TarjetaTipo
                              tipo={tipo}
                              seleccionado={tipoId === tipo.id}
                              onSelect={() => void seleccionarTipo(tipo)}
                              disabled={cargandoAranceles}
                            />
                          </Box>
                        ))}
                      </Box>

                      {puedeDer ? (
                        <IconButton
                          aria-label="Siguiente"
                          onClick={() => scrollCarrusel("der")}
                          size="small"
                          sx={{
                            position: "absolute",
                            top: "50%",
                            right: -12,
                            transform: "translateY(-50%)",
                            zIndex: 2,
                            bgcolor: "background.paper",
                            boxShadow: 1,
                            border: "1px solid",
                            borderColor: "divider",
                            "&:hover": { bgcolor: "background.paper" },
                          }}
                        >
                          <ArrowForwardIosOutlinedIcon sx={{ fontSize: 14 }} />
                        </IconButton>
                      ) : null}
                    </Box>
                  ) : (
                    <Alert severity="info">
                      No hay tipos que coincidan con “{busquedaTipo}”.
                    </Alert>
                  )}

                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: "block", mt: 1 }}
                  >
                    {tiposFiltrados.length} tipo(s)
                    {busquedaTipo ? ` para “${busquedaTipo}”` : ""}
                  </Typography>
                </>
              ) : (
                <Alert severity="warning">
                  No hay tipos de atención configurados.
                </Alert>
              )}
            </Paper>

            {/* ─────────── Datos del servicio ─────────── */}
            <Paper
              variant="outlined"
              sx={{ p: { xs: 1.5, sm: 2, md: 2.5 }, borderRadius: 2 }}
            >
              <Typography
                variant="h6"
                sx={{ mb: 2, fontWeight: 700, fontSize: 16 }}
              >
                Datos del servicio
              </Typography>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", md: "1fr 1fr 1fr" },
                  gap: 2,
                }}
              >
                <Paper
                  variant="outlined"
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    px: 1.75,
                    py: 1.25,
                    borderRadius: 2,
                    bgcolor: "action.hover",
                    borderColor: "divider",
                    minHeight: 56,
                  }}
                >
                  <Avatar
                    variant="rounded"
                    sx={{
                      width: 38,
                      height: 38,
                      bgcolor: "success.light",
                      color: "success.dark",
                    }}
                  >
                    <CheckCircleOutlineOutlinedIcon fontSize="small" />
                  </Avatar>

                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ display: "block", lineHeight: 1.4 }}
                    >
                      Fecha de recepción
                    </Typography>

                    <Typography
                      variant="body2"
                      sx={{ fontWeight: 700, color: "text.primary" }}
                    >
                      {new Date(`${fecha}T12:00:00`).toLocaleDateString(
                        "es-BO",
                        {
                          day: "2-digit",
                          month: "long",
                          year: "numeric",
                        },
                      )}
                    </Typography>
                  </Box>
                </Paper>

                <Autocomplete
                  size="small"
                  options={aranceles}
                  value={
                    aranceles.find(
                      (arancel) => arancel.id === arancelGeneralId,
                    ) ?? null
                  }
                  onChange={(_, arancel) => {
                    void seleccionarArancelGeneral(arancel);
                  }}
                  getOptionLabel={(arancel) =>
                    `${arancel.codigo} · ${arancel.nombre} · ${arancel.descripcion ?? ""}`
                  }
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
                  renderOption={(props, arancel) => {
                    const { key, ...opcionProps } = props;
                    return (
                      <Box
                        component="li"
                        key={key}
                        {...opcionProps}
                        sx={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "flex-start",
                          justifyContent: "flex-start",
                          textAlign: "left",
                          width: "100%",
                          gap: 0.25,
                          py: 1,
                          px: 1.5,
                          "& .MuiTypography-root": { textAlign: "left" },
                        }}
                      >
                        <Typography
                          sx={{
                            fontWeight: 800,
                            fontSize: 14,
                            color: "primary.main",
                            lineHeight: 1.3,
                            textAlign: "left",
                            width: "100%",
                          }}
                        >
                          {arancel.codigo}
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.primary"
                          sx={{
                            lineHeight: 1.35,
                            textAlign: "left",
                            width: "100%",
                          }}
                        >
                          {arancel.nombre}
                        </Typography>
                        {arancel.descripcion ? (
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{
                              lineHeight: 1.3,
                              textAlign: "left",
                              width: "100%",
                            }}
                          >
                            {arancel.descripcion}
                          </Typography>
                        ) : null}
                      </Box>
                    );
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      required
                      label="Arancel general"
                      placeholder="Buscar arancel general…"
                      sx={
                        // verde solo si HAY objeto seleccionado
                        aranceles.find((a) => a.id === arancelGeneralId)
                          ? {
                              "& .MuiOutlinedInput-root": {
                                bgcolor: VERDE_BG,
                                "& fieldset": { borderColor: VERDE_BORDE },
                              },
                            }
                          : undefined
                      }
                    />
                  )}
                />

                <Autocomplete
                  size="small"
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
                  disabled={!arancelGeneralId}
                  loading={cargandoDetalles}
                  noOptionsText={
                    arancelGeneralId
                      ? "No hay detalles del grupo REQUISITOS para este arancel."
                      : "Primero seleccione el arancel general."
                  }
                  renderOption={(props, detalle) => {
                    const { key, ...opcionProps } = props;
                    return (
                      <Box
                        component="li"
                        key={key}
                        {...opcionProps}
                        sx={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "flex-start",
                          justifyContent: "flex-start",
                          textAlign: "left",
                          width: "100%",
                          gap: 0.25,
                          py: 1,
                          px: 1.5,
                          "& .MuiTypography-root": { textAlign: "left" },
                        }}
                      >
                        <Typography
                          sx={{
                            fontWeight: 800,
                            fontSize: 14,
                            color: "primary.main",
                            lineHeight: 1.3,
                            textAlign: "left",
                            width: "100%",
                          }}
                        >
                          {detalle.nro_arancel}
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.primary"
                          sx={{
                            lineHeight: 1.35,
                            textAlign: "left",
                            width: "100%",
                          }}
                        >
                          {detalle.descripcion}
                        </Typography>
                        {detalle.grupo ? (
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{
                              lineHeight: 1.2,
                              textAlign: "left",
                              width: "100%",
                            }}
                          >
                            {detalle.grupo}
                          </Typography>
                        ) : null}
                      </Box>
                    );
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      required
                      label="Arancel detallado / requisito"
                      placeholder="Buscar por número o descripción…"
                      sx={
                        // verde solo si HAY objeto seleccionado
                        detallesVisibles.find((d) => d.id === arancelDetalleId)
                          ? {
                              "& .MuiOutlinedInput-root": {
                                bgcolor: VERDE_BG,
                                "& fieldset": { borderColor: VERDE_BORDE },
                              },
                            }
                          : undefined
                      }
                    />
                  )}
                />
              </Box>
              {tipoId && !cargandoAranceles && aranceles.length === 0 ? (
                <Alert severity="warning" sx={{ mt: 2 }}>
                  No hay aranceles generales activos para la unidad del tipo
                  seleccionado.
                </Alert>
              ) : null}
            </Paper>

            {/* ─────────── Titulares ─────────── */}
            <Paper
              variant="outlined"
              sx={{ p: { xs: 1.5, sm: 2, md: 2.5 }, borderRadius: 2 }}
            >
              <Typography
                variant="h6"
                sx={{ mb: 1.5, fontWeight: 700, fontSize: 16 }}
              >
                Titulares del trámite
              </Typography>

              {/* Lista unificada de titulares */}
              {persona ? (
                <>
                  <Stack spacing={1}>
                    {/* Titular Principal */}
                    <Paper
                      variant="outlined"
                      sx={{
                        p: 1.5,
                        borderRadius: 2,
                        bgcolor: VERDE_BG,
                        borderColor: VERDE_BORDE,
                      }}
                    >
                      <Stack
                        direction={{ xs: "column", sm: "row" }}
                        spacing={1.5}
                        sx={{ alignItems: { sm: "center" } }}
                      >
                        <Avatar
                          sx={{
                            width: 44,
                            height: 44,
                            bgcolor: "success.main",
                            fontSize: 16,
                            fontWeight: 800,
                          }}
                        >
                          {persona.nombre.slice(0, 1).toUpperCase()}
                        </Avatar>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography sx={{ fontWeight: 700 }} noWrap>
                            {persona.nombre}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {persona.tipo === "NATURAL"
                              ? "Persona natural"
                              : "Persona jurídica"}{" "}
                            · {persona.documento}
                          </Typography>
                        </Box>
                        <Button
                          variant="outlined"
                          size="small"
                          color="inherit"
                          onClick={() => {
                            setPersona(null);
                            setEsRepresentante(false);
                            setRepresentantes([]);
                            setAgregandoRepresentante(false);
                            // Al quitar el titular principal, también
                            // limpiamos titulares adicionales y cerramos picker
                            setEsTitularAdicional(false);
                            setTitularesAdicionales([]);
                            setAgregandoTitularAdicional(false);
                          }}
                        >
                          Cambiar
                        </Button>
                      </Stack>
                    </Paper>

                    {/* Titulares Adicionales */}
                    {titularesAdicionales.map((titular, index) => (
                      <Paper
                        key={titular.id}
                        variant="outlined"
                        sx={{
                          p: 1.25,
                          borderRadius: 2,
                          bgcolor: VERDE_BG,
                          borderColor: VERDE_BORDE,
                        }}
                      >
                        <Stack
                          direction="row"
                          spacing={1.25}
                          sx={{ alignItems: "center" }}
                        >
                          <Avatar
                            sx={{
                              width: 44,
                              height: 44,
                              bgcolor: "success.main",
                              fontSize: 16,
                              fontWeight: 800,
                            }}
                          >
                            {titular.nombre.slice(0, 1).toUpperCase()}
                          </Avatar>
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography
                              sx={{
                                fontWeight: 600,
                                fontSize: 14,
                                overflowWrap: "anywhere",
                              }}
                            >
                              {titular.nombre}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {titular.tipo === "NATURAL"
                                ? "Persona natural"
                                : "Persona jurídica"}{" "}
                              · {titular.documento}
                            </Typography>
                          </Box>
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() =>
                              setTitularesAdicionales((actuales) =>
                                actuales.filter(({ id }) => id !== titular.id),
                              )
                            }
                          >
                            <CloseOutlinedIcon fontSize="small" />
                          </IconButton>
                        </Stack>
                      </Paper>
                    ))}
                  </Stack>

                  {/* Botón y picker SOLO si hay titular principal seleccionado */}
                  {!agregandoTitularAdicional ? (
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<PersonAddAltOutlinedIcon fontSize="small" />}
                      onClick={() => setAgregandoTitularAdicional(true)}
                      size="small"
                      sx={{
                        mt: 2,
                        py: 1,
                        borderStyle: "dashed",
                        textTransform: "none",
                        fontWeight: 600,
                      }}
                    >
                      Agregar otro titular
                    </Button>
                  ) : (
                    <Paper
                      variant="outlined"
                      sx={{
                        mt: 2,
                        p: 1.5,
                        borderRadius: 2,
                        bgcolor: "background.paper",
                      }}
                    >
                      <Stack
                        direction="row"
                        sx={{
                          justifyContent: "space-between",
                          alignItems: "center",
                          mb: 1.5,
                          gap: 1,
                        }}
                      >
                        <Typography sx={{ fontWeight: 700, fontSize: 14 }}>
                          Buscar persona
                        </Typography>
                        <IconButton
                          size="small"
                          onClick={() => setAgregandoTitularAdicional(false)}
                        >
                          <CloseOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Stack>
                      <PersonaCatalogoPicker
                        compact
                        onSeleccionar={(seleccionada) => {
                          if (
                            seleccionada.id === persona?.id ||
                            titularesAdicionales.some(
                              ({ id }) => id === seleccionada.id,
                            ) ||
                            representantes.some(
                              ({ id }) => id === seleccionada.id,
                            )
                          ) {
                            toast.error("Esta persona ya está seleccionada.");
                            return;
                          }
                          setTitularesAdicionales((actuales) => [
                            ...actuales,
                            seleccionada,
                          ]);
                          setEsTitularAdicional(true);
                          setAgregandoTitularAdicional(false);
                        }}
                        origen="TRAMITE_ARANCELES"
                      />
                    </Paper>
                  )}
                </>
              ) : (
                <>
                  <PersonaCatalogoPicker
                    compact
                    onSeleccionar={setPersona}
                    origen="TRAMITE_ARANCELES"
                  />
                  <Typography variant="caption" color="text.secondary">
                    Busque antes de registrar una nueva persona.
                  </Typography>
                </>
              )}
            </Paper>

            {/* ─────────── Representantes ─────────── */}
            <Paper
              variant="outlined"
              sx={{ p: { xs: 1.5, sm: 2, md: 2.5 }, borderRadius: 2 }}
            >
              <Typography
                variant="h6"
                sx={{ mb: 1.5, fontWeight: 700, fontSize: 16 }}
              >
                Representantes / Personas adicionales
              </Typography>

              {representantes.length > 0 ? (
                <Stack spacing={1}>
                  {representantes.map((representante, index) => (
                    <Paper
                      key={representante.id}
                      variant="outlined"
                      sx={{
                        p: 1.25,
                        borderRadius: 2,
                        bgcolor: VERDE_BG,
                        borderColor: VERDE_BORDE,
                      }}
                    >
                      <Stack
                        direction="row"
                        spacing={1.25}
                        sx={{ alignItems: "center" }}
                      >
                        <Avatar
                          sx={{
                            width: 44,
                            height: 44,
                            bgcolor: "success.main",
                            fontSize: 16,
                            fontWeight: 800,
                          }}
                        >
                          {representante.nombre.slice(0, 1).toUpperCase()}
                        </Avatar>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography
                            sx={{
                              fontWeight: 600,
                              fontSize: 14,
                              overflowWrap: "anywhere",
                            }}
                          >
                            {representante.nombre}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {representante.tipo === "NATURAL"
                              ? "Persona natural"
                              : "Persona jurídica"}{" "}
                            · {representante.documento}
                          </Typography>
                        </Box>
                        <IconButton
                          size="small"
                          color="error"
                          aria-label={`Quitar ${representante.nombre}`}
                          onClick={() =>
                            setRepresentantes((actuales) =>
                              actuales.filter(
                                ({ id }) => id !== representante.id,
                              ),
                            )
                          }
                        >
                          <CloseOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Stack>
                    </Paper>
                  ))}
                </Stack>
              ) : (
                <Box
                  sx={{
                    py: 2,
                    px: 2,
                    textAlign: "center",
                    border: "1px dashed",
                    borderColor: "divider",
                    borderRadius: 2,
                    bgcolor: "background.paper",
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    Aún no has agregado personas adicionales.
                  </Typography>
                </Box>
              )}

              {!agregandoRepresentante ? (
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<PersonAddAltOutlinedIcon fontSize="small" />}
                  onClick={() => setAgregandoRepresentante(true)}
                  size="small"
                  sx={{
                    mt: 2,
                    py: 1,
                    borderStyle: "dashed",
                    textTransform: "none",
                    fontWeight: 600,
                  }}
                >
                  Agregar representante
                </Button>
              ) : (
                <Paper
                  variant="outlined"
                  sx={{
                    mt: 2,
                    p: 1.5,
                    borderRadius: 2,
                    bgcolor: "background.paper",
                  }}
                >
                  <Stack
                    direction="row"
                    sx={{
                      justifyContent: "space-between",
                      alignItems: "center",
                      mb: 1.5,
                      gap: 1,
                    }}
                  >
                    <Typography sx={{ fontWeight: 700, fontSize: 14 }}>
                      Buscar persona natural
                    </Typography>
                    <IconButton
                      size="small"
                      aria-label="Cerrar selector"
                      onClick={() => setAgregandoRepresentante(false)}
                    >
                      <CloseOutlinedIcon fontSize="small" />
                    </IconButton>
                  </Stack>
                  <PersonaCatalogoPicker
                    soloNatural
                    compact
                    onSeleccionar={(seleccionada) => {
                      if (
                        seleccionada.id === persona?.id ||
                        titularesAdicionales.some(
                          ({ id }) => id === seleccionada.id,
                        ) ||
                        representantes.some(({ id }) => id === seleccionada.id)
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
                      setEsRepresentante(true);
                      setAgregandoRepresentante(false);
                    }}
                    origen="TRAMITE_ARANCELES"
                  />
                </Paper>
              )}
            </Paper>

            {/* ─────────── Observaciones ─────────── */}
            <Paper
              variant="outlined"
              sx={{ p: { xs: 1.5, sm: 2, md: 2.5 }, borderRadius: 2 }}
            >
              <Typography
                variant="h6"
                sx={{ mb: 1.5, fontWeight: 700, fontSize: 16 }}
              >
                Observaciones
              </Typography>
              <TextField
                fullWidth
                multiline
                minRows={3}
                size="small"
                label="Observaciones (opcional)"
                value={observaciones}
                onChange={(event) => setObservaciones(event.target.value)}
              />
            </Paper>

            {/* ─────────── Acciones ─────────── */}
            <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
              <Stack
                direction={{ xs: "column-reverse", sm: "row" }}
                sx={{
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 1,
                }}
              >
                <Button
                  href={
                    modoEdicion
                      ? `/tramite-aranceles/expedientes/${encodeURIComponent(tramiteId!)}`
                      : "/tramite-aranceles"
                  }
                  color="inherit"
                  size="small"
                  sx={{ textTransform: "none" }}
                >
                  Cancelar
                </Button>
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
                  sx={{ textTransform: "none", fontWeight: 700, px: 3 }}
                >
                  {guardando
                    ? "Guardando…"
                    : modoEdicion
                      ? "Guardar cambios"
                      : "Siguiente paso"}
                </Button>
              </Stack>
            </Paper>
          </>
        )}
      </Stack>
    </Box>
  );
}
