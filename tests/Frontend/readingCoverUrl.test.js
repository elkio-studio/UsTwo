import assert from "node:assert/strict";
import { test } from "node:test";
import readingCoverUrl from "../../resources/js/utils/readingCoverUrl.js";

test("Open Library conserva identificador y query al seleccionar tamaño por contexto", () => {
  const url = "https://covers.openlibrary.org/b/id/240727-M.jpg?default=false";
  assert.equal(readingCoverUrl(url, true), url.replace("-M.jpg", "-L.jpg"));
  assert.equal(readingCoverUrl(url.replace("-M.jpg", "-L.jpg")), url);
});

test("conserva Comic Vine cuando el consumidor solo conoce la URL original", () => {
  const url =
    "https://comicvine.gamespot.com/a/uploads/original/10/103530/3421824-2.png?download=1";
  assert.equal(readingCoverUrl(url), url);
});

test("no transforma hosts similares, credenciales, rutas desconocidas o miniaturas de manga", () => {
  for (const url of [
    null,
    "",
    "/cover.jpg",
    "not a URL",
    "https://covers.openlibrary.org.example.com/b/id/1-M.jpg",
    "https://user@covers.openlibrary.org/b/id/1-M.jpg",
    "http://covers.openlibrary.org/b/id/1-M.jpg",
    "https://comicvine.gamespot.com/a/uploads/square_avatar/10/20/image.png",
    "https://cdn.mangaupdates.com/image/thumb/i501230.png",
  ]) {
    assert.equal(readingCoverUrl(url, true), url);
  }
});
