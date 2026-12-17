// Página provisional de ayuda e información del área privada.

import JournalLayout from "../../layouts/JournalLayout/JournalLayout";
import "../../../css/global.css";

export default function HelpInformation() {
  return (
    <JournalLayout
      theme="cinema"
      title="Ayuda e información"
      back={{ href: "/", label: "Volver a tus estanterías" }}
    >
      <p>Estamos trabajando en esta página.</p>
    </JournalLayout>
  );
}
