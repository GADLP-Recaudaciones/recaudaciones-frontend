"use client";

import { useCallback, useMemo, useState } from "react";
import { Alert, Stack } from "@mui/material";
import type { GridColDef } from "@mui/x-data-grid";
import { GridActionsCellItem } from "@mui/x-data-grid";

import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import ManageAccountsOutlinedIcon from "@mui/icons-material/ManageAccountsOutlined";
import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";

import { DataTable } from "@/common/components/DataTable";
import { ConfirmDialog } from "@/common/components/ConfirmDialog";
import { useToast } from "@/common/components/ToastProvider";

import { DialogoFormulario } from "@/features/shared/crud/DialogoFormulario";
import type {
  CampoFormulario,
  OpcionSelect,
  ValoresFormulario,
} from "@/features/shared/crud/tipos";

import { texto } from "@/features/shared/schemas/campos";
import { usuarioSchema } from "../schemas/usuario.schema";

import { PERMISOS } from "../../comun/constantes";
import { useSession } from "../../auth/components/SessionProvider";
import { useListadoSeguridad } from "../../comun/hooks/useListadoSeguridad";
import { EtiquetaEstado } from "../../comun/components/EtiquetaEstado";
import { SelectorEstado } from "../../comun/components/SelectorEstado";

import {
  formatearFechaHora,
  nombreDeUsuario,
  textoOMa,
} from "../../comun/utilidades";

import type { UsuarioSeguridad } from "../tipos";

import {
  actualizarUsuarioAction,
  cambiarEstadoUsuarioAction,
  crearUsuarioAction,
  listarUsuariosAction,
} from "../acciones";

import { listarUnidadesOrganizacionalesAction } from "../../unidad-organizacional/acciones";

import { DialogoRolesUsuario } from "./DialogoRolesUsuario";

import {
  obtenerUsuarioPorCiAction,
  obtenerUsuarioPorUsernameAction,
} from "../../auth/acciones-auth-usuario";

const CAMPOS: CampoFormulario[] = [
  {
    nombre: "username",
    etiqueta: "Usuario / CI (búsqueda LDAP)",
    requerido: true,
    maxLength: 50,
    ancho: 12,
    buscarAlPresionarEnter: true,
    ayuda: "Escribe un username o CI y presiona Enter para consultar LDAP.",
  },
  {
    nombre: "email",
    etiqueta: "Correo electrónico",
    tipo: "email",
    requerido: true,
    maxLength: 255,
  },
  {
    nombre: "ci",
    etiqueta: "CI",
    requerido: true,
    maxLength: 30,
  },
  {
    nombre: "nombres",
    etiqueta: "Nombres",
    maxLength: 100,
  },
  {
    nombre: "apellido_paterno",
    etiqueta: "Apellido paterno",
    maxLength: 100,
  },
  {
    nombre: "apellido_materno",
    etiqueta: "Apellido materno",
    maxLength: 100,
  },
  {
    nombre: "celular",
    etiqueta: "Celular",
    tipo: "tel",
    maxLength: 20,
    ayuda: "Campo manual. No se obtiene desde LDAP.",
  },
  {
    nombre: "unidad_organizacional_id",
    etiqueta: "Unidad organizacional",
    tipo: "select",
    ancho: 12,
    requerido: true,
    opcionesDinamicas: true,
    buscarOpciones: true,
    placeholderBusqueda: "Buscar unidad por nombre o código...",
    ayuda: "Selecciona manualmente la unidad organizacional.",
  },
];

function valoresDe(usuario: UsuarioSeguridad | null): Record<string, string> {
  return {
    username: usuario?.username ?? "",
    email: usuario?.email ?? "",
    ci: usuario?.ci ?? "",
    nombres: usuario?.nombres ?? "",
    apellido_paterno: usuario?.apellido_paterno ?? "",
    apellido_materno: usuario?.apellido_materno ?? "",
    celular: usuario?.celular ?? "",
    unidad_organizacional_id: usuario?.unidad_organizacional?.id ?? "",
  };
}

/**
 * Divide el apellido LDAP:
 * primer término = paterno
 * términos restantes = materno
 */
function separarApellidos(lastName: string | null | undefined) {
  const partes = (lastName ?? "").trim().split(/\s+/).filter(Boolean);

  return {
    apellido_paterno: partes.shift() ?? "",
    apellido_materno: partes.join(" "),
  };
}

export function TablaUsuarios() {
  const { puede } = useSession();
  const toast = useToast();

  const listado = useListadoSeguridad(listarUsuariosAction, {
    limit: 10,
    sortBy: "createdAt",
    sortOrder: "DESC",
  });

  const [formulario, setFormulario] = useState<{
    abierto: boolean;
    usuario: UsuarioSeguridad | null;
  }>({
    abierto: false,
    usuario: null,
  });

  const [guardando, setGuardando] = useState(false);
  const [errorFormulario, setErrorFormulario] = useState<string | null>(null);
  const [erroresCampo, setErroresCampo] = useState<Record<string, string>>({});

  const [opcionesUnidades, setOpcionesUnidades] = useState<OpcionSelect[]>([]);
  const [cargandoUnidades, setCargandoUnidades] = useState(false);

  const [usuarioRoles, setUsuarioRoles] = useState<UsuarioSeguridad | null>(
    null,
  );
  const [porCambiarEstado, setPorCambiarEstado] =
    useState<UsuarioSeguridad | null>(null);
  const [cambiandoEstado, setCambiandoEstado] = useState(false);

  /**
   * Consulta unidades organizacionales activas.
   */
  const cargarUnidades = useCallback(
    async (search = "") => {
      setCargandoUnidades(true);

      try {
        const resultado = await listarUnidadesOrganizacionalesAction({
          page: 1,
          limit: 50,
          search: search.trim(),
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
          })),
        );
      } catch {
        toast.error("No fue posible cargar las unidades organizacionales.");
      } finally {
        setCargandoUnidades(false);
      }
    },
    [toast],
  );

  /**
   * Abre el formulario y carga el selector.
   */
  const abrirFormulario = useCallback(
    (usuario: UsuarioSeguridad | null) => {
      setErrorFormulario(null);
      setErroresCampo({});
      setFormulario({
        abierto: true,
        usuario,
      });

      setOpcionesUnidades([]);
      void cargarUnidades();
    },
    [cargarUnidades],
  );

  /**
   * Busca el usuario en LDAP.
   *
   * El resultado se devuelve directamente al DialogoFormulario,
   * que actualiza únicamente los campos recibidos.
   */
  const buscarUsuarioLDAP = async (
    nombre: string,
    valor: string,
  ): Promise<Partial<ValoresFormulario> | void> => {
    if (nombre !== "username" || formulario.usuario) return;

    const busqueda = valor.trim();

    if (!busqueda) return;

    const resultado = /^\d+$/.test(busqueda)
      ? await obtenerUsuarioPorCiAction(busqueda)
      : await obtenerUsuarioPorUsernameAction(busqueda);

    if (!resultado.success || !resultado.data) {
      setErrorFormulario(resultado.message);
      return;
    }

    const usuario = resultado.data;

    const apellidos = separarApellidos(usuario.lastName);
    console.log("usuario: " + usuario);
    toast.success("Usuario LDAP encontrado correctamente.");

    return {
      username: (usuario.username ?? "").trim(),
      email: (usuario.email ?? "").trim(),
      nombres: (usuario.firstName ?? "").trim(),
      apellido_paterno: apellidos.apellido_paterno,
      apellido_materno: apellidos.apellido_materno,
      ci: (usuario.phone ?? "").trim(),
    };
  };

  const columnas = useMemo<GridColDef<UsuarioSeguridad>[]>(
    () => [
      {
        field: "username",
        headerName: "Usuario",
        minWidth: 150,
        flex: 0.8,
        valueGetter: (_valor, fila) => textoOMa(fila.username),
      },
      {
        field: "nombre",
        headerName: "Nombre completo",
        minWidth: 220,
        flex: 1.2,
        valueGetter: (_valor, fila) => nombreDeUsuario(fila),
      },
      {
        field: "email",
        headerName: "Correo",
        minWidth: 210,
        flex: 1.1,
      },
      {
        field: "ci",
        headerName: "CI",
        minWidth: 110,
        flex: 0.5,
      },
      {
        field: "estado",
        headerName: "Estado",
        minWidth: 110,
        flex: 0.5,
        sortable: false,
        renderCell: (parametros) => (
          <EtiquetaEstado estado={parametros.row.estado} />
        ),
      },
      {
        field: "ultimo_acceso",
        headerName: "Último acceso",
        minWidth: 165,
        flex: 0.9,
        valueGetter: (_valor, fila) => formatearFechaHora(fila.ultimo_acceso),
      },
      {
        field: "acciones",
        type: "actions",
        headerName: "Acciones",
        width: 130,
        sortable: false,
        filterable: false,
        getActions: (parametros) => {
          const acciones = [];

          if (puede(PERMISOS.usuarioEditar)) {
            acciones.push(
              <GridActionsCellItem
                key="editar"
                icon={<EditOutlinedIcon />}
                label="Editar"
                onClick={() => abrirFormulario(parametros.row)}
              />,
            );
          }

          if (puede(PERMISOS.usuarioAsignarRol)) {
            acciones.push(
              <GridActionsCellItem
                key="roles"
                icon={<ManageAccountsOutlinedIcon />}
                label="Gestionar roles"
                onClick={() => setUsuarioRoles(parametros.row)}
              />,
            );
          }

          if (puede(PERMISOS.usuarioEstado)) {
            acciones.push(
              <GridActionsCellItem
                key="estado"
                icon={
                  parametros.row.estado === "ACTIVO" ? (
                    <BlockOutlinedIcon />
                  ) : (
                    <CheckCircleOutlineOutlinedIcon />
                  )
                }
                label={
                  parametros.row.estado === "ACTIVO" ? "Desactivar" : "Activar"
                }
                onClick={() => setPorCambiarEstado(parametros.row)}
              />,
            );
          }

          return acciones;
        },
      },
    ],
    [puede, abrirFormulario],
  );

  /**
   * Guarda el usuario.
   */
  const guardar = async (valores: ValoresFormulario) => {
    setGuardando(true);
    setErrorFormulario(null);
    setErroresCampo({});

    try {
      const datos = {
        username: texto(valores.username),
        email: texto(valores.email),
        ci: texto(valores.ci),
        nombres: texto(valores.nombres),
        apellidoPaterno: texto(valores.apellido_paterno),
        apellidoMaterno: texto(valores.apellido_materno),
        celular: texto(valores.celular),
        unidad_organizacional_id: texto(valores.unidad_organizacional_id),
      };

      const resultado = formulario.usuario
        ? await actualizarUsuarioAction(formulario.usuario.id, datos)
        : await crearUsuarioAction(datos);

      if (resultado.ok) {
        toast.success(resultado.mensaje);
        setErroresCampo({});
        setErrorFormulario(null);
        setFormulario({
          abierto: false,
          usuario: null,
        });
        listado.recargar();
      } else {
        setErrorFormulario(resultado.mensaje);
        setErroresCampo(resultado.errores ?? {});
      }
    } catch {
      setErrorFormulario("Ocurrió un error al guardar el usuario.");
    } finally {
      setGuardando(false);
    }
  };

  const confirmarCambioEstado = async () => {
    if (!porCambiarEstado) return;

    setCambiandoEstado(true);

    try {
      const resultado = await cambiarEstadoUsuarioAction(porCambiarEstado.id);

      if (resultado.ok) {
        toast.success(resultado.mensaje);
        setPorCambiarEstado(null);
        listado.recargar();
      } else {
        toast.error(resultado.mensaje);
      }
    } finally {
      setCambiandoEstado(false);
    }
  };

  return (
    <>
      {listado.error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {listado.error}
        </Alert>
      )}

      <DataTable<UsuarioSeguridad>
        rows={listado.filas}
        columns={columnas}
        loading={listado.cargando}
        meta={listado.paginacion}
        search={listado.busqueda}
        onSearchChange={listado.setBusqueda}
        searchPlaceholder="Buscar por usuario, nombre, correo o CI…"
        onPaginationChange={listado.cambiarPagina}
        onSortChange={(modelo) =>
          listado.cambiarOrden(
            modelo[0]?.field,
            modelo[0]?.sort === "asc" ? "ASC" : "DESC",
          )
        }
        onCreate={
          puede(PERMISOS.usuarioCrear) ? () => abrirFormulario(null) : undefined
        }
        createLabel="Nuevo usuario"
        extraToolbar={
          <Stack direction="row" sx={{ gap: 1 }}>
            <SelectorEstado
              valor={String(listado.parametros.status ?? "TODOS")}
              onChange={(valor) => listado.actualizarFiltro("status", valor)}
            />
          </Stack>
        }
      />

      <DialogoFormulario
        abierto={formulario.abierto}
        titulo={formulario.usuario ? "Editar usuario" : "Nuevo usuario"}
        campos={CAMPOS}
        valoresIniciales={valoresDe(formulario.usuario)}
        guardando={guardando}
        error={errorFormulario}
        esquema={usuarioSchema}
        erroresServidor={erroresCampo}
        opcionesDinamicas={{
          unidad_organizacional_id: opcionesUnidades,
        }}
        cargandoOpciones={{
          unidad_organizacional_id: cargandoUnidades,
        }}
        onBuscarOpciones={{
          unidad_organizacional_id: (busqueda) => void cargarUnidades(busqueda),
        }}
        onBuscarCampo={buscarUsuarioLDAP}
        textoGuardar={formulario.usuario ? "Guardar cambios" : "Registrar"}
        onCerrar={() => {
          if (guardando) return;

          setErroresCampo({});
          setErrorFormulario(null);
          setOpcionesUnidades([]);
          setFormulario({
            abierto: false,
            usuario: null,
          });
        }}
        onGuardar={guardar}
      />

      <DialogoRolesUsuario
        usuario={usuarioRoles}
        abierto={usuarioRoles !== null}
        onCerrar={() => setUsuarioRoles(null)}
        onGuardado={listado.recargar}
      />

      <ConfirmDialog
        open={porCambiarEstado !== null}
        title={
          porCambiarEstado?.estado === "ACTIVO"
            ? "Desactivar usuario"
            : "Activar usuario"
        }
        message={
          porCambiarEstado
            ? `¿Confirmas ${
                porCambiarEstado.estado === "ACTIVO" ? "desactivar" : "activar"
              } a ${nombreDeUsuario(porCambiarEstado)}?`
            : ""
        }
        confirmLabel={
          porCambiarEstado?.estado === "ACTIVO" ? "Desactivar" : "Activar"
        }
        confirmColor={
          porCambiarEstado?.estado === "ACTIVO" ? "error" : "success"
        }
        loading={cambiandoEstado}
        onCancel={() => setPorCambiarEstado(null)}
        onConfirm={confirmarCambioEstado}
      />
    </>
  );
}
