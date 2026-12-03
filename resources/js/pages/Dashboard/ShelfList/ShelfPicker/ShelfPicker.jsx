// Selección de estantería y acceso al formulario de alta.

import ShelfChoices from "../../ShelfChoices/ShelfChoices";
import AddShelf from "../AddShelf/AddShelf";

export default function ShelfPicker({ spaces }) {
  return (
    <>
      <p>
        {spaces.length > 0
          ? "Elige en qué estantería quieres entrar."
          : "Todavía no tienes estanterías. Crea una o acepta una invitación."}
      </p>
      <ShelfChoices spaces={spaces}>
        <li>
          <AddShelf />
        </li>
      </ShelfChoices>
    </>
  );
}
