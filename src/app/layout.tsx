import type { Metadata } from "next";
import { AppProviders } from "@/theme/providers";
import "./globals.css";
export const metadata: Metadata = {
  title: {
    default:
      "SIGAF-GADLP | Sistema Integral de Gestión Administrativa y Financiera",
    template: "%s · SIGAF-GADLP",
  },
  description:
    "Sistema Integral de Gestión Administrativa y Financiera del Gobierno Autónomo Departamental de La Paz.",
};

/**
 * Layout raíz. Solo monta los proveedores de tema y notificaciones: la
 * sesión se resuelve en el layout autenticado y el login, no aquí.
 */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body suppressHydrationWarning>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
