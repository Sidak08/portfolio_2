import { isTable } from "./floor.js";

// Alternate input for the original canvas. Use the dashboard's selected index
// so keyboard, touch and mouse visitors all edit the same tables.
export function TablePicker({ mode, items, selected, select, update }) {
  if (mode !== "home" && mode !== "edit") return null;
  const edit = mode === "edit";
  const choose = (index) => {
    items.forEach((item, i) => (item.selected = i === index));
    select(index);
  };
  function move(e) {
    if (!edit || selected === false) return;
    const delta = {
      ArrowLeft: [-5, 0],
      ArrowRight: [5, 0],
      ArrowUp: [0, -5],
      ArrowDown: [0, 5],
    }[e.key];
    if (!delta) return;
    e.preventDefault();
    const item = items[selected];
    item.x += delta[0];
    item.y += delta[1];
    update([...items]);
  }
  return (
    <div className="floorCommands">
      <select
        aria-label="Select table"
        value={selected === false ? "" : selected}
        onChange={(e) =>
          choose(e.target.value === "" ? false : Number(e.target.value))
        }
      >
        <option value="">Select table</option>
        {items.map(
          (item, i) =>
            isTable(item) && (
              <option key={item.id} value={i}>
                Table {item.number ?? item.id}
              </option>
            ),
        )}
      </select>
      {edit && selected !== false ? (
        <span tabIndex={0} onKeyDown={move}>
          Move with arrow keys
        </span>
      ) : (
        <span>
          {edit
            ? "Drag to move · Pick an item to add"
            : "Tap a table to book · Drag to pan"}
        </span>
      )}
    </div>
  );
}
