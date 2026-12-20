"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { GridColDef } from "@mui/x-data-grid";
import { GridActionsCellItem } from "@mui/x-data-grid";
import { Alert, MenuItem, TextField } from "@mui/material";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import { ConfirmDialog } from "@/common/components/ConfirmDialog";
import { DataTable } from "@/common/components/DataTable";
import { useToast } from "@/common/components/ToastProvider";
import { useSession } from "@/features/seguridad/auth/components/SessionProvider";
import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import type { ResultadoAccion } from "@/features/seguridad/comun/tipos";
import type {
  OpcionSelect,
  ValorFormulario,
} from "@/features/shared/crud/tipos";
import {
  actualizarTipoTramiteAction,
  cambiarEstadoTipoTramiteAction,
  crearTipoTramiteAction,
  listarTiposTramiteAction,
} from "../acciones";
import type { TipoTramite } from "../tipos";
import { TipoTramiteForm } from "./TipoTramiteForm";
import { listarUnidadesOrganizacionalesAction } from "@/features/seguridad/unidad-organizacional/acciones";

type EstadoFiltro = "TODOS" | "ACTIVO" | "INACTIVO";

export function GestionTiposTramite() {
  const toast = useToast();
  const { puede } = useSession();
  const [filas, setFilas] = useState<TipoTramite[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorListado, setErrorListado] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [estado, setEstado] = useState<EstadoFiltro>("TODOS");
  const [version, setVersion] = useState(0);
  const [form, setForm] = useState<{
    abierto: boolean;
    fila: TipoTramite | null;
  }>({
    abierto: false,
    fila: null,
  });
  const [guardando, setGuardando] = useState(false);
  const [errorFormulario, setErrorFormulario] = useState<string | null>(null);
  const [erroresCampo, setErroresCampo] = useState<Record<string, string>>({});
  const [porCambiar, setPorCambiar] = useState<TipoTramite | null>(null);
  const [cambiando, setCambiando] = useState(false);
  const [opcionesUnidades, setOpcionesUnidades] = useState<OpcionSelect[]>([]);
  const [cargandoUnidades, setCargandoUnidades] = useState(false);

  useEffect(() => {
    let vigente = true;
    listarTiposTramiteAction({ status: "TODOS" })
      .then((resultado) => {
        if (!vigente) return;
        if (resultado.ok) {
          setFilas(resultado.tipos);
          setErrorListado("");
        } else {
          setFilas([]);
          setErrorListado(resultado.mensaje);
        }
      })
      .catch(() => {
        if (vigente) {
          setFilas([]);
          setErrorListado("No se pudieron cargar los tipos de trámite.");
        }
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });
    return () => {
      vigente = false;
    };
  }, [version]);

  const cargarUnidades = async () => {
    setCargandoUnidades(true);

    try {
      const resultado = await listarUnidadesOrganizacionalesAction({
        page: 1,
        limit: 50,
        search: "",
        status: "ACTIVO",
      });

      if (!resultado.ok) {
        toast.error(resultado.mensaje);
        return;
      }

      setOpcionesUnidades(
        resultado.pagina.items.map((unidad) => ({
          valor: unidad.id,
          etiqueta: `${unidad.codigo} - ${unidad.nombre}`,
          nro_arancel: unidad.codigo,
          descripcion: unidad.nombre,
        } as OpcionSelect & {
          nro_arancel?: string;
          descripcion?: string;
          grupo?: string;
        })),
      );
    } finally {
      setCargandoUnidades(false);
    }
  };

  const filasVisibles = useMemo(() => {
    const termino = busqueda.trim().toLocaleLowerCase("es");
    return filas.filter((fila) => {
      const coincideEstado = estado === "TODOS" || fila.estado === estado;
      const coincideBusqueda =
        !termino ||
        [
          fila.nombre,
          fila.grupo,
          fila.descripcion ?? "",
          fila.unidad_organizacional
            ? `${fila.unidad_organizacional.codigo} - ${fila.unidad_organizacional.nombre}`
            : "",
        ].some((valor) => valor.toLocaleLowerCase("es").includes(termino));
      return coincideEstado && coincideBusqueda;
    });
  }, [busqueda, estado, filas]);

  // ✅ Cargar opciones ANTES de abrir el modal para que el Autocomplete
  // resuelva el value al primer render.
  const abrirNuevo = async () => {
    setErrorFormulario(null);
    setErroresCampo({});
    await cargarUnidades();
    setForm({ abierto: true, fila: null });
  };

  const abrirEdicion = async (fila: TipoTramite) => {
    setErrorFormulario(null);
    setErroresCampo({});
    await cargarUnidades();
    setForm({ abierto: true, fila });
  };

  const columnas = useMemo<GridColDef<TipoTramite>[]>(
    () => [
      { field: "nombre", headerName: "Nombre", minWidth: 220, flex: 1 },
      { field: "grupo", headerName: "Grupo", minWidth: 150, width: 170 },
      {
        field: "unidad_organizacional",
        headerName: "Unidad organizacional",
        minWidth: 240,
        flex: 1,
        sortable: false,
        valueGetter: (_value, row) =>
          row.unidad_organizacional
            ? `${row.unidad_organizacional.codigo} - ${row.unidad_organizacional.nombre}`
            : "—",
      },
      {
        field: "descripcion",
        headerName: "Descripción",
        minWidth: 280,
        flex: 1.5,
        valueGetter: (_value, row) => row.descripcion || "—",
      },
      {
        field: "estado",
        headerName: "Estado",
        minWidth: 120,
        sortable: false,
        renderCell: (params) => <EtiquetaEstado estado={params.row.estado} />,
      },
      {
        field: "_created_at",
        headerName: "Fecha de creación",
        minWidth: 180,
        valueFormatter: (value) =>
          value ? new Date(value).toLocaleString("es-BO") : "—",
      },
      {
        field: "_user_created",
        headerName: "Usuario creador",
        minWidth: 180,
        valueGetter: (_value, row) => row.usuario_creador?.username || "—",
      },
      {
        field: "_updated_at",
        headerName: "Fecha de actualización",
        minWidth: 190,
        valueFormatter: (value) =>
          value ? new Date(value).toLocaleString("es-BO") : "—",
      },
      {
        field: "_user_update",
        headerName: "Usuario actualizador",
        minWidth: 190,
        valueGetter: (_value, row) => row.usuario_actualizador?.username || "—",
      },
      {
        field: "acciones",
        type: "actions",
        headerName: "Acciones",
        width: 100,
        sortable: false,
        filterable: false,
        getActions: (params) => {
          const acciones = [];
          if (
            params.row.estado === "ACTIVO" &&
            puede(PERMISOS.tipoTramiteEditar)
          ) {
            acciones.push(
              <GridActionsCellItem
                key="editar"
                icon={<EditOutlinedIcon />}
                label="Editar"
                onClick={() => abrirEdicion(params.row)}
              />,
            );
          }
          if (puede(PERMISOS.tipoTramiteEstado)) {
            acciones.push(
              <GridActionsCellItem
                key="estado"
                icon={
                  params.row.estado === "ACTIVO" ? (
                    <BlockOutlinedIcon />
                  ) : (
                    <CheckCircleOutlineOutlinedIcon />
                  )
                }
                label={params.row.estado === "ACTIVO" ? "Inactivar" : "Activar"}
                onClick={() => setPorCambiar(params.row)}
              />,
            );
          }
          return acciones;
        },
      },
    ],
    [puede],
  );

  const recargar = useCallback(() => {
    setCargando(true);
    setVersion((actual) => actual + 1);
  }, []);

  const guardar = async (valores: Record<string, ValorFormulario>) => {
    setGuardando(true);
    setErrorFormulario(null);
    const resultado: ResultadoAccion = form.fila
      ? await actualizarTipoTramiteAction(form.fila.id, valores)
      : await crearTipoTramiteAction(valores);
    setGuardando(false);
    if (!resultado.ok) {
      setErrorFormulario(resultado.mensaje);
      setErroresCampo(resultado.errores ?? {});
      toast.error(resultado.mensaje);
      return;
    }
    toast.success(resultado.mensaje);
    setForm({ abierto: false, fila: null });
    setErroresCampo({});
    recargar();
  };

  const confirmarEstado = async () => {
    if (!porCambiar) return;
    setCambiando(true);
    const resultado = await cambiarEstadoTipoTramiteAction(porCambiar.id);
    setCambiando(false);
    if (resultado.ok) {
      toast.success(resultado.mensaje);
      setPorCambiar(null);
      recargar();
    } else {
      toast.error(resultado.mensaje);
    }
  };

  return (
    <>
      <DataTable<TipoTramite>
        rows={filasVisibles}
        columns={columnas}
        loading={cargando}
        paginationMode="client"
        search={busqueda}
        onSearchChange={setBusqueda}
        searchPlaceholder="Buscar por nombre, grupo, unidad o descripción…"
        onCreate={puede(PERMISOS.tipoTramiteCrear) ? abrirNuevo : undefined}
        createLabel="Nuevo tipo de trámite"
        extraToolbar={
          <TextField
            select
            size="small"
            label="Estado"
            value={estado}
            onChange={(evento) =>
              setEstado(evento.target.value as EstadoFiltro)
            }
            sx={{ minWidth: 150 }}
          >
            <MenuItem value="TODOS">Todos</MenuItem>
            <MenuItem value="ACTIVO">Activo</MenuItem>
            <MenuItem value="INACTIVO">Inactivo</MenuItem>
          </TextField>
        }
        onRefresh={recargar}
        minHeight={360}
      />
      {errorListado ? (
        <Alert severity="error" sx={{ mt: 2 }}>
          {errorListado}
        </Alert>
      ) : null}
      <TipoTramiteForm
        key={form.abierto ? (form.fila?.id ?? "nuevo") : "cerrado"}
        abierto={form.abierto}
        fila={form.fila}
        guardando={guardando}
        error={errorFormulario}
        erroresServidor={erroresCampo}
        onCerrar={() => {
          if (!guardando) setForm({ abierto: false, fila: null });
        }}
        onGuardar={guardar}
        opcionesUnidades={opcionesUnidades}
        cargandoUnidades={cargandoUnidades}
      />
      <ConfirmDialog
        open={porCambiar !== null}
        title={
          porCambiar?.estado === "ACTIVO"
            ? "Inactivar tipo de trámite"
            : "Activar tipo de trámite"
        }
        message={
          porCambiar
            ? `¿Confirma ${porCambiar.estado === "ACTIVO" ? "inactivar" : "activar"} «${porCambiar.nombre}»?`
            : ""
        }
        confirmLabel={porCambiar?.estado === "ACTIVO" ? "Inactivar" : "Activar"}
        confirmColor={porCambiar?.estado === "ACTIVO" ? "error" : "success"}
        loading={cambiando}
        onCancel={() => setPorCambiar(null)}
        onConfirm={confirmarEstado}
      />
    </>
  );
}
