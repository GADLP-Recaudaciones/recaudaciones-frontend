"use client";

import Link from "next/link";
import { Button } from "@mui/material";
import type { ButtonOwnProps } from "@mui/material/Button";

type Props = Omit<ButtonOwnProps, "href"> & { href: string };

/**
 * Botón-enlace para usar desde Server Components.
 *
 * Mantiene la navegación de Next en un componente cliente y evita pasar la
 * función `Link` como prop a través del límite servidor/cliente.
 */
export default function LinkButton({ href, ...props }: Props) {
  return <Button component={Link} href={href} {...props} />;
}
