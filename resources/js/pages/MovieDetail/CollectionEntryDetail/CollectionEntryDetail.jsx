// Ficha de película con valoraciones, datos compartidos y opciones de edición.

import { useState } from "react";
import collectionUrl from "../../../utils/collectionUrl";
import MovieInformation from "../MovieInformation/MovieInformation";
import CollectionReviews from "../../../components/CollectionReviews/CollectionReviews";
import CollectionRatingForm from "../../../components/CollectionRatingForm/CollectionRatingForm";
import MovieMetadataForm from "../MovieMetadataForm/MovieMetadataForm";
import DeleteMovie from "../DeleteMovie/DeleteMovie";
import JournalLayout from "../../../layouts/JournalLayout/JournalLayout";
import "../../../../css/global.css";
import styles from "./CollectionEntryDetail.module.css";

export default function CollectionEntryDetail({
  movie,
  editableMetadata,
  people,
  viewerId,
  spaceId,
  series = false,
}) {
  const [activeSection, setActiveSection] = useState(null);
  function toggleSection(section, open) {
    setActiveSection((current) =>
      open ? section : current === section ? null : current,
    );
  }
  const item = series ? "serie" : "película";
  const moviesUrl = collectionUrl(spaceId, series);
  const url = `${moviesUrl}/${movie.id}`;
  const ownRating = movie.ratings.find((rating) => rating.user_id === viewerId);

  return (
    <JournalLayout
      theme="cinema"
      title={movie.title}
      back={{ href: moviesUrl, label: "Volver a " + item + "s vistas" }}
    >
      <MovieInformation movie={movie} series={series} />
      <CollectionReviews
        people={people}
        ratings={movie.ratings}
        className={styles.section}
      />
      <CollectionRatingForm
        open={activeSection === "rating"}
        onToggle={(open) => toggleSection("rating", open)}
        ownRating={ownRating}
        url={url}
        className={`${styles.section} ${styles.ratingSection}`}
      />
      <MovieMetadataForm
        open={activeSection === "metadata"}
        onToggle={(open) => toggleSection("metadata", open)}
        movie={movie}
        editableMetadata={editableMetadata}
        url={url}
        className={styles.section}
      />
      <DeleteMovie
        item={item}
        label={movie.title}
        url={url}
        className={styles.section}
      />
    </JournalLayout>
  );
}
