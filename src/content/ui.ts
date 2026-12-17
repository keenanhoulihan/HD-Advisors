import type { Localized } from "@/lib/locale";

/* Small fixed words that are part of the interface, not Kate's copy: buttons, tags, and screen reader text. */
const en = {
  menu: "Menu",
  close: "Close",
  skip: "Skip to content",
  mainNav: "Main",
  footerNav: "Footer",
  homeLink: "home",
  lens: "Lens",
  phase: "Phase",
  tags: "Tags",
  board: "Board and civic",
  replay: "Play the drawing again",
  replayName: "Hibbs Davis, High Definition. Play again",
  newTab: "opens in a new tab",
  notFoundLabel: "Page not found",
  notFoundTitle: "This page is a little out of focus.",
  notFoundBody: "The page you are looking for has moved or does not exist.",
  notFoundButton: "Back to home",
};

export const ui: Localized<typeof en> = {
  en,
  es: {
    menu: "Menú",
    close: "Cerrar",
    skip: "Ir al contenido",
    mainNav: "Principal",
    footerNav: "Pie de página",
    homeLink: "inicio",
    lens: "Lente",
    phase: "Fase",
    tags: "Etiquetas",
    board: "Junta y labor cívica",
    replay: "Ver el dibujo otra vez",
    replayName: "Hibbs Davis, High Definition. Ver otra vez",
    newTab: "se abre en una pestaña nueva",
    notFoundLabel: "Página no encontrada",
    notFoundTitle: "Esta página está un poco fuera de foco.",
    notFoundBody: "La página que busca cambió de lugar o no existe.",
    notFoundButton: "Volver al inicio",
  },
};
