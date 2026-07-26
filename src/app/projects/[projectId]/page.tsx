"use client";

import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo } from "react";
import { Id } from "../../../../convex/_generated/dataModel";

export default function ProjectPage() {
  const params = useParams();
  const projectId = params.projectId as Id<"projects">;

  const project = useQuery(api.projects.getProject, { projectId });
  const materials = useQuery(
    api.materials.getMaterialsByProject,
    { projectId }
  );

  const stats = useMemo(() => {
    const list = materials || [];
    if (list.length === 0) return null;

    const totalCost = list.reduce((sum, m) => sum + m.cost, 0);
    const avgCost = totalCost / list.length;
    const mostExpensive = [...list].sort((a, b) => b.cost - a.cost)[0];

    const byMaterial: Record<string, number> = {};
    const bySupplier: Record<string, number> = {};
    list.forEach((m) => {
      byMaterial[m.materialName] = (byMaterial[m.materialName] || 0) + m.quantity;
      bySupplier[m.purchasedFrom] = (bySupplier[m.purchasedFrom] || 0) + m.cost;
    });

    const topMaterial = Object.entries(byMaterial).sort((a, b) => b[1] - a[1])[0];
    const topSupplier = Object.entries(bySupplier).sort((a, b) => b[1] - a[1])[0];

    return { totalCost, avgCost, mostExpensive, totalCount: list.length, topMaterial, topSupplier };
  }, [materials]);

  const totalCost = (materials || []).reduce(
    (sum, mat) => sum + mat.cost,
    0
  );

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

  return (
    <div className="space-y-12">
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

      {stats && (
        <div>
          <h3 className="text-2xl font-black uppercase tracking-tighter mb-4">Analytics</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="border-2 border-black p-4 bg-white">
              <p className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-1">Total Entries</p>
              <p className="text-2xl font-black">{stats.totalCount}</p>
            </div>
            <div className="border-2 border-black p-4 bg-white">
              <p className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-1">Avg Cost</p>
              <p className="text-2xl font-black">KSh {stats.avgCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
            </div>
            <div className="border-2 border-black p-4 bg-white">
              <p className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-1">Most Expensive</p>
              <p className="text-lg font-black uppercase truncate">{stats.mostExpensive.materialName}</p>
              <p className="text-sm font-bold">KSh {stats.mostExpensive.cost.toLocaleString()}</p>
            </div>
            <div className="border-2 border-black p-4 bg-white">
              <p className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-1">Highest Qty</p>
              <p className="text-lg font-black uppercase truncate">{stats.topMaterial[0]}</p>
              <p className="text-sm font-bold">{stats.topMaterial[1].toLocaleString()} total</p>
            </div>
            <div className="border-2 border-black p-4 bg-white col-span-2 md:col-span-2">
              <p className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-1">Top Supplier</p>
              <p className="text-lg font-black uppercase truncate">{stats.topSupplier[0]}</p>
              <p className="text-sm font-bold">KSh {stats.topSupplier[1].toLocaleString()} spent</p>
            </div>
          </div>
        </div>
      )}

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

        {!materials || materials.length === 0 ? (
          <div className="text-center py-16 border-2 border-dashed border-black">
            <p className="font-bold uppercase tracking-widest mb-4">
              No Materials Logged Yet
            </p>

            <p className="text-gray-500">
              Record cement bags, steel bars, and other materials here.
            </p>
          </div>
        ) : (
          <div className="border-2 border-black overflow-x-auto bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
            <table className="w-full text-left border-collapse min-w-[800px]">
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