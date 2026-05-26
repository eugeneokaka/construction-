"use client";

import { useState, useEffect } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../../../../convex/_generated/api";
import { useRouter, useParams } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { Id } from "../../../../../../convex/_generated/dataModel";
import { saveOfflineMaterial } from "@/lib/offline";

export default function AddMaterialPage() {
  const router = useRouter();
  const params = useParams();
  const projectId = params.projectId as Id<"projects">;
  
  const { isLoaded, isSignedIn, user } = useUser();
  const project = useQuery(api.projects.getProject, { projectId });
  const createMaterial = useMutation(api.materials.createMaterial);
  
  // Cache project name locally so we can show it offline
  const [cachedProjectName, setCachedProjectName] = useState<string>("");
  useEffect(() => {
    if (project?.name) {
      localStorage.setItem(`project_name_${projectId}`, project.name);
      setCachedProjectName(project.name);
    } else {
      // Try loading from cache when offline
      const cached = localStorage.getItem(`project_name_${projectId}`);
      if (cached) setCachedProjectName(cached);
    }
  }, [project, projectId]);

  const [materialName, setMaterialName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState("bags");
  const [cost, setCost] = useState("");
  const [purchasedFrom, setPurchasedFrom] = useState("");
  const [purchaserName, setPurchaserName] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // If Clerk user is not loaded yet, wait
  if (!isLoaded) return <div className="p-8 text-center font-bold uppercase tracking-widest">Loading...</div>;
  if (!isSignedIn) return <div className="p-8 text-center font-bold uppercase tracking-widest">Please sign in first.</div>;
  // Only block on project loading if we have no cached name AND Convex hasn't returned null
  if (project === undefined && !cachedProjectName) return <div className="p-8 text-center font-bold uppercase tracking-widest">Loading...</div>;
  if (project === null) return <div className="p-8 text-center font-bold uppercase tracking-widest">Project Not Found</div>;
  
  const displayProjectName = project?.name || cachedProjectName;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    console.log("Submit clicked. navigator.onLine is:", navigator.onLine);

    const payload = {
      materialName,
      quantity: parseFloat(quantity),
      unit,
      cost: parseFloat(cost),
      purchasedFrom,
      purchaserName: purchaserName || undefined,
      projectId,
      clerkId: user.id,
      notes,
      synced: true,
    };

    console.log("Payload prepared:", payload);

    try {
      if (navigator.onLine) {
        try {
          console.log("Attempting to submit to Convex...");
          await createMaterial(payload);
          console.log("Successfully submitted to Convex!");
          window.dispatchEvent(new Event("trigger_sync"));
          router.push(`/projects/${projectId}`);
          return;
        } catch (convexError) {
          console.error("Convex mutation failed! Catching error and falling back to offline.", convexError);
        }
      } else {
        console.log("navigator.onLine is false, going straight to offline storage.");
      }

      console.log("Saving offline...");
      saveOfflineMaterial(payload);
      console.log("Successfully saved offline material!");
      router.push(`/projects/${projectId}`);

    } catch (error) {
      console.error("Fatal error during submit process:", error);
      alert("Failed to log material. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-12 border-2 border-black p-8 bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
      <div className="flex justify-between items-center mb-8 border-b-2 border-black pb-4">
        <div>
          <h2 className="text-3xl font-black uppercase tracking-tighter">Log Material</h2>
          <p className="font-bold uppercase tracking-widest text-sm text-gray-500 mt-1">{displayProjectName}</p>
        </div>
        <Link href={`/projects/${projectId}`} className="text-sm font-bold uppercase tracking-wider hover:underline">
          Cancel
        </Link>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-bold uppercase tracking-widest mb-2">Material Name</label>
          <input
            type="text"
            required
            value={materialName}
            onChange={(e) => setMaterialName(e.target.value)}
            className="w-full border-2 border-black p-3 font-medium focus:outline-none focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-shadow bg-white"
            placeholder="e.g. Cement, Steel Rebar"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold uppercase tracking-widest mb-2">Quantity</label>
            <input
              type="number"
              step="any"
              required
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full border-2 border-black p-3 font-medium focus:outline-none focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-shadow bg-white"
              placeholder="e.g. 50"
            />
          </div>
          <div>
            <label className="block text-sm font-bold uppercase tracking-widest mb-2">Unit</label>
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="w-full border-2 border-black p-3 font-medium focus:outline-none focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-shadow bg-white cursor-pointer"
            >
              <option value="bags">Bags</option>
              <option value="tonnes">Tonnes</option>
              <option value="pieces">Pieces</option>
              <option value="meters">Meters</option>
              <option value="liters">Liters</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold uppercase tracking-widest mb-2">Total Cost</label>
            <div className="relative">
              <span className="absolute left-3 top-3 font-bold text-gray-500">KSh</span>
              <input
                type="number"
                step="any"
                required
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                className="w-full border-2 border-black p-3 pl-12 font-medium focus:outline-none focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-shadow bg-white"
                placeholder="e.g. 2500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold uppercase tracking-widest mb-2">Purchased From (Shop)</label>
            <input
              type="text"
              required
              value={purchasedFrom}
              onChange={(e) => setPurchasedFrom(e.target.value)}
              className="w-full border-2 border-black p-3 font-medium focus:outline-none focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-shadow bg-white"
              placeholder="e.g. Hardware Store"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold uppercase tracking-widest mb-2">Purchaser Name <span className="text-gray-400 font-normal">(Who bought it)</span></label>
          <input
            type="text"
            required
            value={purchaserName}
            onChange={(e) => setPurchaserName(e.target.value)}
            className="w-full border-2 border-black p-3 font-medium focus:outline-none focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-shadow bg-white"
            placeholder="e.g. John Doe"
          />
        </div>
        
        <div>
          <label className="block text-sm font-bold uppercase tracking-widest mb-2">Notes <span className="text-gray-400 font-normal">(Optional)</span></label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full border-2 border-black p-3 font-medium focus:outline-none focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-shadow bg-white"
            placeholder="Any extra details..."
          />
        </div>
        
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-black text-white p-4 font-bold uppercase tracking-widest hover:bg-gray-800 disabled:opacity-50 transition-colors"
        >
          {isSubmitting ? "Logging..." : "Log Material"}
        </button>
      </form>
    </div>
  );
}
