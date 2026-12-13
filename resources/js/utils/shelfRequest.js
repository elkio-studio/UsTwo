// Mutaciones JSON personales con el mismo contrato CSRF que el resto del sitio.
export default async function shelfRequest(url, data) {
  const token = document.cookie.split("; ").find((value) => value.startsWith("XSRF-TOKEN="));
  const response = await fetch(url, {
    method: "PUT",
    credentials: "same-origin",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "X-XSRF-TOKEN": token ? decodeURIComponent(token.slice(11)) : "",
    },
    body: JSON.stringify(data),
  }).catch(() => { throw new Error("No se pudo conectar. El cambio no se ha guardado."); });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const error = new Error(body.message || "No se pudo guardar el cambio. Inténtalo de nuevo.");
    error.status = response.status;
    throw error;
  }
}
