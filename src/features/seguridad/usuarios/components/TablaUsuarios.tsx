"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import type { GridColDef } from "@mui/x-data-grid";
import { GridActionsCellItem } from "@mui/x-data-grid";
import ManageAccountsOutlinedIcon from "@mui/icons-material/ManageAccountsOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import { MenuItem, TextField } from "@mui/material";

import { TablaRecursoUsuarios } from "./TablaRecursoUsuarios";
import { AccionConTooltip } from "@/features/shared/crud/AccionConTooltip";
import type { OpcionUsuarioLDAP } from "./DialogoFormularioUsuarios";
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
  listarSucursalesParaUsuarioAction,
  listarUsuariosAction,
} from "../acciones";

import { listarUnidadesOrganizacionalesAction } from "../../unidad-organizacional/acciones";

import { DialogoRolesUsuario } from "./DialogoRolesUsuario";
import { DialogoVerUnidadesUsuario } from "./DialogoVerUnidadesUsuario";

import {
  obtenerUsuarioPorCiAction,
  obtenerUsuarioPorUsernameAction,
} from "../../auth/acciones-auth-usuario";

/**
 * Opciones de ventanilla permitidas (1 a 10).
 * El backend almacena `ventanilla` como texto, por eso se envía como string.
 */
const OPCIONES_VENTANILLA: OpcionSelect[] = Array.from(
  { length: 10 },
  (_, indice) => {
    const valor = String(indice + 1);
    return { valor, etiqueta: `Ventanilla ${valor}` };
  },
);

const CAMPOS: CampoFormulario[] = [
  {
    nombre: "username",
    etiqueta: "Usuario / CI (búsqueda LDAP)",
    requerido: true,
    maxLength: 50,
    ancho: 12,
    buscarAlPresionarEnter: true,
    ayuda:
      "Escribe un username o CI y presiona Enter para consultar LDAP. También puedes elegir una sugerencia.",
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
    nombre: "sucursal_id",
    etiqueta: "Sucursal",
    tipo: "select",
    requerido: true,
    opcionesDinamicas: true,
    // Sin `buscarOpciones`: se usa el Select nativo, sin Autocomplete.
    // Solo hay dos sucursales y el buscador estorba más de lo que ayuda.
    ayuda: "Sucursal a la que pertenece el funcionario.",
  },
  {
    nombre: "ventanilla",
    etiqueta: "Ventanilla",
    tipo: "select",
    opciones: OPCIONES_VENTANILLA,
    ayuda: "Seleccione una ventanilla entre 1 y 10.",
  },
  {
    /**
     * Unidades organizacionales del usuario (N:N).
     *
     * `seleccionMultiple` activa el Autocomplete con chips y "x" dentro
     * de `DialogoFormularioUsuarios`.
     */
    nombre: "unidad_organizacional_ids",
    etiqueta: "Unidades organizacionales",
    tipo: "select",
    ancho: 12,
    requerido: true,
    opcionesDinamicas: true,
    buscarOpciones: true,
    seleccionMultiple: true,
    placeholderBusqueda: "Buscar unidad por nombre o código...",
    ayuda: "Puedes seleccionar varias unidades.",
  },
];

function valoresDe(
  usuario: UsuarioSeguridad | null,
): Record<string, string | string[]> {
  /*
   * Las unidades organizacionales se cargan aparte en
   * DialogoFormularioUsuarios (obtenerUnidadesDeUsuarioAction).
   * Aquí solo se inicializa el arreglo vacío.
   */
  return {
    username: usuario?.username ?? "",
    email: usuario?.email ?? "",
    ci: usuario?.ci ?? "",
    nombres: usuario?.nombres ?? "",
    apellido_paterno: usuario?.apellido_paterno ?? "",
    apellido_materno: usuario?.apellido_materno ?? "",
    celular: usuario?.celular ?? "",
    sucursal_id: usuario?.sucursal?.id ?? "",
    ventanilla: usuario?.ventanilla ?? "",
    unidad_organizacional_ids: [],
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

  const [opcionesSucursales, setOpcionesSucursales] = useState<OpcionSelect[]>(
    [],
  );
  const [cargandoSucursales, setCargandoSucursales] = useState(false);

  const [usuarioRoles, setUsuarioRoles] = useState<{
    usuario: UsuarioSeguridad;
    recargar: () => void;
  } | null>(null);

  const [usuarioVerUnidades, setUsuarioVerUnidades] =
    useState<UsuarioSeguridad | null>(null);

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

      // Se conserva la lista anterior si el backend no devuelve nada,
      // para no dejar el desplegable vacío mientras el usuario escribe.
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

  // Debounce del término de búsqueda para no consultar el backend en
  // cada tecla (evita parpadeos y el reset visual del input).
  const [busquedaUnidades, setBusquedaUnidades] = useState("");
  const busquedaUnidadesDebounced = useDebounce(busquedaUnidades, 400);

  useEffect(() => {
    void cargarUnidades(busquedaUnidadesDebounced);
  }, [busquedaUnidadesDebounced, cargarUnidades]);

  const cargarSucursales = useCallback(async () => {
    setCargandoSucursales(true);
    try {
      const resultado = await listarSucursalesParaUsuarioAction();
      if (resultado.ok) {
        setOpcionesSucursales(resultado.opciones);
      }
    } finally {
      setCargandoSucursales(false);
    }
  }, []);

  useEffect(() => {
    void cargarSucursales();
  }, [cargarSucursales]);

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

  /*
   * Búsqueda remota para el Autocomplete de LDAP.
   *
   * Se ejecuta por cada texto con 2+ caracteres. Como el backend
   * expone `obtenerUsuarioPorUsername` y `obtenerUsuarioPorCi`, se
   * consultan ambos y se combinan los resultados (sin duplicados).
   * Si no hay resultados exactos, se devuelve una lista vacía.
   */
  const buscarOpcionesUsuarioLDAP = useCallback(
    async (busqueda: string): Promise<OpcionUsuarioLDAP[]> => {
      const termino = busqueda.trim();
      if (termino.length < 2) return [];

      const opciones: OpcionUsuarioLDAP[] = [];
      const vistos = new Set<string>();

      const agregar = (usuario: {
        username?: string;
        firstName?: string;
        lastName?: string;
        email?: string;
        phone?: string;
      }) => {
        const username = (usuario.username ?? "").trim();
        if (!username || vistos.has(username)) return;
        vistos.add(username);

        const apellidos = separarApellidos(usuario.lastName);
        const ci = (usuario.phone ?? "").trim();
        const nombreCompleto = [usuario.firstName, usuario.lastName]
          .filter(Boolean)
          .join(" ")
          .trim();

        opciones.push({
          valor: username,
          etiqueta: `${username}${nombreCompleto ? ` · ${nombreCompleto}` : ""}`,
          datos: {
            username,
            email: (usuario.email ?? "").trim(),
            nombres: (usuario.firstName ?? "").trim(),
            apellido_paterno: apellidos.apellido_paterno,
            apellido_materno: apellidos.apellido_materno,
            ci,
          },
        });
      };

      // Si el término es numérico, primero se busca por CI.
      if (/^\d+$/.test(termino)) {
        const porCi = await obtenerUsuarioPorCiAction(termino);
        if (porCi.success && porCi.data) agregar(porCi.data);
      } else {
        const porUsername = await obtenerUsuarioPorUsernameAction(termino);
        if (porUsername.success && porUsername.data) agregar(porUsername.data);
      }

      return opciones;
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
        field: "sucursal",
        headerName: "Sucursal",
        minWidth: 180,
        flex: 0.9,
        valueGetter: (_valor, fila) => fila.sucursal?.nombre ?? "—",
      },
      {
        field: "ventanilla",
        headerName: "Ventanilla",
        minWidth: 110,
        flex: 0.5,
        valueGetter: (_valor, fila) => fila.ventanilla ?? "—",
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
        field: "responsable_actualizacion",
        headerName: "Actualizado por",
        minWidth: 150,
        flex: 0.8,
        valueGetter: (_valor, fila) => textoOMa(fila.responsable_actualizacion),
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
      sucursal_id: texto(valores.sucursal_id) || null,
      ventanilla: texto(valores.ventanilla) || null,
      unidad_organizacional_ids: Array.isArray(
        valores.unidad_organizacional_ids,
      )
        ? valores.unidad_organizacional_ids
        : [],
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
      sucursal_id: texto(valores.sucursal_id) || null,
      ventanilla: texto(valores.ventanilla) || null,
      unidad_organizacional_ids: Array.isArray(
        valores.unidad_organizacional_ids,
      )
        ? valores.unidad_organizacional_ids
        : [],
    });

  return (
    <>
      <TablaRecursoUsuarios<UsuarioSeguridad>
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
        initialPinnedColumns={{ left: ["username", "nombre"] }}
        filtrosDinamicos={(parametros, actualizarFiltro) => (
          <>
            <SelectorEstado
              valor={String(parametros.status ?? "TODOS")}
              onChange={(valor) => actualizarFiltro("status", valor)}
            />
            <TextField
              select
              size="small"
              label="Sucursal"
              value={String(
                (parametros as { sucursal_id?: string }).sucursal_id ?? "",
              )}
              onChange={(evento) =>
                actualizarFiltro("sucursal_id", evento.target.value)
              }
              sx={{ minWidth: 200 }}
            >
              <MenuItem value="">
                <em>Todas las sucursales</em>
              </MenuItem>
              {opcionesSucursales.map((sucursal) => (
                <MenuItem key={sucursal.valor} value={sucursal.valor}>
                  {sucursal.etiqueta}
                </MenuItem>
              ))}
            </TextField>
          </>
        )}
        formularioProps={{
          opcionesDinamicas: {
            unidad_organizacional_ids: opcionesUnidades,
            sucursal_id: opcionesSucursales,
          },
          cargandoOpciones: {
            unidad_organizacional_ids: cargandoUnidades,
            sucursal_id: cargandoSucursales,
          },
          onBuscarOpciones: {
            unidad_organizacional_ids: (busqueda) =>
              setBusquedaUnidades(busqueda ?? ""),
          },
          onBuscarCampo: buscarUsuarioLDAP,
          buscarOpcionesLDAP: buscarOpcionesUsuarioLDAP,
        }}
        accionesExtra={(fila, recargar) => {
          const acciones = [];

          acciones.push(
            <GridActionsCellItem
              key="ver-unidades"
              icon={
                <AccionConTooltip
                  titulo="Ver unidades organizacionales del usuario"
                  icono={<VisibilityOutlinedIcon />}
                />
              }
              label="Ver unidades organizacionales"
              onClick={() => setUsuarioVerUnidades(fila)}
            />,
          );

          if (puede(PERMISOS.usuarioAsignarRol)) {
            acciones.push(
              <GridActionsCellItem
                key="roles"
                icon={
                  <AccionConTooltip
                    titulo="Asignar o retirar roles del usuario"
                    icono={<ManageAccountsOutlinedIcon />}
                  />
                }
                label="Gestionar roles"
                onClick={() => setUsuarioRoles({ usuario: fila, recargar })}
              />,
            );
          }

          return acciones;
        }}
      />

      <DialogoRolesUsuario
        usuario={usuarioRoles?.usuario ?? null}
        abierto={usuarioRoles !== null}
        onCerrar={() => setUsuarioRoles(null)}
        onGuardado={usuarioRoles?.recargar ?? (() => {})}
      />

      <DialogoVerUnidadesUsuario
        usuario={usuarioVerUnidades}
        abierto={usuarioVerUnidades !== null}
        onCerrar={() => setUsuarioVerUnidades(null)}
      />
    </>
  );
}