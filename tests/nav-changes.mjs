import assert from "node:assert/strict";
import test from "node:test";
import { events, functionsFrom, view } from "./herdr-view.mjs";

const mod = name => new URL(`../mods/${name}.js`, import.meta.url);
const git = functionsFrom(mod("clfc-changes/git"), {}, [
  "READ", "statusArgs", "refArgs", "stashArgs", "parseStatus", "parseNumstat",
  "hash", "logArgs", "mergedArgs", "oid", "parseRefs", "parseStashes", "parseLog",
]);
const { layout: lanes } = functionsFrom(mod("clfc-changes/lanes"), {}, ["layout"]);
const { perform } = functionsFrom(mod("clfc-changes/ops"), { probe() {} }, ["perform"]);
const status = [
  "# branch.head main",
  "1 MM N... 100644 100644 100644 a b src/both.js",
  "? src/new.js",
  "",
].join("\0");

function element() {
  const node = { children: [] };
  const el = new Proxy({}, { get: (_, method) => {
    if (method === "node") return node;
    return (...args) => {
      if (method === "when" && args[0]) args[1](el);
      if (method === "child") node.children.push(args[0]);
      if (method === "children") node.children.push(...args[0]);
      if (method === "id" || method === "on_click" || method === "on_key_down") node[method] = args[0];
      return el;
    };
  } });
  return el;
}

function flatten(el) {
  return el?.node ? [el.node, ...el.node.children.flatMap(flatten)] : [el];
}

function fixture() {
  const store = new Map([["view", "refs"]]), state = new Map(), runs = [], publications = [], writes = [], overlays = [];
  const at = { tab: "tab-a", pane: "pane-a", cwd: "/repo", on: null, repo: "/repo", status, shown: true };
  const writer = { id: "codex", tool: "codex", label: "Codex" };
  let writerChecks = 0, initializing = true;
  function input() {
    let value = "";
    return { value: () => value, set_value: text => { value = text; }, on() {}, set_auto_grow() {} };
  }
  const { cx, settle } = events();
  Object.assign(cx, { focus_handle: () => ({}), stop_propagation() {} });
  const ops = {
    waiting: () => false,
    probe: async () => at.repo ? { root: at.repo, state: null } : null,
    below: async () => [],
    perform: async request => { writes.push(request); return perform(request); },
  };
  const panel = view(mod("clfc-changes/main"), {
    git, lanes, ops, checking: () => initializing, props: () => ({ bare: true }),
    theme: () => ({}), settings: () => ({}), app: () => ({ platform: "macos" }),
    focused: () => ({ tab: at.tab, pane: at.pane, cwd: at.cwd }),
    spaces: () => [{ active: true, machine: at.on, tabs: [{ id: at.tab }] }],
    panes: () => [{ pane: at.pane, tab: at.tab, cwd: at.cwd, terminal: "t1" }],
    layout: () => ({ content: { mod: "clfc-changes" }, hidden: !at.shown }),
    openOverlay: options => overlays.push(options),
    localStorage: { getItem: key => store.get(key), setItem: (key, value) => store.set(key, value) },
    exec: async (_bin, args) => ({ code: 0, stdout: args.includes("status") ? at.status : "" }),
    shared: key => state.get(key),
    setShared: (key, value) => {
      state.set(key, JSON.parse(JSON.stringify(value)));
      if (key === "clfc.changes") publications.push(state.get(key));
    },
    run: (command, args) => runs.push({ command, args: structuredClone(args) }),
    VirtualListScrollHandle: { new: () => ({}) },
    TextareaState: { new: input }, InputState: { new: input }, Textarea: { new: element },
    Button: { new: id => element().id(id) },
    Scrollbar: { vertical: element }, svg: element, div: element, h_flex: element, v_flex: element,
    write: {
      writer: () => writer,
      available: async () => { writerChecks++; return new Set([writer.tool]); },
      gather: async () => ({}), prompt: () => "",
      write: async () => { writes.push("AI"); return { message: "Generated" }; },
    },
  });
  panel.init({}, cx);
  initializing = false;
  Object.assign(panel, {
    survey() {}, watch() {}, splitter: element,
    graph: () => element().id("test-graph"),
    refs: () => element().id("test-refs"),
  });
  const draw = () => flatten(panel.render(cx));
  const click = id => {
    const node = draw().find(node => node?.id === id);
    assert.ok(node?.on_click, id);
    node.on_click({}, cx);
  };
  const refresh = async () => { panel.refresh(cx); await settle(); };
  return { at, cx, ops, panel, refresh, settle, draw, click, runs, state, publications, writes, overlays, checks: () => writerChecks };
}

test("Working Tree lists both groups and routes each diff in the actual tab", async () => {
  const { panel, refresh, draw, click, runs, state, overlays, checks } = fixture();
  await refresh();
  assert.equal(panel.view, "work");
  assert.ok(draw().includes("Working Tree"));
  assert.ok(draw().includes("UNSTAGED · 2"));
  assert.ok(draw().includes("STAGED · 1"));
  assert.ok(!draw().includes("Git Panel"));
  assert.ok(!draw().some(node => ["git-view-refs", "git-view-graph", "git-write", "git-message"].includes(node?.id)));
  assert.equal(checks(), 0);
  click("git-branch-picker-button");
  assert.equal(overlays[0].props.branchPicker.root, "/repo");

  click("git-view-history");
  assert.ok(draw().some(node => node?.id === "test-refs"));
  click("git-view-graph");
  assert.ok(draw().some(node => node?.id === "test-graph"));
  click("git-view-working-tree");
  panel.sel = { kind: "commit", sha: "history-selection" };
  for (const group of ["unstaged", "staged"]) {
    click(`git-w-${group}-0`);
    const { at, tab, review } = state.get("clfc-editor.open");
    const request = { tab, ...review };
    assert.ok(at > 0);
    assert.deepEqual(request, {
      tab: "tab-a", on: null, root: "/repo", source: { kind: "work" }, path: "src/both.js", group,
    });
  }
  assert.deepEqual(runs[0], {
    command: "pane.split", args: { pane: "pane-a", direction: "right", mod: "clfc-editor", props: { tab: "tab-a" } },
  });
  assert.equal(panel.sel.sha, "history-selection");
});

test("count follows tab and repository, deduplicates paths and clears without a repo", async () => {
  const { at, cx, ops, panel, refresh, draw, settle, state, publications } = fixture();
  await refresh();
  assert.deepEqual(state.get("clfc.changes"), { root: "/repo", on: null, tab: "tab-a", count: 2 });
  await refresh();
  assert.equal(publications.length, 1);

  at.tab = "tab-b";
  draw();
  await settle();
  assert.deepEqual(state.get("clfc.changes"), { root: "/repo", on: null, tab: "tab-b", count: 2 });

  const probe = ops.probe;
  let finishProbe;
  ops.probe = () => new Promise(resolve => { finishProbe = resolve; });
  panel.refresh(cx);
  at.tab = "ssh/tab-c";
  at.pane = "ssh/pane-c";
  at.on = "ssh";
  at.cwd = at.repo = "/another";
  at.status = "";
  finishProbe({ root: "/repo" });
  ops.probe = probe;
  await settle();
  assert.deepEqual(publications.at(-1), { root: "/repo", on: null, tab: "tab-b", count: 2 });

  await refresh();
  assert.deepEqual(state.get("clfc.changes"), { root: "/another", on: "ssh", tab: "ssh/tab-c", count: 0 });
  at.repo = null;
  await refresh();
  assert.equal(state.get("clfc.changes"), null);
});

test("writer takes an explicit action after expansion; draft and SSH write guard still apply", async () => {
  const { at, panel, cx, refresh, draw, click, settle, checks, writes } = fixture();
  at.on = "ssh";
  await refresh();
  panel.setDraft(panel.draftKey, "Draft");
  panel.generate(cx);
  await settle();
  assert.deepEqual(writes, []);
  assert.equal(checks(), 1);
  assert.ok(draw().some(node => node?.id === "git-write"));
  click("git-write");
  await settle();
  assert.deepEqual(writes, ["AI"]);
  assert.equal(panel.message, "Generated");
  click("git-commit-toggle");
  assert.ok(!draw().some(node => node?.id === "git-write"));
  click("git-commit-toggle");
  const message = draw().find(node => node?.id === "git-message");
  message.on_key_down({ key: "enter", modifiers: { platform: true } }, cx);
  await settle();
  assert.equal(writes[1].op, "commit");
  assert.equal(writes[1].on, "ssh");
  assert.equal(panel.note.error, "SSH repositories are read-only");
  assert.equal(panel.message, "Generated");
});
