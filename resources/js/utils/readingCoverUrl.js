// Selecciona variantes verificadas sin alterar la URL almacenada ni otros hosts.

export default function readingCoverUrl(url, detail = false) {
  if (!url) return url;

  let image;
  try {
    image = new URL(url);
  } catch {
    return url;
  }
  if (
    image.protocol !== "https:" ||
    image.port ||
    image.username ||
    image.password
  ) {
    return url;
  }

  if (
    image.hostname === "covers.openlibrary.org" &&
    /^\/b\/(id|isbn|olid|oclc|lccn)\/[a-z0-9-]+-[SML]\.jpg$/i.test(
      image.pathname,
    )
  ) {
    image.pathname = image.pathname.replace(
      /-[SML]\.jpg$/i,
      detail ? "-L.jpg" : "-M.jpg",
    );
    return image.href;
  }

  return url;
}
