// Listado de películas vistas y acceso a sus fichas.

import collectionUrl from "../../../utils/collectionUrl";
import { router } from "@inertiajs/react";
import { useEffect, useRef } from "react";
import MovieCard from "../MovieCard/MovieCard";
import CollectionGrid from "../../../components/CollectionGrid/CollectionGrid";
import JournalLayout from "../../../layouts/JournalLayout/JournalLayout";
import "../../../../css/global.css";
import ActionLink from "../../../components/ActionLink/ActionLink";
import CollectionEmptyState from "../../../components/CollectionEmptyState/CollectionEmptyState";
import styles from "./WatchedCollection.module.css";

export default function WatchedCollection({
  movies,
  people,
  spaceId,
  spaceSlug,
  pagination,
  series = false,
}) {
  const collection = series ? "series" : "películas";
  const item = series ? "serie" : "película";
  const url = collectionUrl(spaceId, series);
  const pendingSize = useRef(null);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 37rem)");
    function resize(initial = false) {
      const perPage = media.matches ? 15 : 14;
      if (pendingSize.current?.size === perPage) return;
      pendingSize.current?.cancel?.();
      pendingSize.current = null;
      if (perPage === pagination.perPage) return;
      const request = { size: perPage, cancel: null };
      pendingSize.current = request;
      router.get(
        url,
        { per_page: perPage, page: initial ? pagination.page : 1 },
        {
          replace: true,
          preserveScroll: true,
          preserveState: true,
          onCancelToken: (token) => {
            request.cancel = () => token.cancel();
          },
          onFinish: () => {
            if (pendingSize.current === request) pendingSize.current = null;
          },
        },
      );
    }
    const change = () => resize();
    resize(true);
    media.addEventListener("change", change);
    return () => {
      media.removeEventListener("change", change);
      pendingSize.current?.cancel?.();
      pendingSize.current = null;
    };
  }, [url, pagination.perPage, pagination.page]);

  return (
    <JournalLayout
      theme="cinema"
      title={series ? "Series vistas" : "Películas vistas"}
      back={{ href: `/${spaceSlug}`, label: "Volver a la estantería" }}
    >
      <p className={styles.intro}>
        Las {collection} que hemos visto, con nuestras propias puntuaciones.
      </p>
      <ActionLink tone="primary" href={`${url}/nueva`}>
        Añadir {movies.length ? item : `la primera ${item}`}
      </ActionLink>
      {movies.length === 0 ? (
        <CollectionEmptyState>
          Todavía no hay {collection} en esta colección.
        </CollectionEmptyState>
      ) : (
        <CollectionGrid>
          {movies.map((movie) => (
            <MovieCard key={movie.id} {...{ movie, people, url }} />
          ))}
        </CollectionGrid>
      )}
      {pagination.last > 1 && (
        <nav
          className={styles.pagination}
          aria-label={`Paginación de ${collection}`}
        >
          {pagination.previous && (
            <ActionLink tone="primary" href={pagination.previous} rel="prev">
              ← Anterior
            </ActionLink>
          )}
          <span>
            Página {pagination.page} de {pagination.last}
          </span>
          {pagination.next && (
            <ActionLink tone="primary" href={pagination.next} rel="next">
              Siguiente →
            </ActionLink>
          )}
        </nav>
      )}
      <ActionLink tone="primary" href="/creditos">
        Créditos
      </ActionLink>
    </JournalLayout>
  );
}
