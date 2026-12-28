"use client";
import { useEffect } from "react";
import { ChakraProvider, extendTheme } from "@chakra-ui/react";
import { BrowserRouter } from "react-router-dom";
import App from "@/src/legacy/App";
import useAuthStore from "@/src/legacy/store/useAuthStore";
const theme = extendTheme({ colors: { brand: { primary: "#00AA5B", secondary: "#1BDC82" } }, styles: { global: { body: { fontFamily: "Poppins, sans-serif" } } } });
export default function Providers() {
  const hydrateAuth = useAuthStore((state) => state.hydrate);

  useEffect(() => {
    hydrateAuth();
  }, [hydrateAuth]);

  return <ChakraProvider theme={theme}><BrowserRouter><App /></BrowserRouter></ChakraProvider>;
}
