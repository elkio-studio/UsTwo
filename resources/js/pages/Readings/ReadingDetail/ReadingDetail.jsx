// Ficha de lectura con sus valoraciones y acciones de edición.

import { useState } from "react";
import CollectionRatingForm from "../../../components/CollectionRatingForm/CollectionRatingForm";
import CollectionReviews from "../../../components/CollectionReviews/CollectionReviews";
import JournalLayout from "../../../layouts/JournalLayout/JournalLayout";
import DeleteReading from "../DeleteReading/DeleteReading";
import ReadingMetadataForm from "../ReadingMetadataForm/ReadingMetadataForm";
import ReadingInformation from "../ReadingInformation/ReadingInformation";
import "../../../../css/global.css";
import styles from "./ReadingDetail.module.css";

export default function ReadingDetail({
  reading,
  editableMetadata,
  people,
  spaceId,
  viewerId,
}) {
  const [activeSection, setActiveSection] = useState(null);
  function toggleSection(section, open) {
    setActiveSection((current) =>
      open ? section : current === section ? null : current,
    );
  }
  const collectionUrl = `/espacios/${spaceId}/lecturas`;
  const url = `${collectionUrl}/${reading.id}`;
  const ownRating = reading.ratings?.find(
    (rating) => rating.user_id === viewerId,
  );

  return (
    <JournalLayout
      theme="cinema"
      title={reading.title}
      back={{
        href: `${collectionUrl}?category=${reading.category}`,
        label: "Volver a Lecturas",
      }}
    >
      <ReadingInformation reading={reading} />
      <CollectionReviews
        people={people}
        ratings={reading.ratings}
        className={styles.section}
      />
      <CollectionRatingForm
        open={activeSection === "rating"}
        onToggle={(open) => toggleSection("rating", open)}
        ownRating={ownRating}
        url={url}
        className={`${styles.section} ${styles.ratingSection}`}
      />
      <ReadingMetadataForm
        open={activeSection === "metadata"}
        onToggle={(open) => toggleSection("metadata", open)}
        reading={reading}
        editableMetadata={editableMetadata}
        url={url}
        className={styles.section}
      />
      <DeleteReading
        url={url}
        label={reading.title}
        className={styles.section}
      />
    </JournalLayout>
  );
}
