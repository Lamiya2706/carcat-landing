import { act, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderBusiness } from "../../test/render";
import { CarPhoto } from "../CarPhoto";
import { clearPhotoRequest, isPhotoPending, markPhotoRequested, mayAskForPhoto, PHOTO_WAIT_MS } from "./photoRequests";

describe("AI car photo", () => {
  it("remembers a request for a while and doesn't ask again soon", () => {
    const now = Date.now();
    markPhotoRequested("7", now);
    expect(isPhotoPending("7", now + 1000)).toBe(true);
    expect(isPhotoPending("7", now + PHOTO_WAIT_MS + 1)).toBe(false);
    expect(mayAskForPhoto("7", now + 60_000)).toBe(false);
    expect(mayAskForPhoto("8", now)).toBe(true);
    clearPhotoRequest("7");
    expect(isPhotoPending("7", now)).toBe(false);
  });

  it("shows the dot animation while the photo is being made, then the car icon", async () => {
    renderBusiness(<CarPhoto vehicle={{ id: "new-car" }} iconSize={40} alt="" />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    act(() => markPhotoRequested("new-car"));
    expect(await screen.findByRole("status", { name: "Your photo is being prepared" })).toBeInTheDocument();
    act(() => clearPhotoRequest("new-car"));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
