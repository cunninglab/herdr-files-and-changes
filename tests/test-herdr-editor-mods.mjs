import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, writeFileSync, linkSync, symlinkSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import test from 'node:test';
import { events, functionsFrom, view } from './herdr-view.mjs';

const mod = name => new URL(`../mods/${name}.js`, import.meta.url);
const previews = functionsFrom(mod('clfc-editor/preview'), {}, ['format', 'binary', 'csv', 'discard']);
const edit = functionsFrom(mod('clfc-editor/edit'), {}, ['indent','markdownLinks','firstUrl']);
const search = functionsFrom(mod('clfc-search/search'), {}, ['parse','args','apply','plain','MOST']);
const note = '/project/a.md';

function fixture() {
  const disk = new Map([[note, 'before\n']]);
  const state = new Map(), storage = new Map(), clicks = new Map();
  const host = {
    readTextFile: async path => disk.get(path) ?? null,
    async writeTextFile(path, text, expected) {
      if (disk.get(path) !== expected) throw Error('stale');
      disk.set(path, text);
    },
    shared: k => state.get(k), setShared: (k,v) => state.set(k,v),
  };
  host.hasDraft = functionsFrom(mod('clfc-search/drafts'), {
    ...host, exec: async (bin,args) => ({code: spawnSync(bin,args).status}),
  }, ['hasDraft']).hasDraft;
  function row() {
    let id;
    const el = new Proxy({}, {get: (_, method) => arg => {
      if (method === 'id') id = arg;
      if (method === 'on_click') clicks.set(id, arg);
      return el;
    }});
    return el;
  }
  const {cx, settle} = events();
  cx.timer.after = () => {};
  const editor = view(mod('clfc-editor/main'), {
    ...host, previews, edit, VirtualListScrollHandle: {new: () => ({})}, h_flex: row, div: row, theme: () => ({}), settings: () => ({}),
    keys: () => [], checking: () => false, notify() {}, console,
    localStorage: {setItem: (k,v) => storage.set(k,v), getItem: k => storage.get(k)},
    InputState: { new: () => ({on(){}, value: () => ''}) },
    ScrollHandle: { new: () => ({release(){}}) },
    EditorState: { new: opts => ({...opts, value: () => opts.value, on(){}, focus(){}, release(){}}) },
  });
  Object.assign(editor, {docs: [], tab: 'tab', serial: 0, split: null, head(){}, measure(){},
    textStats(){}, focus(){}, refreshPreview(){}, look(){}, refreshMarkdown(){}});
  editor.cur = editor.newSide(); editor.sides = [editor.cur];
  async function open(path, options = {}) {
    editor.load({path, ...options}, cx);
    await settle();
    const d = editor.doc();
    assert.ok(!d.error, d.error);
    return d;
  }
  function type(d, text) {
    d.state.value = () => text;
    editor.changed(d,cx);
  }
  const ops = functionsFrom(mod('clfc-search/ops'), {
    ...host, search, needsGit: () => false,
    sh: async () => ({code: 0, stdout: JSON.stringify({type:'match', data: {
      path:{text:'./a.md'}, lines:{text:'before\n'}, line_number:1,
      submatches:[{start:0,end:6,match:{text:'before'},replacement:{text:'after'}}],
    }})+'\n'+JSON.stringify({type:'summary',data:{}})+'\n'}),
  }, ['find','replace','restore']);
  return {disk, state, storage, host, cx, settle, editor, open, type, clicks, ops};
}

test('one temporary slot, reading by type, edit keeps draft; same path on SSH is separate',async () => {
  const {editor, open, type, disk, state, storage, cx} = fixture();
  disk.set('/t.tsv','name\tvalue\n中文\t42');
  assert.equal((await open('/t.tsv',{temporary:true})).preview,true);
  const d = await open(note,{temporary:true});
  assert.equal(d.preview,true);
  assert.equal(editor.docs.length,1);
  editor.unpreview(d,null,cx);
  type(d,'draft'); editor.store();
  assert.equal(d.temporary,false);
  assert.equal(disk.get(note),'before\n');
  assert.equal(JSON.parse(storage.get('state')).open[0].draft,'draft');
  assert.equal(state.get('clfc-editor.drafts').tab[0],note);
  assert.equal((await open(note,{on:'ssh'})).state.readonly,true);
  assert.equal(editor.docs.length,2);
});

test('selected hits go to source; conflict retry and input during pending save keep both versions', async () => {
  const {editor, open, type, disk, clicks, cx, settle} = fixture();
  const d = await open(note,{select:{line:1,start:0,end:0}});
  assert.equal(d.preview,false);
  type(d,'mine'); disk.set(note,'agent2');
  editor.save(d,cx); await settle();
  assert.equal(d.notice,'changed');
  editor.notice({},d); disk.set(note,'agent3');
  clicks.get(`fe-n-mine-${d.n}`)({},cx);
  editor.save(d,cx); await settle();
  assert.equal(d.notice,'changed'); assert.equal(disk.get(note),'agent3');
  editor.notice({},d); clicks.get(`fe-n-mine-${d.n}`)({},cx);
  editor.save(d,cx); type(d,'later'); await settle();
  assert.equal(disk.get(note),'mine'); assert.equal(d.dirty,true);
  editor.save(d,cx); await settle();
  assert.equal(disk.get(note),'later'); assert.equal(d.dirty,false);
});

test('missing, unreadable, binary and truncated files cannot overwrite disk', async () => {
  for (const text of [null, '\0abc', 'x'.repeat(400001)]) {
    const {disk,editor,cx,settle} = fixture(); disk.set(note,text);
    editor.load({path:note},cx); await settle();
    const d = editor.doc(); assert.ok(d.error || d.readonly);
    editor.save(d,cx); await settle(); assert.equal(disk.get(note),text);
  }
});

test('replace / undo skip dirty drafts, remote files and unrelated edits since search', async () => {
  const {disk, state, ops} = fixture();
  const found = await ops.find('/project',null,{query:'before',replacing:true,to:'after'});
  assert.ok(!found.error, found.error);
  const plan = found.files.map(f => ({...f,edits:f.matches}));
  assert.equal(plan.length,1);
  const replace = on => ops.replace('/project',on,plan);
  assert.equal((await replace('ssh')).missed.length,1);
  state.set('clfc-editor.drafts',{other:[note]});
  assert.match((await replace()).missed[0].why,/draft/);
  state.clear(); disk.set(note,'before\nextra line');
  assert.equal((await replace()).missed.length,1);
  assert.equal(disk.get(note),'before\nextra line');
  disk.set(note,'before\n');
  const {changed} = await replace(); assert.equal(disk.get(note),'after\n');
  state.set('clfc-editor.drafts',{other:[note]});
  assert.equal((await ops.restore(null,changed)).restored,0);
  state.clear(); disk.set(note,'agent');
  assert.equal((await ops.restore(null,changed)).restored,0);
  disk.set(note,'after\n'); assert.equal((await ops.restore(null,changed)).restored,1);
  assert.equal(disk.get(note),'before\n');
});

test('terminal location reuses only this tab’s pane, otherwise splits beside the caller', async () => {
  let panes = [{tab:'t',pane:'term'},{tab:'other',mod:'clfc-editor',pane:'unrelated'}];
  let action, open;
  const {handleLink} = functionsFrom(mod('clfc-links/link'),{
    panes:()=>panes, run:(name,args)=>action={name,...args}, setShared:(_,v)=>open=v, exec:async()=>({code:0}),
  },['handleLink']);
  const req = {link:{kind:'file',path:note,raw:'./a.md:42:7'},source:{tab:'t',pane:'term'}};
  await handleLink(req); assert.equal(action.name,'pane.split'); assert.equal(action.pane,'term');
  assert.deepEqual({...open.select},{line:42,start:6,end:6});
  panes.push({tab:'t',mod:'clfc-editor',pane:'here'});
  await handleLink(req); assert.deepEqual(action,{name:'pane.focus',pane:'here'});
});

test('no optional apps required; local Quick Look and configured TUI preserve literal path',async () => {
  const {host,state} = fixture();
  const calls = [];
  const config = functionsFrom(mod('clfc-files/app-config'),{},['config','defaults','labels']);
  const app = {id:'optional',label:'Optional',targets:['file'],extensions:['.md'],
    launch:{macos:{command:'mytool',args:['{path}'],terminal:true}}};
  const {load,open,choices} = functionsFrom(mod('clfc-files/external-apps'),{
    ...host,...config,window:()=>({platform:'macos'}),appHome:()=>'/profile',focused:()=>({pane:'p'}),
    readTextFile:async p=>p.endsWith('clfc-external-apps.json')?JSON.stringify({apps:[app]}):null,
    run:(name,args)=>calls.push([name,args]),exec:async(name,args)=>{calls.push([name,args]);return {code:0};},
  },['load','open','choices']);
  const target = {path:"/tmp/中文 'a b'.md"};
  assert.equal(await load('ssh'),null);
  assert.ok(choices(await load(null),target).some(c=>c.id==='quick-look'));
  await open('quick-look',target); assert.equal(calls.at(-1)[1][1],target.path);
  await open('optional',target); assert.deepEqual([...calls.at(-1)[1].argv],['mytool',target.path]);
  state.set('clfc-editor.drafts',{t:[target.path]});
  assert.match((await open('default',target)).error,/draft/);
  for (const file of ['external-apps','app-config','drafts']) {
    assert.equal(readFileSync(mod('clfc-files/'+file),'utf8'),readFileSync(mod('clfc-search/'+file),'utf8'));
  }
});

test('SSH refuses tree changes, Git actions, staging and project replacement before any write', async () => {
  const notices = [];
  const tree = view(mod('clfc-files/main'), {notify: n => notices.push(n.title)});
  for (const op of ['delete', 'make', 'move', 'paste']) tree.act({op, on:'ssh'});
  assert.equal(notices.length,4);
  assert.ok(notices.every(n=>n.includes('read-only')));
  const git = functionsFrom(mod('clfc-changes/ops'), {probe(){}},['perform']);
  assert.match((await git.perform({on:'ssh',op:'branch-delete'})).error,/read-only/);
  const diff = view(mod('clfc-diff/main'), {review:{}});
  diff.req = {on:'ssh'};
  diff.stageHunk({},0,events().cx);
  assert.match(diff.actionError,/read-only/);
  const searchPanel = view(mod('clfc-search/main'));
  searchPanel.fresh = () => true;
  searchPanel.result = {on:'ssh',o:{replacing:true}};
  assert.equal(searchPanel.canReplace(),false);
});

test('alias of a draft blocks replacement and undo by file identity', async t => {
  const dir = mkdtempSync(tmpdir() + '/herdr-alias-');
  t.after(() => rmSync(dir,{recursive:true,force:true}));
  const file = dir + '/a.md';
  writeFileSync(file,'before\n');
  linkSync(file,dir+'/alias.md'); symlinkSync(file,dir+"/中文 'link.md");
  const {disk,state,ops,host} = fixture();
  disk.set(file,'before\n');
  const found = await ops.find(dir,null,{query:'before',replacing:true,to:'after'});
  const plan = found.files.map(f => ({...f,edits:f.matches}));
  for (const alias of [dir+'/alias.md',dir+"/中文 'link.md",dir+'/A.MD']) {
    state.set('clfc-editor.drafts',{other:[alias]});
    if (alias.endsWith('A.MD') && spawnSync('/bin/test',[alias,'-ef',file]).status !== 0) continue;
    assert.equal(await host.hasDraft(file),true);
    assert.match((await ops.replace(dir,null,plan)).missed[0].why,/draft/);
    assert.equal((await ops.restore(null,[{abs:file,after:'before\n',before:'old'}])).restored,0);
    assert.equal(disk.get(file),'before\n');
  }
  writeFileSync(dir+'/other.md','other');
  assert.equal(await host.hasDraft(dir+'/other.md'),false);
});

test('commas in a TSV header stay in one column', async () => {
  const {editor,open,disk} = fixture();
  disk.set('/a.TSV','a,b,c\tnumber\nlabel\t42');
  const d = await open('/a.TSV'); editor.loadCsv(d);
  assert.equal(d.csv.columns,2);
  assert.equal(d.csv.rows[0].cells[0].display,'a,b,c');
});

test('Diff ignores editor writes and returns to the same unsaved document', async () => {
  const {editor, open, type, disk, state, cx, settle} = fixture();
  const doc = await open(note);
  type(doc, 'draft');
  editor.review = {visible: true};
  editor.command('save', cx);
  editor.command('close', cx);
  await settle();
  assert.equal(editor.review.visible, false);
  assert.equal(editor.doc(), doc);
  assert.equal(doc.text, 'draft');
  assert.equal(disk.get(note), 'before\n');
  assert.equal(state.get('clfc-editor.drafts').tab[0], note);
  editor.command('save', cx);
  await settle();
  assert.equal(disk.get(note), 'draft');
});

test('only unmodified Escape cancels an in-progress CSV cell', async () => {
  const {editor, open, disk, cx} = fixture();
  disk.set('/data.csv','a,b\n1,2');
  const doc = await open('/data.csv');
  const entry = doc.csvEdit = {row: 0, col: 1};
  let cancelled = 0;
  editor.finishCsv = (_, __, cancel) => { if (cancel) cancelled++; };
  cx.stop_propagation = () => {};
  for (const key of ['shift','alt','control','platform','function']) {
    editor.previewKey({key:'escape', modifiers:{[key]:true}}, cx);
    assert.equal(cancelled, 0, key);
    assert.equal(doc.csvEdit, entry);
  }
  editor.previewKey({key:'escape', modifiers:{}}, cx);
  assert.equal(cancelled, 1);
});

test('a literal local :42 filename is not a location, native locations win', async () => {
  let request;
  const { handleLink } = functionsFrom(mod('clfc-links/link'), {
    exec: async () => ({ code: 0 }), panes: () => [{tab:'t', pane:'p'}],
    setShared: (key, value) => { assert.equal(key, 'clfc-editor.open'); request = value; }, run() {},
  }, ['handleLink']);
  const link = {kind:'file', path:'/demo/report:42', raw:'./report:42'};
  const source = {tab:'t',pane:'p'};
  await handleLink({link,source});
  assert.equal(request.path,link.path);
  assert.equal(request.select,null);
  await handleLink({link:{...link, line:4, column:2},source});
  assert.deepEqual({...request.select},{line:4,start:1,end:1});
});

test('the default repository probe does not contact GitHub', async () => {
  const calls = [];
  const {repo} = functionsFrom(mod('clfc-changes/hub'),{exec: async (...args) => calls.push(args)},['repo']);
  assert.equal(await repo('/demo',null), null);
  assert.deepEqual(calls, []);
});

test('Edit in preview takes the keyboard and keeps the same draft across Preview', async () => {
  const {editor, open, type, disk, cx} = fixture();
  const d = await open(note, {temporary:true});
  let focused = false;
  delete editor.focus;
  editor.handle = {focus() { focused = false; }};
  d.state.focus = () => { focused = true; };
  editor.button = (_t, _id, label, _hint, click) => ({label, click});
  const buttons = () => editor.acts({}, editor.cur, editor.doc());
  assert.equal(buttons()[0].label, 'Edit');
  buttons()[0].click(cx);
  assert.ok(focused);
  type(d, 'draft');
  buttons().find(b => b.label === 'Preview').click(cx);
  assert.equal(focused, false);
  buttons()[0].click(cx);
  assert.ok(focused);
  assert.equal(d.state.value(), 'draft');
  assert.equal(disk.get(note), 'before\n');
  await open(note, {on:'ssh'});
  assert.ok(!buttons().some(b => b.label === 'Edit'));
});
