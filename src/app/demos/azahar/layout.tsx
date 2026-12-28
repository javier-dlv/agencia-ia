import type { Metadata } from "next";
import { Archivo, Rosarivo } from "next/font/google";
import s from "@/components/azahar/azahar.module.css";

const display = Rosarivo({ variable: "--az-display", subsets: ["latin"], weight: "400", style: ["normal", "italic"] });
const body = Archivo({ variable: "--az-body", subsets: ["latin"] });

const title = "Azahar Estética · web de muestra";
const description = "Mirá cómo sería tu web: servicios con precios, turnos online con seña y un panel para manejar todo.";
export const metadata: Metadata = {
  metadataBase: new URL("https://javier-automatizacion-ia.up.railway.app"),
  title,
  description,
  robots: { index: false }, // negocio ficticio: que no aparezca en Google
  openGraph: { title, description, images: [{ url: "/demos/azahar-portada.jpg", width: 1200, height: 630 }] },
};

export default function AzaharLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${display.variable} ${body.variable} ${s.root}`}>{children}</div>;
}
