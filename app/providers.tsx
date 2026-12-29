"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { ChakraProvider, extendTheme } from "@chakra-ui/react";
import { BrowserRouter } from "react-router-dom";
import useAuthStore from "@/src/legacy/store/useAuthStore";
const App = dynamic(() => import("@/src/legacy/App"), { ssr: false });
const theme = extendTheme({ colors: { brand: { primary: "#00AA5B", secondary: "#1BDC82" } }, styles: { global: { body: { fontFamily: "Poppins, sans-serif" } } } });
export default function Providers() {
  const hydrateAuth = useAuthStore((state) => state.hydrate);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    hydrateAuth();
    setIsMounted(true);
  }, [hydrateAuth]);

  return <ChakraProvider theme={theme}>{isMounted && <BrowserRouter><App /></BrowserRouter>}</ChakraProvider>;
}
