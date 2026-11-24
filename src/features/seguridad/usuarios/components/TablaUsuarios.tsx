"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { GridColDef } from "@mui/x-data-grid";
import { GridActionsCellItem } from "@mui/x-data-grid";
import ManageAccountsOutlinedIcon from "@mui/icons-material/ManageAccountsOutlined";

import { TablaRecurso } from "@/features/shared/crud/TablaRecurso";
import type {
  CampoFormulario,
  OpcionSelect,
  ValoresFormulario,
} from "@/features/shared/crud/tipos";

import { texto } from "@/features/shared/schemas/campos";

import { usuarioSchema } from "../schemas/usuario.schema";
import type { UsuarioSeguridad } from "../tipos";

import { PERMISOS } from "../../comun/constantes";
import { useSession } from "../../auth/components/SessionProvider";
import { EtiquetaEstado } from "../../comun/components/EtiquetaEstado";
import { SelectorEstado } from "../../comun/components/SelectorEstado";

import {
  formatearFechaHora,
  nombreDeUsuario,
  textoOMa,
} from "../../comun/utilidades";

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

  const [opcionesUnidades, setOpcionesUnidades] = useState<OpcionSelect[]>([]);
  const [cargandoUnidades, setCargandoUnidades] = useState(false);

  const [usuarioRoles, setUsuarioRoles] = useState<{
    usuario: UsuarioSeguridad;
    recargar: () => void;
  } | null>(null);

      const cargarUnidades = useCallback(async (search = "") => {
    setCargandoUnidades(true);
    try {
      const resultado = await listarUnidadesOrganizacionalesAction({
        page: 1,
        limit: 50,
        search: search.trim(),
        status: "ACTIVO",
      });

      if (!resultado.ok) return;

      setOpcionesUnidades(
        resultado.pagina.items.map((unidad) => ({
          valor: unidad.id,
          etiqueta: `${unidad.codigo} - ${unidad.nombre}`,
        })),
      );
    } finally {
      setCargandoUnidades(false);
    }
  }, []);

  // Precarga las unidades activas al montar el componente para que el
  // select "Unidad organizacional" tenga opciones visibles desde que se
  // abre el formulario, sin esperar a que el usuario escriba.
  useEffect(() => {
    void cargarUnidades("");
  }, [cargarUnidades]);


  useEffect(() => {
    void cargarUnidades("");
  }, [cargarUnidades]);

  const buscarUsuarioLDAP = useCallback(
    async (
      nombre: string,
      valor: string,
    ): Promise<Partial<ValoresFormulario> | void> => {
      if (nombre !== "username") return;

      const busqueda = valor.trim();
      if (!busqueda) return;

      const resultado = /^\d+$/.test(busqueda)
        ? await obtenerUsuarioPorCiAction(busqueda)
        : await obtenerUsuarioPorUsernameAction(busqueda);

      if (!resultado.success || !resultado.data) return;

      const usuario = resultado.data;
      const apellidos = separarApellidos(usuario.lastName);

      return {
        username: (usuario.username ?? "").trim(),
        email: (usuario.email ?? "").trim(),
        nombres: (usuario.firstName ?? "").trim(),
        apellido_paterno: apellidos.apellido_paterno,
        apellido_materno: apellidos.apellido_materno,
        ci: (usuario.phone ?? "").trim(),
      };
    },
    [],
  );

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
      { field: "email", headerName: "Correo", minWidth: 210, flex: 1.1 },
      { field: "ci", headerName: "CI", minWidth: 110, flex: 0.5 },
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
        field: "responsable_creacion",
        headerName: "Creado por",
        minWidth: 150,
        flex: 0.8,
        valueGetter: (_valor, fila) => textoOMa(fila.responsable_creacion),
      },
      {
        field: "fecha_creacion",
        headerName: "Fecha de creación",
        minWidth: 170,
        flex: 0.8,
        valueGetter: (_valor, fila) =>
          fila.fecha_creacion
            ? new Date(fila.fecha_creacion).toLocaleString("es-BO", {
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
              })
            : "—",
      },
      {
        field: "fecha_actualizacion",
        headerName: "Última actualización",
        minWidth: 180,
        flex: 0.8,
        valueGetter: (_valor, fila) =>
          fila.fecha_actualizacion
            ? new Date(fila.fecha_actualizacion).toLocaleString("es-BO", {
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
              })
            : "—",
      },
    ],
    [],
  );

  const crear = (valores: ValoresFormulario) =>
    crearUsuarioAction({
      username: texto(valores.username),
      email: texto(valores.email),
      ci: texto(valores.ci),
      nombres: texto(valores.nombres),
      apellidoPaterno: texto(valores.apellido_paterno),
      apellidoMaterno: texto(valores.apellido_materno),
      celular: texto(valores.celular),
      unidad_organizacional_id: texto(valores.unidad_organizacional_id),
    });

  const actualizar = (id: string, valores: ValoresFormulario) =>
    actualizarUsuarioAction(id, {
      username: texto(valores.username),
      email: texto(valores.email),
      ci: texto(valores.ci),
      nombres: texto(valores.nombres),
      apellidoPaterno: texto(valores.apellido_paterno),
      apellidoMaterno: texto(valores.apellido_materno),
      celular: texto(valores.celular),
      unidad_organizacional_id: texto(valores.unidad_organizacional_id),
    });

  return (
    <>
      <TablaRecurso<UsuarioSeguridad>
        cargar={listarUsuariosAction}
        columnas={columnas}
        campos={CAMPOS}
        valoresIniciales={valoresDe}
        esquema={usuarioSchema}
        crear={crear}
        actualizar={actualizar}
        cambiarEstado={cambiarEstadoUsuarioAction}
        permisos={{
          crear: PERMISOS.usuarioCrear,
          editar: PERMISOS.usuarioEditar,
          estado: PERMISOS.usuarioEstado,
        }}
                etiquetaCrear="Nuevo usuario"
        etiquetaEntidad="usuario"
        searchPlaceholder="Buscar por usuario, nombre, correo o CI…"
        mostrarRefrescar
        erroresServidorComoToast
        filtrosDinamicos={(parametros, actualizarFiltro) => (
          <SelectorEstado
            valor={String(parametros.status ?? "TODOS")}
            onChange={(valor) => actualizarFiltro("status", valor)}
          />
        )}
        formularioProps={{
          opcionesDinamicas: {
            unidad_organizacional_id: opcionesUnidades,
          },
          cargandoOpciones: {
            unidad_organizacional_id: cargandoUnidades,
          },
          onBuscarOpciones: {
            unidad_organizacional_id: (busqueda) =>
              void cargarUnidades(busqueda),
          },
          onBuscarCampo: buscarUsuarioLDAP,
        }}
        accionesExtra={(fila, recargar) => {
          if (!puede(PERMISOS.usuarioAsignarRol)) return [];
          return [
            <GridActionsCellItem
              key="roles"
              icon={<ManageAccountsOutlinedIcon />}
              label="Gestionar roles"
              onClick={() =>
                setUsuarioRoles({ usuario: fila, recargar })
              }
            />,
          ];
        }}
      />

        <DialogoRolesUsuario
        usuario={usuarioRoles?.usuario ?? null}
        abierto={usuarioRoles !== null}
        onCerrar={() => setUsuarioRoles(null)}
        onGuardado={usuarioRoles?.recargar ?? (() => {})}
      />
    </>
  );
}