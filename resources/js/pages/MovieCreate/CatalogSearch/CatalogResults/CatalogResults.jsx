// Resultados de TMDB y selección de una ficha.

import CatalogResult from "../../../../components/CatalogResult/CatalogResult";
import CollectionPoster from "../../../../components/CollectionPoster/CollectionPoster";
import styles from "./CatalogResults.module.css";

export default function CatalogResults({
  results,
  item,
  selected,
  processing,
  onSelect,
}) {
  return (
    <>
      <p role="status">
        {results.length
          ? `Pulsa una ${item} para añadirla con la fecha de hoy.`
          : "No hay resultados."}
      </p>
      <ul className={styles.choices}>
        {results.map((movie) => (
          <CatalogResult
            key={movie.tmdb_id}
            title={movie.title}
            context={
              movie.release_year ? String(movie.release_year) : undefined
            }
            disabled={processing}
            selected={selected?.tmdb_id === movie.tmdb_id}
            onSelect={() => onSelect(movie)}
            poster={
              <CollectionPoster
                path={movie.poster_path}
                title={movie.title}
                size="w185"
                sizes="2.5rem"
              />
            }
          />
        ))}
      </ul>
    </>
  );
}
