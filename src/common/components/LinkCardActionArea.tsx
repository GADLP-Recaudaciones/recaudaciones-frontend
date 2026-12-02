"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CardActionArea } from "@mui/material";

export default function LinkCardActionArea({
  href,
  children,
  padding = 0,
  reiniciarFormulario = false,
}: {
  href: string;
  children: React.ReactNode;
  padding?: number;
  reiniciarFormulario?: boolean;
}) {
  const router = useRouter();

  return (
    <CardActionArea
      component={Link}
      href={href}
      onClick={(event) => {
        if (
          !reiniciarFormulario ||
          event.button !== 0 ||
          event.ctrlKey ||
          event.metaKey ||
          event.shiftKey ||
          event.altKey
        ) return;
        event.preventDefault();
        const separador = href.includes("?") ? "&" : "?";
        const identificadorNuevo = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
        router.push(`${href}${separador}nuevo=${identificadorNuevo}`);
      }}
      sx={{ height: "100%", p: padding }}
    >
      {children}
    </CardActionArea>
  );
}
