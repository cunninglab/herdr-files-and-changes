import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { events, functionsFrom, view } from "./herdr-view.mjs";

const mod = name => new URL(`../mods/${name}.js`, import.meta.url);
const askKey = "clfc-search.ask";
const search = functionsFrom(mod("clfc-search/search"), {}, ["filenames", "literal"]);
const array = rows => Array.from(rows);
const deferred = () => {
  let resolve;
  const promise = new Promise(done => { resolve = done; });
  return { promise, resolve };
};

function fixture(overrides = {}) {
  const { cx, settle } = events();
  const shared = new Map(), commands = [], calls = [];
  const focus = { tab: "tab", space: "space", pane: "terminal" };
  const pane = { pane: "terminal", tab: "tab", cwd: "/repo", terminal: "t1" };
  const space = { id: "space", active: true, tabs: [{ id: "tab", active: true }], machine: null };
  let checking = true, selected = null;
  cx.focus_handle = () => ({ focus() { selected = this; }, is_focused() { return selected === this; } });
  cx.stop_propagation = () => {};
  // Keep debounce and refocus under test control.
  const timers = [];
  cx.timer.after = (ms, fn) => timers.push({ ms, fn });
  const InputState = { new({ value = "" }) {
    const handlers = {};
    return {
      on(name, fn) { handlers[name] = fn; },
      value() { return value; },
      set_value(next) { value = next; },
      set_selected_range(range) { this.selection = range; },
      focus() { selected = this; handlers.focus?.({}, cx); },
      blur() { handlers.blur?.({}, cx); },
      type(next) { value = next; handlers.change?.({}, cx); },
    };
  } };
  const match = {
    path: "saved.md", matches: [{ id: "hit", line: 3, start: 2, end: 5, to: "new" }],
  };
  const layout = { id: "panel-body", active: "files", children: [{ id: "files" }, { id: "search" }] };
  const ops = {
    token: () => "token", stop: async () => {},
    under: (root, path) => root + "/" + path,
    base: path => path.split("/").at(-1), parent: path => path.split("/").slice(0, -1).join("/"),
    async listFiles(root, on) { calls.push(["files", root, on]); return { paths: ["src/needle.js", "src/nested.js"] }; },
    async find(root, on, o) { calls.push(["text", root, on, o]); return { files: [match], count: 1 }; },
    ...overrides.ops,
  };
  const host = {
    checking: () => checking, props: () => ({ back: { stack: "panel-body", child: "files" } }),
    fieldKeys: { bind() {} }, ops, search, InputState, ScrollHandle: { new: () => ({ scroll_to_item() {} }) },
    shared: key => shared.get(key), setShared: (key, value) => shared.set(key, value),
    run: (...args) => { commands.push(args); }, layout: () => layout,
    focused: () => focus, panes: () => [pane], spaces: () => [space], home: () => "/home",
    exec: async (_cmd, _args, { cwd }) => ({ code: 0, stdout: cwd + "\n\n" }),
    localStorage: { getItem: () => null, setItem() {} },
    ...overrides.host,
  };
  const panel = view(mod("clfc-search/main"), host);
  const tree = view(mod("clfc-files/main"), host);
  tree.refresh = () => {};
  panel.init({}, cx);
  tree.init({}, cx);
  checking = false;
  return { panel, tree, cx, settle, timers, host, layout, shared, commands, calls, pane, space, selected: () => selected };
}

test("Files launcher buffers the first keystroke and focuses before Git resolves", async () => {
  const git = deferred(), started = deferred();
  const f = fixture({ host: { exec: () => { started.resolve(); return git.promise; } } });
  f.tree.find.focus();
  assert.equal(f.shared.get(askKey).mode, "all");
  assert.equal(f.commands[0][0], "clfc-search.open");
  f.panel.summon({ stack: "panel-body", child: "search" });
  f.panel.asked(f.cx);
  f.tree.find.type("n");
  await started.promise;
  assert.equal(f.panel.mode, "all");
  assert.equal(f.selected(), f.panel.query);
  assert.equal(f.panel.query.value(), "n");
  assert.equal(f.panel.query.selection.start, 1);
  f.panel.query.type("needle");
  git.resolve({ code: 0, stdout: "/repo\n\n" });
  await f.settle();
  assert.equal(f.panel.query.value(), "needle");
  assert.deepEqual(array(f.panel.rows().flatMap(r => r.heading ?? [])), ["Matching filenames", "Saved text matches"]);
  f.panel.command("list", f.cx);
  assert.equal(f.panel.cursor, "filename:src/needle.js");
  f.panel.key({ key: "down" }, f.cx);
  assert.equal(f.panel.cursor, "\nsaved.md");
  f.panel.key({ key: "up" }, f.cx);
  f.panel.key({ key: "enter" }, f.cx);
  assert.equal(f.shared.get("clfc-editor.open").path, "/repo/src/needle.js");
  assert.equal(f.shared.get("clfc-editor.open").select, null);
  assert.equal(f.commands.at(-1)[0], "pane.split");

  // The filename row uses the same editor protocol when clicked.
  const element = () => {
    const state = {};
    const node = new Proxy(state, { get: (obj, key) => {
      if (key === "click") return obj.click;
      if (key === "on_click") return fn => { obj.click = fn; return node; };
      return () => node;
    } });
    return node;
  };
  const renderer = view(mod("clfc-search/main"), { h_flex: element, div: element, ops: f.host.ops });
  renderer.open = (...args) => f.panel.open(...args);
  f.shared.delete("clfc-editor.open");
  renderer.row({}, f.panel.rows().find(r => r.filename), {}).click({}, f.cx);
  assert.equal(f.shared.get("clfc-editor.open").path, "/repo/src/needle.js");
  f.panel.key({ key: "escape" }, f.cx);
  assert.equal(f.commands.at(-1)[0], "layout.select");
  assert.equal(f.commands.at(-1)[1].child, "files");
});

test("CmdShiftF opens Text with the selection and folder asks keep their scope", async () => {
  const f = fixture();
  f.shared.set("clfc-search.toggle-ask", { query: "picked", at: Date.now() });
  f.panel.toggle({ stack: "panel-body", child: "search" }, f.cx);
  f.panel.asked(f.cx);
  await f.settle();
  assert.equal(f.panel.mode, "text");
  assert.equal(f.panel.query.value(), "picked");
  assert.equal(f.panel.query.selection.start, 0);
  assert.equal(f.panel.query.selection.end, 6);
  f.panel.opt.replacing = true;
  f.panel.to.set_value("new");
  f.shared.set(askKey, { id: "folder", folder: "/repo/docs[old]", at: Date.now() });
  f.panel.asked(f.cx);
  await f.settle();
  assert.equal(f.calls.at(-1)[3].include, "./docs\\[old\\]");
  assert.equal(f.panel.canReplace(), true);
  const old = f.panel.target(f.panel.result);
  f.panel.chooseMode("all", f.cx);
  await f.settle();
  assert.equal(f.calls.findLast(c => c[0] === "text")[3].replacing, false);
  assert.equal(f.calls.findLast(c => c[0] === "text")[3].include, undefined);
  f.panel.act({ ...old, op: "replace-all" }, f.cx);
  assert.equal(f.panel.canReplace(), false);
  f.panel.chooseMode("files", f.cx);
  await f.settle();
  assert.ok(f.panel.rows().every(r => r.heading || r.filename));
  f.layout.active = "search";
  f.panel.toggle({ stack: "panel-body", child: "search" }, f.cx);
  f.panel.asked(f.cx);
  await f.settle();
  assert.equal(f.panel.mode, "text");
  assert.equal(f.panel.options().include, "./docs\\[old\\]");
  assert.equal(f.panel.options().to, "new");
  f.pane.cwd = "/other";
  f.panel.place(f.cx);
  await f.settle();
  assert.equal(f.panel.options().include, "");
  assert.equal(f.panel.query.value(), "");
  assert.equal(f.panel.options().replacing, false);
  f.pane.cwd = "/repo";
  f.panel.place(f.cx);
  await f.settle();
  assert.equal(f.panel.query.value(), "picked");
  assert.equal(f.panel.options().to, "new");
});

test("late filename and text tasks cannot populate or open results in another project", async () => {
  const oldNames = deferred(), oldText = deferred(), started = deferred();
  const f = fixture({ ops: {
    listFiles: (root, on) => on ? Promise.resolve({ paths: ["remote-needle.js"] }) : oldNames.promise,
    find: (root, on, o, stale) => {
      if (on) return Promise.resolve({ files: [], count: 0 });
      started.resolve(stale);
      return oldText.promise;
    },
  } });
  f.tree.find.focus();
  f.tree.find.type("needle");
  f.panel.asked(f.cx);
  const stale = await started.promise;
  f.space.machine = "ssh"; // Same absolute path on another machine.
  assert.equal(stale(), true);
  f.panel.place(f.cx);
  oldNames.resolve({ paths: ["local-needle.js"] });
  oldText.resolve({ files: [{ path: "local.txt", matches: [] }], count: 1 });
  await f.settle();
  assert.equal(f.panel.query.value(), "");
  assert.equal(f.panel.rows().length, 0);
  f.panel.query.type("remote");
  f.panel.chooseMode("files", f.cx);
  await f.settle();
  assert.deepEqual(array(f.panel.rows().filter(r => r.f).map(r => r.f.path)), ["remote-needle.js"]);
  f.panel.command("list", f.cx);
  f.panel.key({ key: "enter" }, f.cx);
  assert.equal(f.shared.get("clfc-editor.open").on, "ssh");
  const oldRow = f.panel.rows().find(r => r.filename);
  f.panel.query.type("changed");
  f.shared.delete("clfc-editor.open");
  f.panel.open(oldRow.f, null, true);
  assert.equal(f.shared.has("clfc-editor.open"), false);
});

test("filename listing uses real rg and matches filename before folder hits", async () => {
  const root = fileURLToPath(new URL("..", import.meta.url));
  const ops = functionsFrom(mod("clfc-search/ops"), { sh(args, options) {
    const r = spawnSync("sh", args, { cwd: options.cwd, encoding: "utf8" });
    return Promise.resolve({ code: r.status, stdout: r.stdout, stderr: r.stderr });
  } }, ["listFiles"]);
  const listing = await ops.listFiles(root, null);
  assert.ok(listing.paths.includes("tests/herdr-view.mjs"));
  assert.ok(!listing.paths.some(p => p === ".git" || p.startsWith(".git/")));
  const ranked = search.filenames(["herdr-view/doc.md", "tests/herdr-view.mjs", "tests/hv.md"], "herdr-view");
  assert.equal(ranked.files[0].path, "tests/herdr-view.mjs");
});

test("restart keeps the folder limit but requires opting back into Replace", async () => {
  const saved = new Map();
  const host = { localStorage: { getItem: key => saved.get(key), setItem: (key, value) => saved.set(key, value) } };
  const f = fixture({ host });
  f.shared.set(askKey, { folder: "/repo/docs[old]", query: "before", at: Date.now() });
  f.panel.asked(f.cx);
  await f.settle();
  f.panel.opt.replacing = true;
  f.panel.to.set_value("after");
  f.panel.keep();
  const after = fixture({ host });
  after.panel.place(after.cx);
  await after.settle();
  assert.equal(after.panel.query.value(), "before");
  assert.equal(after.panel.options().include, "./docs\\[old\\]");
  assert.equal(after.panel.canReplace(), false);
  assert.equal(after.panel.to.value(), "");
});

function filesView() {
  const handlers = {}, icons = [];
  let top = 0;
  const box = () => {
    const element = new Proxy({}, {get: (_, key) => (arg, fn) => {
      if (key === "when" && arg) fn(element);
      if (key === "on_mouse_down_out" || key === "on_scroll_wheel") handlers[key] = arg;
      return element;
    }});
    return element;
  };
  const f = fixture({
    ops: {waiting: () => false, openPane() {}},
    host: {
      theme: () => ({}), settings: () => ({}), window: () => ({active: true}),
      props: () => ({bare: true}), Input: {new: box}, div: box, h_flex: box, v_flex: box, svg: box,
      fileIcon: name => name, image: name => { icons.push(name); return box(); },
      prune: selection => selection,
    },
  });
  const {tree, cx} = f;
  tree.root = "/repo";
  tree.entries.set("", Array.from({length: 400}, (_, i) => ({name: `${i}.md`})));
  tree.scroll.offset = () => ({y: top});
  tree.scroll.viewport_size = () => ({height: 280});
  const render = y => { top = y; icons.length = 0; tree.render(cx); return icons; };
  return {...f, render, handlers, scrollTo: y => { top = y; }};
}

test("Files stops reclaiming focus after a press in the editor", () => {
  const f = filesView();
  f.render(0);
  f.tree.open("0.md", true, false, f.cx);
  f.pane.mod = "clfc-editor";
  f.timers.shift().fn(f.cx);
  assert.ok(f.tree.handle.is_focused());
  const editor = f.cx.focus_handle();
  f.handlers.on_mouse_down_out({}, f.cx);
  editor.focus();
  for (const timer of f.timers) timer.fn(f.cx);
  assert.ok(editor.is_focused(), "Files stole focus from Editor");
});

test("Files draws nearby icons but keeps offscreen paths for keyboard navigation", () => {
  const f = filesView();
  const first = f.render(0);
  assert.ok(first.includes("0.md"));
  assert.ok(!first.includes("390.md"), "built offscreen icon");
  assert.equal(f.tree.tree.length, 400);
  const last = f.render(390 * 28);
  assert.ok(last.includes("399.md"));
  assert.ok(!last.includes("0.md"));
  assert.equal(f.tree.tree[390], "390.md");
});

test("Files refreshes after native scrolling and exposes a distant keyboard target", () => {
  const f = filesView();
  let redraws = 0;
  f.cx.notify = () => redraws++;
  f.render(0);
  f.handlers.on_scroll_wheel({}, f.cx);
  f.scrollTo(390 * 28);
  for (const timer of f.timers) timer.fn(f.cx);
  assert.ok(redraws > 0);
  f.tree.handle.focus();
  f.tree.cursor = "389.md";
  f.tree.treeKey({key: "down"}, f.cx);
  assert.ok(f.render(0).includes("390.md"));
});
