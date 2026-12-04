// Enlaces de estanterías compartidos por el índice y el selector del header.

import ChoiceLinks from "../../../components/ChoiceLinks/ChoiceLinks";

export default function ShelfChoices({ spaces, activeSlug, children }) {
  return (
    <ChoiceLinks
      options={spaces.map(({ name, slug }) => ({
        value: slug,
        label: name,
        href: `/${slug}`,
      }))}
      activeValue={activeSlug}
    >
      {children}
    </ChoiceLinks>
  );
}
