"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ChevronLeft from "@mui/icons-material/ChevronLeft";
import ChevronRight from "@mui/icons-material/ChevronRight";
import ExpandMore from "@mui/icons-material/ExpandMore";
import HomeRounded from "@mui/icons-material/HomeRounded";
import LogoutOutlined from "@mui/icons-material/LogoutOutlined";
import MenuRounded from "@mui/icons-material/MenuRounded";
import AccountCircleOutlined from "@mui/icons-material/AccountCircleOutlined";
import {
  AccountBalanceOutlined,
  AdminPanelSettingsOutlined,
  DashboardOutlined,
  DevicesOutlined,
  PeopleAltOutlined,
  ReceiptLongOutlined,
  ShieldOutlined,
  ViewModuleOutlined,
  VpnKeyOutlined,
} from "@mui/icons-material";
import {
  AppBar,
  Alert,
  Avatar,
  Box,
  Button,
  CircularProgress,
  Divider,
  Drawer,
  FormControlLabel,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  Radio,
  RadioGroup,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import type { ModuloNavegacion } from "@/features/seguridad/modulos/tipos";
import { useSession } from "@/features/seguridad/auth/components/SessionProvider";
import {
  cambiarRolActivoAction,
  cerrarSesionAction,
} from "@/features/seguridad/auth/acciones";
import { esModuloDeMenu } from "@/features/seguridad/comun/constantes";

const expandedWidth = 272;
const collapsedWidth = 76;
const headerHeight = 72;

/** Icono asociado al código del módulo, con un valor por defecto. */
function iconoDeModulo(codigo: string): React.ReactNode {
  switch (codigo.toUpperCase()) {
    case "CATALOGOS":
      return <ViewModuleOutlined fontSize="small" />;
    case "ARANCELES":
      return <AccountBalanceOutlined fontSize="small" />;
    case "TRAMITES":
    case "TRAMITE_VUT":
    case "TRAMITES_ARANCELES":
    case "TRAMITESVUT":
      return <ReceiptLongOutlined fontSize="small" />;
    case "TRIBUTARIA":
      return <AccountBalanceOutlined fontSize="small" />;
    case "RECAUDACIONES":
    case "TESORERIA":
      return <AccountBalanceOutlined fontSize="small" />;
    case "SEGURIDAD":
      return <ShieldOutlined fontSize="small" />;
    // Los siguientes no deberían aparecer en el sidebar (lista blanca),
    // pero se conservan por si se reutilizan en otro contexto.
    case "USUARIOS":
      return <PeopleAltOutlined fontSize="small" />;
    case "ROLES":
      return <AdminPanelSettingsOutlined fontSize="small" />;
    case "MODULOS":
      return <ViewModuleOutlined fontSize="small" />;
    case "PERMISOS":
      return <VpnKeyOutlined fontSize="small" />;
    case "SESIONES":
      return <DevicesOutlined fontSize="small" />;
    default:
      return <DashboardOutlined fontSize="small" />;
  }
}

/**
 * Traduce los códigos de la BD a nombres amigables para el usuario.
 * Esto permite cambiar la visualización sin tocar la base de datos.
 */
function obtenerNombreModulo(modulo: ModuloNavegacion): string {
  const codigo = modulo.codigo.trim().toUpperCase();
  if (["TRAMITE_VUT", "TRAMITES_ARANCELES", "TRAMITESVUT"].includes(codigo)) {
    return "Liquidación de Aranceles";
  }
  
  if (codigo === "TRIBUTARIA") {
    return "Liquidación de Tributos";
  }
  return modulo.nombre;
}

/** Comprueba si una ruta del menú corresponde a la ruta actual. */
function rutaActiva(pathname: string, ruta: string): boolean {
  if (ruta === "/") return pathname === "/";
  return pathname === ruta || pathname.startsWith(`${ruta}/`);
}

/**
 * Módulo: Seguridad / Shell
 * Archivo: application-shell.tsx
 *
 * Marco visual de la aplicación autenticada. Construye el menú con los
 * módulos que el backend autorizó para el usuario y muestra su identidad
 * y roles. Cerrar sesión invoca la Server Action que también cierra la
 * fila de `seguridad.sesion` en el backend.
 */
export function ApplicationShell({
  modulos,
  children,
}: {
  modulos: ModuloNavegacion[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const theme = useTheme();
  const mobile = useMediaQuery(theme.breakpoints.down("md"));
  const sesion = useSession();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cuentaAnchor, setCuentaAnchor] = useState<HTMLElement | null>(null);
  const [cambiandoRol, setCambiandoRol] = useState(false);
  const [errorCambioRol, setErrorCambioRol] = useState<string | null>(null);
  const drawerWidth = collapsed ? collapsedWidth : expandedWidth;
  const cuentaAbierta = Boolean(cuentaAnchor);
  const rolActivoId =
    sesion.contexto.rol_activo_id ?? sesion.contexto.roles[0]?.id ?? "";
  const abrirCuenta = (event: React.MouseEvent<HTMLElement>) => {
    setCuentaAnchor(event.currentTarget);
    setErrorCambioRol(null);
  };
  const cambiarRol = async (_event: React.ChangeEvent<HTMLInputElement>, rolId: string) => {
    if (!rolId || rolId === rolActivoId || cambiandoRol) return;
    setCambiandoRol(true);
    setErrorCambioRol(null);
    const resultado = await cambiarRolActivoAction(rolId);
    setCambiandoRol(false);
    if (!resultado.ok) {
      setErrorCambioRol(resultado.mensaje);
      return;
    }
    setCuentaAnchor(null);
    window.location.replace("/");
  };

  // Un módulo puede llegar repetido desde la base (por ejemplo, con ruta
  // antigua y nueva) o coincidir con los accesos de arranque. Se deduplica
  // por código y por ruta antes de pintar el menú.
  const modulosUnicos = modulos.filter((modulo, indice, lista) => {
    const codigo = modulo.codigo.trim().toUpperCase();
    const nombre = modulo.nombre.trim().toLocaleLowerCase("es");
    return (
      lista.findIndex((otro) => {
        const otroCodigo = otro.codigo.trim().toUpperCase();
        const otroNombre = otro.nombre.trim().toLocaleLowerCase("es");
        return (
          otroCodigo === codigo ||
          otro.ruta === modulo.ruta ||
          otroNombre === nombre
        );
      }) === indice
    );
  });

  const accesosDeArranque = [
    { id: "modulo-catalogos", codigo: "CATALOGOS", nombre: "Catálogos", ruta: "/catalogos", descripcion: null },
    { id: "modulo-aranceles", codigo: "ARANCELES", nombre: "Aranceles", ruta: "/aranceles", descripcion: null },
  ].filter(
    (fijo) =>
      !modulosUnicos.some(
        (modulo) =>
          modulo.codigo.trim().toUpperCase() === fijo.codigo ||
          modulo.ruta === fijo.ruta ||
          modulo.nombre.trim().toLocaleLowerCase("es") ===
            fijo.nombre.toLocaleLowerCase("es"),
      ),
  );

  const modulosVisibles = sesion.esSuperusuario
    ? [...modulosUnicos, ...accesosDeArranque]
    : modulosUnicos;

  const modulosSeguridad = modulosVisibles.filter((modulo) => {
    const codigo = modulo.codigo.trim().toUpperCase();
    return modulo.ruta.startsWith("/seguridad") || [
      "SEGURIDAD",
      "USUARIOS",
      "ROLES",
      "MODULOS",
      "PERMISOS",
      "SESIONES",
      "UNIDADES_ORGANIZACIONALES",
      "UNIDAD_ORGANIZACIONAL",
    ].includes(codigo);
  });

  const modulosNavegacion = modulosVisibles.filter((modulo) => {
    if (modulosSeguridad.includes(modulo)) return false;
    return esModuloDeMenu(modulo.codigo);
  }).filter(
      (modulo, indice, lista) =>
        lista.findIndex(
          (otro) =>
            obtenerNombreModulo(otro).toUpperCase() ===
            obtenerNombreModulo(modulo).toUpperCase(),
        ) === indice,
    );

  const navigation = (
    <Stack sx={{ height: "100%" }}>
      <Box sx={{ px: collapsed ? 1 : 2, pt: 2.5, pb: 1 }}>
        {!collapsed && (
          <Typography
            variant="overline"
            sx={{
              color: "text.secondary",
              fontWeight: 800,
              letterSpacing: 1.4,
            }}
          >
            Navegación
          </Typography>
        )}
      </Box>

      <List sx={{ px: 1.25, py: 0 }}>
        <Tooltip title={collapsed ? "Principal" : ""} placement="right">
          <ListItemButton
            component={Link}
            href="/"
            selected={pathname === "/"}
            onClick={() => setMobileOpen(false)}
            sx={{ borderRadius: 2, minHeight: 48, px: 1.25 }}
          >
            <ListItemIcon sx={{ minWidth: collapsed ? 36 : 48 }}>
              <Avatar
                sx={{
                  width: 36,
                  height: 36,
                  bgcolor: "#e1f1f7",
                  color: "primary.main",
                }}
              >
                <HomeRounded fontSize="small" />
              </Avatar>
            </ListItemIcon>
            {!collapsed && (
              <ListItemText
                primary="Principal"
                slotProps={{ primary: { sx: { fontWeight: 750 } } }}
              />
            )}
          </ListItemButton>
        </Tooltip>
      </List>

      <Divider sx={{ mx: 2, my: 1.5 }} />

      <List sx={{ px: 1.25, py: 0, flex: 1, overflowY: "auto" }}>
        {modulosNavegacion.length === 0 && modulosSeguridad.length === 0 ? (
          !collapsed && (
            <Typography variant="caption" color="text.secondary" sx={{ px: 1.5 }}>
              Sin módulos asignados.
            </Typography>
          )
        ) : (
          modulosNavegacion.map((modulo) => (
            <Tooltip
              key={modulo.id}
              title={collapsed ? obtenerNombreModulo(modulo) : ""}
              placement="right"
            >
              <ListItemButton
                component={Link}
                href={modulo.ruta}
                selected={rutaActiva(pathname, modulo.ruta)}
                onClick={() => setMobileOpen(false)}
                sx={{ borderRadius: 2, minHeight: 48, px: 1.25, mb: 0.5 }}
              >
                <ListItemIcon sx={{ minWidth: collapsed ? 36 : 48 }}>
                  <Avatar
                    sx={{
                      width: 36,
                      height: 36,
                      bgcolor: "#e1f1f7",
                      color: "primary.main",
                    }}
                  >
                    {iconoDeModulo(modulo.codigo)}
                  </Avatar>
                </ListItemIcon>
                {!collapsed && (
                  <ListItemText
                    primary={obtenerNombreModulo(modulo)}
                    slotProps={{
                      primary: {
                        sx: {
                          fontWeight: rutaActiva(pathname, modulo.ruta) ? 750 : 550,
                          fontSize: 14,
                        },
                      },
                    }}
                  />
                )}
              </ListItemButton>
            </Tooltip>
          ))
        )}
        {modulosSeguridad.length > 0 ? (
          <Tooltip title={collapsed ? "Seguridad" : ""} placement="right">
            <ListItemButton
              component={Link}
              href="/seguridad"
              selected={rutaActiva(pathname, "/seguridad")}
              onClick={() => setMobileOpen(false)}
              sx={{ borderRadius: 2, minHeight: 48, px: 1.25, mb: 0.5 }}
            >
              <ListItemIcon sx={{ minWidth: collapsed ? 36 : 48 }}>
                <Avatar sx={{ width: 36, height: 36, bgcolor: "#e1f1f7", color: "primary.main" }}>
                  <ShieldOutlined fontSize="small" />
                </Avatar>
              </ListItemIcon>
              {!collapsed && (
                <ListItemText
                  primary="Seguridad"
                  slotProps={{
                    primary: {
                      sx: {
                        fontWeight: rutaActiva(pathname, "/seguridad") ? 750 : 550,
                        fontSize: 14,
                      },
                    },
                  }}
                />
              )}
            </ListItemButton>
          </Tooltip>
        ) : null}
        
      </List>

      {!collapsed && (
        <Box sx={{ px: 2.5, py: 2, color: "text.secondary" }}>
          <Typography variant="caption" sx={{ display: "block" }}>
            Sistema de Recaudaciones - GADLP
          </Typography>
          <Typography variant="caption">v1.0.0</Typography>
        </Box>
      )}
    </Stack>
  );

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <AppBar
        position="fixed"
        color="inherit"
        elevation={0}
        sx={{
          height: headerHeight,
          borderBottom: "1px solid",
          borderColor: "divider",
          zIndex: (value) => value.zIndex.drawer + 1,
        }}
      >
        <Toolbar sx={{ minHeight: `${headerHeight}px !important`, gap: 2 }}>
          <IconButton
            onClick={() =>
              mobile ? setMobileOpen(true) : setCollapsed((value) => !value)
            }
            sx={{ bgcolor: "#e1f1f7", borderRadius: 2, width: 44, height: 44 }}
            aria-label="Alternar menú"
          >
            {mobile ? (
              <MenuRounded />
            ) : collapsed ? (
              <ChevronRight />
            ) : (
              <ChevronLeft />
            )}
          </IconButton>
          <Avatar
            variant="rounded"
            sx={{
              display: { xs: "none", md: "flex" },
              bgcolor: "#b48b28",
              color: "white",
              fontWeight: 800,
            }}
          >
            LP
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              noWrap
              sx={{ fontWeight: 800, lineHeight: 1.25, fontSize: { xs: 14, md: "inherit" } }}
            >
              <Box component="span" sx={{ display: { xs: "none", md: "inline" } }}>
                Sistema de Recaudaciones -{" "}
              </Box>
              GADLP
            </Typography>
          </Box>
          <Box sx={{ flex: 1 }} />
          <Tooltip title="Cuenta y cambio de rol">
            <Button
              onClick={abrirCuenta}
              aria-haspopup="menu"
              aria-expanded={cuentaAbierta ? "true" : undefined}
              endIcon={<ExpandMore />}
              sx={{
                minWidth: 0,
                maxWidth: { xs: 150, sm: 300 },
                px: 1,
                py: 0.5,
                color: "text.primary",
                border: "1px solid",
                borderColor: cuentaAbierta ? "primary.main" : "divider",
                borderRadius: 2,
                textTransform: "none",
                justifyContent: "flex-start",
                gap: 1,
              }}
            >
              <Avatar sx={{ width: 34, height: 34, bgcolor: "action.selected", color: "text.secondary" }}>
                {sesion.iniciales || <AccountCircleOutlined />}
              </Avatar>
              <Box sx={{ display: { xs: "none", sm: "block" }, minWidth: 0, textAlign: "left" }}>
                <Typography variant="body2" sx={{ fontWeight: 750, lineHeight: 1.25 }} noWrap>
                  {sesion.nombre}
                </Typography>
                <Typography variant="caption" color="text.secondary" noWrap>
                  {sesion.rolActivo?.descripcion ?? "Sin rol activo"}
                </Typography>
              </Box>
            </Button>
          </Tooltip>
          <Menu
            anchorEl={cuentaAnchor}
            open={cuentaAbierta}
            onClose={() => setCuentaAnchor(null)}
            anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            transformOrigin={{ vertical: "top", horizontal: "right" }}
            slotProps={{ paper: { sx: { width: 360, maxWidth: "calc(100vw - 24px)", mt: 1, p: 2, borderRadius: 3 } } }}
          >
            <Stack spacing={1.5}>
              <Box sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
                <Avatar sx={{ width: 48, height: 48, bgcolor: "action.selected", color: "text.secondary" }}>
                  {sesion.iniciales || <AccountCircleOutlined />}
                </Avatar>
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800 }} noWrap>
                    {sesion.nombre}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" noWrap>
                    {sesion.usuario.username}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.35 }}>
                    Sucursal: {sesion.usuario.sucursal?.nombre || "No asignada"}
                    {" · "}
                    Ventanilla: {sesion.usuario.ventanilla?.trim() || "No asignada"}
                  </Typography>
                </Box>
              </Box>
              <Divider />
              <Typography variant="subtitle2" sx={{ fontWeight: 750 }}>
                Roles
              </Typography>
              {errorCambioRol ? <Alert severity="error">{errorCambioRol}</Alert> : null}
              {sesion.contexto.roles.length > 0 ? (
                <RadioGroup value={rolActivoId} onChange={cambiarRol}>
                  {sesion.contexto.roles.map((rol) => (
                    <FormControlLabel
                      key={rol.id}
                      value={rol.id}
                      disabled={cambiandoRol}
                      control={<Radio size="small" />}
                      label={rol.descripcion || rol.codigo}
                      sx={{ m: 0, minHeight: 38, "& .MuiFormControlLabel-label": { fontSize: 14 } }}
                    />
                  ))}
                </RadioGroup>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No tiene roles asignados.
                </Typography>
              )}
              {cambiandoRol ? (
                <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                  <CircularProgress size={16} />
                  <Typography variant="caption" color="text.secondary">Cambiando rol y permisos…</Typography>
                </Box>
              ) : null}
              <Divider />
              <Box component="form" action={cerrarSesionAction}>
                <Button
                  type="submit"
                  color="error"
                  startIcon={<LogoutOutlined />}
                  sx={{ justifyContent: "flex-start", textTransform: "none", fontWeight: 700 }}
                >
                  Cerrar sesión
                </Button>
              </Box>
            </Stack>
          </Menu>
        </Toolbar>
      </AppBar>

      {mobile ? (
        <Drawer
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          sx={{
            "& .MuiDrawer-paper": {
              width: expandedWidth,
              pt: `${headerHeight}px`,
            },
          }}
        >
          {navigation}
        </Drawer>
      ) : (
        <Drawer
          variant="permanent"
          sx={{
            width: drawerWidth,
            flexShrink: 0,
            "& .MuiDrawer-paper": {
              width: drawerWidth,
              pt: `${headerHeight}px`,
              overflowX: "hidden",
              transition: theme.transitions.create("width"),
              borderRightColor: "divider",
            },
          }}
        >
          {navigation}
        </Drawer>
      )}

      <Box
        component="main"
        sx={{
          ml: { xs: 0, md: `${drawerWidth}px` },
          pt: `${headerHeight}px`,
          minHeight: "100vh",
          transition: theme.transitions.create("margin-left"),
        }}
      >
        <Box sx={{ p: { xs: 1, sm: 1.5, lg: 2 }, maxWidth: 1680, mx: "auto" }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}