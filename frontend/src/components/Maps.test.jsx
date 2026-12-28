import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within, act, waitFor, fireEvent } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { Maps } from "./Maps";

const socketHandlers = vi.hoisted(() => ({}));

vi.mock("socket.io-client", () => ({
  io: () => ({
    on: (event, cb) => {
      socketHandlers[event] = cb;
    },
    io: { on() {}, off() {} },
    disconnect() {},
  }),
}));

// The real map needs the Google script. These stand-ins render markers as clickable elements.
vi.mock("@vis.gl/react-google-maps", async () => {
  const React = await import("react");
  const h = React.createElement;
  return {
    APIProvider: ({ children }) => h("div", null, children),
    Map: ({ children }) => h("div", { "data-testid": "map" }, children),
    AdvancedMarker: ({ children, onClick, title }) =>
      h("div", { "data-testid": "marker", title, onClick }, children),
    Pin: () => null,
    useMap: () => null,
    useMapsLibrary: () => null,
    ControlPosition: { RIGHT_CENTER: 1 },
  };
});

const spot = (lotNumber, spotNumber, isAvailable, lat, lng) => ({
  _id: `${lotNumber}${spotNumber}`,
  lotNumber,
  spotNumber,
  isAvailable,
  lat,
  lng,
});

const SPOTS = [
  spot("A", "1", true, 49.0, -122.0),
  spot("A", "2", true, 49.0001, -122.0),
  spot("B", "1", false, 49.01, -122.0),
];
const USER = { lat: 49.0, lng: -122.0001 };

function Where() {
  const loc = useLocation();
  return <div data-testid="where">{loc.pathname + loc.search}</div>;
}

function setViewport(desktop) {
  window.matchMedia = (query) => ({
    matches: desktop,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  });
}

function renderMaps({ desktop = true, props = {} } = {}) {
  setViewport(desktop);
  return render(
    <MemoryRouter initialEntries={["/"]}>
      <Maps
        nearestSpot={SPOTS[0]}
        userLocation={USER}
        locationStatus="ok"
        onRequestLocation={() => {}}
        {...props}
      />
      <Where />
    </MemoryRouter>
  );
}

const click = (el) => act(() => void fireEvent.click(el));

// The page pre-selects the closest free spot once the spots have loaded.
const loaded = async () => {
  await screen.findByRole("list", { name: "Parking lots" });
  await screen.findByRole("region", { name: "Selected parking spot" });
};

const selectedCard = () => screen.getByRole("region", { name: "Selected parking spot" });

let geo;

beforeEach(() => {
  sessionStorage.clear();
  Object.keys(socketHandlers).forEach((k) => delete socketHandlers[k]);
  globalThis.fetch = vi.fn(async () => ({ ok: true, json: async () => SPOTS }));

  geo = {
    getCurrentPosition: vi.fn((ok) => ok({ coords: { latitude: USER.lat, longitude: USER.lng } })),
  };
  Object.defineProperty(globalThis.navigator, "geolocation", { value: geo, configurable: true });
});

describe("discovery panel", () => {
  it("lists lots with live counts and pre-selects the closest free spot", async () => {
    renderMaps();
    await loaded();
    const list = screen.getByRole("list", { name: "Parking lots" });
    expect(within(list).getByText("Lot A")).toBeInTheDocument();
    expect(within(list).queryByText("Lot B")).not.toBeInTheDocument(); // "Available now" is on by default
    expect(within(list).getByText("Closest free")).toBeInTheDocument();
    expect(selectedCard()).toHaveTextContent("Lot A · Spot 1");

    click(screen.getByRole("button", { name: "Available now" }));
    expect(within(list).getByText("Lot B")).toBeInTheDocument();
  });

  it("lets you expand a lot and pick an individual free spot, but not an occupied one", async () => {
    renderMaps();
    await loaded();
    click(screen.getByRole("button", { name: "Available now" })); // show Lot B too

    const lotB = screen.getByText("Lot B").closest("li");
    click(within(lotB).getByRole("button", { name: /Choose a spot/ }));
    expect(within(lotB).getByRole("button", { name: "Spot 1, occupied" })).toBeDisabled();

    const lotA = screen.getByText("Lot A").closest("li");
    // only one lot is expanded at a time, so opening Lot B collapsed Lot A
    click(within(lotA).getByRole("button", { name: /Choose a spot/ }));
    click(within(lotA).getByRole("button", { name: "Spot 2, available" }));
    expect(selectedCard()).toHaveTextContent("Lot A · Spot 2");
  });

  it("stops trusting a spot whose sensor goes silent, and recovers when it returns", async () => {
    renderMaps();
    await loaded();
    const lotA = screen.getByText("Lot A").closest("li");

    act(() =>
      socketHandlers["spot:updated"]({ ...SPOTS[0], sensorSilent: true, sensorLastSeen: "2026-01-01T12:00:00Z" })
    );
    expect(lotA).toHaveTextContent("1of 2 free");
    expect(lotA).toHaveTextContent("1 no signal");
    const card = selectedCard();
    expect(within(card).getByText("No signal")).toBeInTheDocument();
    expect(within(card).getByRole("alert")).toHaveTextContent("sensor stopped responding");
    expect(within(card).getByRole("alert")).not.toHaveTextContent("just taken");
    expect(within(card).getByRole("button", { name: "Unavailable" })).toBeDisabled();
    expect(screen.getByTitle("Spot 1, no signal, selected")).toBeInTheDocument();

    act(() => socketHandlers["spot:updated"]({ ...SPOTS[0], sensorSilent: false }));
    expect(lotA).toHaveTextContent("2of 2 free");
    expect(within(selectedCard()).getByRole("button", { name: "Reserve" })).toBeEnabled();
  });

  it("updates counts, the selected card and Reserve in real time from socket events", async () => {
    renderMaps();
    await loaded();
    const lotA = screen.getByText("Lot A").closest("li");
    expect(lotA).toHaveTextContent("2of 2 free");
    expect(within(selectedCard()).getByRole("button", { name: "Reserve" })).toBeEnabled();

    act(() => socketHandlers["spot:updated"]({ ...SPOTS[0], isAvailable: false }));

    expect(lotA).toHaveTextContent("1of 2 free");
    const card = selectedCard();
    expect(within(card).getByText("Occupied")).toBeInTheDocument();
    expect(within(card).getByRole("alert")).toHaveTextContent("This spot was just taken.");
    expect(within(card).getByRole("button", { name: "Unavailable" })).toBeDisabled();

    click(within(card).getByRole("button", { name: "Pick another spot in this lot" }));
    expect(selectedCard()).toHaveTextContent("Lot A · Spot 2");
    expect(within(selectedCard()).getByRole("button", { name: "Reserve" })).toBeEnabled();
  });

  it("opens the existing spot-level reservation flow", async () => {
    renderMaps();
    await loaded();
    click(within(selectedCard()).getByRole("button", { name: "Reserve" }));
    expect(screen.getByTestId("where")).toHaveTextContent("/reserve?spotId=A1");
  });

  it("remembers the selected spot across a visit to another page", async () => {
    const first = renderMaps({ props: { nearestSpot: null } });
    await screen.findByRole("list", { name: "Parking lots" });
    const lotA = screen.getByText("Lot A").closest("li");
    click(within(lotA).getByRole("button", { name: /Choose a spot/ }));
    click(within(lotA).getByRole("button", { name: "Spot 2, available" }));
    expect(sessionStorage.getItem("parksmart:selectedSpot")).toBe("A2");
    first.unmount();

    renderMaps({ props: { nearestSpot: null } });
    await waitFor(() => expect(selectedCard()).toHaveTextContent("Lot A · Spot 2"));
  });

  it("shows an empty state with a way out when every lot is filtered away", async () => {
    globalThis.fetch = vi.fn(async () => ({ ok: true, json: async () => [SPOTS[2]] }));
    renderMaps({ props: { nearestSpot: null } });
    expect(await screen.findByText("No lots match")).toBeInTheDocument();
    click(screen.getByRole("button", { name: "Show all lots" }));
    expect(await screen.findByText("Lot B")).toBeInTheDocument();
  });

  it("shows a retryable error when parking can't be loaded", async () => {
    globalThis.fetch = vi.fn(async () => ({ ok: false, status: 500, json: async () => ({}) }));
    renderMaps({ props: { nearestSpot: null } });
    expect(await screen.findByText("Couldn't load parking")).toBeInTheDocument();
    globalThis.fetch = vi.fn(async () => ({ ok: true, json: async () => SPOTS }));
    click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("Lot A")).toBeInTheDocument();
  });
});

describe("navigation", () => {
  it("is a plain Google Maps link to the exact spot that opens only when tapped", async () => {
    const open = vi.spyOn(window, "open").mockImplementation(() => null);
    renderMaps();
    await loaded();

    const link = within(selectedCard()).getByRole("link", { name: /Navigate to Lot A, Spot 1/ });
    expect(link).toHaveAttribute("href", expect.stringContaining("https://www.google.com/maps/dir/?api=1"));
    expect(link).toHaveAttribute("href", expect.stringContaining("destination=49%2C-122"));
    expect(link).toHaveAttribute("href", expect.stringContaining("travelmode=driving"));
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", expect.stringContaining("noopener"));

    // selecting a spot, or reserving one, never opens anything on its own
    expect(open).not.toHaveBeenCalled();
    expect(screen.queryByTitle("Google Maps directions")).not.toBeInTheDocument();
    expect(selectedCard()).toHaveTextContent("Lot A · Spot 1");
    open.mockRestore();
  });

  it("points at whichever spot is selected and hides Navigate for an occupied one", async () => {
    renderMaps();
    await loaded();
    const lotA = screen.getByText("Lot A").closest("li"); // already expanded by the automatic pick
    click(within(lotA).getByRole("button", { name: "Spot 2, available" }));
    expect(within(selectedCard()).getByRole("link", { name: /Navigate to Lot A, Spot 2/ })).toHaveAttribute(
      "href",
      expect.stringContaining("destination=49.0001%2C-122")
    );

    act(() => socketHandlers["spot:updated"]({ ...SPOTS[1], isAvailable: false }));
    expect(within(selectedCard()).queryByRole("link", { name: /Navigate/ })).not.toBeInTheDocument();
  });

  it("offers Reserve and Navigate on each lot in the results list", async () => {
    renderMaps();
    await loaded();
    const lotA = screen.getByText("Lot A").closest("li");
    expect(within(lotA).getByRole("link", { name: /Navigate to lot A, spot 1/ })).toHaveAttribute(
      "href",
      expect.stringContaining("destination=49%2C-122")
    );
    click(within(lotA).getByRole("button", { name: "Reserve lot A, spot 1" }));
    expect(screen.getByTestId("where")).toHaveTextContent("/reserve?spotId=A1");
  });
});

describe("map controls", () => {
  it("has a Locate Me button that asks for location when there is none yet", async () => {
    const onRequestLocation = vi.fn();
    renderMaps({ props: { userLocation: null, locationStatus: "denied", onRequestLocation } });
    await loaded();
    click(screen.getByRole("button", { name: "Show my location" }));
    expect(onRequestLocation).toHaveBeenCalledTimes(1);
  });

  it("announces a selected spot that gets taken", async () => {
    renderMaps();
    await loaded();
    const live = screen.getAllByRole("status").find((el) => el.className.includes("sr-only"));
    expect(live).toHaveTextContent("Selected lot A, spot 1. Available.");
    act(() => socketHandlers["spot:updated"]({ ...SPOTS[0], isAvailable: false }));
    expect(live).toHaveTextContent("Spot 1 in lot A was just taken.");
  });

  it("falls back to the list when the map fails to load", async () => {
    renderMaps();
    await loaded();
    act(() => window.gm_authFailure());
    expect(await screen.findByText("The map couldn't load")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Show my location" })).not.toBeInTheDocument();
    expect(within(selectedCard()).getByRole("link", { name: /Navigate/ })).toBeInTheDocument();
    expect(within(selectedCard()).getByRole("button", { name: "Reserve" })).toBeEnabled();
  });
});

describe("mobile layout", () => {
  it("uses a bottom sheet that starts expanded and collapses to a peek", async () => {
    renderMaps({ desktop: false, props: { nearestSpot: null } });
    expect(await screen.findByRole("list", { name: "Parking lots" })).toBeInTheDocument();

    const handle = screen.getByRole("button", { name: "Resize panel" });
    expect(handle).toHaveAttribute("aria-expanded", "true");
    click(handle);
    expect(handle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("list", { name: "Parking lots" })).not.toBeInTheDocument();
    // peek still has the search field
    expect(screen.getByRole("textbox", { name: "Search for parking near a place" })).toBeInTheDocument();
  });

  it("shows the selected spot card in the sheet when a lot is chosen", async () => {
    renderMaps({ desktop: false, props: { nearestSpot: null } });
    await screen.findByRole("list", { name: "Parking lots" });
    const lotA = screen.getByText("Lot A").closest("li");
    click(within(lotA).getByRole("button", { name: /Lot A/ }));
    expect(selectedCard()).toHaveTextContent("Lot A · Spot 1");
    // sheet drops to its peek so the map stays visible
    expect(screen.getByRole("button", { name: "Resize panel" })).toHaveAttribute("aria-expanded", "false");
  });
});
