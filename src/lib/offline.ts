export const STORAGE_KEY = "offline_materials_queue";

export const saveOfflineMaterial = (material: any) => {
  const existing = localStorage.getItem(STORAGE_KEY);
  const materials = existing ? JSON.parse(existing) : [];

  materials.push({
    ...material,
    _id: `temp_${Date.now()}_${Math.random().toString(36).substring(7)}`,
    synced: false,
    savedAt: Date.now(),
    createdAt: Date.now(), // to match schema
  });

  localStorage.setItem(STORAGE_KEY, JSON.stringify(materials));
  
  // Dispatch event so the optimistic UI updates instantly
  window.dispatchEvent(new Event("offline_queue_updated"));
};

export const getOfflineMaterials = () => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

export const clearOfflineMaterials = () => {
  localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event("offline_queue_updated"));
};
