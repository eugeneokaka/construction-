"use client";

import { useEffect } from "react";
import { getOfflineMaterials, clearOfflineMaterials, STORAGE_KEY } from "@/lib/offline";

export const useOfflineSync = (
  createMaterial: (data: any) => Promise<any>
) => {
  useEffect(() => {
    const syncOfflineData = async () => {
      if (!navigator.onLine) return;

      const offlineMaterials = getOfflineMaterials();

      if (offlineMaterials.length === 0) return;

      console.log(`Syncing ${offlineMaterials.length} offline materials...`);

      let hasFailures = false;
      const remainingQueue: any[] = [];

      for (const material of offlineMaterials) {
        try {
          await createMaterial({
            materialName: material.materialName,
            quantity: material.quantity,
            unit: material.unit,
            cost: material.cost,
            purchasedFrom: material.purchasedFrom,
            purchaserName: material.purchaserName,
            projectId: material.projectId,
            clerkId: material.clerkId,
            notes: material.notes,
            synced: true,
            createdAt: material.createdAt || Date.now(),
          });
        } catch (error) {
          console.error(`Sync failed for ${material.materialName}`, error);
          hasFailures = true;
          remainingQueue.push(material);
        }
      }

      if (!hasFailures) {
        clearOfflineMaterials();
        console.log("Offline data fully synced");
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(remainingQueue));
        window.dispatchEvent(new Event("offline_queue_updated"));
      }
    };

    window.addEventListener("online", syncOfflineData);
    window.addEventListener("trigger_sync", syncOfflineData);

    syncOfflineData();

    return () => {
      window.removeEventListener("online", syncOfflineData);
      window.removeEventListener("trigger_sync", syncOfflineData);
    };
  }, [createMaterial]);
};
