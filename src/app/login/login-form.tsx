"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import PersonOutlineRoundedIcon from "@mui/icons-material/PersonOutlineRounded";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import CircularProgress from "@mui/material/CircularProgress";
import AccountBalanceRoundedIcon from "@mui/icons-material/AccountBalanceRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import { useToast } from "@/common/components/ToastProvider";
import { iniciarSesionAction } from "@/features/seguridad/auth/acciones";
import { loginSchema } from "@/features/seguridad/auth/schemas/login.schema";
import { validarFormulario } from "@/features/shared/schemas/zod";
import styles from "./login.module.css";

/**
 * Módulo: Seguridad / Autenticación
 * Archivo: login-form.tsx
 *
 * Formulario de acceso. Conserva el diseño existente y delega la
 * autenticación a la Server Action `iniciarSesionAction`, que guarda la
 * sesión en cookies httpOnly. Ningún token llega al navegador.
 */
export function LoginForm({
  destino,
  motivo,
}: {
  destino?: string;
  motivo?: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [erroresCampo, setErroresCampo] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const limpiarError = (campo: string) => {
    setErroresCampo((previos) => {
      if (!previos[campo]) return previos;
      const siguientes = { ...previos };
      delete siguientes[campo];
      return siguientes;
    });
  };

  const aviso =
    motivo === "sesion"
      ? "Tu sesión expiró. Vuelve a iniciar sesión."
      : motivo === "salida"
        ? "Cerraste sesión correctamente."
        : null;

  const handleSubmit = async (evento: React.FormEvent) => {
    evento.preventDefault();
    setError("");

    const validacion = validarFormulario(loginSchema, { username, password });
    if (!validacion.ok) {
      setErroresCampo(validacion.errores);
      setError(validacion.mensaje);
      toast.warning("Completa los campos obligatorios");
      return;
    }
    setErroresCampo({});

    setLoading(true);
    try {
      const resultado = await iniciarSesionAction(username, password, destino);
      if (!resultado.ok) {
        setError(resultado.mensaje);
        setErroresCampo(resultado.errores ?? {});
        toast.error(resultado.mensaje);
        return;
      }
      toast.success("Inicio de sesión exitoso. Redirigiendo...");
      router.replace(resultado.redireccion);
    } catch {
      const mensaje = "No se pudo iniciar sesión. Intenta nuevamente.";
      setError(mensaje);
      toast.error(mensaje);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={styles.page}>
      <section className={styles.brandPanel} aria-label="Información institucional">
        <div className={styles.brandContent}>
          <div className={styles.logo} aria-label="La Paz, Departamento Maravilloso">
            <Image
              className={styles.logoImage}
              src="/logo-gadlp.png"
              alt="Gobierno Autónomo Departamental de La Paz"
              width={675}
              height={291}
              priority
            />
          </div>

          <div className={styles.intro}>
            <span className={styles.eyebrow}>
              <span /> SISTEMA DE RECAUDACIONES <span />
            </span>
            <h1>Gestión de Recaudaciones</h1>
            <p>
              Plataforma institucional para gestionar y consultar las
              recaudaciones del Gobierno Autónomo Departamental de La Paz.
            </p>
          </div>

          <ul className={styles.benefits}>
            <li>
              <span className={styles.benefitIcon}>
                <AccountBalanceRoundedIcon />
              </span>
              <span>Gestión centralizada de recaudaciones.</span>
            </li>
            <li>
              <span className={`${styles.benefitIcon} ${styles.gold}`}>
                <ReceiptLongRoundedIcon />
              </span>
              <span>Seguimiento de cobros y pagos.</span>
            </li>
            <li>
              <span className={`${styles.benefitIcon} ${styles.blue}`}>
                <GroupsRoundedIcon />
              </span>
              <span>Información organizada según tu perfil.</span>
            </li>
          </ul>
        </div>
        <div className={styles.brandFooter}>
          <span>Gobierno Autónomo Departamental de La Paz</span>
          <i />
          <i />
        </div>
      </section>

      <section className={styles.formPanel}>
        <div className={styles.loginCard}>
          <div className={styles.cardHeader}>
            <span className={styles.cardEyebrow}>ACCESO INSTITUCIONAL</span>
            <h2>Inicia sesión</h2>
            <p>Ingresa tus credenciales para acceder a la plataforma.</p>
          </div>

          {aviso ? (
            <p className={styles.sessionNotice} role="status">
              {aviso}
            </p>
          ) : null}

          <form onSubmit={handleSubmit} className={styles.form}>
            <label htmlFor="username">Usuario</label>
            <div
              className={`${styles.inputWrap} ${erroresCampo.username ? styles.inputError : ""}`}
            >
              <PersonOutlineRoundedIcon />
              <input
                id="username"
                type="text"
                value={username}
                onChange={(evento) => {
                  setUsername(evento.target.value);
                  limpiarError("username");
                }}
                placeholder="Ingrese su nombre de usuario"
                autoComplete="username"
              />
            </div>
            {erroresCampo.username ? (
              <span className={styles.fieldError}>{erroresCampo.username}</span>
            ) : null}

            <label htmlFor="password">Contraseña</label>
            <div
              className={`${styles.inputWrap} ${erroresCampo.password ? styles.inputError : ""}`}
            >
              <LockOutlinedIcon />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(evento) => {
                  setPassword(evento.target.value);
                  limpiarError("password");
                }}
                placeholder="Ingrese su contraseña"
                autoComplete="current-password"
              />
              <button
                type="button"
                className={styles.passwordToggle}
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              >
                {showPassword ? <VisibilityOutlinedIcon /> : <VisibilityOffOutlinedIcon />}
              </button>
            </div>
            {erroresCampo.password ? (
              <span className={styles.fieldError}>{erroresCampo.password}</span>
            ) : null}

            {error && !erroresCampo.username && !erroresCampo.password ? (
              <p className={styles.formError} role="alert">
                {error}
              </p>
            ) : null}

            <button type="submit" className={styles.submitButton} disabled={loading}>
              {loading ? (
                <>
                  <CircularProgress size={17} thickness={5} color="inherit" />{" "}
                  Ingresando...
                </>
              ) : (
                <>
                  Iniciar sesión <ArrowForwardRoundedIcon />
                </>
              )}
            </button>
          </form>
          <p className={styles.helpText}>
            ¿Necesitas ayuda? Contacta a la Unidad de Desarrollo Organizacional y
            Tecnologías de Información.
          </p>
        </div>
      </section>
    </main>
  );
}
