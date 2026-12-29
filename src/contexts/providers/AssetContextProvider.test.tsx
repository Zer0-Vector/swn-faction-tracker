import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { useAssets } from "../AssetContext";
import { useFactions } from "../FactionContext";

import { DataProvider } from "./DataProvider";

describe("AssetContextProvider", () => {
  afterEach(() => localStorage.clear());

  it("removes only the deleted faction's assets from the context and storage", () => {
    const { result } = renderHook(
      () => ({ factions: useFactions(), assets: useAssets() }),
      { wrapper: DataProvider }
    );

    act(() => {
      result.current.factions.add({ name: "Federation" });
      result.current.factions.add({ name: "Alliance" });
    });
    const [federation, alliance] = result.current.factions.getAll();

    act(() => {
      const { assets } = result.current;
      assets.add({ name: "Franchise", factionId: federation.id });
      assets.add({ name: "Hitmen", factionId: federation.id });
      assets.add({ name: "Informers", factionId: alliance.id });
    });
    const survivor = result.current.assets.getAll()[2];

    act(() => {
      result.current.factions.remove(federation.id);
    });

    expect(result.current.assets.getAll()).toEqual([survivor]);
    expect(result.current.assets.get(survivor.id)).toEqual(survivor);
    expect(localStorage.getItem("swn-faction-tracker.assets")).toBe(
      JSON.stringify([survivor])
    );
  });
});
