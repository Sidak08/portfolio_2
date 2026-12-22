import { useState } from "react";
import {
  Undo2,
  Redo2,
  RotateCw,
  Plus,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import Plan from "./plan";
import {
  slots,
  day,
  original,
  seed,
  occupying,
  available,
  conflict,
  fits,
  insert,
  clock,
  type Booking,
  type Table,
} from "./engine";
import "./style.css";
const modes = ["Manage", "Edit floor", "Book a table"];
export default function Reservations() {
  const [mode, switchMode] = useState(0),
    [date, setDate] = useState(day),
    [time, setTime] = useState(1140);
  const [log, record] = useState([original]),
    [cursor, seek] = useState(0),
    [selected, select] = useState(2);
  const [bookings, save] = useState(() => seed(date)),
    [editing, edit] = useState<number>(),
    [confirmed, confirm] = useState<Booking>();
  const [cancelled, undoCancel] = useState<Booking>();
  const [draft, schedule] = useState<number>();
  const [name, type] = useState(""),
    [party, size] = useState(2),
    [message, notify] = useState("");
  const tables = log[cursor],
    t = tables.find((t) => t.id === selected) ?? tables[0];
  const active = bookings.filter((b) => occupying(b, date, time));
  const booking = active.find((b) => b.table === t.id);
  const list = bookings
    .filter((b) => b.date === date)
    .sort((a, b) => a.time - b.time);
  function restore(position: number) {
    if (
      bookings.some(
        (b) =>
          !log[position].some((t) => t.id === b.table && t.seats >= b.party),
      )
    ) {
      notify("This layout conflicts with a reservation.");
      return;
    }
    seek(position);
    clear();
  }
  const choices = available(tables, bookings, party, date, time);
  function clear() {
    schedule(undefined);
    edit(undefined);
    confirm(undefined);
    type("");
    notify("");
    size(2);
  }
  function browse() {
    schedule(undefined);
    notify("");
  }
  function choose(id: number) {
    select(id);
    notify("");
  }
  function apply(next: Table[], id = t.id) {
    if (
      bookings.some(
        (b) => !next.some((t) => t.id === b.table && t.seats >= b.party),
      )
    ) {
      notify("Move or cancel the affected reservations first.");
      return;
    }
    record([...log.slice(0, cursor + 1), next]);
    seek(cursor + 1);
    choose(id);
  }
  function change(item: Table) {
    if (
      tables.some(
        (a) =>
          a.id === item.id &&
          a.seats === item.seats &&
          a.turned === item.turned &&
          a.x === item.x &&
          a.y === item.y,
      )
    )
      return;
    if (!fits(item, tables)) {
      notify("Leave room around tables and stay inside the dining area.");
      return;
    }
    apply(
      tables.map((a) => (a.id === item.id ? item : a)),
      item.id,
    );
  }
  function add(round: boolean) {
    const item = insert(tables, round);
    if (item) apply([...tables, item], item.id);
    else notify("No free space. Move or remove a table first.");
  }
  function submit(e: React.FormEvent) {
    e.preventDefault();
    const target =
      mode === 2 ? (choices.find((a) => a.id === selected) ?? choices[0]) : t;
    if (!name.trim() || !date) {
      notify("Enter a guest name and date.");
      return;
    }
    if (!target || party > target.seats) {
      notify("Choose a table with enough seats.");
      return;
    }
    const next: Booking = {
      id: editing ?? Math.max(0, ...bookings.map((b) => b.id)) + 1,
      date,
      time: draft ?? time,
      table: target.id,
      guest: name.trim(),
      party,
      seated: bookings.find((b) => b.id === editing)?.seated ?? false,
    };
    if (conflict(bookings, next)) {
      notify(
        "This table already has a reservation during that 90-minute slot.",
      );
      return;
    }
    setTime(next.time);
    save([...bookings.filter((b) => b.id !== editing), next]);
    select(target.id);
    clear();
    undoCancel(undefined);
    if (mode === 2) confirm(next);
  }
  function open(b: Booking) {
    if (editing) clear();
    choose(b.table);
    schedule(undefined);
    setDate(b.date);
    setTime(b.time);
    document
      .querySelector(".bistroGrid aside h4")
      ?.scrollIntoView({ block: "nearest" });
  }
  function start(b: Booking) {
    open(b);
    edit(b.id);
    type(b.guest);
    size(b.party);
  }
  const overCapacity = party > t.seats;
  const collision = conflict(bookings, {
    id: editing ?? -1,
    date,
    time: draft ?? time,
    table: t.id,
    guest: name,
    party,
    seated: false,
  });
  const partyPicker = (
    <label>
      Party size
      <select
        value={party}
        onChange={(e) => {
          size(+e.target.value);
          notify("");
        }}
      >
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <option key={n} value={n} disabled={mode === 0 && n > t.seats}>
            {n} {n === 1 ? "guest" : "guests"}
          </option>
        ))}
      </select>
    </label>
  );
  const datePicker = (
    <label>
      Date
      <input
        type="date"
        required
        value={date}
        onChange={(e) => {
          setDate(e.target.value);
          browse();
        }}
      />
    </label>
  );
  const guest = (
    <label>
      Guest name
      <input
        required
        maxLength={42}
        placeholder="Guest or nickname"
        value={name}
        onChange={(e) => type(e.target.value)}
      />
    </label>
  );
  const bookingTime = (
    <label>
      Booking time
      <select
        value={draft ?? time}
        onChange={(e) => {
          schedule(+e.target.value);
          notify("");
        }}
      >
        {slots.map((m) => (
          <option key={m} value={m}>
            {clock(m)}
          </option>
        ))}
      </select>
    </label>
  );
  const timePicker = (
    <label>
      View time
      <select
        value={time}
        onChange={(e) => {
          setTime(+e.target.value);
          browse();
        }}
      >
        {slots.map((m) => (
          <option key={m} value={m}>
            {clock(m)}
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <div className="demoApp bistro">
      <div className="demoTop">
        <h3>Neon Bistro</h3>
        <div className="demoTabs">
          {modes.map((m, i) => (
            <button
              key={m}
              aria-pressed={mode === i}
              onClick={() => {
                if (mode !== i) {
                  clear();
                  switchMode(i);
                }
              }}
            >
              {m}
            </button>
          ))}
        </div>
      </div>
      {mode === 2 ? (
        <div className="bookGuest">
          {confirmed ? (
            <div className="confirmation" role="status">
              <h3>Table {confirmed.table} confirmed</h3>
              <p>
                {confirmed.guest} · Party of {confirmed.party}
              </p>
              <p>
                {confirmed.date} at {clock(confirmed.time)}
              </p>
              <small>Demo reservation only</small>
              <button
                autoFocus
                className="primaryDemo"
                onClick={() => {
                  switchMode(0);
                  clear();
                }}
              >
                View in Manage
              </button>
            </div>
          ) : (
            <form onSubmit={submit}>
              <h4>Find a table for dinner</h4>
              <small>Demo booking · 90 minutes per table</small>
              <div className="bookPair">
                {datePicker}
                {partyPicker}
              </div>
              <div className="times">
                {slots.map((m) => (
                  <button
                    key={m}
                    type="button"
                    disabled={
                      !available(tables, bookings, party, date, m).length
                    }
                    aria-pressed={time === m}
                    onClick={() => {
                      setTime(m);
                      notify("");
                    }}
                  >
                    {clock(m)}
                  </button>
                ))}
              </div>
              <small>
                {choices.length
                  ? "Table " +
                    (choices.find((a) => a.id === selected) ?? choices[0]).id +
                    " · " +
                    choices.length +
                    " available"
                  : "No tables available"}
              </small>
              {guest}
              {message && <p role="alert">{message}</p>}
              <button className="primaryDemo" disabled={!choices.length}>
                Confirm booking
              </button>
              {!choices.length && (
                <p>Choose another time for this party size.</p>
              )}
            </form>
          )}
          <div>
            <small>Dining room · {clock(time)}</small>
            <Plan
              tables={tables}
              active={active}
              editing={false}
              selected={
                confirmed?.table ??
                choices.find((a) => a.id === selected)?.id ??
                choices[0]?.id ??
                0
              }
              select={(id) => {
                if (confirmed) {
                  switchMode(0);
                  choose(id);
                  return;
                }
                if (choices.some((t) => t.id === id)) {
                  select(id);
                  notify("");
                } else
                  notify(
                    "This table is unavailable for your party at this time.",
                  );
              }}
              move={change}
            />
          </div>
        </div>
      ) : (
        <div className="bistroGrid">
          <div>
            {mode === 0 ? (
              <>
                <div className="schedule">
                  {datePicker}
                  {timePicker}
                  <div>
                    <strong>{tables.length - active.length} open</strong>
                    <small>
                      {active.length} / {tables.length} in use
                    </small>
                  </div>
                </div>
                <div className="scrubber">
                  <small>5 PM</small>
                  <input
                    aria-label="Evening time"
                    aria-valuetext={clock(time)}
                    type="range"
                    min={1020}
                    max={1320}
                    step={30}
                    value={time}
                    onChange={(e) => {
                      browse();
                      setTime(+e.target.value);
                    }}
                  />
                  <small>10 PM</small>
                </div>
              </>
            ) : (
              <div className="demoFlex editorTools">
                <button
                  disabled={!cursor}
                  onClick={() => {
                    restore(cursor - 1);
                  }}
                >
                  <Undo2 />
                  Undo
                </button>
                <button
                  disabled={cursor === log.length - 1}
                  onClick={() => {
                    restore(cursor + 1);
                  }}
                >
                  <Redo2 />
                  Redo
                </button>
                <button onClick={() => apply(original, 2)}>Reset layout</button>
              </div>
            )}
            <Plan
              tables={tables}
              selected={t.id}
              active={active}
              editing={mode === 1}
              select={choose}
              move={change}
            />
            {mode === 0 ? (
              <div className="planKey">
                <small>Open</small>
                <small>Reserved</small>
                <small>Seated</small>
              </div>
            ) : (
              <p className="hint">
                Drag a table or use arrow keys to snap to the grid.
              </p>
            )}
          </div>
          <aside>
            {message && <p role="alert">{message}</p>}
            {cancelled && mode === 0 && (
              <button
                onClick={() => {
                  if (
                    conflict(bookings, cancelled) ||
                    !tables.some(
                      (t) =>
                        t.id === cancelled.table && t.seats >= cancelled.party,
                    )
                  ) {
                    notify(
                      "Restore the original table layout to undo this cancellation.",
                    );
                    return;
                  }
                  save([...bookings, cancelled]);
                  setDate(cancelled.date);
                  open(cancelled);
                  undoCancel(undefined);
                }}
              >
                Undo cancellation
              </button>
            )}
            <h4>
              Table {t.id} <small>· {t.seats} seats</small>
            </h4>
            {mode === 1 ? (
              <div className="editorPanel">
                <div className="demoFlex" role="group" aria-label="Move table">
                  <button
                    aria-label="Move left"
                    onClick={() => change({ ...t, x: t.x - 10 })}
                  >
                    <ArrowLeft />
                  </button>
                  <button
                    aria-label="Move up"
                    onClick={() => change({ ...t, y: t.y - 10 })}
                  >
                    <ArrowUp />
                  </button>
                  <button
                    aria-label="Move down"
                    onClick={() => change({ ...t, y: t.y + 10 })}
                  >
                    <ArrowDown />
                  </button>
                  <button
                    aria-label="Move right"
                    onClick={() => change({ ...t, x: t.x + 10 })}
                  >
                    <ArrowRight />
                  </button>
                </div>
                <label>
                  Capacity
                  <select
                    value={t.seats}
                    onChange={(e) => change({ ...t, seats: +e.target.value })}
                  >
                    {[2, 4, 6].map((n) => (
                      <option key={n} value={n}>
                        {n} seats
                      </option>
                    ))}
                  </select>
                </label>
                <div className="demoFlex">
                  <button onClick={() => change({ ...t, turned: !t.turned })}>
                    <RotateCw />
                    Rotate
                  </button>
                  <button
                    className="danger"
                    disabled={tables.length === 1}
                    onClick={() => {
                      const next = tables.filter((a) => a !== t);
                      apply(next, next[0].id);
                    }}
                  >
                    Delete table
                  </button>
                </div>
                <h4>Add furniture</h4>
                <div className="demoFlex">
                  <button onClick={() => add(true)}>
                    <Plus />
                    Round
                  </button>
                  <button onClick={() => add(false)}>
                    <Plus />
                    Rectangle
                  </button>
                </div>
              </div>
            ) : (
              <>
                {booking && !editing ? (
                  <div className="reservationInfo">
                    <strong>
                      {booking.guest} · {booking.party} guests
                    </strong>
                    <small>
                      {clock(booking.time)} – {clock(booking.time + 90)} ·{" "}
                      {booking.seated ? "Seated" : "Reserved"}
                    </small>
                    <div className="demoFlex">
                      <button onClick={() => start(booking)}>Edit</button>
                      <button
                        className="danger"
                        onClick={() => {
                          undoCancel(booking);
                          save(bookings.filter((b) => b !== booking));
                          clear();
                        }}
                      >
                        Cancel reservation
                      </button>
                    </div>
                    <button
                      className="primaryDemo"
                      onClick={() => {
                        save(
                          booking.seated
                            ? bookings.filter((b) => b !== booking)
                            : bookings.map((b) =>
                                b === booking ? { ...b, seated: true } : b,
                              ),
                        );
                        clear();
                      }}
                    >
                      {booking.seated ? "Complete reservation" : "Mark seated"}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={submit}>
                    {editing && (
                      <small>
                        Editing a booking · Select another table or date to move
                        it.
                      </small>
                    )}
                    {guest}
                    <div className="bookPair">
                      {partyPicker}
                      {bookingTime}
                    </div>
                    {collision && (
                      <p role="alert">
                        This time overlaps another reservation. Choose a
                        different time.
                      </p>
                    )}
                    {overCapacity && (
                      <p role="alert">
                        Choose a larger table or a smaller party.
                      </p>
                    )}
                    <button
                      disabled={collision || overCapacity}
                      className="primaryDemo"
                    >
                      {editing ? "Save changes" : "Create reservation"}
                    </button>
                    {editing && (
                      <button
                        type="button"
                        onClick={() => {
                          const originalBooking = bookings.find(
                            (b) => b.id === editing,
                          );
                          if (originalBooking) open(originalBooking);
                          else clear();
                        }}
                      >
                        Discard changes
                      </button>
                    )}
                  </form>
                )}
                <h4>
                  Reservations <small>· {list.length}</small>
                </h4>
                <div className="bookingList">
                  {list.map((b) => (
                    <button
                      key={b.id}
                      aria-pressed={b === booking}
                      onClick={() => open(b)}
                    >
                      <small>{clock(b.time)}</small>
                      <b>{b.guest}</b>
                      <small>T{b.table}</small>
                    </button>
                  ))}
                  {!list.length && <p>No reservations on this date.</p>}
                </div>
              </>
            )}
          </aside>
        </div>
      )}

      <details>
        <summary>How it works</summary>
        <p>
          The original editor stores positions, dimensions and reservations on
          floor elements. Next.js routes look up a venue by its booking URL,
          check time intervals and save dashboard changes in MongoDB. Here,
          snapped coordinates and 90-minute bookings live in memory. Customer
          and staff views read the same schedule. No booking or payment leaves
          this window.
        </p>
      </details>
    </div>
  );
}
