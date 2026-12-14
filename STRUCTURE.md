# STRUCTURE — Εργαστήριο Κυκλωμάτων (circuit-lab)

Compact map for AIs/humans. Single-file web app, no build, no deps (only Google Font Fira Sans). UI language: Greek.

## Files
- `index.html` — whole app (HTML + CSS + JS in one `<script>{...}</script>` block).
- `STRUCTURE.md` — this file. `README.md` — user-facing intro (+ install steps).
- PWA: `manifest.webmanifest`, `sw.js` (cache `ckt-lab-vN`, network-first with cache fallback; bump V when core files change), `icon.svg`, `icon-192.png`, `icon-512.png`. index.html `pwa()` (before `window.__ckt`) adds manifest/icon links and registers sw.js only on http(s) top-level pages (not in the artifact iframe, not file://); toolbar `#inst` shown on `beforeinstallprompt`.

## English UI (top of script)
- `I18N_EN` = Greek fragment → English (built from every Greek literal/HTML text). Greek stays the internal language (prop values, comparisons). `LANG` from localStorage 'ckt-lab-lang' ("en"/"el"); toolbar `#lang` (data-notr) → `setLang` reloads. In English: `tr(s)` (exact match, else longest-first regex of keys with letter boundaries, Γn→Cn, Πn→Pn, decimal comma→dot, cached), patched canvas fillText/strokeText/measureText, `trStart` translates DOM text + title/placeholder/aria-label/label and keeps a MutationObserver. Add a new Greek UI string ⇒ add it to `I18N_EN`.
- tests/scenarios.js: regression check for the scenarios manager (rename/load/delete, desktop + phone; on phone opens #mm menu first). tests/mobile.js: phone portrait+landscape check (menu, sheets, tap-to-place, pinch zoom) + desktop untouched.

## index.html layout (top → bottom)
1. `<style>`: theme vars (`--ink --cv --grid --sel --band`, light/dark via `light-dark()`), layout grid `.app` = palette | stage | side; `@media(max-width:900px)` stacks; `@media print` shows only `#print` (A4 landscape sheet).
2. Markup: `header.top` (toolbar ids: `ex` scenarios dropdown (my scenarios + examples), `play`, `sym` symbol view, `spd` speed, `flow`, `vals`, `undo`, `redo`, `reset`, `clear`, `scn` scenarios manager, `io` export/import, `ffb` find-the-fault, `prn`, `tour`), `#pal` palette, `#stage>#cv` canvas, `#side` panel, overlays `#meter` (multimeter reading), `#ffbox` (find-the-fault panel), `#tourR/#tourB` (guided tour); modals `#msc` (scenarios: save current, rename, delete with 2-click confirm, restore examples), `#mio` (export/import JSON) and `#mpr` (print), `#print` (print sheet), `#kc` (hidden color probes).
3. Script sections (search for the `/* ... */` headers):
   - helpers: `fmt` (SI units, Greek decimal comma), `ema`, `pnjlim`, `diode`, `zrev`, `bjt`, `energize`.
   - drawing helpers: `ln dot circ rc ut ah glow leads` (local units, 1 unit = 1 grid cell).
   - `/* component types */` — `def(key,{...})` registry `T`. Type fields: `n` name, `ds` designator prefix (R,C,F,S…), `pins` [[x,y]], `pn` pin names, `box`, `lo` label offset, `d` defaults, `pd` prop defs `[key,label,unit,kind(chk|sel|rng|txt|num),opts]`, `info` (Greek teaching text), `nl` nonlinear flag, `st(e,S)` stamp, `post(e,dt)` after-step state (trips, burn, cap/ind memory), `click(e)` toggle, `status(e)`, `lb(e)` label, `paths(e)` current-dot paths `[[pts,i]]`, `dr(c,e)` IEC symbol draw, `rl(c,e)` realistic draw (set from `RL` map).
   - Types: bat ac sup res pot ldr cap ind lamp led dio zen npn pnp sw btn sw2 swx fuse mcb rcd sock load mot buz hum gnd tst am vm rel imp; `/* extra components */`: trf (ideal transformer via controlled-source stamps) tmr (staircase timer, real seconds) pir thr pcell isrc kwh.
   - `/* motors and three-phase */`: sup3 (L1-L3,N,PE; 120° shift), mcb3, km1 (series R-L companion `rlSt`), ka3 (delta R-L; rotation sign from space-vector angle of pin voltages, hum on missing phase). Star-delta/reversing gear (bnc, kt, m6) defined after `pil`.
   - `/* control gear */`: km contactor (A1 A2, 1-6, 13-14 NO, 21-22 NC, `fail` prop), ka aux relay (A1 A2, 11 com/12 NC/14 NO), th3 thermal overload (mains pass-through, 95-96 NC / 97-98 NO, trip on rms>Ir), thc changeover thermostat (C/NC/NO), pil pilot lamp. `pinTxt` prints terminal numbers in symbol/print view.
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
   - scenarios: `MY` user list `{id,n,c,s}` in `localStorage['ckt-lab-my']`; hidden examples `HID` in 'ckt-lab-hid'; renamed examples `NM` in 'ckt-lab-nm' (`exN(i)`). `exi` = example index or 'u'+id; `myOf`, `curName`, `fillEx`, `loadMy`, `scList`, `doRen`.
   - palette `icons()`: renders each part offscreen, measures drawn bounds, fits to tile.
   - start: restore from `localStorage['ckt-lab-1']` (saved `exv`=`exHash(exi)`; if a built-in example changed since, reload it) or load example 0; `requestAnimationFrame(frame)`.

## Phone layout (block «mobile layout» before `window.__ckt`)
- Media `MQ` = `(max-width:760px),(pointer:coarse) and (max-height:520px)` → body class `mobi` (CSS block after `.box .f…` rules; never name a body class `mob`, `.mob` = phone-only elements hidden on desktop).
- Header keeps `#ex`, `#play`, `#mm` (Μενού); `mApply` moves the other `.bar` children into `#mmp` (drop-down grid menu) and back on desktop. `#zfit` text → ⤢.
- `#mnav` bottom bar (data-m: pal, select, wire, undo, side). `#pal` and `#side` become bottom sheets (right drawers in landscape), open via body classes `mPal`/`mSide`/`mMenu`; `mOpen(k|null)`, `mToggle(k)`, `mUpd` (nav .on states, `#qa` quick actions Περιστροφή/Διαγραφή/Ιδιότητες when `sel`; hint hidden in select mode), `mReveal` pans the selected part above the sheet. setTool/renderSide call `window.mUpd?.()`. Picking a tile closes the sheet. Tour opens the sheet that holds its target.
- Touch on canvas: `PT` map of touch pointers; 2 fingers → `pinchStart` (`drag.k='pinch'`, zoom about midpoint + pan; cancels a started move/wire); lifting one finger continues as pan. Touch placement happens on pointerup (`drag.k='tap'` → `placeAt`) so a pinch never drops a part. Legend is pointer-events:none on phone.

## Model conventions
- Ground/datum = pin index -1 in stamps. Supply N & PE bonded to datum (TN system); human/tester/ground connect to datum.
- `e.I[k]` = current entering element at pin k from the wire. Dots move along +I (conventional); `flowE` reverses (electron flow).
- AC shown in slow motion via `Sim.speed` (×0.02 → 50 Hz ≈ 1 cycle/s). RMS via EMA τ=40 ms sim time (`e.s.i2`, `e.s.v2`).
- Trips: fuse/mcb rms > In; rcd rms(I_L+I_N) > IΔn; lamp burns at 3.5×W; LED burns > 80 mA.
- Debug hook: `window.__ckt` {cabCalc, cabRows, qzStart, QS, QZ, rebuild, wires, T, EX, loadEx, step, els, topo, Sim, flows, …}.
- EX[16]/EX[17] = George's fan + thermostat + KA/KM panel. 16 = original from shared chat (backfeed 97-98 → 22-21 → KA coil makes KA/KM chatter when the thermal trips). 17 = final: green=running, yellow=standby, red=any fault. Control L1 taken after 3P MCB via «Ελέγχου» MCB; separate «Σήμανσης» MCB (before 3P MCB) feeds lamps. KM coil: thermostat NC → 95-96 → A1. KA = standby relay on thermostat NO; yellow from KA 11-14. Red: signal L → KA 11-12 → KM 21-22, ∥ signal L → 97-98.
- `m3z(e)`: ka3 motor R,L; `e.s.stall` after 0.3 s of hum → locked-rotor current (Z/6, cos .35) so the thermal trips on phase loss.
- EX[17] also has white «Τάση σήμανσης» lamp (signal rail → N): off = signalling/N lost. Normal = white + exactly one of G/Y/R.
- tests/faults.js (node + playwright): 46 faults × 2 states on EX[17] (wire cuts, relay fails, burnt lamps via fx='open'); `OUT=/tmp/f.json node tests/faults.js && python3 tests/make-report.py /tmp/f.json` → tests/fault-report.md (wire names list WN in make-report.py follows EX[17].w order).
- Types after `pil`: `bnc` NC stop button (press = s.on, like btn), `kt` on-delay timer (pins A1,A2,15,16,18; s.t real seconds via rtime, s.done after Ts), `m6` 6-terminal motor (U1,V1,W1 top / U2,V2,W2 bottom; windings 0-3,1-4,2-5 via m3z; s.mode 'Υ'|'Δ' from space-vector magnitude).
- EX[18] reversing: KM1 (L1-L2-L3) / KM2 (L1↔L3), interlock via each other's 21-22, self-hold 13-14, NC STOP, green/yellow on coil A1, red from 97-98. Both buttons at once → phase short → 3P MCB trips (teaches mechanical interlock).
- EX[19] star-delta: KM1 main + KT; KT 15-16 → KMΔ 21-22 → KMΥ coil; KT 15-18 → KMΥ 21-22 → KMΔ coil. Tested: Υ 3.9 A → Δ 11.7 A after 3 s, never both.
- Types `blt` lamp-test pushbutton (in + 3 separate NO outs; push via `isPush(t)` = btn|bnc|blt) and `gd` 2-pole main switch (rcd-like pins, click toggles). Defined after `m6`.
- EX[17] lamp test: green/red lamps moved up (20,-6)/(22,-6) with wires from KM 14/22; `blt` at (50,-14) fed from signal rail end (43,-23); outs → green (20,0), red (22,-1), yellow (38,-7). faults.js also runs lamp test (`lt`); make-report.py WN list = EX[17].w order.
- EX[20] staircase timer (`tmr`, 3 parallel btns, 3 lamps). EX[21] home board: sup → kwh → gd → rcd → L bar y=6, N bar y=26, PE bar y=28; MCBs Φωτισμός C10, Πρίζες C16, Θερμοσίφωνας C20 with `len`/`use` set.
- Cable calc (features block): mcb/mcb3 have `cab:1` + props `len` (m, 0 = off), `mm2` ('αυτόματη' or '1,5'…'25'), `use`. `cabSec` (auto section from max-MCB table IZ), `cabCalc` (ΔU = 2·L·I/(56·S), 3φ √3, % of 230/400, limit 3 % lighting / 5 % other), `cabLb` (label suffix), `cabHTML` (#cab in side panel, refreshed in updReadings), `cabRows`/`cabTable` (print BOM sheet + PDF page «Γραμμές και καλώδια»).
- Quiz: `QZ` [{x:example index,q,a:[correct first,…],e}], `QS` state, `qzStart/qzNext/qzRender/qzOpen`, modal #mqz, toolbar #qz, best score in localStorage `ckt-lab-qz`. 10 random questions, answers shuffled.
- EX[22] earthing: `app` type (class I appliance: L,N,PE=case; `fault` L→case via Rf 50 Ω; status shows case voltage), rcd prop `byp` (bridged = no protection), PE path through sw «Αγωγός γείωσης» + res 0,5 Ω, `hum` touching case. Verified: PE+RCD → RCD trips; PE only → 2 V, 2 mA; no PE + RCD → trips; neither → 215 mA.
- PV (stage 2): `pv` string = photocurrent Isc=Wp/397·irr + diode (vt 20 V, Voc≈480 V, nl); `bes` 48 V battery (Norton, SoC updated with 1 s sim = 1 h); `inv` hybrid inverter pins L,N,PV+,PV−,B+,B−: MPPT = P&O on input conductance s.G each step; reads first `kwh` power (import +) and integrates battery power s.pb to drive import→0 (self-consumption, charge only from PV, SoC 10–99.5 %); AC output = negative conductance −P/Vrms² (only while grid Vrms>180 V, anti-islanding). EX[23] PV example. `kwh` label shows «εξαγωγή». Example dropdown groups now come from EX[].g.
- PLC (stage 3): `plc` type pins L,N,I1-I4 (top, spacing 2), C,Q1-Q4 (bottom); inputs ON when Vrms(Ik−N)>100 V; outputs = contacts C–Qk. Program text e.p.prg: rungs `Q1 = (I1 + Q1) * I2 * I3`, `/`=NOT, `+`=OR, `*`/space=AND, M1-8 markers, `T1(5) = expr` on-delay (real s). `plcParse` → {R,err}, `plcVal`, `plcScan` (in post), `plcSVG` live ladder (series/parallel layout) in side panel (#plcT textarea, #plcL load button, #plcV). EX[24] PLC start/stop.
- Home automation (types after `pcell`-era types, before RL block): `rol` tubular shutter motor (pins ↑,↓,N,PE(0,3); windings P/230² each, built-in limits stop at s.pos 0/100, s.jam if both windings live, travel Tt real s; click = set 50 %), `mag` reed door contact (p.open, click toggles, NC loop), `smt` Wi-Fi smart relay (L,N,S,O; needs L-N >100 V, rising edge on S-N toggles, click = phone command, Ts auto-off). Palette group 'Αυτοματισμοί σπιτιού'. EX[25] shutter, EX[26] relay alarm (KA1 on door loop always powered; KA1 11-12 or PIR → KA2 self-hold via reset NC → 11-14; siren + red; yellow = armed), EX[27] smart switch. 3 quiz questions.
- Lessons: toolbar #lsb → modal #mls (#lsl list, #lsc content). `LSN` [{t,x example,h html,q:[{q,a number,u unit,s solution}]}] (14 lessons, Ohm → star-delta), progress `LP` {d:{'i.j':1},c:current} in localStorage 'ckt-lab-ls'; `lsOk` ±3 % (min 0,01), `lsNum` accepts comma; `lsRender`, `lsOpen`.
- Floor plan (stage 4, block before `window.__ckt`): toolbar #fpb opens modal #mfp. `FPK` point kinds (lt light, so socket, th/ku/ac/pr/pp appliances with W, A, short `a`, plan letter `s`), `FPR` rooms of a fixed 12×10 m flat (metres), `FP` {d:[{k,x,y}], b board, mL, mS} saved in localStorage 'ckt-lab-fp' (`fpDemo` = sample). `fpCircuits` groups: lights by ≤mL (C10), kitchen sockets separate, other sockets ≤mS (C16), each appliance own line; order = nearest-neighbour chain from board (`fpChain`), length `fpLen` = Manhattan route + 2,5 m/point + 1; section via `cabSec`, ΔU = 2·L·In/(56·S). Drawing: `fpSym` symbols, `fpPlan` (screen + PDF, units px or mm per metre), `fpSL` single-line diagram. `fpRender` (canvases #fpc plan, #fps single-line, table #fpt), `fpBuild` → EX-like {E,W} in the home-board layout (L bus y=6, N y=26, PE y=28, MCB columns, lights sw+lamp spacing 8, sockets spacing 6, appliances sw+app), `fpSim` loads it (exi=-1), `fpPdf` 3 pages (plan+legend, single-line, circuits table). Main keydown ignores keys while any `.modal.open`.
- Wires join any point (pin/vertex) lying on their interior: route around pins. Geometry check script idea: list points on wire interiors, dangling ends, free pins.

## Add a component
`def('key',{n:'Όνομα',ds:'X',d:{...},pd:[...],info:'...',st(e,S){...},dr(c,e){...}})` then add `['key','Label',{preset}]` to a `PAL` group.

## Features block (end of script, before `window.__ckt`)
- State near `let els`: `redoS`, `FF` (find-fault), `clip` (copy buffer), `PR` (probes) — declared early to avoid TDZ during startup rebuild/load.
- Undo/redo: `pushUndo` clears `redoS`; `undo`/`redo` swap via `ser`/`load`. Keys Ctrl+Z, Ctrl+Y / Ctrl+Shift+Z.
- Groups: `sel={k:'g',els,wires}`; palette tool `box` or Shift+drag on empty → `boxSel`; `gDrag`/`gMove` move group + attached wire ends; `copySel`/`paste(atMouse)`; Ctrl+C/V/A/D; `groupHTML` side panel.
- Palette search `#psq` → `palFilter` (accent-insensitive `nrm`), Enter picks first tile.
- BOM: `bomRows()` groups by type+value (lamp colour); `bomHTML()` = 2nd print page (`#pbom` checkbox).
- PDF: `buildPdf()` draws A4 pages on canvas (`pgCanvas`, `tbl`, `fitT`), JPEG → `pdfBlob()` minimal PDF; `savePdf()` uses `claude.use('downloads')` (artifact declares `downloads`), else <a download>.
- Multimeter: palette tool `meter`; `probeClick` (red then black), `nodeAt`, `probeRenode` (called in `rebuild`), `probeUpd` (in `step`, EMA mean/rms), `meterUI`.
- Find the fault: `ffStart` picks a random current-carrying wire (`w.fx`, excluded from edges in `rebuild`), 2-pin element (`e.fx='open'`, skipped in stamping) or energized relay (`e.fx='coil'`, forces `s.on=0`). `ffCheck` (wire match via `chainOf`), `ffReveal`, `ffEnd`. `fx` is never serialized.
- Tour: `TOUR` steps {s selector, h html, pre}, `tourGo(i)`; auto-start on first visit (no 'ckt-lab-1' and no 'ckt-lab-tour').
