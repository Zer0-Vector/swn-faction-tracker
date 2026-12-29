import React, { useEffect, useState } from "react";

import { useLocalStorage } from "../../hooks/useLocalStorage";
import { ReadonlyPropsWithChildren } from "../../types/ReadonlyPropsWithChildren";
import PurchasedAsset from "../../utils/PurchasedAsset";
import { AssetContext, AssetContextType, AssetPoset } from "../AssetContext";
import { useFactions } from "../FactionContext";
import { useLocations } from "../LocationContext";

export function AssetContextProvider({ children }: ReadonlyPropsWithChildren) {
  const [storedAssets, setStoredAssets] = useLocalStorage<PurchasedAsset[]>(
    "swn-faction-tracker.assets",
    []
  );

  // Consumers and subscriptions must share the same store across renders.
  const [context] = useState<AssetContextType>(() => ({
    assets: new AssetPoset(storedAssets),
  }));
  const { assets } = context;

  const locations = useLocations();
  const factions = useFactions();

  useEffect(() => {
    const assetsUnsubscribe = assets.subscribe(() => {
      setStoredAssets(assets.getAll());
      // TODO queue update for remote storage
    });

    const locationsUnsubscribe = locations.subscribe((action) => {
      if (action.type === "REMOVE") {
        const filtered = assets.getAll()
          .filter((a) => a.locationId === action.id);
        for (const a of filtered) {
          assets.update(a.id, "locationId", undefined);
        }
      }
    });

    const factionsUnsubscribe = factions.subscribe((action) => {
      if (action.type === "REMOVE") {
        const filtered = assets
          .getAll()
          .filter((a) => a.factionId === action.id);
        for (const a of filtered) {
          assets.remove(a.id);
        }
      }
    });

    return () => {
      assetsUnsubscribe();
      locationsUnsubscribe();
      factionsUnsubscribe();
    };
  }, [assets, locations, factions, setStoredAssets]);

  return (
    <AssetContext.Provider value={context}>{children}</AssetContext.Provider>
  );
}
