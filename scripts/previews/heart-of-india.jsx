import "./shared";
import { createRoot } from "react-dom/client";
import { useState } from "react";
import { Route } from "./navigation";
import Home from "@/app/page";
import About from "@/app/about/page";
import Menu from "@/app/menu/page";
import Privacy from "@/app/privacy/page";
import Policy from "@/app/ordering-policy/page";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { MobileCartBar } from "@/components/mobile-cart-bar";
import { CartProvider } from "@/components/cart-provider";
import { CartDrawer } from "@/components/cart-drawer";
import { CartPageClient } from "@/components/cart-page-client";
import { CheckoutClient } from "@/components/checkout-client";
import { OrderStatusClient } from "@/components/order-status-client";
import { OperatorDashboard } from "@/components/operator-dashboard";
import { categories, menuItems, restaurant } from "@/lib/menu";
import { calculateUnitPrice, validateSelections } from "@/lib/cart";
import "@/app/globals.css";
import "./restaurant.css";

const storage = new Map();
window.previewStorage = {
  setItem: (k, v) => storage.set(k, v),
  getItem: (k) => storage.get(k) ?? null,
  removeItem: (k) => storage.delete(k),
};
const catalogue = menuItems.map((item) => ({
  ...item,
  availability: "available",
}));
const orders = [];

function quote(request) {
  const lines = request.map(({ lineId, itemId, selections, quantity }) => {
    const item = catalogue.find((d) => d.id === itemId);
    if (
      !item ||
      !validateSelections(item, selections) ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 20
    )
      throw Error("Review the cart and try again.");
    const lineTotalCents = calculateUnitPrice(item, selections) * quantity;
    return {
      lineId,
      itemId,
      quantity,
      name: item.name,
      lineTotalCents,
      selections: item.optionGroups.flatMap((group) => {
        const option = group.options.find((o) => o.id === selections[group.id]);
        return option
          ? [
              {
                groupId: group.id,
                groupLabel: group.label,
                optionName: option.name,
              },
            ]
          : [];
      }),
    };
  });
  const subtotalCents = lines.reduce((n, l) => n + l.lineTotalCents, 0);
  const taxCents = lines.reduce(
    (n, l) => n + Math.round((l.lineTotalCents * 13) / 100),
    0,
  );
  return {
    lines,
    subtotalCents,
    taxCents,
    totalCents: subtotalCents + taxCents,
    feeCents: 0,
    taxBreakdown: [{ label: "HST", amountCents: taxCents }],
    pickupAddress: restaurant.address,
    orderable: true,
    blockers: [],
    quoteToken: JSON.stringify(request),
  };
}

// Only these local operations are supported. CSP also forbids network requests.
window.fetch = async (path, { body, method } = {}) => {
  const data = body ? JSON.parse(body) : {};
  if (path === "/api/quote") return Response.json(quote(data.lines));
  if (path === "/api/orders" && method === "POST") {
    let order = orders.find((o) => o.attemptId === data.attemptId);
    if (!order) {
      const priced = quote(data.lines);
      if (data.acceptedQuoteToken !== priced.quoteToken)
        return Response.json({ quote: priced }, { status: 409 });
      const stamp = new Date().toISOString();
      order = {
        ...priced,
        id: crypto.randomUUID(),
        attemptId: data.attemptId,
        orderNumber: "DEMO-" + (101 + orders.length),
        createdAt: stamp,
        updatedAt: stamp,
        customerName: data.customer.name,
        customerEmail: data.customer.email,
        customerPhone: data.customer.phone,
        customerNotes: data.customer.notes,
        cartSnapshot: data.lines,
        fulfillmentStatus: "new",
        paymentStatus: "unpaid",
        statusHistory: [],
      };
      orders.unshift(order);
    }
    return Response.json({ statusUrl: "/order/" + order.id });
  }
  if (path === "/api/operator/orders") return Response.json({ orders });
  const order = orders.find(
    (o) =>
      path === "/api/orders/" + o.id || path === "/api/operator/orders/" + o.id,
  );
  if (!order)
    return Response.json({ error: "Unknown demo order" }, { status: 404 });
  if (method === "PATCH") {
    const at = new Date().toISOString();
    order.statusHistory.push({
      at,
      actor: "Demo kitchen",
      reason: data.reason,
      fulfillmentFrom: order.fulfillmentStatus,
      fulfillmentTo: data.fulfillmentStatus ?? order.fulfillmentStatus,
      paymentFrom: order.paymentStatus,
      paymentTo: data.paymentStatus ?? order.paymentStatus,
    });
    order.updatedAt = at;
    order.fulfillmentStatus = data.fulfillmentStatus ?? order.fulfillmentStatus;
    order.paymentStatus = data.paymentStatus ?? order.paymentStatus;
  }
  return Response.json({ order });
};

const pages = {
  "/": Home,
  "/menu": Menu,
  "/about": About,
  "/privacy": Privacy,
  "/ordering-policy": Policy,
  "/cart": CartPageClient,
  "/checkout": CheckoutClient,
};
const settings = { ...restaurant, orderingEnabled: true };
const menu = { categories, items: catalogue };

function Store() {
  const [route, setRoute] = useState("/");
  function go(path) {
    if (path !== "/menu") window.menuQuery = "";
    setRoute(path);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  window.navigate = go;
  const orderId = route.startsWith("/order/") ? route.split("/")[2] : null;
  const Page = pages[route] ?? Home;
  return (
    <Route.Provider value={route}>
      <SiteHeader {...restaurant} />
      {orders.length > 0 && (
        <nav className="orderLinks" aria-label="Local orders">
          <span>Sample orders only</span>
          <button
            aria-pressed={!!orderId}
            onClick={() => go("/order/" + orders[0].id)}
          >
            Track
          </button>
          <button
            aria-pressed={route === "/operator"}
            onClick={() => go("/operator")}
          >
            Kitchen
          </button>
        </nav>
      )}
      {route === "/operator" ? (
        <OperatorDashboard
          initialOrders={orders}
          initialIssues={[]}
          initialNotificationJobs={[]}
          initialConflictCount={0}
          operatorEmail="Demo kitchen"
        />
      ) : orderId ? (
        <OrderStatusClient orderId={orderId} />
      ) : (
        <Page settings={settings} catalogue={menu} />
      )}
      <SiteFooter {...restaurant} />
      <CartDrawer />
      <MobileCartBar />
    </Route.Provider>
  );
}
createRoot(document.getElementById("app")).render(
  <CartProvider catalogue={catalogue}>
    <Store />
  </CartProvider>,
);
