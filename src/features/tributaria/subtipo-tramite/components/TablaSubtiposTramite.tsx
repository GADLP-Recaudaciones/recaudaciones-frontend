"use client";

import { useEffect, useMemo, useState } from "react";
import { Alert, Button, MenuItem, TextField } from "@mui/material";
import Link from "next/link";
import type { GridColDef } from "@mui/x-data-grid";
import { GridActionsCellItem } from "@mui/x-data-grid";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import { ConfirmDialog } from "@/common/components/ConfirmDialog";
import { DataTable } from "@/common/components/DataTable";
import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { useToast } from "@/common/components/ToastProvider";
import { useSession } from "@/features/seguridad/auth/components/SessionProvider";
import { useListadoSeguridad } from "@/features/seguridad/comun/hooks/useListadoSeguridad";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import type { ParametrosListado, ResultadoAccion, ResultadoListado } from "@/features/seguridad/comun/tipos";
import {
  actualizarSubtipoTramiteAction,
  cambiarEstadoSubtipoTramiteAction,
  crearSubtipoTramiteAction,
  listarSubtiposTramiteAction,
  listarTiposTramiteTributariaAction,
} from "../acciones";
import type { SubtipoTramite, TipoTramiteOpcion } from "../tipos";
import { SubtipoTramiteForm } from "./SubtipoTramiteForm";

export function TablaSubtiposTramite() {
  const toast = useToast();
  const { puede } = useSession();
  const [tipos, setTipos] = useState<TipoTramiteOpcion[]>([]);
  const [errorTipos, setErrorTipos] = useState<string | null>(null);
  const [versionTipos, setVersionTipos] = useState(0);
  const [tipoFiltro, setTipoFiltro] = useState("");
  const [form, setForm] = useState<{ abierto: boolean; fila: SubtipoTramite | null }>({ abierto: false, fila: null });
  const [guardando, setGuardando] = useState(false);
  const [errorFormulario, setErrorFormulario] = useState<string | null>(null);
  const [erroresCampo, setErroresCampo] = useState<Record<string, string>>({});
  const [porCambiar, setPorCambiar] = useState<SubtipoTramite | null>(null);
  const [cambiando, setCambiando] = useState(false);

  const listado = useListadoSeguridad<SubtipoTramite>(
    listarSubtiposTramiteAction as (params: ParametrosListado) => Promise<ResultadoListado<SubtipoTramite>>,
    { limit: 10, sortBy: "nombre", sortOrder: "ASC" },
  );

  useEffect(() => {
    let vigente = true;
    listarTiposTramiteTributariaAction().then((resultado) => {
      if (!vigente) return;
      if (resultado.ok) {
        setTipos(resultado.tipos);
        setErrorTipos(null);
      } else {
        setTipos([]);
        setErrorTipos(resultado.mensaje);
      }
    }).catch(() => {
      if (vigente) setErrorTipos("No se pudieron cargar los tipos de trámite Tributaria.");
    });
    return () => { vigente = false; };
  }, [versionTipos]);

  const columnas = useMemo<GridColDef<SubtipoTramite>[]>(() => [
    { field: "nombre", headerName: "Subtipo de trámite", minWidth: 220, flex: 1 },
    { field: "tipo_tramite_nombre", headerName: "Tipo de trámite", minWidth: 220, flex: 1 },
    { field: "estado", headerName: "Estado", minWidth: 110, sortable: false, renderCell: (params) => <EtiquetaEstado estado={params.row.estado} /> },
    {
      field: "acciones",
      type: "actions",
      headerName: "Acciones",
      width: 100,
      sortable: false,
      filterable: false,
      getActions: (params) => {
        const acciones = [];
        if (puede(PERMISOS.tipoTramiteTributarioEditar)) {
          acciones.push(<GridActionsCellItem key="editar" icon={<EditOutlinedIcon />} label="Editar" onClick={() => {
            setErrorFormulario(null);
            setErroresCampo({});
            setForm({ abierto: true, fila: params.row });
          }} />);
        }
        if (puede(PERMISOS.tipoTramiteTributarioEstado)) {
          acciones.push(<GridActionsCellItem key="estado" icon={params.row.estado === "ACTIVO" ? <BlockOutlinedIcon /> : <CheckCircleOutlineOutlinedIcon />} label={params.row.estado === "ACTIVO" ? "Inactivar" : "Activar"} onClick={() => setPorCambiar(params.row)} />);
        }
        return acciones;
      },
    },
  ], [puede]);

  const guardar = async (valores: Record<string, string | boolean>) => {
    setGuardando(true);
    setErrorFormulario(null);
    const resultado: ResultadoAccion = form.fila
      ? await actualizarSubtipoTramiteAction(form.fila.id, valores)
      : await crearSubtipoTramiteAction(valores);
    setGuardando(false);
    if (resultado.ok) {
      toast.success(resultado.mensaje);
      setErroresCampo({});
      setForm({ abierto: false, fila: null });
      listado.recargar();
    } else {
      setErrorFormulario(resultado.mensaje);
      setErroresCampo(resultado.errores ?? {});
      toast.error(resultado.mensaje);
    }
  };

  const confirmarEstado = async () => {
    if (!porCambiar) return;
    setCambiando(true);
    const resultado = await cambiarEstadoSubtipoTramiteAction(porCambiar.id);
    setCambiando(false);
    if (resultado.ok) {
      toast.success(resultado.mensaje);
      setPorCambiar(null);
      listado.recargar();
    } else {
      toast.error(resultado.mensaje);
    }
  };

  const filtroTipo = (
    <TextField
      select
      size="small"
      label="Tipo de trámite"
      value={tipoFiltro}
      onChange={(event) => {
        const value = event.target.value;
        setTipoFiltro(value);
        listado.actualizarFiltro("tipo_tramite_id", value || undefined);
      }}
      sx={{ minWidth: 220 }}
    >
      <MenuItem value=""><em>Todos</em></MenuItem>
      {tipos.map((tipo) => (
        <MenuItem key={tipo.id} value={tipo.id}>
          {tipo.nombre} · {tipo.grupo}
        </MenuItem>
      ))}
    </TextField>
  );

  return <>
    {errorTipos ? <Alert severity="error" sx={{ mb: 2 }}>{errorTipos}</Alert> : null}
    {tipos.length === 0 && !errorTipos ? (
      <Alert
        severity="info"
        sx={{ mb: 2 }}
        action={
          <Button component={Link} href="/tramites/tipos" size="small">
            Abrir tipos de trámite
          </Button>
        }
      >
        No hay tipos activos del grupo TRIBUTARIO en tramite.tipo_tramite. Registre uno en el catálogo oficial para asociarlo a un subtipo.
      </Alert>
    ) : null}
    {listado.error ? <Alert severity="error" sx={{ mb: 2 }}>{listado.error}</Alert> : null}
    <DataTable<SubtipoTramite>
      rows={listado.filas}
      columns={columnas}
      loading={listado.cargando}
      meta={listado.paginacion}
      search={listado.busqueda}
      onSearchChange={listado.setBusqueda}
      searchPlaceholder="Buscar por nombre de subtipo…"
      onPaginationChange={listado.cambiarPagina}
      onSortChange={(model) => listado.cambiarOrden(model[0]?.field, model[0]?.sort === "asc" ? "ASC" : "DESC")}
      onCreate={puede(PERMISOS.tipoTramiteTributarioCrear) ? () => {
        setErrorFormulario(null);
        setErroresCampo({});
        setForm({ abierto: true, fila: null });
      } : undefined}
      createLabel="Nuevo subtipo"
      extraToolbar={filtroTipo}
      onRefresh={() => { listado.recargar(); setVersionTipos((version) => version + 1); }}
      minHeight={360}
    />
    <SubtipoTramiteForm
      key={form.abierto ? form.fila?.id ?? "nuevo" : "cerrado"}
      abierto={form.abierto}
      fila={form.fila}
      tipos={tipos}
      guardando={guardando}
      error={errorFormulario}
      erroresServidor={erroresCampo}
      sinTiposDisponibles={tipos.length === 0}
      onCerrar={() => { if (!guardando) setForm({ abierto: false, fila: null }); }}
      onGuardar={guardar}
    />
    <ConfirmDialog
      open={porCambiar !== null}
      title={porCambiar?.estado === "ACTIVO" ? "Inactivar subtipo" : "Activar subtipo"}
      message={porCambiar ? `¿Confirma ${porCambiar.estado === "ACTIVO" ? "inactivar" : "activar"} el subtipo «${porCambiar.nombre}»?` : ""}
      confirmLabel={porCambiar?.estado === "ACTIVO" ? "Inactivar" : "Activar"}
      confirmColor={porCambiar?.estado === "ACTIVO" ? "error" : "success"}
      loading={cambiando}
      onCancel={() => setPorCambiar(null)}
      onConfirm={confirmarEstado}
    />
  </>;
}
