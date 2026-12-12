// Metadatos de página resueltos por el servidor, sin alterar sus encabezados.

import { Head, usePage } from "@inertiajs/react";

export default function PageHead({ registering = false }) {
  const { pageMeta, registrationMeta } = usePage().props;
  const metadata = registering ? registrationMeta : pageMeta;

  return (
    <Head title={metadata.title}>
      <meta
        head-key="description"
        name="description"
        content={metadata.description}
      />
    </Head>
  );
}
