import "./shared";
import { createRoot } from "react-dom/client";
import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import { CartProvider, useCart } from "@/components/cart-provider";
import { CartDrawer } from "@/components/cart-drawer";
import { CartPageClient } from "@/components/cart-page-client";
import { MenuClient } from "@/components/menu-client";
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

function Store() {
  const [route, setRoute] = useState("/menu");
  const cart = useCart();
  function go(path) {
    setRoute(path);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  window.navigate = go;
  const orderId = route.startsWith("/order/") ? route.split("/")[2] : null;
  return (
    <>
      <header className="site-header">
        <div className="tricolour-strip" aria-hidden>
          <span />
          <span />
          <span />
        </div>
        <div className="container previewHead">
          <button className="brand-copy" onClick={() => go("/menu")}>
            <strong>Heart of India</strong>
          </button>
          <button aria-pressed={route === "/menu"} onClick={() => go("/menu")}>
            Menu
          </button>
          {orders.length > 0 && (
            <button
              aria-pressed={!!orderId}
              onClick={() => go("/order/" + orders[0].id)}
            >
              Track
            </button>
          )}
          <button
            aria-pressed={route === "/operator"}
            onClick={() => go("/operator")}
          >
            Kitchen
          </button>
          <button
            id="site-cart-trigger"
            aria-label={"Cart, " + cart.itemCount + " items"}
            onClick={() => cart.openCart("site-cart-trigger")}
          >
            <ShoppingBag size={17} />
            {cart.itemCount}
          </button>
        </div>
      </header>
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
      ) : route === "/checkout" ? (
        <CheckoutClient />
      ) : route === "/cart" ? (
        <CartPageClient />
      ) : (
        <MenuClient categories={categories} menuItems={catalogue} />
      )}
      <CartDrawer />
    </>
  );
}
createRoot(document.getElementById("app")).render(
  <CartProvider catalogue={catalogue}>
    <Store />
  </CartProvider>,
);
