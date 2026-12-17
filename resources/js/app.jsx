// Punto de entrada que monta React y carga las páginas de Inertia.

import { createInertiaApp, router } from "@inertiajs/react";
import { resolvePageComponent } from "laravel-vite-plugin/inertia-helpers";
import { createElement } from "react";
import ActionFeedback from "./components/ActionFeedback/ActionFeedback";
import { NoticeStackProvider } from "./components/NoticeStack/NoticeStack";
import { shelfPreference } from "./utils/shelfPreference";

const pages = {
  "Account/Account": () =>
    import("./pages/Account/AccountSettings/AccountSettings"),
  "Account/ShelfSettings/ShelfSettings": () =>
    import("./pages/Account/ShelfSettings/ShelfSettings"),
  "Credits/Credits": () => import("./pages/Credits/Credits"),
  "Errors/NotFound": () => import("./pages/Errors/NotFound/NotFound"),
  "HelpInformation/HelpInformation": () =>
    import("./pages/HelpInformation/HelpInformation"),
  "Dashboard/Dashboard": () =>
    import("./pages/Dashboard/ShelfDashboard/ShelfDashboard"),
  "Login/Login": () => import("./pages/Login/LoginAccessForm/LoginAccessForm"),
  "MovieCreate/MovieCreate": () =>
    import("./pages/MovieCreate/AddCollectionEntry/AddCollectionEntry"),
  "MovieDetail/MovieDetail": () =>
    import("./pages/MovieDetail/CollectionEntryDetail/CollectionEntryDetail"),
  "Movies/Movies": () =>
    import("./pages/Movies/WatchedCollection/WatchedCollection"),
  "Places/Places": () => import("./pages/Places/PlacesView/PlacesView"),
  "Readings/Readings": () =>
    import("./pages/Readings/ReadingsView/ReadingsView"),
  "Readings/Create": () =>
    import("./pages/Readings/ReadingCreate/ReadingCreate"),
  "Readings/Detail": () =>
    import("./pages/Readings/ReadingDetail/ReadingDetail"),
  "Wishes/Wishes": () => import("./pages/Wishes/WishesView/WishesView"),
  "Wishes/Create": () => import("./pages/Wishes/WishCreate/WishCreate"),
  "Wishes/Edit": () => import("./pages/Wishes/WishEdit/WishEdit"),
};

router.on("navigate", ({ detail: { page, type } }) => {
  shelfPreference.account(page.props.sessionUserId ?? null);
  const shareUrl = document.querySelector('meta[property="og:url"]');
  if (shareUrl) {
    const url = new URL(shareUrl.content);
    url.pathname = new URL(page.url, url).pathname;
    url.search = "";
    url.hash = "";
    shareUrl.content = url.href;
  }
  if (type !== "history") return;

  if (page.component === "Movies/Movies") {
    router.reload({ only: ["movies", "people", "pagination"] });
  }
  if (page.component === "Readings/Readings") {
    router.reload({ only: ["readings", "people"] });
  }
  if (page.component === "Wishes/Wishes") {
    router.reload({ only: ["lists", "selectedListId"] });
  }
});

const feedbackPages = new Map();
createInertiaApp({
  title: (title) =>
    title && title !== "UsTwo"
      ? title.endsWith(" · UsTwo")
        ? title
        : `${title} · UsTwo`
      : "UsTwo",
  resolve: async (name) => {
    const module = await resolvePageComponent(name, pages);
    if (name === "Login/Login") return module;
    if (!feedbackPages.has(name)) {
      const Page = module.default;
      feedbackPages.set(name, (props) =>
        createElement(
          NoticeStackProvider,
          null,
          createElement(ActionFeedback, null, createElement(Page, props)),
        ),
      );
    }
    return feedbackPages.get(name);
  },
});
