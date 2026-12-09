"use client";
import { useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, LogOut, Upload, Trash2, Save } from "lucide-react";
import { api, ApiError, type Settings } from "@/lib/api";
import { useStore } from "@/lib/store";
import { type Product, money, salePrice } from "../../../packages/shared";
import type { Order } from "./checkout";
import { ErrorBox, Modal } from "./ui";
import { AdminReviews } from "./admin-reviews";
type Session = { name: string; email: string; csrfToken: string };
type Dashboard = {
  totalOrders: number;
  pending: number;
  completed: number;
  available: number;
  soldOut: number;
  revenue: number;
  recent: Order[];
};
type Category = { id: string; name: string; slug: string };
type Movement = {
  id: string;
  delta: number;
  reason: string;
  createdAt: string;
  product: { title: string; sku: string; stock: number };
};
type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  orders: { id: string; number: string; total: number; status: string }[];
};
type BlogPost = { id: string; title: string; slug: string; summary: string; body: string; coverUrl: string; published: number };
const tieLabel = (sku?: string) => { const number = /^AF-TIE-(\d+)$/.exec(sku || "")?.[1]; return number ? `Tie ${number}` : sku || "Tie number pending"; };
type EmailStatus = { provider: string; configured: boolean; sender: string; recipient: string };
const emptyProduct = {
  title: "",
  slug: "",
  sku: "",
  description: "",
  price: 0,
  discountPercent: 0,
  stock: 1,
  category: "Regular Ties",
  pattern: "Striped",
  color: "Green",
  condition: "Good",
  conditionNote: "",
  flaws: "None noted",
  length: 147,
  width: 9,
  material: null as string | null,
  era: null as string | null,
  featured: false,
  archived: false,
  imageUrls: [] as string[],
};
type Editable = typeof emptyProduct;
export function Admin() {
  const cache = useQueryClient();
  const notify = useStore((s) => s.notify);
  const [tab, setTab] = useState("Overview");
  const [orderView, setOrderView] = useState<"active" | "archived" | "all">("active");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkDiscount, setBulkDiscount] = useState(0);
  const [editor, setEditor] = useState<Editable | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [editingBlog, setEditingBlog] = useState<BlogPost | null>(null);
  const session = useQuery({
    queryKey: ["admin-session"],
    queryFn: () => api<Session>("/auth/me"),
    retry: false,
  });
  const auth = !!session.data;
  const dashboard = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: () => api<Dashboard>("/admin/dashboard"),
    enabled: auth && tab === "Overview",
  });
  const products = useQuery({
    queryKey: ["admin-products"],
    queryFn: () => api<Product[]>("/admin/products"),
    enabled: auth && tab === "Products",
  });
  const nextNumber = useQuery({ queryKey: ["admin-next-tie-number"], queryFn: () => api<{ nextTieNumber: number }>("/admin/products/next-number"), enabled: auth && tab === "Products" });
  const orders = useQuery({
    queryKey: ["admin-orders", orderView],
    queryFn: () => api<Order[]>(`/admin/orders?view=${orderView}`),
    enabled: auth && tab === "Orders",
  });
  const categories = useQuery({
    queryKey: ["categories"],
    queryFn: () => api<Category[]>("/categories"),
    enabled: auth,
  });
  const inventory = useQuery({
    queryKey: ["admin-inventory"],
    queryFn: () => api<Movement[]>("/admin/inventory"),
    enabled: auth && tab === "Inventory",
  });
  const customers = useQuery({
    queryKey: ["admin-customers"],
    queryFn: () => api<Customer[]>("/admin/customers"),
    enabled: auth && tab === "Customers",
  });
  const messages = useQuery({
    queryKey: ["admin-messages"],
    queryFn: () =>
      api<
        {
          id: string;
          name: string;
          email: string;
          message: string;
          createdAt: string;
        }[]
      >("/admin/messages"),
    enabled: auth && tab === "Messages",
  });
  const blog = useQuery({ queryKey: ["admin-blog"], queryFn: () => api<BlogPost[]>("/admin/blog"), enabled: auth && tab === "Blog" });
  const settings = useQuery({
    queryKey: ["settings"],
    queryFn: () => api<Settings>("/settings"),
    enabled: auth,
  });
  const emailStatus = useQuery({ queryKey: ["admin-email"], queryFn: () => api<EmailStatus>("/admin/email"), enabled: auth && tab === "Settings" });
  const headers = { "x-csrf-token": session.data?.csrfToken || "" };
  async function mutate(path: string, method: string, body?: unknown) {
    setBusy(true);
    setError("");
    try {
      await api(path, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });
      await cache.invalidateQueries();
      notify("Saved.");
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  }
  async function applyBulkDiscount() {
    if (!selectedIds.length) return;
    setBusy(true);
    setError("");
    try {
      for (const id of selectedIds) {
        await api(`/admin/products/${id}`, { method: "PATCH", headers, body: JSON.stringify({ discountPercent: bulkDiscount }) });
      }
      setSelectedIds([]);
      await cache.invalidateQueries();
      notify("Discount applied.");
    } catch (e) {
      setError((e as Error).message);
      await cache.invalidateQueries();
    } finally { setBusy(false); }
  }
  async function removeProduct(product: Product) {
    if (!window.confirm(`Remove ${product.title} from your catalogue?`)) return;
    setBusy(true);
    setError("");
    try {
      await api(`/admin/products/${product.id}`, { method: "DELETE", headers });
      notify("Product deleted.");
    } catch (error) {
      if (!(error instanceof ApiError) || error.status !== 409) {
        setError((error as Error).message);
        setBusy(false);
        return;
      }
      try {
        await api(`/admin/products/${product.id}`, {
          method: "PATCH",
          headers,
          body: JSON.stringify({ archived: true }),
        });
        notify("Removed from shop. Order history is preserved.");
      } catch (archiveError) {
        setError((archiveError as Error).message);
        setBusy(false);
        return;
      }
    }
    await cache.invalidateQueries();
    setBusy(false);
  }
  async function archiveCancelledOrders() {
    const cancelled = (orders.data || []).filter((order) => order.status === "cancelled" && !order.archivedAt);
    if (!cancelled.length) return;
    setBusy(true);
    setError("");
    try {
      for (const order of cancelled) await api(`/admin/orders/${order.id}/archive`, { method: "PATCH", headers, body: JSON.stringify({ archived: true }) });
      await cache.invalidateQueries();
      notify(`${cancelled.length} cancelled order${cancelled.length === 1 ? "" : "s"} archived.`);
    } catch (e) { setError((e as Error).message); await cache.invalidateQueries(); }
    finally { setBusy(false); }
  }
  async function downloadOrders() {
    setBusy(true);
    setError("");
    try {
      const rows = await api<Order[]>("/admin/orders?view=all");
      const csvCell = (value: unknown) => {
        const raw = String(value ?? "");
        const safe = /^[=+@-]/.test(raw.trimStart()) ? `'${raw}` : raw;
        return `"${safe.replaceAll('"', '""')}"`;
      };
      const table = [["Order ID", "Order", "Placed at", "Status", "Archived at", "Customer", "Email", "Phone", "Address", "City", "State", "Postal code", "Subtotal PKR", "Shipping PKR", "Total PKR", "Payment method", "Payment status", "Carrier", "Tracking number", "Items", "Note"], ...rows.map((o) => [o.id, o.number, o.createdAt, o.status, o.archivedAt || "", o.address.name, o.address.email, o.address.phone, o.address.line1, o.address.city, o.address.state, o.address.postalCode, o.subtotal / 100, o.shipping / 100, o.total / 100, o.payment?.method || "", o.payment?.status || "", o.shipment?.carrier || "", o.shipment?.trackingNumber || "", o.items.map((item) => `${tieLabel(item.sku)} · ${item.title} x ${item.quantity}`).join("; "), o.note])];
      const blob = new Blob(["\uFEFF", table.map((row) => row.map(csvCell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `almost-formal-orders-${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
      URL.revokeObjectURL(link.href);
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }
  function openProductEditor(p: Product) {
    setError("");
    setEditId(p.id);
    setEditor({ ...emptyProduct, ...p, imageUrls: p.images.map((image) => image.url) } as Editable);
  }
  if (session.isPending)
    return (
      <section className="admin-page paper">
        <p>Checking your session…</p>
      </section>
    );
  if (!auth)
    return (
      <section className="admin-page paper">
        <div className="admin-login">
          <span className="eyebrow">BEHIND THE GOOD FINDS.</span>
          <h1>Store sign in</h1>
          <p>Manage your Almost Formal store.</p>
          <form
            className="form-stack"
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              setError("");
              const form = new FormData(e.currentTarget);
              try {
                await api("/auth/login", {
                  method: "POST",
                  body: JSON.stringify(Object.fromEntries(form)),
                });
                await cache.invalidateQueries({ queryKey: ["admin-session"] });
              } catch (e) {
                setError((e as Error).message);
              } finally {
                setBusy(false);
              }
            }}
          >
            <label>
              Password
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
            </label>
            {error && <ErrorBox message={error} />}
            <button className="button" disabled={busy}>
              {busy ? "Signing in…" : "Sign in securely"}
            </button>
          </form>
        </div>
      </section>
    );
  const queryError = ({ Overview: dashboard.error, Products: products.error, Orders: orders.error, Inventory: inventory.error, Customers: customers.error, Messages: messages.error, Blog: blog.error, Settings: settings.error } as Record<string, Error | null | undefined>)[tab];
  return (
    <section className="admin-page paper">
      <div className="admin-toolbar">
        <strong>Almost Formal Admin</strong>
        <Link href="/" className="text-link">View store ↗</Link>
        <button
          className="button outline"
          onClick={async () => {
            try {
              await api("/auth/logout", { method: "POST", headers });
              cache.clear();
              await session.refetch();
            } catch (e) {
              setError((e as Error).message);
            }
          }}
        >
          <LogOut size={16} />
          Sign out
        </button>
      </div>
      <nav className="admin-tabs">
        {[
          "Overview",
          "Products",
          "Orders",
          "Inventory",
          "Customers",
          "Messages",
          "Reviews",
          "Blog",
          "Settings",
        ].map((t) => (
          <button
            key={t}
            className={tab === t ? "active" : ""}
            onClick={() => {
              setTab(t);
              setError("");
            }}
          >
            {t}
          </button>
        ))}
      </nav>
      {(error || queryError) && (
        <ErrorBox message={error || queryError!.message} />
      )}
      {tab === "Overview" && (
        <>
          {dashboard.isPending ? (
            <p>Loading store overview…</p>
          ) : (
            dashboard.data && (
              <>
                <div className="dashboard-stats">
                  {[
                    ["Total orders", dashboard.data.totalOrders],
                    ["Collected revenue", money(dashboard.data.revenue)],
                    ["Pending orders", dashboard.data.pending],
                    ["Completed orders", dashboard.data.completed],
                    ["Available pieces", dashboard.data.available],
                    ["Sold out", dashboard.data.soldOut],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <span>{label}</span>
                      <strong>{value}</strong>
                    </div>
                  ))}
                </div>
                <div className="admin-section-header">
                  <h2>Recent orders</h2>
                  <button
                    className="text-link"
                    onClick={() => setTab("Orders")}
                  >
                    Manage orders →
                  </button>
                </div>
                <OrderTable orders={dashboard.data.recent} />
                <div className="admin-quick-actions"><button className="button" onClick={() => setTab("Products")}>Manage products</button><button className="button outline" onClick={() => setTab("Orders")}>Review orders</button></div>
              </>
            )
          )}
        </>
      )}
      {tab === "Products" && (
        <>
          <div className="admin-section-header">
            <h2>Your catalogue</h2>
            <button
              className="button"
              onClick={() => {
                setEditId(null);
                setEditor({ ...emptyProduct });
              }}
            >
              <Plus size={17} />
              Add product
            </button>
          </div>
          <p className="admin-product-help">Choose a product below and press <strong>Edit product</strong> to change its details, price, sale, sold status or photos.</p>
          <label className="subtle">
            <input
              type="checkbox"
              checked={showArchived}
              onChange={(event) => setShowArchived(event.target.checked)}
            />{" "}
            Show archived products
          </label>
          <div className="admin-bulk-actions">
            <label>Discount for selected products (%) <input type="number" min={0} max={99} value={bulkDiscount} onChange={(e) => setBulkDiscount(Number(e.target.value))} /></label>{" "}
            <button className="button outline" disabled={busy || !selectedIds.length || bulkDiscount < 0 || bulkDiscount > 99} onClick={() => void applyBulkDiscount()}>Apply to {selectedIds.length} selected</button>
          </div>
          {products.isPending ? (
            <p>Loading products…</p>
          ) : (
            <div className="table-wrap">
              <table className="admin-products-table">
                <thead>
                  <tr>
                    <th><label className="admin-checkbox-label"><input type="checkbox" aria-label="Select all visible products" checked={!!products.data?.filter((p) => showArchived || !p.archived).length && products.data.filter((p) => showArchived || !p.archived).every((p) => selectedIds.includes(p.id))} onChange={(e) => setSelectedIds(e.target.checked ? products.data?.filter((p) => showArchived || !p.archived).map((p) => p.id) || [] : [])} /> Select all</label></th>
                    <th>Product</th>
                    <th>Price</th>
                    <th>Sold</th>
                    <th>Visibility</th>
                    <th>Actions</th>
                    <th>Photo</th>
                  </tr>
                </thead>
                <tbody>
                  {products.data?.filter((p) => showArchived || !p.archived).map((p) => (
                    <tr key={p.id}>
                      <td className="admin-product-select"><label className="admin-checkbox-label"><input type="checkbox" aria-label={`Select ${p.title}`} checked={selectedIds.includes(p.id)} onChange={(e) => setSelectedIds(e.target.checked ? [...selectedIds, p.id] : selectedIds.filter((id) => id !== p.id))} /> Select for discount</label></td>
                      <td className="admin-product-name">
                        <button type="button" className="admin-product-title" onClick={() => openProductEditor(p)}>{p.title}</button>
                        <br />
                        {tieLabel(p.sku)}
                      </td>
                      <td className="admin-product-price">{p.discountPercent > 0 ? <><del>{money(p.price)}</del> {money(salePrice(p))} ({p.discountPercent}% off)</> : money(p.price)}</td>
                      <td className="admin-product-sold"><label className="admin-checkbox-label"><input type="checkbox" aria-label={`Mark ${p.title} sold`} checked={p.stock === 0} disabled={busy} onChange={(e) => void mutate(`/admin/products/${p.id}`, "PATCH", { stock: e.target.checked ? 0 : 1 })} /> Sold</label></td>
                      <td className="admin-product-visibility">
                        {p.archived
                          ? "Archived"
                          : p.stock
                            ? "Available"
                            : "Sold"}
                        {p.featured ? " · Featured" : ""}
                      </td>
                      <td className="admin-product-actions">
                        <button
                          className="button admin-edit-product"
                          onClick={() => openProductEditor(p)}
                        >
                          Edit product
                        </button>{" "}
                        ·{" "}
                        <button
                          className="text-link"
                          disabled={busy}
                          onClick={() =>
                            void mutate(`/admin/products/${p.id}`, "PATCH", {
                              archived: !p.archived,
                            })
                          }
                        >
                          {p.archived ? "Restore" : "Archive"}
                        </button>{" "}
                        ·{" "}
                        <button
                          className="text-link"
                          disabled={busy}
                          onClick={() => void removeProduct(p)}
                        >
                          Delete
                        </button>
                      </td>
                      <td className="admin-product-preview">
                        <button type="button" className="admin-product-photo" onClick={() => openProductEditor(p)} aria-label={`Edit ${p.title}`}><img src={p.images[0]?.url || "/images/photo-unavailable.svg"} alt="" onError={(event) => { event.currentTarget.src = "/images/photo-unavailable.svg"; }} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="admin-section-header">
            <h2>Categories</h2>
          </div>
          <p className="subtle">
            {categories.data?.map((c) => c.name).join(" · ")}
          </p>
          <form
            className="form-row"
            style={{ maxWidth: 500, marginTop: 15 }}
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const name = String(new FormData(form).get("name"));
              if (
                await mutate("/admin/categories", "POST", {
                  name,
                  slug: name
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/^-|-$/g, ""),
                })
              )
                form.reset();
            }}
          >
            <input
              aria-label="New category name"
              name="name"
              required
              minLength={2}
              placeholder="New category name"
            />
            <button className="button outline" disabled={busy}>
              Add category
            </button>
          </form>
        </>
      )}
      {tab === "Orders" && (
        <>
          <div className="admin-section-header"><div><h2>Orders</h2><p className="subtle">Manage fulfillment and keep a downloadable record of every order.</p></div></div>
          <div className="admin-order-tools">
            <div className="admin-order-views" role="group" aria-label="Order view">
              {(["active", "archived", "all"] as const).map((view) => <button type="button" key={view} className={orderView === view ? "active" : ""} onClick={() => setOrderView(view)}>{view === "active" ? "Open list" : view === "archived" ? "Archived" : "All orders"}</button>)}
            </div>
            <button type="button" className="button outline" disabled={busy} onClick={() => void downloadOrders()}>Download CSV</button>
            {orderView !== "archived" && <button type="button" className="button outline" disabled={busy || !orders.data?.some((o) => o.status === "cancelled" && !o.archivedAt)} onClick={() => void archiveCancelledOrders()}>Archive cancelled</button>}
          </div>
          {orders.isPending ? (
            <p>Loading orders…</p>
          ) : orders.data?.length ? (
            orders.data.map((o) => (
              <AdminOrder
                key={o.id}
                order={o}
                busy={busy}
                archive={async (archived) => { await mutate(`/admin/orders/${o.id}/archive`, "PATCH", { archived }); }}
                markPaid={async () => { await mutate(`/admin/orders/${o.id}/payment`, "PATCH"); }}
                update={async (status, trackingNumber, carrier) => {
                  await mutate(`/admin/orders/${o.id}/status`, "PATCH", {
                    status,
                    trackingNumber,
                    carrier,
                  });
                }}
              />
            ))
          ) : (
            <p>No orders in this view.</p>
          )}
        </>
      )}
      {tab === "Inventory" && (
        <>
          <div className="admin-section-header">
            <h2>Inventory history</h2>
          </div>
          {inventory.isPending ? (
            <p>Loading inventory…</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Change</th>
                    <th>Current stock</th>
                    <th>Reason</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {inventory.data?.map((m) => (
                    <tr key={m.id}>
                      <td>
                        {m.product.title}
                        <br />
                        <small>{tieLabel(m.product.sku)}</small>
                      </td>
                      <td>
                        {m.delta > 0 ? "+" : ""}
                        {m.delta}
                      </td>
                      <td>
                        {m.product.stock}
                        {m.product.stock === 1
                          ? " · One left"
                          : m.product.stock === 0
                            ? " · Sold out"
                            : ""}
                      </td>
                      <td>{m.reason}</td>
                      <td>{new Date(m.createdAt).toLocaleString("en-PK")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
      {tab === "Customers" && (
        <>
          <h2 style={{ marginBottom: 20 }}>People behind the stories</h2>
          {customers.isPending ? (
            <p>Loading customers…</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Contact</th>
                    <th>City</th>
                    <th>Order history</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.data?.map((c) => (
                    <tr key={c.id}>
                      <td>{c.name}</td>
                      <td>
                        {c.email}
                        <br />
                        {c.phone}
                      </td>
                      <td>{c.city}</td>
                      <td>
                        {c.orders.map((o) => (
                          <div key={o.id}>
                            {o.number} · {money(o.total)} · {o.status}
                          </div>
                        ))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
      {tab === "Messages" && (
        <>
          <h2 style={{ marginBottom: 20 }}>A little hello</h2>
          {messages.isPending ? (
            <p>Loading messages…</p>
          ) : messages.data?.length ? (
            messages.data.map((m) => (
              <article className="admin-order" key={m.id}>
                <h3>{m.name}</h3>
                <p>
                  {m.email} ·{" "}
                  {new Date(m.createdAt).toLocaleDateString("en-PK")}
                </p>
                <p style={{ whiteSpace: "pre-wrap" }}>{m.message}</p>
              </article>
            ))
          ) : (
            <p>No messages yet.</p>
          )}
        </>
      )}
      {tab === "Reviews" && <AdminReviews csrf={session.data?.csrfToken || ""} />}
      {tab === "Blog" && (
        <section className="editorial-admin">
          <h2>Blog articles</h2>
          <p>Drafts stay hidden until you publish them.</p>
          <form className="form-stack" key={editingBlog?.id || "new"} onSubmit={async (e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            const title = String(form.get("title") || "");
            const slug = String(form.get("slug") || title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
            const ok = await mutate(editingBlog ? `/admin/blog/${editingBlog.id}` : "/admin/blog", editingBlog ? "PATCH" : "POST", { title, slug, summary: form.get("summary"), body: form.get("body"), coverUrl: form.get("coverUrl"), published: form.get("published") === "on" });
            if (ok) { e.currentTarget.reset(); setEditingBlog(null); }
          }}>
            <label>Title<input name="title" required minLength={3} defaultValue={editingBlog?.title} /></label>
            <label>URL slug (optional)<input name="slug" pattern="[a-z0-9-]+" defaultValue={editingBlog?.slug} /></label>
            <label>Summary<textarea name="summary" required minLength={20} maxLength={400} defaultValue={editingBlog?.summary} /></label>
            <label>Article text<textarea name="body" required minLength={80} rows={12} defaultValue={editingBlog?.body} /></label>
            <label>Cloudinary cover URL (optional)<input name="coverUrl" type="url" defaultValue={editingBlog?.coverUrl} /></label>
            <label className="check-label"><input name="published" type="checkbox" defaultChecked={!!editingBlog?.published} /> Publish now</label>
            <button className="button" disabled={busy}>{editingBlog ? "Update article" : "Save article"}</button>
            {editingBlog && <button type="button" onClick={() => setEditingBlog(null)}>Cancel editing</button>}
          </form>
          {blog.data?.map((p) => <article key={p.id} className="editorial-admin-item"><h3>{p.title}</h3><p>/{p.slug} · {p.published ? "Published" : "Draft"}</p><button type="button" onClick={() => setEditingBlog(p)}>Edit</button> <button disabled={busy} onClick={() => void mutate(`/admin/blog/${p.id}`, "PATCH", { ...p, published: !p.published })}>{p.published ? "Unpublish" : "Publish"}</button></article>)}
        </section>
      )}
      {tab === "Settings" && settings.isPending && <p>Loading store settings…</p>}
      {tab === "Settings" && settings.data && (
        <AdminSettings initial={settings.data} email={emailStatus.data} busy={busy} save={(values) => mutate("/admin/settings", "PATCH", values)} testEmail={async () => {
          setBusy(true);
          setError("");
          try {
            const result = await api<{ to: string }>("/admin/email/test", { method: "POST", headers });
            notify(`Test email sent to ${result.to}.`);
          } catch (e) { setError((e as Error).message); }
          finally { setBusy(false); }
        }} />
      )}
      <Modal
        open={!!editor}
        onClose={() => {
          if (!busy) setEditor(null);
        }}
        label={editId ? "edit product" : "add product"}
        className="product-editor"
      >
        {editor && (
          <ProductEditor
            key={editId || "new"}
            initial={editor}
            nextTieNumber={nextNumber.data?.nextTieNumber}
            saveError={error}
            categories={categories.data || []}
            csrf={headers}
            busy={busy}
            onSave={async (data) => {
              if (
                await mutate(
                  editId ? `/admin/products/${editId}` : "/admin/products",
                  editId ? "PATCH" : "POST",
                  data,
                )
              )
                setEditor(null);
            }}
          />
        )}
      </Modal>
    </section>
  );
}
function AdminSettings({ initial, email, busy, save, testEmail }: {
  initial: Settings;
  email?: EmailStatus;
  busy: boolean;
  save: (values: Partial<Settings>) => Promise<boolean>;
  testEmail: () => Promise<void>;
}) {
  return <div className="admin-settings-page">
    <div className="admin-section-header"><div><h2>Store settings</h2><p className="subtle">Contact details, checkout options and email delivery.</p></div></div>
    <form className="form-stack admin-settings" key={JSON.stringify(initial)} onSubmit={async (event) => {
      event.preventDefault();
      const values = new FormData(event.currentTarget);
      await save({
        name: String(values.get("name") || ""),
        email: String(values.get("email") || ""),
        phone: String(values.get("phone") || ""),
        instagram: String(values.get("instagram") || ""),
        announcement: String(values.get("announcement") || ""),
        shipping: Math.round(Number(values.get("shipping")) * 100),
        giftWrapPrice: Math.round(Number(values.get("giftWrapPrice")) * 100),
        codEnabled: values.get("codEnabled") === "on",
      });
    }}>
      <section className="admin-settings-card"><h3>Store identity</h3><p>These details appear in customer facing pages and contact information.</p>
        <div className="admin-settings-grid">
          <label>Store name<input name="name" required maxLength={100} defaultValue={initial.name} /></label>
          <label>Contact email<input name="email" type="email" defaultValue={initial.email} /></label>
          <label>Contact phone<input name="phone" type="tel" defaultValue={initial.phone} /></label>
          <label>Instagram profile<input name="instagram" type="url" defaultValue={initial.instagram} /></label>
        </div>
        <label>Store announcement<input name="announcement" maxLength={200} defaultValue={initial.announcement} /></label>
      </section>
      <section className="admin-settings-card"><h3>Checkout and delivery</h3><p>Shown to customers before they place an order.</p>
        <div className="admin-settings-grid"><label>Flat shipping charge (PKR)<input name="shipping" type="number" min={0} max={10000} step={1} required defaultValue={initial.shipping / 100} /></label><label>Gift packaging (PKR)<input name="giftWrapPrice" type="number" min={0} max={10000} step={1} required defaultValue={initial.giftWrapPrice / 100} /></label></div>
        <label className="check-label"><input type="checkbox" name="codEnabled" defaultChecked={initial.codEnabled} /> Cash on delivery available</label>
        <p className="subtle">Bank transfer or wallet after order is also available. Share payment details privately and mark the payment received before shipping.</p>
      </section>
      <div className="admin-settings-save"><button className="button" disabled={busy}><Save size={17} /> {busy ? "Saving…" : "Save store settings"}</button></div>
    </form>
    <section className="admin-settings-card admin-settings-email"><h3>Transactional email</h3><p>Order confirmations, status updates and contact notifications.</p>
      <dl><div><dt>Provider</dt><dd>{email?.provider || "Checking…"}</dd></div><div><dt>Status</dt><dd>{email?.configured ? "Ready to test" : "Setup needed"}</dd></div><div><dt>Sender</dt><dd>{email?.sender || "Not set"}</dd></div><div><dt>Store inbox</dt><dd>{email?.recipient || "Not set"}</dd></div></dl>
      <p className="subtle">Production uses HTTPS email delivery. Set RESEND_API_KEY, EMAIL_FROM and STORE_NOTIFICATION_EMAIL as private Cloudflare Worker secrets. Local Node development can use SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD and SMTP_FROM.</p>
      <button type="button" className="button outline" disabled={busy || !email?.configured} onClick={() => void testEmail()}>Send test to store inbox</button>
    </section>
  </div>;
}
function OrderTable({ orders }: { orders: Order[] }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Order</th>
            <th>Customer</th>
            <th>Ties</th>
            <th>Total</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id}>
              <td>{o.number}</td>
              <td>{o.address.name}</td>
              <td>{o.items.map((item) => `${tieLabel(item.sku)} · ${item.title}`).join("; ")}</td>
              <td>{money(o.total)}</td>
              <td>
                <span className="status-badge">{o.status}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!orders.length && <p style={{ padding: "20px 0" }}>No orders yet.</p>}
    </div>
  );
}
function AdminOrder({
  order: o,
  busy,
  update,
  markPaid,
  archive,
}: {
  order: Order;
  busy: boolean;
  markPaid: () => Promise<void>;
  archive: (archived: boolean) => Promise<void>;
  update: (
    status: string,
    tracking?: string,
    carrier?: string,
  ) => Promise<void>;
}) {
  const [tracking, setTracking] = useState(o.shipment?.trackingNumber || "");
  const [carrier, setCarrier] = useState(o.shipment?.carrier || "");
  const next: Record<string, string> = {
    pending: "confirmed",
    confirmed: "packed",
    packed: "shipped",
    shipped: "delivered",
  };
  return (
    <article className="admin-order">
      <header>
        <h3>{o.number}</h3>
        <span className="status-badge">{o.status}</span>
        <strong>{money(o.total)}</strong>
      </header>
      <p>
        <strong>{o.address.name}</strong> · {o.address.email} ·{" "}
        {o.address.phone}
      </p>
      <p>
        {o.address.line1}, {o.address.city}, {o.address.state}{" "}
        {o.address.postalCode}
      </p>
      <p>{o.items.map((i) => `${tieLabel(i.sku)} · ${i.title} × ${i.quantity}`).join(" · ")}</p>
      <p>Subtotal {money(o.subtotal)} · Delivery {money(o.shipping)}{o.giftWrap > 0 ? ` · Gift packaging ${money(o.giftWrap)}` : ""} · Total {money(o.total)}</p>
      {o.note && <p>Note: {o.note}</p>}
      <p>{o.payment?.method === "manual_online" ? "Online bank transfer or wallet" : "Cash on delivery"} · {o.payment?.status}</p>
      {o.status === "packed" && (
        <div className="form-row">
          <input
            aria-label="Courier name"
            placeholder="Courier name"
            value={carrier}
            onChange={(e) => setCarrier(e.target.value)}
          />
          <input
            aria-label="Tracking number"
            placeholder="Tracking number (required)"
            value={tracking}
            onChange={(e) => setTracking(e.target.value)}
          />
        </div>
      )}
      {o.shipment?.trackingNumber && (
        <p>
          Tracking: {o.shipment.carrier} {o.shipment.trackingNumber}
        </p>
      )}
      <div className="admin-order-actions">
        {(["cancelled", "delivered"].includes(o.status) || o.archivedAt) && <button type="button" className="button outline" disabled={busy} onClick={() => void archive(!o.archivedAt)}>{o.archivedAt ? "Restore to open list" : "Archive from open list"}</button>}
        {o.payment?.method === "manual_online" && o.payment.status === "pending" && o.status !== "cancelled" && (
          <button className="button outline" disabled={busy} onClick={() => void markPaid()}>Mark online payment received</button>
        )}
        {next[o.status] && (
          <button
            className="button"
            disabled={busy || (o.status === "packed" && !tracking.trim())}
            onClick={() =>
              void update(
                next[o.status],
                tracking || undefined,
                carrier || undefined,
              )
            }
          >
            Mark {next[o.status]}
          </button>
        )}
        {["pending", "confirmed", "packed"].includes(o.status) && (
          <button
            className="button outline"
            disabled={busy}
            onClick={() => {
              if (window.confirm("Cancel this order and restore its stock?"))
                void update("cancelled");
            }}
          >
            Cancel & restore stock
          </button>
        )}
      </div>
    </article>
  );
}
function ProductEditor({
  initial,
  nextTieNumber,
  categories,
  csrf,
  busy,
  onSave,
  saveError,
}: {
  saveError: string;
  initial: Editable;
  nextTieNumber?: number;
  categories: Category[];
  csrf: Record<string, string>;
  busy: boolean;
  onSave: (data: Editable) => Promise<void>;
}) {
  const [urls, setUrls] = useState(initial.imageUrls);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  return (
    <>
      <h2>{initial.title ? "Edit this find" : "Add a product"}</h2>
      <form
        className="form-stack"
        onSubmit={async (e) => {
          e.preventDefault();
          setError("");
          if (!urls.length) {
            setError("Upload at least one product image.");
            return;
          }
          const f = new FormData(e.currentTarget);
          const data = {
            ...emptyProduct,
            ...Object.fromEntries(f),
            price: Math.round(Number(f.get("price")) * 100),
            stock: f.get("sold") === "on" ? 0 : Number(f.get("stock")),
            discountPercent: Number(f.get("discountPercent")),
            length: Number(f.get("length")),
            width: Number(f.get("width")),
            material: String(f.get("material") || "") || null,
            era: String(f.get("era") || "") || null,
            featured: f.get("featured") === "on",
            archived: initial.archived,
            imageUrls: urls,
          } as Editable;
          await onSave(data);
        }}
      >
        <div className="form-row">
          <label>
            Product title
            <input
              name="title"
              required
              minLength={2}
              defaultValue={initial.title}
            />
          </label>
          <label>
            URL slug
            <input
              name="slug"
              required
              pattern="[a-z0-9-]+"
              placeholder="forest-club-tie"
              defaultValue={initial.slug}
            />
          </label>
        </div>
        <div className="form-row">
          <div className="admin-tie-number-preview"><strong>{initial.sku ? tieLabel(initial.sku) : nextTieNumber ? `Tie ${nextTieNumber}` : "Next tie number loading…"}</strong><small>{initial.sku ? "Internal tie number" : "Assigned automatically when saved"}</small></div>
          <label>
            Category
            <select name="category" defaultValue={initial.category}>
              {categories.map((c) => (
                <option key={c.id}>{c.name}</option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Description
          <textarea
            name="description"
            required
            minLength={10}
            defaultValue={initial.description}
          />
        </label>
        <div className="form-row">
          <label>
            Price (PKR)
            <input
              name="price"
              required
              type="number"
              min={1}
              step={1}
              defaultValue={initial.price / 100}
            />
          </label>
          <label>Sale discount (%)<input name="discountPercent" type="number" min={0} max={99} step={1} defaultValue={initial.discountPercent} /></label>
          <label>
            Available quantity
            <input
              name="stock"
              required
              type="number"
              min={0}
              max={10000}
              defaultValue={initial.stock}
            />
          </label>
        </div>
        <label><input type="checkbox" name="sold" defaultChecked={initial.stock === 0} onChange={(event) => { const stock = event.currentTarget.form?.elements.namedItem("stock") as HTMLInputElement | null; if (stock) stock.value = event.currentTarget.checked ? "0" : stock.value === "0" ? "1" : stock.value; }} /> Mark as sold (prevents checkout)</label>
        <div className="form-row">
          <label>
            Pattern
            <select name="pattern" defaultValue={initial.pattern}>
              {[
                "Striped",
                "Paisley",
                "Geometric",
                "Floral",
                "Solid",
                "Novelty",
              ].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label>
            Color
            <select name="color" defaultValue={initial.color}>
              {[
                "Green",
                "Red",
                "Blue",
                "Yellow",
                "Brown",
                "Multicolor",
                "Black",
                "Pink",
              ].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Condition
          <select name="condition" defaultValue={initial.condition}>
            {["Excellent", "Good", "Worn (character)"].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <label>
          Condition description
          <input
            name="conditionNote"
            required
            defaultValue={initial.conditionNote}
          />
        </label>
        <label>
          Visible flaws
          <input name="flaws" required defaultValue={initial.flaws} />
        </label>
        <div className="form-row">
          <label>
            Length (cm)
            <input
              name="length"
              type="number"
              step="0.1"
              min="0.1"
              required
              defaultValue={initial.length}
            />
          </label>
          <label>
            Width (cm)
            <input
              name="width"
              type="number"
              step="0.1"
              min="0.1"
              required
              defaultValue={initial.width}
            />
          </label>
        </div>
        <div className="form-row">
          <label>
            Verified material (leave blank if unknown)
            <input name="material" defaultValue={initial.material || ""} />
          </label>
          <label>
            Verified era (leave blank if unknown)
            <input name="era" defaultValue={initial.era || ""} />
          </label>
        </div>
        <label className="check-label">
          <input
            name="featured"
            type="checkbox"
            defaultChecked={initial.featured}
          />
          Feature on the homepage
        </label>
        <div>
          <h3>Product photographs</h3>
          <div className="editor-images">
            {urls.map((url, i) => (
              <div key={url}>
                <img src={url} alt={`Product image ${i + 1}`} />
                <button
                  type="button"
                  aria-label={`Remove image ${i + 1}`}
                  onClick={() => setUrls(urls.filter((_, n) => n !== i))}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
          <label>
            <Upload size={18} />
            {uploading ? "Uploading…" : "Add JPEG, PNG or WebP (max 5 MB)"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={uploading || urls.length >= 8}
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const form = new FormData();
                form.append("image", file);
                setUploading(true);
                setError("");
                try {
                  const result = await api<{ url: string }>("/admin/uploads", {
                    method: "POST",
                    headers: csrf,
                    body: form,
                  });
                  setUrls((prev) => [...prev, result.url]);
                } catch (e) {
                  setError((e as Error).message);
                } finally {
                  setUploading(false);
                  e.target.value = "";
                }
              }}
            />
          </label>
        </div>
        {(error || saveError) && <ErrorBox message={error || saveError} />}
        <button className="button full" disabled={busy || uploading}>
          <Save size={17} />
          {busy ? "Saving…" : "Save product"}
        </button>
      </form>
    </>
  );
}
