// Página de cuenta con la edición de las credenciales.

import CredentialsForm from "../CredentialsForm/CredentialsForm";
import JournalLayout from "../../../layouts/JournalLayout/JournalLayout";
import "../../../../css/global.css";
import styles from "./AccountSettings.module.css";

export default function AccountSettings() {
  return (
    <JournalLayout
      theme="cinema"
      className={styles.page}
      title="Mi cuenta"
      back={{ href: "/", label: "Volver a tus estanterías" }}
    >
      <CredentialsForm className={styles.section} />
    </JournalLayout>
  );
}
