"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Box, Tab, Tabs } from "@mui/material";

export interface ModuleTabItem {
  href: string;
  label: string;
}

/**
 * Las rutas públicas de Aranceles y Catálogos tienen alias singulares y
 * plurales. Para marcar la pestaña activa comparamos ambas formas.
 */
function normalizarRuta(ruta: string) {
  const sinBarraFinal = ruta.replace(/\/+$/, "") || "/";
  return sinBarraFinal
    .replace(/^\/aranceles(?=\/|$)/, "/arancel")
    .replace(/^\/catalogos(?=\/|$)/, "/catalogo");
}

/**
 * Navegación secundaria de un módulo.
 *
 * Solo se muestra en las subpáginas: en la portada del módulo las tarjetas ya
 * cumplen esa función. Las pestañas son enlaces reales, por lo que conservan
 * el enrutamiento, los permisos y el comportamiento del navegador.
 */
export function ModuleTabs({
  basePath,
  items,
  ariaLabel,
}: {
  basePath: string;
  items: ModuleTabItem[];
  ariaLabel: string;
}) {
  const pathname = usePathname();
  const rutaActual = normalizarRuta(pathname);
  const rutaBase = normalizarRuta(basePath);

  if (rutaActual === rutaBase || items.length === 0) return null;

  const itemsNormalizados = items.map((item) => ({
    ...item,
    ruta: normalizarRuta(item.href.split("?")[0]),
  }));
  const activo =
    itemsNormalizados
      .filter(
        (item) =>
          rutaActual === item.ruta ||
          rutaActual.startsWith(`${item.ruta}/`),
      )
      .sort((a, b) => b.ruta.length - a.ruta.length)[0]?.href ?? "";

  return (
    <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 2.5 }}>
      <Tabs
        value={activo || false}
        variant="scrollable"
        scrollButtons="auto"
        allowScrollButtonsMobile
        aria-label={ariaLabel}
        sx={{
          minHeight: 42,
          "& .MuiTabs-indicator": { height: 3 },
        }}
      >
        {items.map((item) => (
          <Tab
            key={item.href}
            value={item.href}
            label={item.label}
            component={Link}
            href={item.href}
            sx={{
              minHeight: 42,
              px: { xs: 1.25, sm: 2 },
              textTransform: "none",
              fontWeight: 600,
              fontSize: { xs: 13, sm: 14 },
            }}
          />
        ))}
      </Tabs>
    </Box>
  );
}
