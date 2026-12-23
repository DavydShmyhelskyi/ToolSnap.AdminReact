import englishMessages from "ra-language-english";

/**
 * Англійський каталог: системні написи react-admin беремо як є, а власні
 * рядки панелі (namespace toolsnap) дублюємо тут, щоб перемикання мови не
 * показувало сирі ключі.
 *
 * Увага: підписи ресурсів і колонок поки задані літералами прямо в JSX,
 * тому вони лишаються українськими незалежно від обраної мови.
 */
export const englishAdminMessages = {
  ...englishMessages,
  ra: {
    ...englishMessages.ra,
    // Без назви розділу: «No Recognised yet» — не англійська, а для боргів туди потрапляв шлях запиту.
    navigation: { ...englishMessages.ra.navigation, no_results: "Nothing found" },
    page: { ...englishMessages.ra.page, empty: "Nothing here yet", invite: "Add the first one?" },
    notification: {
      ...englishMessages.ra.notification,
      item_doesnt_exist: "Could not open the record: it no longer exists or the server did not respond",
    },
  },

  toolsnap: {
    theme: {
      title: "Appearance",
      mode: "Mode",
      light: "Light",
      dark: "Dark",
      accent: "Accent",
      hint: "Saved in this browser and applied to buttons, chips, menu and tiles.",
    },
    view: {
      list: "List",
      cards: "Cards",
    },
    cards: {
      empty: "Nothing to show",
      noPhoto: "no photo",
      noSerial: "no serial number",
      noPlate: "no plate",
      holder: "Held by",
      driver: "Driver",
    },
    metrics: {
      issues: "Check-outs",
      transfers: "Transfers",
      assignments: "Assignments",
      inUse: "In use",
      inWork: "In use",
      idle: "Idle",
      state: "State",
      overdue: "Overdue",
      onHands: "Checked out",
      inStock: "Available",
      assigned: "Assigned",
      free: "Free",
      usage: "Usage",
      usageUnit: "Unit",
      maintenance: "Maintenance",
      fuel: "Fuel",
    },
    trace: {
      history: "Usage history",
      historyHint: "Pick an entry — the map and photo follow it",
      noHistory: "No events for this record yet",
      currentPoint: "Current location (last known point)",
      eventPoint: "Event location",
      noPoint: "No location recorded",
      detectionPhoto: "Detection photo",
      vehiclePhoto: "Vehicle photo",
      receipt: "Fuel receipt",
      noPhoto: "no photo",
      noDetectionPhoto: "No detection photo for this event",
      photoCount: "Photos: %{count}. Click to enlarge",
      closePhoto: "Close photo",
      previousPhoto: "Previous photo",
      nextPhoto: "Next photo",
      pickEvent: "Pick a history entry to see its photo",
      photoOfEvent: "Event: %{event}",
      who: "Employee",
      events: {
        issued: "Checked out",
        returned: "Returned",
        transfer: "Transfer",
        assigned: "Assigned",
        released: "Released",
        coupled: "Coupled",
        uncoupled: "Uncoupled",
        maintenance: "Maintenance",
        fuel: "Refuelling",
      },
    },
  },
};
