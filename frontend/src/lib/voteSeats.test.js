import { describe, expect, it } from "vitest";
import { seatNames } from "./voteSeats";

const peers = { 1: ["Lord A", "Labour", "d00", "Life peer", 3], 2: ["Lady B", "Conservative", "00d", "Life peer", 2], 3: ["Lord C", "Crossbench", "888", "Life peer", 1], 4: ["Lord D", "Labour", "d00", "Life peer", 4] };
const votes = { ids: [10, 11], v: { 1: "cn", 2: "n.", 3: "c.", 4: ".c" } };

describe("seatNames", () => {
  it("hands each party its own peers and gives the others whoever is left", () => {
    const seats = seatNames([{ party: "Labour", n: 1 }, { party: "Other peers", n: 1 }], peers, votes, 10, "c");
    expect(seats.map((p) => p?.name)).toEqual(["Lord A", "Lord C"]);
  });
  it("keeps one entry for every dot, with nothing where the list runs short", () => {
    expect(seatNames([{ party: "Conservative", n: 2 }], peers, votes, 10, "n")).toEqual([expect.objectContaining({ name: "Lady B" }), null]);
  });
  it("is empty for a vote the peer file does not hold", () => {
    expect(seatNames([{ party: "Labour", n: 1 }], peers, votes, 99, "c")).toEqual([null]);
    expect(seatNames([{ party: "Labour", n: 1 }], peers, null, 10, "c")).toEqual([]);
  });
});
