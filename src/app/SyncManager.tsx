"use client";

import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useOfflineSync } from "../hooks/useOfflineSync";

export function SyncManager() {
  const createMaterial = useMutation(api.materials.createMaterial);
  
  // This hook handles the background syncing whenever internet returns
  useOfflineSync(createMaterial);

  return null; // This component runs purely in the background
}
