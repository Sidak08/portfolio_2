// Compile client components only. Never import the projects' Next configurations,
// server routes, environment files or working-tree changes.
import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  mkdirSync,
  existsSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { resolve, join } from "node:path";
import { build } from "esbuild";

const here = import.meta.dirname;
const cache = resolve("node_modules/.cache/portfolio-previews");
const projects = [
  {
    name: "reservations",
    repo: "RsvpSysNext",
    ref: "eeec10957b55e6915e0fb2816cf2b829d6cb097f",
    source: process.env.RSVP_SOURCE ?? "../RsvpSysNext",
    files: [
      "src/app/dashboard",
      ...[
        "activeDot",
        "inActiveDot",
        "roundTable",
        "squareTable",
        "rectangleTable",
        "chair",
        "highChair",
        "sofa",
      ].map((name) => "public/" + name + ".svg"),
    ],
  },
  {
    name: "heart-of-india",
    repo: "heart-of-india",
    ref: "ae257f988cb34748c152ba8fe1664ccf68b3ba7f",
    source: process.env.HEART_SOURCE ?? "../heart_india",
    files: [
      "components",
      "lib/menu.ts",
      "lib/cart.ts",
      "lib/validation.ts",
      "lib/date-format.ts",
      "lib/operations.ts",
      "app/globals.css",
      "app/page.tsx",
      "app/about/page.tsx",
      "app/menu/page.tsx",
      "app/privacy/page.tsx",
      "app/ordering-policy/page.tsx",
      "public/heart-of-india-logo.png",
      "heart-of-india-menu.json",
    ],
  },
];
function checkout({ repo, ref, source, files }) {
  const root = join(cache, ref);
  if (
    existsSync(join(root, ".ready")) &&
    files.every((file) => existsSync(join(root, file)))
  )
    return root;
  mkdirSync(root, { recursive: true });
  if (!existsSync(join(source, ".git"))) {
    source = join(cache, repo + ".git");
    execFileSync("git", ["init", "--quiet", "--bare", source]);
    execFileSync(
      "git",
      [
        "-C",
        source,
        "fetch",
        "--quiet",
        "--depth=1",
        "https://github.com/Sidak08/" + repo + ".git",
        ref,
      ],
      { env: { ...process.env, GIT_TERMINAL_PROMPT: "0" } },
    );
  }
  const archive = execFileSync(
    "git",
    ["-C", source, "archive", ref, ...files],
    { maxBuffer: 8 * 1024 * 1024 },
  );
  execFileSync("tar", ["-xf", "-", "-C", root], { input: archive });
  writeFileSync(join(root, ".ready"), ref);
  return root;
}

for (const project of projects) {
  const root = checkout(project),
    dir = resolve("public/previews", project.name);
  mkdirSync(dir, { recursive: true });
  for (const asset of project.files.filter((p) => p.startsWith("public/"))) {
    if (asset.endsWith(".png")) {
      copyFileSync(join(root, asset), join(dir, asset.slice(7)));
      continue;
    }
    const color = asset.endsWith("Table.svg") ? "#9cd8ff" : "#57759a";
    const svg = readFileSync(join(root, asset), "utf8")
      .replaceAll("#8B8B8B", color)
      .replaceAll("#3F12D7", "#699dcc");
    writeFileSync(join(dir, asset.slice(7)), svg);
  }
  await build({
    entryPoints: [join(here, project.name + ".jsx")],
    outfile: join(dir, "app.js"),
    bundle: true,
    minify: true,
    drop: ["console"],
    jsx: "automatic",
    target: "es2022",
    loader: { ".woff2": "dataurl" },
    define: { "process.env.NODE_ENV": '"production"' },
    alias: {
      "table-picker": join(here, "table-picker.jsx"),
      "@": root,
      "next/image": join(here, "restaurant-image.jsx"),
      "next/link": join(here, "navigation.jsx"),
      "next/navigation": join(here, "navigation.jsx"),
      axios: join(here, "floor.js"),
    },
    plugins: [
      {
        name: "preview-adapters",
        setup(tool) {
          tool.onLoad({ filter: /\.css$/ }, ({ path }) => ({
            contents: readFileSync(path, "utf8").replace(/^@import .*;$/gm, ""),
            loader: "css",
          }));
          tool.onLoad({ filter: /\.[tj]sx$/ }, ({ path }) => {
            if (!path.startsWith(root)) return;
            let code = readFileSync(path, "utf8");
            if (project.name === "reservations") {
              if (path.endsWith("dashboard/layout.jsx")) {
                code =
                  'import {TablePicker} from "table-picker";import {viewport,coordinates,labels,isTable} from "axios";' +
                  code
                    .replace(
                      "<BottomBar />",
                      "<TablePicker mode={activeNav} items={elementsArray} selected={activeElement} select={setActiveElement} update={setElementsArray}/>",
                    )
                    .replace(
                      /<HomeReserve\s+activeElement=\{activeElement\}/,
                      "<HomeReserve dismiss={() => setActiveElement(false)} activeElement={isTable(elementsArray[activeElement]) ? activeElement : false}",
                    )
                    // Keep furniture editable. Only the reservation view restricts
                    // its hover outlines and pointer hit tests to tables.
                    .replace(
                      /(if \(active == "home"\) \{\s*setCursorStyle\("grab"\);\s*for [^{]+\{)/,
                      "$1 if (!isTable(elementsArray[i])) continue;",
                    )
                    .replace(
                      /(if \(active === "home"\) \{\s*for [^{]+\{\s*if \()/,
                      "$1 isTable(elementsArray[i]) &&",
                    )
                    .replaceAll(
                      'context.strokeStyle = "#3F12D7"',
                      'context.strokeStyle = "#5cc4ff"',
                    )
                    .replaceAll(
                      "x: mousePosition.x - offset.x,",
                      "x: clientX - offset.x,",
                    )
                    .replaceAll(
                      "y: mousePosition.y - offset.y,",
                      "y: clientY - offset.y,",
                    )
                    .replace(
                      'context.fillStyle = "#0D0D0D";',
                      'context.resetTransform();context.fillStyle = "#10131b";',
                    )
                    .replace(
                      "canvas.width, canvas.height);",
                      "canvas.width, canvas.height); viewport(context,active);",
                    )
                    .replace(
                      "console.log(elementsArray, upComingReservation);",
                      "labels(context,elementsArray,offset);",
                    )
                    .replace(
                      "onMouseDown={handleMouseDown}",
                      "onMouseDown={e=>handleMouseDown(coordinates(e))}",
                    )
                    .replace(
                      "onMouseMove={handleMouseMove}",
                      "onMouseMove={e=>handleMouseMove(coordinates(e))} onMouseLeave={handleMouseUp}",
                    )
                    .replace(
                      "onTouchStart={handleMouseDown}",
                      "onTouchStart={e=>handleMouseDown(coordinates(e))}",
                    )
                    .replace(
                      "e.clientX || (e.touches && e.touches[0].clientX)",
                      "e.clientX",
                    )
                    .replace(
                      "e.clientY || (e.touches && e.touches[0].clientY)",
                      "e.clientY",
                    );
              }
              if (path.endsWith("main/homeReserve.jsx"))
                code = code
                  .replace(
                    "const HomeReserve = ({",
                    "const HomeReserve = ({dismiss,",
                  )
                  .replace(
                    "<h1>{elementsArray[lastActiveElement].title}</h1>",
                    '<button className="closeTable" aria-label="Close table" onClick={dismiss}>×</button><h1>{elementsArray[lastActiveElement].title} {elementsArray[lastActiveElement].number}</h1>',
                  );
              if (path.endsWith("bookSpot/homeReserveBookSpot.jsx"))
                code = code
                  .replace(
                    "}, [bookDate, bookTime]);",
                    "}, [bookDate, bookTime, activeElement, elementsArray[activeElement].reservation.length]);",
                  )
                  .replace(
                    'id="bookSpotSubmitBtn"',
                    'disabled={!bookDate||!bookTime||!spotAvailabe} id="bookSpotSubmitBtn"',
                  )
                  .replace(
                    "<h4>Book</h4>",
                    '<h4>{spotAvailabe?"Book":"Time unavailable"}</h4>',
                  );
              if (path.endsWith("bookInfo/homeReserveBookInfo.jsx"))
                code = code
                  .replace(
                    "<input value={info.people}",
                    '<input aria-label="Party size" type="number" min="1" value={info.people}',
                  )
                  .replace(
                    "onChange={handleNumPeopleChange} />\n      </div>",
                    'onChange={handleNumPeopleChange} />\n      </div><button className="confirmTable" onClick={()=>document.getElementById("bookSpotSubmitBtn").click()}>Confirm demo booking</button>',
                  );
              code = code
                .replaceAll('"/dashboard/', '"dashboard/')
                .replace('href={"/"}', 'href={""}')
                .replace(/"\/([a-zA-Z]+\.svg)"/g, '"$1"')
                .replace(
                  'className="showBookInfoClose"',
                  'className="showBookInfoClose" aria-label="Close reservation"',
                )
                .replace(
                  'className="homeReserveMoveTimeClose"',
                  'className="homeReserveMoveTimeClose" aria-label="Close time editor"',
                )
                .replaceAll(
                  'className="homeReserveInputBox"',
                  'className="homeReserveInputBox" aria-label={heading}',
                )
                .replaceAll(
                  'className="BookInfoClose"',
                  'className="BookInfoClose" aria-label="Close guest details"',
                )
                .replaceAll(
                  'className="homeReserveAddButton"',
                  'className="homeReserveAddButton" aria-label={"Add "+heading}',
                )
                .replaceAll(
                  'type="date"',
                  'type="date" aria-label="Booking date"',
                )
                .replaceAll(
                  'type="time"',
                  'type="time" aria-label="Booking time"',
                )
                .replaceAll("Unlimeted", "Unlimited")
                .replaceAll("Sqaure Table", "Square Table")
                .replace(
                  "canvas.height = window.innerHeight;",
                  "canvas.height = window.innerHeight; setInitialization(n => !n);",
                )
                .replace("setInfo(info);", "setInfo({...info});")
                .replace(
                  "onTouchMove={onTouchMove}",
                  "onTouchMove={e => handleMouseMove(coordinates(e))}",
                )
                .replace("console.log(res.body);", "");
            } else {
              // Render the original public pages with synchronous, local props.
              // Do not bundle their server modules or use live restaurant settings.
              if (path.endsWith("/page.tsx")) {
                code = code
                  .replace(/^import .* from "@\/lib\/server\/.*";$/gm, "")
                  .replace(
                    /async function (\w+Page)\(\)/,
                    "function $1({settings,catalogue})",
                  )
                  .replace(/const (?:settings|\[.*?\]) = await [^;]+;/g, "")
                  .replace("displayHours(settings.weeklyHours)", "[]");
              }
              // Keep the shipping client state machines, replacing only external IO.
              code = code
                .replace("Operator sign in", "Kitchen")
                .replaceAll("window.localStorage", "window.previewStorage")
                .replaceAll("sessionStorage.", "window.previewStorage.")
                .replace(
                  "window.location.assign(data.statusUrl)",
                  "window.navigate(data.statusUrl)",
                )
                .replace(
                  'import { playOrderTone } from "@/components/notification-settings";',
                  "const playOrderTone = () => {};",
                )
                .replaceAll("navigator.serviceWorker?.", "undefined?.")
                .replace(
                  "window.prompt(`Reason for cancelling ${order.orderNumber}:`)",
                  '"Demo cancellation"',
                )
                .replace(
                  /window.confirm\(\x60Confirm that payment[^\x60]+\x60\)/,
                  "true",
                )
                .replace(
                  'name="name" autoComplete="name"',
                  'name="name" defaultValue="Alex Guest" autoComplete="off"',
                )
                .replace(
                  'name="email" type="email"',
                  'name="email" defaultValue="guest@example.com" type="email"',
                )
                .replace(
                  'name="phone" type="tel"',
                  'name="phone" defaultValue="4165550100" type="tel"',
                )
                .replace(
                  "Show this number at the restaurant when you pick it up.",
                  "This demo order stays in this window.",
                )
                .replace("Place pickup order", "Place demo order")
                .replace(
                  "Place your order now and pay at the restaurant when you collect it.",
                  "Sample details only. Nothing will be sent to the restaurant.",
                )
                .replace("current server catalogue", "local demo catalogue")
                .replace("Live operations", "Demo operations");
            }
            return {
              contents: code,
              loader: path.endsWith("tsx") ? "tsx" : "jsx",
            };
          });
        },
      },
    ],
  });
  writeFileSync(
    join(dir, "index.html"),
    `<!doctype html><html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src data:; img-src 'self' data:; connect-src 'none'; form-action 'none'; base-uri 'none'">
<title>${project.repo} · Local preview</title><link rel="stylesheet" href="app.css">
</head><body><div id="app"></div><script src="app.js"></script></body></html>`,
  );
}
