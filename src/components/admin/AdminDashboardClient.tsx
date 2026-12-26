"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Download,
  LogOut,
  Plus,
  Trash2,
  Upload,
  Check,
  Lock,
  ArrowLeft,
} from "lucide-react";
import { WbLogo } from "@/components/brand/WbLogo";
import type { DatabaseSnapshot } from "@/types/domain";

type TabKey = "enquiries" | "consultations" | "products" | "materials" | "projects" | "settings";

export function AdminDashboardClient({
  initiallyAuthenticated,
}: {
  initiallyAuthenticated: boolean;
}) {
  const [authenticated, setAuthenticated] = useState(initiallyAuthenticated);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [tab, setTab] = useState<TabKey>("consultations");
  const [snapshot, setSnapshot] = useState<DatabaseSnapshot | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // New Product Form
  const [prodName, setProdName] = useState("");
  const [prodCategory, setProdCategory] = useState("accent-chairs");
  const [prodDesc, setProdDesc] = useState("");
  const [prodImageUrl, setProdImageUrl] = useState("/images/products/accent-chair.svg");

  // New Material Form
  const [matName, setMatName] = useState("");
  const [matCategory, setMatCategory] = useState<"wood" | "stone" | "leather" | "fabric" | "weave" | "metal" | "laminate">("wood");
  const [matHex, setMatHex] = useState("#795238");
  const [matDesc, setMatDesc] = useState("");

  // New Project Form
  const [projTitle, setProjTitle] = useState("");
  const [projCategory, setProjCategory] = useState("Luxury Apartments");
  const [projLocation, setProjLocation] = useState("");
  const [projConcept, setProjConcept] = useState("");
  const [projDesc, setProjDesc] = useState("");

  const loadOverview = useCallback(async () => {
    const res = await fetch("/api/admin/overview");
    if (res.status === 401) {
      setAuthenticated(false);
      return;
    }
    if (res.ok) {
      const data = (await res.json()) as DatabaseSnapshot;
      setSnapshot(data);
    }
  }, []);

  useEffect(() => {
    if (authenticated) {
      loadOverview();
    }
  }, [authenticated, loadOverview]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthError(data.error || "Sign-in failed");
      return;
    }
    setAuthenticated(true);
  }

  async function handleLogout() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
    setSnapshot(null);
  }

  async function uploadAsset(file: File, kind: "image" | "model_3d") {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("kind", kind);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) {
      setStatusMsg(data.error || "Upload failed");
      return null;
    }
    setStatusMsg(`Uploaded ${data.asset.fileName} → ${data.asset.publicUrl}`);
    await loadOverview();
    return data.asset.publicUrl as string;
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#F2EBDD] flex items-center justify-center px-6">
        <div className="max-w-md w-full bg-[#F7F1E7] rounded-3xl border border-[#A79A88]/40 p-8 shadow-xl space-y-6">
          <div className="flex items-center justify-between">
            <WbLogo variant="dark" />
            <Lock className="w-5 h-5 text-[#795238]" />
          </div>
          <div>
            <p className="editorial-kicker">Protected Studio Console</p>
            <h1 className="mt-1 font-editorial text-3xl text-[#30241C]">
              Administrator Sign In
            </h1>
            <p className="mt-2 text-xs text-[#777067]">
              Sign in with your configured administrator credentials to manage products, 3D assets, materials, projects, and client enquiries.
            </p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Administrator Email"
              className="w-full px-4 py-2.5 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/50 text-sm"
            />
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full px-4 py-2.5 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/50 text-sm"
            />
            {authError && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2 rounded-lg">
                {authError}
              </p>
            )}
            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[#30241C] text-[#F7F1E7] text-xs tracking-[0.18em] uppercase hover:bg-[#795238] transition"
            >
              Sign In to Admin Dashboard
            </button>
          </form>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#777067] hover:text-[#30241C]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Return to Showroom
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F2EBDD] text-[#222222]">
      <header className="bg-[#30241C] text-[#F7F1E7] border-b border-[#795238]/40 px-6 sm:px-10 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <WbLogo variant="light" />
          <span className="hidden md:inline text-xs tracking-[0.2em] uppercase text-[#C9B8A1]">
            Studio Admin Console
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="px-4 py-2 rounded-full border border-[#C9B8A1]/40 text-xs uppercase tracking-wider hover:bg-[#795238]"
          >
            View Showroom
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#795238] text-xs uppercase tracking-wider hover:bg-[#5E3E29]"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </header>

      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-8 space-y-6">
        {statusMsg && (
          <div className="p-3.5 rounded-xl bg-[#F7F1E7] border border-[#62634B]/40 text-xs text-[#30241C] flex items-center justify-between">
            <span className="inline-flex items-center gap-2">
              <Check className="w-4 h-4 text-[#62634B]" />
              {statusMsg}
            </span>
            <button type="button" onClick={() => setStatusMsg(null)} className="underline">
              Dismiss
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["consultations", `Consultations (${snapshot?.consultations.length ?? 0})`],
              ["enquiries", `Enquiries (${snapshot?.enquiries.length ?? 0})`],
              ["products", `Products & 3D (${snapshot?.products.length ?? 0})`],
              ["materials", `Materials (${snapshot?.materials.length ?? 0})`],
              ["projects", `Projects (${snapshot?.projects.length ?? 0})`],
              ["settings", "Site Content & Contact"],
            ] as [TabKey, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`px-4 py-2 rounded-full text-xs tracking-[0.14em] uppercase transition ${
                tab === key
                  ? "bg-[#30241C] text-[#F7F1E7]"
                  : "bg-[#F7F1E7] border border-[#A79A88]/40 text-[#30241C]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* CONSULTATIONS TAB */}
        {tab === "consultations" && snapshot && (
          <div className="bg-[#F7F1E7] rounded-2xl border border-[#A79A88]/40 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-editorial text-3xl text-[#30241C]">
                Consultation Bookings
              </h2>
              <a
                href="/api/admin/consultations?format=csv"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#30241C] text-[#F7F1E7] text-xs uppercase tracking-wider"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </a>
            </div>
            {snapshot.consultations.length === 0 ? (
              <p className="text-sm text-[#777067] py-6">
                No consultation bookings recorded yet.
              </p>
            ) : (
              <div className="space-y-3">
                {snapshot.consultations.map((c) => (
                  <div
                    key={c.id}
                    className="p-4 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/35 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 text-xs">
                      <p className="text-sm font-semibold text-[#30241C]">
                        {c.fullName} · {c.propertyType} ({c.projectLocation})
                      </p>
                      <p className="text-[#777067]">
                        {c.email} · {c.phone} · Preferred Date: {c.preferredDate} · Budget: {c.estimatedBudget}
                      </p>
                      <p className="text-[#222222]">{c.requirements}</p>
                      {c.attachmentUrls.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {c.attachmentUrls.map((url) => (
                            <a
                              key={url}
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="underline text-[#164B9B]"
                            >
                              Attachment
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                    <select
                      value={c.status}
                      onChange={async (e) => {
                        await fetch("/api/admin/consultations", {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ id: c.id, status: e.target.value }),
                        });
                        loadOverview();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#F7F1E7] border border-[#A79A88]/50 text-xs self-start"
                    >
                      <option value="requested">Requested</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ENQUIRIES TAB */}
        {tab === "enquiries" && snapshot && (
          <div className="bg-[#F7F1E7] rounded-2xl border border-[#A79A88]/40 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-editorial text-3xl text-[#30241C]">
                Product Quotations &amp; Enquiries
              </h2>
              <a
                href="/api/admin/enquiries?format=csv"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#30241C] text-[#F7F1E7] text-xs uppercase tracking-wider"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </a>
            </div>
            {snapshot.enquiries.length === 0 ? (
              <p className="text-sm text-[#777067] py-6">
                No product enquiries submitted yet.
              </p>
            ) : (
              <div className="space-y-3">
                {snapshot.enquiries.map((enq) => (
                  <div
                    key={enq.id}
                    className="p-4 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/35 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 text-xs">
                      <p className="text-sm font-semibold text-[#30241C]">
                        {enq.fullName} — {enq.productName || "General Enquiry"}
                      </p>
                      <p className="text-[#777067]">
                        {enq.email} · {enq.phone} · Material: {enq.selectedMaterial || "N/A"}
                      </p>
                      <p className="text-[#222222]">{enq.message}</p>
                    </div>
                    <select
                      value={enq.status}
                      onChange={async (e) => {
                        await fetch("/api/admin/enquiries", {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ id: enq.id, status: e.target.value }),
                        });
                        loadOverview();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#F7F1E7] border border-[#A79A88]/50 text-xs self-start"
                    >
                      <option value="new">New</option>
                      <option value="in_review">In Review</option>
                      <option value="quoted">Quoted</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PRODUCTS & 3D ASSETS TAB */}
        {tab === "products" && snapshot && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-[#F7F1E7] rounded-2xl border border-[#A79A88]/40 p-6 space-y-4">
              <h2 className="font-editorial text-2xl text-[#30241C]">
                Add Furniture Piece &amp; Upload Assets
              </h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch("/api/admin/products", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      name: prodName,
                      categorySlug: prodCategory,
                      description: prodDesc,
                      heroImageUrl: prodImageUrl,
                    }),
                  });
                  if (res.ok) {
                    setProdName("");
                    setProdDesc("");
                    setStatusMsg("Created furniture product.");
                    loadOverview();
                  }
                }}
                className="space-y-3"
              >
                <input
                  required
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  placeholder="Product Name"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/45 text-sm"
                />
                <select
                  value={prodCategory}
                  onChange={(e) => setProdCategory(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/45 text-sm"
                >
                  {snapshot.categories.map((c) => (
                    <option key={c.id} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <textarea
                  required
                  rows={3}
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  placeholder="Architectural & craft description..."
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/45 text-sm"
                />
                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E8DFD1] text-xs cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    Upload Product Image
                    <input
                      type="file"
                      accept=".png,.jpg,.jpeg,.webp,.svg"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          const url = await uploadAsset(f, "image");
                          if (url) setProdImageUrl(url);
                        }
                      }}
                    />
                  </label>
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E8DFD1] text-xs cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    Upload GLB / glTF Model
                    <input
                      type="file"
                      accept=".glb,.gltf"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (f) await uploadAsset(f, "model_3d");
                      }}
                    />
                  </label>
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#30241C] text-[#F7F1E7] text-xs uppercase tracking-wider"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Save Product
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 bg-[#F7F1E7] rounded-2xl border border-[#A79A88]/40 p-6 space-y-3">
              <h2 className="font-editorial text-2xl text-[#30241C]">Catalog Inventory</h2>
              {snapshot.products.map((p) => (
                <div
                  key={p.id}
                  className="p-3.5 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/30 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-medium text-sm text-[#30241C]">{p.name}</p>
                    <p className="text-xs text-[#777067]">
                      {p.categoryName} · {p.dimensionsCm.width}×{p.dimensionsCm.depth}×{p.dimensionsCm.height} cm
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/products/${p.id}`, {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ featured: !p.featured }),
                        });
                        loadOverview();
                      }}
                      className={`px-3 py-1 rounded-full text-[11px] uppercase ${
                        p.featured ? "bg-[#795238] text-[#F7F1E7]" : "bg-[#E8DFD1] text-[#30241C]"
                      }`}
                    >
                      {p.featured ? "Featured" : "Standard"}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/products/${p.id}`, { method: "DELETE" });
                        loadOverview();
                      }}
                      aria-label={`Delete ${p.name}`}
                      className="p-1.5 rounded-full text-red-700 hover:bg-red-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MATERIALS TAB */}
        {tab === "materials" && snapshot && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await fetch("/api/admin/materials", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    name: matName,
                    category: matCategory,
                    hexColor: matHex,
                    description: matDesc,
                  }),
                });
                if (res.ok) {
                  setMatName("");
                  setMatDesc("");
                  setStatusMsg("Material added.");
                  loadOverview();
                }
              }}
              className="lg:col-span-5 bg-[#F7F1E7] rounded-2xl border border-[#A79A88]/40 p-6 space-y-3"
            >
              <h2 className="font-editorial text-2xl text-[#30241C]">Add Material Swatch</h2>
              <input
                required
                value={matName}
                onChange={(e) => setMatName(e.target.value)}
                placeholder="Material Name"
                className="w-full px-3.5 py-2 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/45 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={matCategory}
                  onChange={(e) => setMatCategory(e.target.value as typeof matCategory)}
                  className="px-3.5 py-2 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/45 text-sm"
                >
                  <option value="wood">Wood</option>
                  <option value="stone">Stone</option>
                  <option value="leather">Leather</option>
                  <option value="fabric">Fabric</option>
                  <option value="weave">Weave</option>
                  <option value="metal">Metal</option>
                  <option value="laminate">Laminate</option>
                </select>
                <input
                  type="color"
                  value={matHex}
                  onChange={(e) => setMatHex(e.target.value)}
                  className="w-full h-10 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/45 p-1"
                />
              </div>
              <textarea
                required
                rows={3}
                value={matDesc}
                onChange={(e) => setMatDesc(e.target.value)}
                placeholder="Material description..."
                className="w-full px-3.5 py-2 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/45 text-sm"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-full bg-[#30241C] text-[#F7F1E7] text-xs uppercase tracking-wider"
              >
                Add Material
              </button>
            </form>

            <div className="lg:col-span-7 bg-[#F7F1E7] rounded-2xl border border-[#A79A88]/40 p-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {snapshot.materials.map((m) => (
                <div
                  key={m.id}
                  className="p-3.5 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/30 flex items-center gap-3"
                >
                  <span
                    className="w-10 h-10 rounded-lg border border-[#30241C]/20 shrink-0"
                    style={{ backgroundColor: m.hexColor }}
                  />
                  <div>
                    <p className="text-sm font-medium text-[#30241C]">{m.name}</p>
                    <p className="text-[11px] uppercase text-[#777067]">{m.category}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PROJECTS TAB */}
        {tab === "projects" && snapshot && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await fetch("/api/admin/projects", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    title: projTitle,
                    category: projCategory,
                    location: projLocation,
                    concept: projConcept,
                    description: projDesc,
                  }),
                });
                if (res.ok) {
                  setProjTitle("");
                  setProjLocation("");
                  setProjConcept("");
                  setProjDesc("");
                  setStatusMsg("Portfolio project added.");
                  loadOverview();
                }
              }}
              className="lg:col-span-5 bg-[#F7F1E7] rounded-2xl border border-[#A79A88]/40 p-6 space-y-3"
            >
              <h2 className="font-editorial text-2xl text-[#30241C]">Add Portfolio Project</h2>
              <input
                required
                value={projTitle}
                onChange={(e) => setProjTitle(e.target.value)}
                placeholder="Project Title"
                className="w-full px-3.5 py-2 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/45 text-sm"
              />
              <input
                required
                value={projCategory}
                onChange={(e) => setProjCategory(e.target.value)}
                placeholder="Category (e.g. Modern Villas)"
                className="w-full px-3.5 py-2 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/45 text-sm"
              />
              <input
                required
                value={projLocation}
                onChange={(e) => setProjLocation(e.target.value)}
                placeholder="Location"
                className="w-full px-3.5 py-2 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/45 text-sm"
              />
              <input
                required
                value={projConcept}
                onChange={(e) => setProjConcept(e.target.value)}
                placeholder="Design Concept Summary"
                className="w-full px-3.5 py-2 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/45 text-sm"
              />
              <textarea
                required
                rows={3}
                value={projDesc}
                onChange={(e) => setProjDesc(e.target.value)}
                placeholder="Full description..."
                className="w-full px-3.5 py-2 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/45 text-sm"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-full bg-[#30241C] text-[#F7F1E7] text-xs uppercase tracking-wider"
              >
                Publish Project
              </button>
            </form>

            <div className="lg:col-span-7 bg-[#F7F1E7] rounded-2xl border border-[#A79A88]/40 p-6 space-y-3">
              <h2 className="font-editorial text-2xl text-[#30241C]">Portfolio Entries</h2>
              {snapshot.projects.map((proj) => (
                <div
                  key={proj.id}
                  className="p-3.5 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/30 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-medium text-[#30241C]">{proj.title}</p>
                    <p className="text-xs text-[#777067]">
                      {proj.category} · {proj.location}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/admin/projects/${proj.id}`, { method: "DELETE" });
                      loadOverview();
                    }}
                    className="p-1.5 rounded-full text-red-700 hover:bg-red-100"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SETTINGS TAB */}
        {tab === "settings" && snapshot && (
          <SettingsEditor
            initial={snapshot.siteSettings}
            onSaved={async () => {
              setStatusMsg("Website content & contact settings updated.");
              await loadOverview();
            }}
          />
        )}
      </div>
    </div>
  );
}

function SettingsEditor({
  initial,
  onSaved,
}: {
  initial: DatabaseSnapshot["siteSettings"];
  onSaved: () => Promise<void>;
}) {
  const [form, setForm] = useState(initial);

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const res = await fetch("/api/admin/settings", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        if (res.ok) await onSaved();
      }}
      className="bg-[#F7F1E7] rounded-2xl border border-[#A79A88]/40 p-6 space-y-4 max-w-3xl"
    >
      <h2 className="font-editorial text-3xl text-[#30241C]">
        Website Content &amp; Contact Configuration
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="text-xs space-y-1">
          <span className="uppercase tracking-wider text-[#777067]">Hero Headline</span>
          <input
            value={form.heroHeadline}
            onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/45 text-sm"
          />
        </label>
        <label className="text-xs space-y-1">
          <span className="uppercase tracking-wider text-[#777067]">Studio Email (Verified)</span>
          <input
            value={form.contactEmail}
            onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/45 text-sm"
          />
        </label>
        <label className="text-xs space-y-1">
          <span className="uppercase tracking-wider text-[#777067]">Studio Phone (Verified)</span>
          <input
            value={form.contactPhone}
            onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/45 text-sm"
          />
        </label>
        <label className="text-xs space-y-1">
          <span className="uppercase tracking-wider text-[#777067]">WhatsApp Number</span>
          <input
            value={form.whatsappNumber}
            onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/45 text-sm"
          />
        </label>
        <label className="text-xs space-y-1">
          <span className="uppercase tracking-wider text-[#777067]">Instagram URL</span>
          <input
            value={form.instagramUrl}
            onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/45 text-sm"
          />
        </label>
        <label className="text-xs space-y-1">
          <span className="uppercase tracking-wider text-[#777067]">Pinterest URL</span>
          <input
            value={form.pinterestUrl}
            onChange={(e) => setForm({ ...form, pinterestUrl: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/45 text-sm"
          />
        </label>
      </div>
      <label className="block text-xs space-y-1">
        <span className="uppercase tracking-wider text-[#777067]">Studio Address</span>
        <input
          value={form.studioAddress}
          onChange={(e) => setForm({ ...form, studioAddress: e.target.value })}
          className="w-full px-3.5 py-2 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/45 text-sm"
        />
      </label>
      <label className="block text-xs space-y-1">
        <span className="uppercase tracking-wider text-[#777067]">About Craftsmanship Copy</span>
        <textarea
          rows={3}
          value={form.aboutCraftsmanship}
          onChange={(e) => setForm({ ...form, aboutCraftsmanship: e.target.value })}
          className="w-full px-3.5 py-2 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/45 text-sm"
        />
      </label>
      <button
        type="submit"
        className="px-6 py-2.5 rounded-full bg-[#30241C] text-[#F7F1E7] text-xs uppercase tracking-wider"
      >
        Save Website Settings
      </button>
    </form>
  );
}
