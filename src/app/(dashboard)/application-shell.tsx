"use client";

import { useEffect, useState } from "react";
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
  alpha,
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
import { brand, layout } from "@/theme/tokens";

const expandedWidth = 272;
const collapsedWidth = 76;
const headerHeight = 72;
const SIDEBAR_STORAGE_KEY = "sigaf-recaudaciones:sidebar-colapsado";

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
  const sucursalNombre = sesion.usuario.sucursal?.nombre || "No asignada";
  const ventanillaNombre =
    sesion.usuario.ventanilla?.trim() || "No asignada";

  function alternarSidebar() {
    const siguiente = !collapsed;
    setCollapsed(siguiente);
    try {
      window.localStorage.setItem(
        SIDEBAR_STORAGE_KEY,
        siguiente ? "1" : "0",
      );
    } catch {
      // La preferencia visual no debe interrumpir el uso del sistema.
    }
  }

  useEffect(() => {
    try {
      const guardado = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
      if (guardado === "1") {
        // La preferencia solo puede leerse después de montar el cliente.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setCollapsed(true);
      }
    } catch {
      // Si el almacenamiento local no está disponible, se usa el estado inicial.
    }
  }, []);
  const cuentaAbierta = Boolean(cuentaAnchor);
  const rolActivoId =
    sesion.contexto.rol_activo_id ?? sesion.contexto.roles[0]?.id ?? "";
  const abrirCuenta = (event: React.MouseEvent<HTMLElement>) => {
    setCuentaAnchor(event.currentTarget);
    setErrorCambioRol(null);
  };
  const cambiarRol = async (
    _event: React.ChangeEvent<HTMLInputElement>,
    rolId: string,
  ) => {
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
    {
      id: "modulo-catalogos",
      codigo: "CATALOGOS",
      nombre: "Catálogos",
      ruta: "/catalogos",
      descripcion: null,
    },
    {
      id: "modulo-aranceles",
      codigo: "ARANCELES",
      nombre: "Aranceles",
      ruta: "/aranceles",
      descripcion: null,
    },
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
    return (
      modulo.ruta.startsWith("/seguridad") ||
      [
        "SEGURIDAD",
        "USUARIOS",
        "ROLES",
        "MODULOS",
        "PERMISOS",
        "SESIONES",
        "UNIDADES_ORGANIZACIONALES",
        "UNIDAD_ORGANIZACIONAL",
      ].includes(codigo)
    );
  });

  const modulosNavegacion = modulosVisibles
    .filter((modulo) => {
      if (modulosSeguridad.includes(modulo)) return false;
      return esModuloDeMenu(modulo.codigo);
    })
    .filter(
      (modulo, indice, lista) =>
        lista.findIndex(
          (otro) =>
            obtenerNombreModulo(otro).toUpperCase() ===
            obtenerNombreModulo(modulo).toUpperCase(),
        ) === indice,
    );

  /* ─────────── Estilos compartidos ─────────── */
  const itemBaseSx = {
    borderRadius: 2,
    minHeight: 48,
    px: 1.25,
    mb: 0.5,
    color: "text.secondary",
    "& .MuiListItemIcon-root": { color: "inherit" },
    "&:hover": {
      bgcolor: alpha(theme.palette.primary.main, 0.06),
      color: "primary.main",
      "& .MuiAvatar-root": {
        bgcolor: alpha(theme.palette.primary.main, 0.14),
        color: "primary.main",
      },
    },
    "&.Mui-selected": {
      bgcolor: alpha(theme.palette.primary.main, 0.1),
      color: "primary.main",
      fontWeight: 750,
      "& .MuiListItemIcon-root": { color: "primary.main" },
      "& .MuiAvatar-root": {
        bgcolor: alpha(theme.palette.primary.main, 0.18),
        color: "primary.main",
      },
      "&:hover": {
        bgcolor: alpha(theme.palette.primary.main, 0.14),
      },
      "&::before": {
        content: '""',
        position: "absolute",
        left: 0,
        top: "20%",
        bottom: "20%",
        width: 3,
        borderRadius: 2,
        bgcolor: "primary.main",
      },
    },
    position: "relative",
    transition: theme.transitions.create(
      ["background-color", "color", "padding-left"],
      { duration: 150 },
    ),
  } as const;

  const iconAvatarSx = {
    width: 36,
    height: 36,
    bgcolor: alpha(theme.palette.primary.main, 0.08),
    color: "primary.main",
    transition: theme.transitions.create(["background-color", "color"]),
  } as const;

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
            aria-current={pathname === "/" ? "page" : undefined}
            onClick={() => setMobileOpen(false)}
            sx={itemBaseSx}
          >
            <ListItemIcon sx={{ minWidth: collapsed ? 36 : 48 }}>
              <Avatar sx={iconAvatarSx}>
                <HomeRounded fontSize="small" />
              </Avatar>
            </ListItemIcon>
            {!collapsed && (
              <ListItemText
                primary="Principal"
                slotProps={{
                  primary: { sx: { fontWeight: 750, fontSize: 14 } },
                }}
              />
            )}
          </ListItemButton>
        </Tooltip>
      </List>

      <Divider sx={{ mx: 2, my: 1.5 }} />

      <List sx={{ px: 1.25, py: 0, flex: 1, overflowY: "auto" }}>
        {modulosNavegacion.length === 0 && modulosSeguridad.length === 0
          ? !collapsed && (
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ px: 1.5 }}
              >
                Sin módulos asignados.
              </Typography>
            )
          : modulosNavegacion.map((modulo) => {
              const activo = rutaActiva(pathname, modulo.ruta);
              return (
                <Tooltip
                  key={modulo.id}
                  title={collapsed ? modulo.nombre : ""}
                  placement="right"
                >
                  <ListItemButton
                    component={Link}
                    href={modulo.ruta}
                    selected={activo}
                    aria-current={activo ? "page" : undefined}
                    onClick={() => setMobileOpen(false)}
                    sx={itemBaseSx}
                  >
                    <ListItemIcon sx={{ minWidth: collapsed ? 36 : 48 }}>
                      <Avatar sx={iconAvatarSx}>
                        {iconoDeModulo(modulo.codigo)}
                      </Avatar>
                    </ListItemIcon>
                    {!collapsed && (
                      <ListItemText
                        primary={modulo.nombre}
                        slotProps={{
                          primary: {
                            sx: {
                              fontWeight: activo ? 750 : 550,
                              fontSize: 14,
                            },
                          },
                        }}
                      />
                    )}
                  </ListItemButton>
                </Tooltip>
              );
            })}
        {modulosSeguridad.length > 0 ? (
          <Tooltip title={collapsed ? "Seguridad" : ""} placement="right">
            <ListItemButton
              component={Link}
              href="/seguridad"
              selected={rutaActiva(pathname, "/seguridad")}
              aria-current={
                rutaActiva(pathname, "/seguridad") ? "page" : undefined
              }
              onClick={() => setMobileOpen(false)}
              sx={itemBaseSx}
            >
              <ListItemIcon sx={{ minWidth: collapsed ? 36 : 48 }}>
                <Avatar sx={iconAvatarSx}>
                  <ShieldOutlined fontSize="small" />
                </Avatar>
              </ListItemIcon>
              {!collapsed && (
                <ListItemText
                  primary="Seguridad"
                  slotProps={{
                    primary: {
                      sx: {
                        fontWeight: rutaActiva(pathname, "/seguridad")
                          ? 750
                          : 550,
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
        <Box
          sx={{
            px: 2.5,
            py: 2,
            color: "text.secondary",
            borderTop: "1px solid",
            borderColor: "divider",
            mt: 1,
          }}
        >
          <Typography variant="caption" sx={{ display: "block" }}>
            SIGAF-GADLP · Gestión Administrativa y Financiera
          </Typography>
          <Typography variant="caption">v1.0.0</Typography>
        </Box>
      )}
    </Stack>
  );

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "background.default",
        backgroundImage: `linear-gradient(180deg, ${alpha(
          theme.palette.primary.main,
          0.025,
        )} 0%, transparent 360px)`,
        backgroundRepeat: "no-repeat",
      }}
    >
      <AppBar
        position="fixed"
        color="inherit"
        elevation={0}
        sx={{
          height: headerHeight,
          borderBottom: "1px solid",
          borderColor: "divider",
          bgcolor: alpha(theme.palette.background.paper, 0.82),
          backdropFilter: "saturate(180%) blur(10px)",
          WebkitBackdropFilter: "saturate(180%) blur(10px)",
          backgroundImage: `linear-gradient(180deg, ${alpha(
            theme.palette.primary.main,
            0.04,
          )} 0%, transparent 100%)`,
          zIndex: (value) => value.zIndex.drawer + 1,
        }}
      >
        <Toolbar
          sx={{
            minHeight: `${headerHeight}px !important`,
            gap: 2,
            px: { xs: 1.5, sm: 2.5 },
          }}
        >
          {/* Toggle del sidebar */}
          <IconButton
            onClick={() =>
              mobile ? setMobileOpen(true) : alternarSidebar()
            }
            sx={{
              bgcolor: alpha(theme.palette.primary.main, 0.08),
              color: "primary.main",
              borderRadius: 2,
              width: 44,
              height: 44,
              transition: theme.transitions.create([
                "background-color",
                "transform",
              ]),
              "&:hover": {
                bgcolor: alpha(theme.palette.primary.main, 0.16),
                transform: "scale(1.04)",
              },
            }}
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

          {/* Brand */}
          <Stack
            direction="row"
            spacing={1.5}
            sx={{ alignItems: "center", minWidth: 0 }}
          >
            <Avatar
              variant="rounded"
              sx={{
                display: { xs: "none", md: "flex" },
                width: 42,
                height: 42,
                fontWeight: 900,
                fontSize: 15,
                letterSpacing: 0.5,
                color: "white",
                background: `linear-gradient(135deg, ${brand.accentDark} 0%, ${brand.accentDeep} 100%)`,
                boxShadow: `0 6px 14px ${alpha(
                  brand.accentDeep,
                  0.35,
                )}, inset 0 1px 0 ${alpha("#ffffff", 0.35)}`,
              }}
            >
              LP
            </Avatar>
            <Box sx={{ minWidth: 0, display: { xs: "none", md: "block" } }}>
              <Typography
                noWrap
                sx={{
                  fontWeight: 800,
                  fontSize: 14.5,
                  lineHeight: 1.2,
                  color: "text.primary",
                  letterSpacing: 0.1,
                }}
              >
                SIGAF-GADLP
              </Typography>
              <Typography
                noWrap
                sx={{
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: 0.2,
                  color: "text.secondary",
                }}
              >
                Sistema Integral de Gestión Administrativa y Financiera
              </Typography>
            </Box>
            <Typography
              noWrap
              sx={{
                display: { xs: "block", md: "none" },
                fontWeight: 800,
                fontSize: 14,
                color: "text.primary",
              }}
            >
              GADLP
            </Typography>
          </Stack>

          <Box sx={{ flex: 1 }} />

          {/* Contexto operativo */}
          <Box
            sx={{
              display: { xs: "none", lg: "block" },
              minWidth: 0,
              textAlign: "right",
              mr: 0.5,
            }}
          >
            <Typography
              variant="caption"
              color="text.secondary"
              noWrap
              sx={{ display: "block", lineHeight: 1.2 }}
            >
              Sucursal · Ventanilla
            </Typography>
            <Typography
              variant="body2"
              noWrap
              title={`${sucursalNombre} · ${ventanillaNombre}`}
              sx={{ fontWeight: 650, maxWidth: 280 }}
            >
              {sucursalNombre} · {ventanillaNombre}
            </Typography>
          </Box>

          {/* Botón de cuenta */}
          <Tooltip title="Cuenta y cambio de rol" arrow>
            <Button
              onClick={abrirCuenta}
              aria-haspopup="menu"
              aria-expanded={cuentaAbierta ? "true" : undefined}
              endIcon={
                <ExpandMore
                  sx={{
                    transition: theme.transitions.create("transform"),
                    transform: cuentaAbierta
                      ? "rotate(180deg)"
                      : "rotate(0deg)",
                  }}
                />
              }
              sx={{
                minWidth: 0,
                maxWidth: { xs: 56, sm: 300 },
                px: { xs: 0.5, sm: 1.25 },
                py: 0.5,
                color: "text.primary",
                border: "1px solid",
                borderColor: cuentaAbierta ? "primary.main" : "divider",
                borderRadius: 99,
                textTransform: "none",
                justifyContent: "flex-start",
                gap: 1,
                bgcolor: cuentaAbierta
                  ? alpha(theme.palette.primary.main, 0.06)
                  : "transparent",
                transition: theme.transitions.create(
                  ["background-color", "border-color", "box-shadow"],
                  { duration: 150 },
                ),
                "&:hover": {
                  borderColor: "primary.main",
                  bgcolor: alpha(theme.palette.primary.main, 0.05),
                  boxShadow: `0 6px 16px ${alpha(
                    theme.palette.primary.main,
                    0.12,
                  )}`,
                },
              }}
            >
              <Avatar
                sx={{
                  width: 36,
                  height: 36,
                  bgcolor: alpha(theme.palette.primary.main, 0.12),
                  color: "primary.main",
                  fontSize: 13.5,
                  fontWeight: 800,
                  border: `1.5px solid ${alpha(
                    theme.palette.primary.main,
                    0.2,
                  )}`,
                }}
              >
                {sesion.iniciales || <AccountCircleOutlined fontSize="small" />}
              </Avatar>
              <Box
                sx={{
                  display: { xs: "none", sm: "block" },
                  minWidth: 0,
                  textAlign: "left",
                  pr: 0.5,
                }}
              >
                <Typography
                  variant="body2"
                  sx={{ fontWeight: 750, lineHeight: 1.2 }}
                  noWrap
                >
                  {sesion.nombre}
                </Typography>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  noWrap
                  sx={{ display: "block", lineHeight: 1.2 }}
                >
                  {sesion.rolActivo?.descripcion ?? "Sin rol activo"}
                </Typography>
              </Box>
            </Button>
          </Tooltip>

          {/* Menú de cuenta */}
          <Menu
            anchorEl={cuentaAnchor}
            open={cuentaAbierta}
            onClose={() => setCuentaAnchor(null)}
            anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            transformOrigin={{ vertical: "top", horizontal: "right" }}
            slotProps={{
              paper: {
                sx: {
                  width: 400,
                  maxWidth: "calc(100vw - 24px)",
                  mt: 1.25,
                  p: 0,
                  borderRadius: 2,
                  overflow: "hidden",
                  boxShadow: "0 22px 55px rgba(15, 23, 42, 0.18)",
                  border: "1px solid",
                  borderColor: "divider",
                },
              },
            }}
          >
            {/* Cabecera del menú */}
            <Box
              sx={{
                px: 2.5,
                py: 2.25,
                background: `linear-gradient(135deg, ${alpha(
                  theme.palette.primary.main,
                  0.1,
                )} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
                borderBottom: "1px solid",
                borderColor: "divider",
              }}
            >
              <Stack
                direction="row"
                spacing={1.75}
                sx={{ alignItems: "center" }}
              >
                <Box sx={{ position: "relative", flexShrink: 0 }}>
                  <Avatar
                    sx={{
                      width: 56,
                      height: 56,
                      bgcolor: alpha(theme.palette.primary.main, 0.16),
                      color: "primary.main",
                      fontSize: 18,
                      fontWeight: 800,
                      border: `2px solid ${alpha(
                        theme.palette.primary.main,
                        0.25,
                      )}`,
                    }}
                  >
                    {sesion.iniciales || <AccountCircleOutlined />}
                  </Avatar>
                  <Box
                    sx={{
                      position: "absolute",
                      right: -2,
                      bottom: -2,
                      width: 14,
                      height: 14,
                      borderRadius: "50%",
                      bgcolor: "success.main",
                      border: "2px solid",
                      borderColor: "background.paper",
                    }}
                  />
                </Box>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography
                    variant="subtitle1"
                    sx={{ fontWeight: 800 }}
                    noWrap
                  >
                    {sesion.nombre}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" noWrap>
                    @{sesion.usuario.username}
                  </Typography>
                </Box>
              </Stack>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 1,
                  mt: 2,
                }}
              >
                <Box
                  sx={{
                    px: 1.25,
                    py: 1,
                    borderRadius: 2,
                    bgcolor: "background.paper",
                    border: "1px solid",
                    borderColor: "divider",
                  }}
                >
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{
                      display: "block",
                      fontSize: 12,
                      letterSpacing: 0.6,
                      textTransform: "uppercase",
                      fontWeight: 700,
                    }}
                  >
                    Sucursal
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }} noWrap>
                    {sucursalNombre}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    px: 1.25,
                    py: 1,
                    borderRadius: 2,
                    bgcolor: "background.paper",
                    border: "1px solid",
                    borderColor: "divider",
                  }}
                >
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{
                      display: "block",
                      fontSize: 12,
                      letterSpacing: 0.6,
                      textTransform: "uppercase",
                      fontWeight: 700,
                    }}
                  >
                    Ventanilla
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }} noWrap>
                    {ventanillaNombre}
                  </Typography>
                </Box>
              </Box>
            </Box>

            {/* Roles */}
            <Box sx={{ px: 2.5, pt: 2, pb: 1.5 }}>
              <Stack
                direction="row"
                sx={{
                  alignItems: "center",
                  justifyContent: "space-between",
                  mb: 1,
                }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 800,
                    letterSpacing: 0.8,
                    textTransform: "uppercase",
                    color: "text.secondary",
                  }}
                >
                  Rol activo
                </Typography>
                <Typography
                  variant="caption"
                  sx={{ fontWeight: 700, color: "text.secondary" }}
                >
                  {sesion.contexto.roles.length} asignado(s)
                </Typography>
              </Stack>
              {errorCambioRol ? (
                <Alert severity="error" sx={{ mb: 1.25, borderRadius: 2 }}>
                  {errorCambioRol}
                </Alert>
              ) : null}
              {sesion.contexto.roles.length > 0 ? (
                <RadioGroup value={rolActivoId} onChange={cambiarRol}>
                  {sesion.contexto.roles.map((rol) => (
                    <FormControlLabel
                      key={rol.id}
                      value={rol.id}
                      disabled={cambiandoRol}
                      control={<Radio size="small" />}
                      label={rol.descripcion || rol.codigo}
                      sx={{
                        m: 0,
                        minHeight: 44,
                        borderRadius: 2,
                        px: 1,
                        mb: 0.25,
                        transition:
                          theme.transitions.create("background-color"),
                        "&:hover": {
                          bgcolor: alpha(theme.palette.primary.main, 0.05),
                        },
                        "&.Mui-disabled": { opacity: 0.6 },
                        "& .MuiFormControlLabel-label": {
                          fontSize: 14,
                          fontWeight: 600,
                        },
                      }}
                    />
                  ))}
                </RadioGroup>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No tiene roles asignados.
                </Typography>
              )}
              {cambiandoRol ? (
                <Box
                  sx={{
                    display: "flex",
                    gap: 1,
                    alignItems: "center",
                    mt: 1,
                  }}
                >
                  <CircularProgress size={16} />
                  <Typography variant="caption" color="text.secondary">
                    Cambiando rol y permisos…
                  </Typography>
                </Box>
              ) : null}
            </Box>

            {/* Logout */}
            <Box
              sx={{
                px: 2.5,
                py: 1.75,
                borderTop: "1px solid",
                borderColor: "divider",
                bgcolor: alpha(theme.palette.background.default, 0.6),
              }}
            >
              <Box component="form" action={cerrarSesionAction}>
                <Button
                  type="submit"
                  fullWidth
                  color="error"
                  startIcon={<LogoutOutlined />}
                  sx={{
                    justifyContent: "center",
                    textTransform: "none",
                    fontWeight: 700,
                    borderRadius: 2,
                    py: 1.1,
                    border: "1px solid",
                    borderColor: alpha(theme.palette.error.main, 0.35),
                    bgcolor: alpha(theme.palette.error.main, 0.04),
                    "&:hover": {
                      bgcolor: alpha(theme.palette.error.main, 0.1),
                      borderColor: "error.main",
                    },
                  }}
                >
                  Cerrar sesión
                </Button>
              </Box>
            </Box>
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
              bgcolor: "background.paper",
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
              bgcolor: "background.paper",
              borderRightColor: "divider",
              transition: theme.transitions.create("width"),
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
        <Box
          sx={{
            p: layout.pageGutter,
            maxWidth: layout.contentMax,
            mx: "auto",
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}
