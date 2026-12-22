import { useState, useRef } from "react";
import { Minus, Plus, ShoppingBag, Trash2, Check } from "lucide-react";
import {
  categories,
  dishes,
  popular,
  quote,
  addLine,
  stages,
  money,
  type Order,
  type Line,
  type Dish,
} from "./engine";
import "./style.css";
function Quantity({
  value,
  name,
  change,
}: {
  value: number;
  name: string;
  change: (n: number) => void;
}) {
  return (
    <div className="qty">
      <button
        type="button"
        disabled={value <= 1}
        aria-label={"Decrease " + name}
        onClick={() => change(value - 1)}
      >
        <Minus />
      </button>
      <b>{value}</b>
      <button
        type="button"
        aria-label={"Increase " + name}
        onClick={() => change(value + 1)}
      >
        <Plus />
      </button>
    </div>
  );
}
function Item({
  dish,
  disabled,
  add,
}: {
  dish: Dish;
  disabled: boolean;
  add: (choice: string, n: number) => void;
}) {
  const [option, pick] = useState(""),
    [qty, set] = useState(1);
  const group = dish.optionGroups[0];
  return (
    <div className="dish">
      <div className="dishName">
        <b>{dish.name}</b>
        <i />
        <strong>{money(dish.priceCents)}</strong>
      </div>
      {dish.includedItems && (
        <small>Includes {dish.includedItems.join(" and ")}</small>
      )}
      {disabled ? (
        <small>Unavailable</small>
      ) : (
        <>
          {group && (
            <label>
              {group.label}
              <select
                value={option}
                onChange={(e) => pick(e.target.value)}
                aria-label={group.label + " for " + dish.name}
              >
                <option value="">Select an option</option>
                {group.options.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div className="demoFlex">
            <Quantity value={qty} name={dish.name} change={set} />
            <button
              disabled={group?.required && !option}
              aria-label={"Add " + dish.name}
              onClick={() => {
                add(option, qty);
                set(1);
                pick("");
              }}
            >
              <Plus />
              Add
            </button>
          </div>
        </>
      )}
    </div>
  );
}
function Receipt({
  lines,
  change,
  disabled = [],
}: {
  lines: Line[];
  change?: (key: string, n: number) => void;
  disabled?: string[];
}) {
  const { subtotal, tax, total } = quote(lines);
  return (
    <>
      {lines.map((l) => (
        <div className="line" key={l.key}>
          <div>
            <b>
              {l.qty} × {l.dish.name}
            </b>
            <b>{money(l.unit * l.qty)}</b>
          </div>
          {l.option && <small>{l.option}</small>}
          {disabled.includes(l.dish.id) && (
            <small>Unavailable · Remove to continue</small>
          )}
          {change && (
            <div>
              <Quantity
                value={l.qty}
                name={"cart " + l.dish.name}
                change={(n) => change(l.key, n)}
              />
              <button
                aria-label={"Remove " + l.dish.name}
                onClick={() => change(l.key, 0)}
              >
                <Trash2 />
              </button>
            </div>
          )}
        </div>
      ))}
      <div className="totals">
        <div>
          Subtotal <b>{money(subtotal)}</b>
        </div>
        <div>
          HST (13%) <b>{money(tax)}</b>
        </div>
        <div>
          Total CAD <b>{money(total)}</b>
        </div>
      </div>
    </>
  );
}
const sections = [
  { id: "popular", name: "Popular dishes" },
  { id: "all", name: "All dishes" },
  ...categories,
];
export default function Restaurant() {
  const [operator, mode] = useState(false),
    [screen, view] = useState("menu"),
    [stock, manage] = useState(false);
  const [category, filter] = useState("popular"),
    [query, search] = useState(""),
    [inventory, lookup] = useState("");
  const [cart, update] = useState<Line[]>([]),
    [disabled, hide] = useState<string[]>([]),
    [name, type] = useState("");
  const [cancelled, remember] = useState<Order>();
  const [orders, save] = useState<Order[]>([]),
    [selected, see] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const order = orders.find((o) => o.number === selected);
  const customer = screen === "tracking" && order;
  const active = (operator && !stock) || customer;
  const items = query.trim()
    ? dishes.filter((d) =>
        d.name.toLowerCase().includes(query.trim().toLowerCase()),
      )
    : category === "popular"
      ? popular.map((id) => dishes.find((d) => d.id === id)!)
      : dishes.filter((d) => category === "all" || category === d.categoryId);
  const count = cart.reduce((n, l) => n + l.qty, 0),
    blocked = cart.some((l) => disabled.includes(l.dish.id));
  function top() {
    root.current?.closest(".demoBody")?.scrollTo(0, 0);
  }
  function show(s: string) {
    view(s);
    top();
  }
  function switchMode(next: boolean) {
    if (next === operator) return;
    mode(next);
    manage(false);
    top();
  }
  function change(key: string, qty: number) {
    update(
      cart.map((l) => (l.key === key ? { ...l, qty } : l)).filter((l) => l.qty),
    );
  }
  function place(e: React.FormEvent) {
    e.preventDefault();
    if (blocked || !cart.length || !name.trim()) return;
    const number = 101 + orders.length;
    save([
      { number, name: name.trim(), lines: cart, stage: 0, paid: false },
      ...orders,
    ]);
    see(number);
    type("");
    update([]);
    show("tracking");
  }
  function patch(changes: Partial<Order>) {
    save(orders.map((o) => (o === order ? { ...o, ...changes } : o)));
  }
  const basket = (
    <aside className="receipt">
      <h4>
        <ShoppingBag /> Pickup bag · {count}
      </h4>
      {!count ? (
        <p>Choose a dish to start your order.</p>
      ) : (
        <>
          <Receipt lines={cart} change={change} disabled={disabled} />
          <button
            className="primaryDemo"
            disabled={blocked}
            onClick={() => show("checkout")}
          >
            Pickup checkout
          </button>
        </>
      )}
    </aside>
  );
  return (
    <div className="demoApp kitchen" ref={root}>
      <div className="demoTop">
        <div>
          <h3>Heart of India</h3>
          <small>Brampton · Pickup only</small>
        </div>
        <div className="demoTabs">
          {["Customer", "Restaurant"].map((label, i) => (
            <button
              key={label}
              aria-pressed={operator === !!i}
              onClick={() => switchMode(!!i)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="orderNote">
        Demo only · Illustrative CAD prices · No real orders or payments
      </div>
      {operator ? (
        <div className="demoTabs subMenu">
          <button aria-pressed={!stock} onClick={() => manage(false)}>
            Orders ({orders.length})
          </button>
          <button aria-pressed={stock} onClick={() => manage(true)}>
            Menu availability
          </button>
        </div>
      ) : (
        <div className="demoTabs subMenu">
          <button aria-pressed={screen === "menu"} onClick={() => show("menu")}>
            Menu
          </button>
          <button
            aria-pressed={screen === "bag" || screen === "checkout"}
            onClick={() => show("bag")}
          >
            Bag ({count})
          </button>
          {orders.length > 0 && (
            <button
              aria-pressed={screen === "tracking"}
              onClick={() => show("tracking")}
            >
              Track order
            </button>
          )}
        </div>
      )}
      {operator && stock ? (
        <div className="stock">
          <input
            type="search"
            aria-label="Find menu item"
            placeholder="Find a dish to update"
            value={inventory}
            onChange={(e) => lookup(e.target.value)}
          />
          {!dishes.some((d) =>
            d.name.toLowerCase().includes(inventory.toLowerCase()),
          ) && <p>No dishes match that search.</p>}
          {dishes
            .filter((d) =>
              d.name.toLowerCase().includes(inventory.toLowerCase()),
            )
            .map((d) => {
              const off = disabled.includes(d.id);
              return (
                <div key={d.id}>
                  {d.name}
                  <button
                    aria-label={
                      (off ? "Unavailable" : "Available") + " · " + d.name
                    }
                    aria-pressed={!off}
                    onClick={() =>
                      hide(
                        off
                          ? disabled.filter((id) => id !== d.id)
                          : [...disabled, d.id],
                      )
                    }
                  >
                    {off ? "Unavailable" : "Available"}
                  </button>
                </div>
              );
            })}
        </div>
      ) : active ? (
        <div className="tracker">
          {!order ? (
            <div className="noOrders">
              <h4>No pickup orders yet</h4>
              <p>Place an order in Customer to send a ticket here.</p>
              <button onClick={() => switchMode(false)}>
                Open customer view
              </button>
            </div>
          ) : (
            <>
              <div>
                <h4>{operator ? "Pickup orders" : "Your orders"}</h4>
                {orders.map((o) => (
                  <button
                    className="orderRow"
                    key={o.number}
                    aria-pressed={o === order}
                    onClick={() => see(o.number)}
                  >
                    #{o.number} · {o.name}
                    <small>{stages[o.stage]}</small>
                  </button>
                ))}
              </div>
              <div className="orderProgress">
                <small>
                  Order #{order.number} · {order.name}
                </small>
                <h3 aria-live="polite">{stages[order.stage]}</h3>
                {order.stage !== 4 && (
                  <ol>
                    {stages.slice(0, 4).map((s, i) => (
                      <li
                        key={s}
                        aria-current={i === order.stage ? "step" : undefined}
                        className={i <= order.stage ? "reached" : ""}
                      >
                        {s}
                      </li>
                    ))}
                  </ol>
                )}
                <p>
                  {order.paid
                    ? "Paid at store"
                    : order.stage === 4
                      ? "Unpaid"
                      : "Pay at pickup"}
                </p>
                {operator ? (
                  <div className="demoFlex">
                    {order.stage < 3 && (
                      <button
                        className="primaryDemo"
                        onClick={() => patch({ stage: order.stage + 1 })}
                      >
                        {
                          [
                            "Start preparing",
                            "Mark ready for pickup",
                            "Complete order",
                          ][order.stage]
                        }
                      </button>
                    )}
                    {order.stage !== 4 && (
                      <button
                        aria-pressed={order.paid}
                        onClick={() => patch({ paid: !order.paid })}
                      >
                        {order.paid ? (
                          <>
                            <Check />
                            Undo payment
                          </>
                        ) : (
                          "Mark paid at store"
                        )}
                      </button>
                    )}
                    {order.stage < 3 && (
                      <button
                        className="danger"
                        onClick={() => {
                          remember(order);
                          patch({ stage: 4 });
                        }}
                      >
                        Cancel order
                      </button>
                    )}
                    {order.stage === 4 &&
                      cancelled?.number === order.number && (
                        <button
                          onClick={() => {
                            patch({ stage: cancelled.stage });
                            remember(undefined);
                          }}
                        >
                          Undo cancellation
                        </button>
                      )}
                  </div>
                ) : (
                  <button
                    autoFocus
                    className="primaryDemo"
                    onClick={() => switchMode(true)}
                  >
                    Open restaurant view
                  </button>
                )}
              </div>
              <aside className="receipt">
                <h4>Pickup #{order.number}</h4>
                <Receipt lines={order.lines} />
              </aside>
            </>
          )}
        </div>
      ) : screen === "checkout" ? (
        <div className="checkoutFlow">
          <form onSubmit={place}>
            <h4>Pickup checkout</h4>
            <p>Pay at the counter. Use a nickname for this test order.</p>
            <label>
              Pickup name
              <input
                autoFocus
                required
                maxLength={30}
                value={name}
                onChange={(e) => type(e.target.value)}
              />
            </label>
            {blocked && (
              <p role="alert">
                A dish is unavailable. Remove it from your bag.
              </p>
            )}
            <button className="primaryDemo" disabled={!name.trim() || blocked}>
              Place demo order · {money(quote(cart).total)}
            </button>
            <button type="button" onClick={() => show("bag")}>
              Edit bag
            </button>
          </form>
          <aside className="receipt">
            <h4>Order summary</h4>
            <Receipt lines={cart} />
          </aside>
        </div>
      ) : screen === "bag" ? (
        <div className="soloBag">
          {basket}
          <button onClick={() => show("menu")}>Back to menu</button>
        </div>
      ) : (
        <div className="store">
          <div className="menuNav">
            <input
              aria-label="Search menu"
              type="search"
              placeholder="Search dishes…"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <select
              aria-label="Menu category"
              value={query ? "search" : category}
              onChange={(e) => {
                filter(e.target.value);
                search("");
              }}
            >
              {query && (
                <option disabled value="search">
                  Search results
                </option>
              )}
              {sections.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <div>
              {sections.map((c) => (
                <button
                  key={c.id}
                  aria-pressed={!query && c.id === category}
                  onClick={() => {
                    filter(c.id);
                    search("");
                    top();
                  }}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>
          <div className="dishList">
            <h4>
              {query
                ? "Search results"
                : category === "popular"
                  ? "Popular dishes"
                  : (categories.find((c) => c.id === category)?.name ??
                    "All dishes")}{" "}
              <small>· {items.length}</small>
            </h4>
            {items.map((d) => (
              <Item
                dish={d}
                key={d.id}
                disabled={disabled.includes(d.id)}
                add={(option, n) =>
                  update((lines) => addLine(lines, d, option, n))
                }
              />
            ))}
            {!items.length && (
              <p>No matches. Try “naan” or select a category.</p>
            )}
          </div>
          {basket}
          {count > 0 && (
            <button
              className="primaryDemo mobileBag"
              onClick={() => show("bag")}
            >
              <ShoppingBag />
              View bag ({count}) · {money(quote(cart).total)}
            </button>
          )}
        </div>
      )}
      <details>
        <summary>How it works</summary>
        <p>
          The Next.js storefront checks each selection and recalculates prices
          on the server. Google Sheets persists the menu and orders. The
          operator dashboard updates fulfillment and payment independently. The
          production app syncs tracking and can notify staff by web push.
          Playwright checks ordering across browsers.
        </p>
        <p>
          This local menu snapshot uses integer cents and the application’s
          default 13% HST, rounded per line. Nothing is sent to the restaurant.
          Closing the demo clears the session.
        </p>
      </details>
    </div>
  );
}
