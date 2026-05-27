"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState, useEffect } from "react";
import { Id } from "../../../../convex/_generated/dataModel";

export default function ProjectPage() {
  const params = useParams();
  const projectId = params.projectId as Id<"projects">;

  const project = useQuery(api.projects.getProject, { projectId });
  const dbMaterials = useQuery(
    api.materials.getMaterialsByProject,
    { projectId }
  );

  const createMaterial = useMutation(api.materials.createMaterial);

  const [offlineMaterials, setOfflineMaterials] = useState<any[]>([]);
  const [isOffline, setIsOffline] = useState(false);

  // LOAD OFFLINE MATERIALS
  useEffect(() => {
    const loadOffline = () => {
      const queueStr = localStorage.getItem(
        "offline_materials_queue"
      );

      if (queueStr) {
        try {
          const queue: any[] = JSON.parse(queueStr);

          setOfflineMaterials(
            queue.filter(
              (m) => m.projectId === projectId
            )
          );
        } catch (e) {
          console.error(
            "Failed to parse offline queue",
            e
          );
        }
      } else {
        setOfflineMaterials([]);
      }
    };

    loadOffline();

    window.addEventListener(
      "offline_queue_updated",
      loadOffline
    );

    return () => {
      window.removeEventListener(
        "offline_queue_updated",
        loadOffline
      );
    };
  }, [projectId]);

  // ONLINE / OFFLINE STATUS
  useEffect(() => {
    const updateStatus = () => {
      setIsOffline(!navigator.onLine);
    };

    updateStatus();

    window.addEventListener("online", updateStatus);
    window.addEventListener("offline", updateStatus);

    return () => {
      window.removeEventListener(
        "online",
        updateStatus
      );

      window.removeEventListener(
        "offline",
        updateStatus
      );
    };
  }, []);

  // AUTO SYNC WHEN BACK ONLINE
  useEffect(() => {
    const syncOfflineMaterials = async () => {
      if (!navigator.onLine) return;

      const queue = JSON.parse(
        localStorage.getItem(
          "offline_materials_queue"
        ) || "[]"
      );

      if (queue.length === 0) return;

      const remaining = [];

      for (const material of queue) {
        try {
          await createMaterial({
            projectId:
              material.projectId,

            materialName:
              material.materialName,

            quantity:
              material.quantity,

            unit: material.unit,

            cost: material.cost,

            purchasedFrom:
              material.purchasedFrom ||
              "",

            purchaserName:
              material.purchaserName,

            clerkId:
              material.clerkId,

            notes:
              material.notes,

            synced: true,
            createdAt: material.createdAt || Date.now(),
          });
        } catch (err) {
          console.error(
            "Sync failed:",
            err
          );

          remaining.push(material);
        }
      }

      localStorage.setItem(
        "offline_materials_queue",
        JSON.stringify(remaining)
      );

      window.dispatchEvent(
        new Event("offline_queue_updated")
      );
    };

    syncOfflineMaterials();

    window.addEventListener(
      "online",
      syncOfflineMaterials
    );

    return () => {
      window.removeEventListener(
        "online",
        syncOfflineMaterials
      );
    };
  }, [createMaterial]);

  if (project === undefined) {
    return (
      <div className="p-12 text-center font-bold uppercase tracking-widest text-gray-400">
        Loading Project...
      </div>
    );
  }

  if (project === null) {
    return (
      <div className="p-12 text-center font-bold uppercase tracking-widest">
        Project Not Found
      </div>
    );
  }

  // REMOVE DUPLICATES AFTER SYNC
  const materials = [
    ...offlineMaterials.filter(
      (offline) =>
        !(dbMaterials || []).some(
          (db) =>
            db.createdAt ===
            offline.createdAt
        )
    ),
    ...(dbMaterials || []),
  ];

  const totalCost = materials.reduce(
    (sum, mat) => sum + mat.cost,
    0
  );

  return (

    <div className="space-y-12">


      {/* OFFLINE BAR */}
      {isOffline && (
        <div className="bg-red-600 text-white p-4 text-center font-bold uppercase tracking-widest shadow-lg">
          You are offline. Materials will save locally and sync automatically.
        </div>
      )}

      <div className="border-b-4 border-black pb-8">
        <div className="flex justify-between items-start mb-4">
          <div>
            <Link
              href="/"
              className="text-sm font-bold uppercase tracking-wider text-gray-500 hover:text-black hover:underline mb-2 inline-block"
            >
              ← Back to Projects
            </Link>

            <h2 className="text-5xl font-black uppercase tracking-tighter">
              {project.name}
            </h2>
          </div>

          <span className="bg-black text-white px-4 py-2 font-bold uppercase tracking-wider text-sm">
            {project.status}
          </span>
        </div>

        {project.description && (
          <p className="text-xl font-medium max-w-3xl mb-6">
            {project.description}
          </p>
        )}

        <div className="mt-2 p-4 border-2 border-black inline-block shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] bg-slate-50">
          <p className="text-sm font-bold uppercase tracking-widest text-gray-500 mb-1">
            Total Project Cost
          </p>

          <p className="text-3xl font-black">
            KSh {totalCost.toLocaleString()}
          </p>
        </div>
      </div>

      <div>
        <div className="flex justify-between items-end mb-6">
          <h3 className="text-3xl font-black uppercase tracking-tighter">
            Materials Log
          </h3>

          <Link
            href={`/projects/${projectId}/materials/new`}
            className="bg-black text-white px-6 py-3 font-bold uppercase tracking-wide hover:bg-gray-800 transition-colors shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)]"
          >
            + Add Material
          </Link>
        </div>

        {materials.length === 0 ? (
          <div className="text-center py-16 border-2 border-dashed border-black">
            <p className="font-bold uppercase tracking-widest mb-4">
              No Materials Logged Yet
            </p>

            <p className="text-gray-500">
              Record cement bags, steel bars, and other materials here.
            </p>
          </div>
        ) : (
          <div className="border-2 border-black overflow-hidden bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b-2 border-black">
                  <th className="p-4 font-bold uppercase tracking-widest text-sm">
                    Item
                  </th>

                  <th className="p-4 font-bold uppercase tracking-widest text-sm">
                    Quantity
                  </th>

                  <th className="p-4 font-bold uppercase tracking-widest text-sm">
                    Cost
                  </th>

                  <th className="p-4 font-bold uppercase tracking-widest text-sm">
                    Bought By
                  </th>

                  <th className="p-4 font-bold uppercase tracking-widest text-sm">
                    Recorded By
                  </th>

                  <th className="p-4 font-bold uppercase tracking-widest text-sm">
                    Date
                  </th>

                  <th className="p-4 font-bold uppercase tracking-widest text-sm">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody>
                {materials.map((mat, i) => (
                  <tr
                    key={mat._id}
                    className={
                      i !== materials.length - 1
                        ? "border-b border-gray-300"
                        : ""
                    }
                  >
                    <td className="p-4 font-bold uppercase">
                      {mat.materialName}
                    </td>

                    <td className="p-4 font-medium">
                      {mat.quantity} {mat.unit}
                    </td>

                    <td className="p-4 font-medium">
                      KSh {mat.cost}
                    </td>

                    <td className="p-4 font-medium">
                      {mat.purchaserName || "-"}
                    </td>

                    <td className="p-4 font-medium">
                      {mat.enteredByName}
                    </td>

                    <td className="p-4 font-medium text-gray-600">
                      {new Date(
                        mat.createdAt
                      ).toLocaleDateString()}
                    </td>

                    <td className="p-4 font-bold text-xs uppercase">
                      {mat.synced ? (
                        <span className="text-green-600">
                          Synced
                        </span>
                      ) : (
                        <span className="text-orange-500">
                          Draft
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}