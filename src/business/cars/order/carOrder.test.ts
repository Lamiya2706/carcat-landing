import { beforeEach, describe, expect, it } from "vitest";
import { moveCar, moveId, savedOrder, sortBySavedOrder } from "./carOrder";

const cars = (...ids: string[]) => ids.map((id) => ({ id }));
const ids = (list: { id: string }[]) => list.map((c) => c.id);

describe("car order", () => {
  beforeEach(() => localStorage.clear());

  it("moves an id up before, or down after, another", () => {
    expect(moveId(["a", "b", "c", "d"], "d", "b")).toEqual(["a", "d", "b", "c"]);
    expect(moveId(["a", "b", "c", "d"], "a", "c")).toEqual(["b", "c", "a", "d"]);
    expect(moveId(["a", "b"], "a", "x")).toEqual(["a", "b"]);
  });

  it("keeps the saved order, with cars added since on top", () => {
    moveCar(cars("a", "b", "c"), "c", "a");
    expect(savedOrder()).toEqual(["c", "a", "b"]);
    expect(ids(sortBySavedOrder(cars("new", "a", "b", "c")))).toEqual(["new", "c", "a", "b"]);
  });

  it("leaves the backend order alone when nothing was saved", () => {
    expect(ids(sortBySavedOrder(cars("b", "a")))).toEqual(["b", "a"]);
  });
});
