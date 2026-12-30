"use client";

import React, { useEffect, useState } from "react";
import { formatInr } from "@/lib/format";

type Data = {
  accounts: { email: string; name: string; createdAt: string }[];
  views: { productId: string; productName: string; email: string; visitor: string; at: string }[];
  orders: {
    orderNumber: string;
    name: string;
    email: string;
    total: number;
    paid: boolean;
    at: string;
    items: { name: string; quantity: number }[];
  }[];
  warnings: string[];
};

const zone = { timeZone: "Asia/Kolkata" } as const;
const dayKey = (at: string | number) => new Date(at).toLocaleDateString("en-CA", zone);
const when = (at: string) =>
  new Date(at).toLocaleString("en-IN", { ...zone, day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

const card = "rounded-2xl border border-white/10 bg-[#141419] p-5";

function Table({ title, head, rows }: { title: string; head: string[]; rows: (string | number)[][] }) {
  return (
    <div className={card}>
      <h3 className="mb-3 text-sm font-semibold text-white">{title}</h3>
      {rows.length === 0 ? (
        <p className="text-xs text-zinc-500">Nothing yet.</p>
      ) : (
        <div className="max-h-80 overflow-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-zinc-500">
              <tr>{head.map((h) => <th key={h} className="py-1.5 pr-3 font-medium">{h}</th>)}</tr>
            </thead>
            <tbody className="text-zinc-300">
              {rows.map((row, i) => (
                <tr key={i} className="border-t border-white/5">
                  {row.map((cell, n) => <td key={n} className="py-2 pr-3">{cell}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function AnalyticsPanel() {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [range, setRange] = useState(30);

  const load = () => {
    setError("");
    fetch("/api/admin/analytics")
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error);
        setData(json);
      })
      .catch((err) => setError(err.message || "Could not load analytics."));
  };
  useEffect(load, []);

  if (error) return <p className={`${card} text-sm text-red-300`}>{error}</p>;
  if (!data) return <p className="text-sm text-zinc-400">Loading analytics...</p>;

  const days = Array.from({ length: range }, (_, i) => dayKey(Date.now() - (range - 1 - i) * 86_400_000));
  const inRange = (at: string) => dayKey(at) >= days[0];
  const orders = data.orders.filter((o) => inRange(o.at));
  const paid = orders.filter((o) => o.paid);
  const views = data.views.filter((v) => inRange(v.at));
  const accounts = data.accounts.filter((a) => inRange(a.createdAt));
  const revenue = paid.reduce((sum, o) => sum + o.total, 0);

  const stats = [
    ["Revenue (paid)", formatInr(revenue)],
    ["Orders", orders.length],
    ["Paid orders", paid.length],
    ["Average order", formatInr(paid.length ? Math.round(revenue / paid.length) : 0)],
    ["New accounts", accounts.length],
    ["Product views", views.length],
    ["Visitors viewing products", new Set(views.map((v) => v.visitor)).size],
  ];

  const perDay = days.map((day) => ({
    day,
    orders: orders.filter((o) => dayKey(o.at) === day).length,
    views: views.filter((v) => dayKey(v.at) === day).length,
  }));

  const products = new Map<string, { views: number; sold: number }>();
  const product = (name: string) => {
    if (!products.has(name)) products.set(name, { views: 0, sold: 0 });
    return products.get(name)!;
  };
  views.forEach((v) => (product(v.productName).views += 1));
  paid.forEach((o) => o.items.forEach((i) => (product(i.name).sold += i.quantity)));

  const nameOf = (email: string) =>
    data.accounts.find((a) => a.email === email)?.name || email || "Guest";

  const customers = data.accounts
    .slice()
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((a) => {
      const theirs = data.orders.filter((o) => o.email === a.email);
      const spent = theirs.filter((o) => o.paid).reduce((sum, o) => sum + o.total, 0);
      const viewed = Array.from(new Set(data.views.filter((v) => v.email === a.email).map((v) => v.productName)));
      return [a.name || "-", a.email, when(a.createdAt), theirs.length, formatInr(spent), viewed.slice(0, 3).join(", ") || "-"];
    });

  return (
    <div className="mt-6 space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        {[1, 7, 30].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setRange(n)}
            className={`rounded-full px-4 py-1.5 text-xs ${range === n ? "bg-[#FF6B1A] text-black" : "border border-white/15 text-zinc-300"}`}
          >
            {n === 1 ? "Today" : `${n} days`}
          </button>
        ))}
        <button type="button" onClick={load} className="ml-auto rounded-full border border-white/15 px-4 py-1.5 text-xs text-zinc-300">
          Refresh
        </button>
      </div>

      {data.warnings.map((w) => (
        <p key={w} className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">{w}</p>
      ))}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className={card}>
            <p className="text-xs text-zinc-500">{label}</p>
            <p className="mt-1 text-2xl font-bold text-white">{value}</p>
          </div>
        ))}
      </div>

      {range > 1 && (
        <div className="grid gap-3 lg:grid-cols-2">
          {(["orders", "views"] as const).map((key) => {
            const max = Math.max(1, ...perDay.map((d) => d[key]));
            return (
              <div key={key} className={card}>
                <h3 className="mb-3 text-sm font-semibold text-white">
                  {key === "orders" ? "Orders per day" : "Product views per day"}
                </h3>
                <div className="flex h-28 items-end gap-1">
                  {perDay.map((d) => (
                    <div key={d.day} title={`${d.day}: ${d[key]}`} className="flex-1 rounded-t bg-[#FF6B1A]" style={{ height: `${Math.max(2, (d[key] / max) * 100)}%`, opacity: d[key] ? 1 : 0.2 }} />
                  ))}
                </div>
                <div className="mt-2 flex justify-between text-[10px] text-zinc-500">
                  <span>{days[0]}</span><span>Peak: {Math.max(0, ...perDay.map((d) => d[key]))}</span><span>Today</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="grid gap-3 lg:grid-cols-2">
        <Table
          title="Products: views and units sold"
          head={["Product", "Views", "Sold"]}
          rows={Array.from(products).sort((a, b) => b[1].views - a[1].views).map(([name, p]) => [name, p.views, p.sold])}
        />
        <Table
          title="Who viewed what (latest)"
          head={["Customer", "Product", "When"]}
          rows={views.slice(0, 100).map((v) => [v.email ? nameOf(v.email) : "Guest", v.productName, when(v.at)])}
        />
      </div>

      <Table
        title="Latest orders"
        head={["Order", "Customer", "Items", "Total", "Payment", "When"]}
        rows={orders.slice(0, 50).map((o) => [o.orderNumber, o.name, o.items.map((i) => `${i.name} x ${i.quantity}`).join(", "), formatInr(o.total), o.paid ? "Paid" : "Not paid", when(o.at)])}
      />
      <Table
        title={`Customer accounts (${data.accounts.length})`}
        head={["Name", "Email", "Joined", "Orders", "Spent", "Recently viewed"]}
        rows={customers}
      />
    </div>
  );
}
