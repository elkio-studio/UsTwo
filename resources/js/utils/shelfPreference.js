import shelfRequest from "./shelfRequest";
import { createShelfPreferenceQueue } from "./shelfNavigation";

export const shelfPreference = createShelfPreferenceQueue((spaceId) =>
  shelfRequest("/mi/estanteria-activa", { space_id: spaceId }),
);
