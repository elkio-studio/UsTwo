// Revisión de la ficha elegida antes de guardarla.

import ReadingInformation from "../ReadingInformation/ReadingInformation";

export default function ReadingSelectionReview({ reading, headingRef }) {
  return (
    <div>
      <h2 ref={headingRef} tabIndex={-1}>
        Revisar ficha
      </h2>
      <ReadingInformation reading={reading} />
    </div>
  );
}
