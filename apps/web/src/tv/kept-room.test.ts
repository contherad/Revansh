import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { keepRoom, ROOM, takeKeptRoom } from "./kept-room.ts";

const memory = () => {
  const items = new Map<string, string>();
  return { getItem: (k: string) => items.get(k) ?? null, setItem: (k: string, v: string) => items.set(k, v) };
};
const MINUTE = 60_000;
const room = JSON.stringify({ code: "BCDF", token: "t" });
let hide = () => {};

/** A page that hosts a room for a while. */
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setInterval", "Date"] });
  vi.stubGlobal("localStorage", memory());
  vi.stubGlobal("sessionStorage", memory());
  vi.stubGlobal("window", { addEventListener: (_: string, save: () => void) => (hide = save) });
  sessionStorage.setItem(ROOM, room);
});
afterEach(() => {
  for (const channel of open.splice(0)) channel.close();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const open: BroadcastChannel[] = [];
const Real = BroadcastChannel;
class Counted extends Real {
  constructor(name: string) {
    super(name);
    open.push(this);
  }
}

/** The next start of the app. */
const nextPage = async () => {
  for (const channel of open.splice(0)) channel.close();
  vi.stubGlobal("sessionStorage", memory());
  await takeKeptRoom();
  return sessionStorage.getItem(ROOM);
};
const host = () => {
  vi.stubGlobal("BroadcastChannel", Counted);
  keepRoom();
};

it("gives the room to the next page, also when the last one was stopped", async () => {
  host();
  vi.advanceTimersByTime(MINUTE);
  expect(await nextPage()).toBe(room);
});

it("counts from the moment the page closed, and forgets the room after ten minutes", async () => {
  host();
  vi.advanceTimersByTime(60 * MINUTE);
  hide();
  vi.setSystemTime(Date.now() + 9 * MINUTE);
  expect(await nextPage()).toBe(room);
  vi.setSystemTime(Date.now() + 2 * MINUTE);
  expect(await nextPage()).toBeNull();
});

it("leaves the room to a page that is still open", async () => {
  host();
  hide();
  // The open page has its own storage. Both see the same `localStorage` and hear each other.
  const own = sessionStorage;
  const mine = memory();
  let asked = false;
  vi.stubGlobal("sessionStorage", {
    getItem: (k: string) => (asked ? own.getItem(k) : mine.getItem(k)),
    setItem: mine.setItem,
  });
  const taking = takeKeptRoom();
  asked = true;
  await taking;
  expect(mine.getItem(ROOM)).toBeNull();
});

it("does nothing for a page that has a room, or a TV without one", async () => {
  await takeKeptRoom();
  expect(sessionStorage.getItem(ROOM)).toBe(room);
  expect(await nextPage()).toBeNull();
});
