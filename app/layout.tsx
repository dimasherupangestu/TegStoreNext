import type { Metadata } from "next";
import Providers from "./providers";
import "./globals.css";
export const metadata: Metadata = { title: "TEGS Store", description: "TEGS Store - Online Shop" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="id"><body><Providers />{children}</body></html>; }
