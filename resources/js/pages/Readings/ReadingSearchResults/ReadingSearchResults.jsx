// Resultados de Lecturas y navegación entre páginas del catálogo.

import ReadingCover from "../ReadingCover/ReadingCover";
import CatalogResult from "../../../components/CatalogResult/CatalogResult";
import ActionButton from "../../../components/ActionButton/ActionButton";
import FormActions from "../../../components/FormActions/FormActions";
import styles from "./ReadingSearchResults.module.css";

export default function ReadingSearchResults({
  results,
  busy,
  onChoose,
  onPage,
}) {
  return (
    <div aria-busy={busy}>
      {results.items.length ? (
        <ul className={styles.results}>
          {results.items.map((item) => (
            <CatalogResult
              key={item.id}
              poster={<ReadingCover title={item.title} url={item.cover_url} />}
              title={item.title}
              context={item.context}
              disabled={busy}
              onSelect={() => onChoose(item)}
            />
          ))}
        </ul>
      ) : (
        <p role="status">Sin coincidencias.</p>
      )}
      <FormActions>
        {results.page > 1 && (
          <ActionButton
            disabled={busy}
            onClick={() => onPage(results.page - 1)}
          >
            Anterior
          </ActionButton>
        )}
        {results.hasMore && results.page < 100 && (
          <ActionButton
            disabled={busy}
            onClick={() => onPage(results.page + 1)}
          >
            Siguiente
          </ActionButton>
        )}
      </FormActions>
    </div>
  );
}
