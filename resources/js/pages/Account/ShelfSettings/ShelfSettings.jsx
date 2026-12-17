// Configuración de las estanterías propias y compartidas.

import JournalLayout from "../../../layouts/JournalLayout/JournalLayout";
import AccountShelves from "../AccountShelves/AccountShelves";
import "../../../../css/global.css";

export default function ShelfSettings({ spaces }) {
  return (
    <JournalLayout
      theme="cinema"
      title="Configuración"
      back={{ href: "/", label: "Volver a tus estanterías" }}
    >
      <AccountShelves spaces={spaces} />
    </JournalLayout>
  );
}
