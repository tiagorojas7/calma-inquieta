import type { HomePageContent } from "../../domain/page-content";
import { imageRef, loopRef } from "./media-refs";

/**
 * Inicio. Drafted from docs/brand/dmr-calma-inquieta.md and the client
 * proposal: voseo, "nosotras", no founders, years, prices or policies. Every
 * drafted claim carries `approved: false` until the client signs it off.
 */
export const homeContent = {
  seo: {
    title: "Calma Inquieta | Multiespacio de arte en Argüello, Córdoba",
    description:
      "Talleres de encordado y cestería, workshops y eventos privados en Argüello, Córdoba. Equilibrio entre serenidad y movimiento.",
  },
  hero: {
    eyebrow: "Multiespacio de arte en Argüello",
    title: {
      lead: "Un espacio para crear con",
      accent: "calma",
      trail: "y un poquito de inquietud",
    },
    subtitle:
      "Hay momentos que merecen ser solo tuyos.\nTe esperamos para compartir esta experiencia.\n¡Bienvenida a Calma Inquieta!",
    primaryCtaLabel: "Ver talleres",
    secondaryCtaLabel: "Ver workshops",
    backdrop: imageRef("home-hero-hands"),
    collage: [
      imageRef("home-hero-hands"),
      imageRef("home-hero-nativity"),
      imageRef("home-hero-basket"),
    ],
    note: "Crear también es una forma de volver a vos",
    keywords: ["Arte", "Manos", "Encuentro", "Bienestar"],
    loop: loopRef("home-loop-fan"),
  },
  trustClaims: [
    {
      id: "home-claim-no-experience",
      approved: false,
      label: "No necesitás experiencia",
      icon: "hands",
      appliesTo: "all",
    },
    {
      id: "home-claim-materials",
      approved: false,
      label: "Workshops con materiales incluidos",
      icon: "leaf",
      appliesTo: "intensivos",
    },
    {
      id: "home-claim-community",
      approved: false,
      label: "Una comunidad que se arma entre todas",
      icon: "group",
      appliesTo: "all",
    },
  ],
  monthly: {
    heading: "Talleres mensuales",
    subtitle: "Un mundo de posibilidades",
    emptyMessage:
      "Estamos preparando la información de los talleres mensuales. Pronto vas a poder inscribirte desde acá.",
  },
  intensivos: {
    heading: "Próximos workshops",
    emptyMessage:
      "Todavía no hay fechas publicadas. Escribinos o seguinos en Instagram para enterarte primero.",
  },
  teaser: {
    heading: "Quiénes somos",
    body: {
      id: "home-teaser-body",
      approved: false,
      text: "Somos un multiespacio de arte en Argüello, donde encontrarás diferentes talleres mensuales y encuentros especiales, propuestas para explorar tu creatividad. Cada taller tiene su magia, sus materiales y sus proyectos. Vos elegís qué crear y nosotros te acompañamos en cada paso. Porque crear también es una forma de desconectar de la rutina y conectar con una misma.",
    },
    image: imageRef("home-clay-tray"),
    accentImage: imageRef("home-chair-frame"),
    pull: "Crear con las manos, desconectar la mente, conectar con vos.",
    linkLabel: "Conocenos",
  },
  testimonials: {
    heading: "Lo que cuentan nuestras alumnas",
    items: [],
  },
  catalogBand: {
    heading: "Tu lugar para crear con las manos",
    body: "Sumate a un taller mensual o a un workshop y llevate algo hecho por vos. Elegí el tuyo y reservá tu lugar desde la web.",
    primary: imageRef("home-hands-mat"),
    secondary: imageRef("home-mirror-baskets"),
  },
  contactBand: {
    heading: "¿Querés sumarte?",
    body: "Elegí tu taller o tu workshop y reservá tu lugar desde la web.",
    image: imageRef("home-basket-throw"),
  },
} as const satisfies HomePageContent;
