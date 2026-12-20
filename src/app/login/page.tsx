import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { leerSesion } from "@/features/seguridad/auth/services/sesion";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Iniciar sesión",
};

/**
 * Módulo: Seguridad / Autenticación
 * Archivo: login/page.tsx
 *
 * Página de acceso. Si ya hay una sesión válida redirige al inicio; si no,
 * entrega al formulario el destino solicitado (`?next=`) y el motivo de la
 * redirección (`?motivo=`).
 */
export const instant = false;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; motivo?: string; error?: string }>;
}) {
  if (await leerSesion()) redirect("/");

  const parametros = await searchParams;
  return (
    <LoginForm
      destino={parametros.next}
      motivo={parametros.motivo}
      errorInicial={parametros.error === "1"}
    />
  );
}
