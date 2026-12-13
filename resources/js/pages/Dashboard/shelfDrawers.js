// Descriptores visuales compartidos; sin efectos ni acciones.
import placesGlobe from "../../../images/estanteria/sitios/globo-sitios.webp";
import woodenDrawer from "../../../images/estanteria/cajon/cajon-madera.webp";
import placesGlobeFallback from "../../../images/estanteria/sitios/globo-sitios.png";
import woodenDrawerFallback from "../../../images/estanteria/cajon/cajon-madera.png";
import drawerSmall from "../../../images/estanteria/cajon/cajon-madera-192.webp";
import drawerMedium from "../../../images/estanteria/cajon/cajon-madera-384.webp";
import globeSmall from "../../../images/estanteria/sitios/globo-sitios-160.webp";
import globeMedium from "../../../images/estanteria/sitios/globo-sitios-320.webp";

export const drawers = [
  {
    label: "Películas",
    path: "peliculas",
    position: "movie_slot",
    image: woodenDrawer,
    srcSet: `${drawerSmall} 192w, ${drawerMedium} 384w, ${woodenDrawer} 587w`,
    sizes: "(max-width: 42rem) 29vw, 18vw",
    fallback: woodenDrawerFallback,
    width: 587,
    height: 378,
  },
  {
    label: "Series",
    path: "series",
    position: "series_slot",
    image: woodenDrawer,
    srcSet: `${drawerSmall} 192w, ${drawerMedium} 384w, ${woodenDrawer} 587w`,
    sizes: "(max-width: 42rem) 29vw, 18vw",
    fallback: woodenDrawerFallback,
    width: 587,
    height: 378,
  },
  {
    label: "Sitios",
    path: "sitios",
    position: "places_slot",
    image: placesGlobe,
    srcSet: `${globeSmall} 160w, ${globeMedium} 320w, ${placesGlobe} 390w`,
    sizes: "(max-width: 42rem) 11vw, 8vw",
    fallback: placesGlobeFallback,
    width: 390,
    height: 592,
  },
  {
    label: "Lecturas",
    path: "lecturas",
    position: "reading_slot",
  },
  {
    label: "Deseos",
    path: "deseos",
    position: "wish_slot",
  },
];
