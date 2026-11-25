"use client";

import Link from "next/link";
import { Button } from "@mui/material";

export default function LinkButton({
  href,
  children,
  variant = "text",
}: {
  href: string;
  children: React.ReactNode;
  variant?: "text" | "outlined" | "contained";
}) {
  return (
    <Button component={Link} href={href} variant={variant}>
      {children}
    </Button>
  );
}
