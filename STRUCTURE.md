# STRUCTURE — Εργαστήριο Κυκλωμάτων (circuit-lab)

Compact map for AIs/humans. Single-file web app, no build, no deps (only Google Font Fira Sans). UI language: Greek.

## Files
- `index.html` — whole app (HTML + CSS + JS in one `<script>{...}</script>` block).
- `STRUCTURE.md` — this file. `README.md` — user-facing intro.

## index.html layout (top → bottom)
1. `<style>`: theme vars (`--ink --cv --grid --sel --band`, light/dark via `light-dark()`), layout grid `.app` = palette | stage | side; `@media(max-width:900px)` stacks; `@media print` shows only `#print` (A4 landscape sheet).
2. Markup: `header.top` (toolbar ids: `ex` examples, `play`, `sym` symbol view, `spd` speed, `flow`, `vals`, `undo`, `reset`, `clear`, `io`, `prn`), `#pal` palette, `#stage>#cv` canvas, `#side` panel, modals `#mio` (save/load JSON) and `#mpr` (print), `#print` (print sheet), `#kc` (hidden color probes).
3. Script sections (search for the `/* ... */` headers):
   - helpers: `fmt` (SI units, Greek decimal comma), `ema`, `pnjlim`, `diode`, `zrev`, `bjt`, `energize`.
   - drawing helpers: `ln dot circ rc ut ah glow leads` (local units, 1 unit = 1 grid cell).
   - `/* component types */` — `def(key,{...})` registry `T`. Type fields: `n` name, `ds` designator prefix (R,C,F,S…), `pins` [[x,y]], `pn` pin names, `box`, `lo` label offset, `d` defaults, `pd` prop defs `[key,label,unit,kind(chk|sel|rng|txt|num),opts]`, `info` (Greek teaching text), `nl` nonlinear flag, `st(e,S)` stamp, `post(e,dt)` after-step state (trips, burn, cap/ind memory), `click(e)` toggle, `status(e)`, `lb(e)` label, `paths(e)` current-dot paths `[[pts,i]]`, `dr(c,e)` IEC symbol draw, `rl(c,e)` realistic draw (set from `RL` map).
   - Types: bat ac sup res pot ldr cap ind lamp led dio zen npn pnp sw btn sw2 swx fuse mcb rcd sock load mot buz hum gnd tst am vm rel imp; `/* extra components */`: trf (ideal transformer via controlled-source stamps) tmr (staircase timer, real seconds) pir thr pcell isrc kwh.
   - `/* realistic drawings */`: `RL` map (photo-like parts: resistor colour bands from value, LED dome, DIN breakers, wall-switch plates, multimeter with live LCD…), helpers `rr lgr leg legs txt plate`.
   - View mode: canvas uses `rl` by default; `symMode` (toolbar «Σύμβολα» = print preview) and print (`K.print`) use `dr` IEC symbols. `drawEl` picks.
   - `PAL` palette groups (type + preset props). `EX` examples `{g,n,s(speed),i(html),e:[[t,x,y,rot,props]],w:[[color,[[x,y]...]]]}`.
   - state: `els`, `wires` ({a,b,c}), `sel`, `tool`, `view`, `Sim`, `topo`.
   - `rebuild()` — grid points → split wires at T-junctions → union-find nets → BFS spanning tree for wire-current flows; `desig()` auto designators.
   - simulation: `S` stamper (`g` conductance, `i` current source, `a/c` raw Jacobian; measure mode `S.m=1` fills `e.I` pin currents), `solve` (dense Gauss, partial pivot), `step(dt)` (Newton loop for nonlinear, gmin 1e-9, backward-Euler caps/inductors, Norton sources), `flows()` wire currents from pin currents.
   - rendering: `scene(ctx,opts)` (grid, wires, junctions, elements, animated dots, labels; also used for print with palette `PK`), `draw(dr)` advances dot phases.
   - interaction: pointer (place / wire L-shape / move with attached wire ends / pan / click-toggle), wheel zoom, keys R Del Ctrl+Z W Space Esc.
   - side panel: `renderSide`, `propsHTML`, `updReadings`, `drawScope` (oscilloscope of selected part).
   - print: `printImage` (B/W canvas → PNG), `buildPrint` (drawing + legend table + conductor legend + title block), `window.print()`.
   - start: restore from `localStorage['ckt-lab-1']` or load example 0; `requestAnimationFrame(frame)`.

## Model conventions
- Ground/datum = pin index -1 in stamps. Supply N & PE bonded to datum (TN system); human/tester/ground connect to datum.
- `e.I[k]` = current entering element at pin k from the wire. Dots move along +I (conventional); `flowE` reverses (electron flow).
- AC shown in slow motion via `Sim.speed` (×0.02 → 50 Hz ≈ 1 cycle/s). RMS via EMA τ=40 ms sim time (`e.s.i2`, `e.s.v2`).
- Trips: fuse/mcb rms > In; rcd rms(I_L+I_N) > IΔn; lamp burns at 3.5×W; LED burns > 80 mA.
- Debug hook: `window.__ckt` {T, EX, loadEx, step, els, topo, Sim, flows}.

## Add a component
`def('key',{n:'Όνομα',ds:'X',d:{...},pd:[...],info:'...',st(e,S){...},dr(c,e){...}})` then add `['key','Label',{preset}]` to a `PAL` group.
