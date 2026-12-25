/* bTB-RISK Studio — decision matrix and advanced analysis pages.
   Loaded after app.js. Uses the same model (runModel) and the same case inputs (gather),
   so every number on these pages comes from the model the rest of the tool runs. */
'use strict';

/* ------------------------------------------------------------ helpers */
const ADV = { matrix:null, matrixKey:'', pair:null, pairKey:'', scatterKey:'r' };
const ADV_T = [30,60,90,120,153,210,270,365];
const ADV_NAMES = { r:'Infectivity r', ccC:'Post-process contamination level', ccP:'Post-process contamination probability',
  pHerd:'Herd-level incidence', serving:'Serving size', shedPos:'Load per reacting cow', dVal:'D-value',
  matur:'Maturation time', susc:'Susceptible fraction', bcg:'BCG efficacy', pWithin:'Within-herd prevalence', nHerd:'Herd size' };

function advRun(mod, iters){
  const o = gather(); o.iters = iters || 6000; mod(o);
  const W = windowAnalysis(o); return runModel(o, W);
}
const advLost = o => { o.pHerdA = 1e9; o.pHerdB = 1e-9; };
function advKey(){ const o = gather(); return JSON.stringify(o); }
function advQ(sorted, p){ return sorted[Math.min(sorted.length-1, Math.max(0, Math.floor((sorted.length-1)*p)))]; }
function advSorted(a){ return Float64Array.from(a).sort(); }
function advVariable(X, key){ const a = X[key]; let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < a.length; i++){ if (a[i] < lo) lo = a[i]; if (a[i] > hi) hi = a[i]; } return hi > lo * (1 + 1e-9) + 1e-300; }
function advLogTicks(c, x, lo, hi, y, label, L, W){
  c.fillStyle = css('--muted'); c.font = '11px Inter,sans-serif'; c.textAlign = 'center';
  for (let e = Math.ceil(lo); e <= Math.floor(hi); e++) c.fillText('10' + sup(e), x(e), y + 16);
  c.fillText(label, L + W/2, y + 34);
}

/* ------------------------------------------------------------ decision matrix */
function advMatrix(){
  const key = advKey(); if (ADV.matrix && ADV.matrixKey === key) return ADV.matrix;
  const mults = COUNTIES.map(c => c.mult).filter(isFinite);
  const lo = Math.min.apply(null, mults), hi = Math.max.apply(null, mults), o0 = gather();
  const cols = [
    { k:'Status held, lowest-incidence area', f:o => { o.countyMult = lo; } },
    { k:'Status held, national incidence',    f:o => { o.countyMult = 1; } },
    { k:'Status held, highest-incidence area',f:o => { o.countyMult = hi; } },
    { k:'Status held, this case',             f:o => {} },
    { k:'Status subsequently lost, this case',f:o => { advLost(o); } } ];
  const z = ADV_T.map(t => cols.map(col => { const r = advRun(o => { o.maturationFixed = t; col.f(o); }, 5000);
    return { mean:r.meanRisk, p95:r.p95, serving:r.riskServing, exceed:count(r.risk, 1e-6)/r.n }; }));
  ADV.matrix = { cols:cols.map(c => c.k), z, lo, hi, tCase:o0.maturationFixed }; ADV.matrixKey = key; return ADV.matrix;
}
function advMinT(M, ci){ for (let i = 0; i < ADV_T.length; i++){ let ok = true;
    for (let j = i; j < ADV_T.length; j++) if (M.z[j][ci].mean >= 1e-6) ok = false; if (ok) return ADV_T[i]; } return null; }

function chartMatrix(cv, M){
  const rows = ADV_T.length, colsN = M.cols.length, s = setup(cv, 44 + rows*38 + 70); if (!s) return; const { c, w } = s;
  const L = 96, T = 64, W = w - L - 14, cw = W/colsN, ch = 38;
  c.textAlign = 'center'; c.font = '600 11px Inter,sans-serif'; c.fillStyle = css('--ink-2');
  M.cols.forEach((k, j) => { const parts = k.split(', '); c.fillText(parts[0], L + (j+.5)*cw, T - 30);
    c.font = '11px Inter,sans-serif'; c.fillStyle = css('--muted'); c.fillText(parts[1] || '', L + (j+.5)*cw, T - 15);
    c.font = '600 11px Inter,sans-serif'; c.fillStyle = css('--ink-2'); });
  for (let i = 0; i < rows; i++){
    c.textAlign = 'right'; c.fillStyle = css('--ink-2'); c.font = (ADV_T[i] === M.tCase ? '700 ' : '') + '12px Inter,sans-serif';
    c.fillText(ADV_T[i] + ' days', L - 10, T + i*ch + ch/2 + 4);
    for (let j = 0; j < colsN; j++){ const v = M.z[i][j].mean, lg = Math.log10(Math.max(v, 1e-12));
      const col = lg < -7 ? css('--brand') : lg < -6 ? css('--low') : lg < -5 ? css('--mod') : css('--high');
      c.globalAlpha = lg < -7 ? .30 : lg < -6 ? .50 : lg < -5 ? .70 : .85; c.fillStyle = col;
      c.fillRect(L + j*cw + 2, T + i*ch + 2, cw - 4, ch - 4); c.globalAlpha = 1;
      c.fillStyle = css('--ink'); c.textAlign = 'center'; c.font = '600 12px Inter,sans-serif';
      c.fillText(sci(v, 1), L + (j+.5)*cw, T + i*ch + ch/2 + 4); } }
  const y = T + rows*ch + 26; let x0 = L; c.font = '11px Inter,sans-serif'; c.textAlign = 'left';
  [['below 10' + sup(-7), '--brand', .30], ['10' + sup(-7) + ' to 10' + sup(-6), '--low', .50],
   ['10' + sup(-6) + ' to 10' + sup(-5) + ' (above screening level)', '--mod', .70], ['above 10' + sup(-5), '--high', .85]]
   .forEach(([t, v, a]) => { c.globalAlpha = a; c.fillStyle = css(v); c.fillRect(x0, y - 10, 14, 12); c.globalAlpha = 1;
     c.fillStyle = css('--muted'); c.fillText(t, x0 + 19, y); x0 += c.measureText(t).width + 40; });
}

V.decision = () => {
  const o = gather();
  return `
  <div class="eyebrow">Assessment</div>
  <h1>Decision matrix</h1>
  <p class="lead">The question the project was funded to answer: how large is the risk from unpasteurised cheese made
  by a herd that later loses its tuberculosis-free status, and how does it change with maturation time and with the
  incidence of the area. Each cell is the mean annual probability of infection per consumer for
  ${esc(CHEESETYPES[o.cheese].label)}, from the current case inputs.</p>
  <div id="dm-verdict" class="grid g4" style="margin:14px 0"></div>
  <div class="card chartbox"><h3>Mean annual probability of infection by maturation time and herd status</h3>
    <div class="cap">Status held: the herd is one of unknown infection status drawn at the stated incidence. Status
    subsequently lost: the herd is taken as infected (P<sub>herd</sub> = 1). The row for the maturation time of the
    current case is in bold. 5,000 iterations per cell.</div>
    <canvas id="c-matrix" role="img" aria-label="Heat map of mean annual probability of infection by maturation time and herd status"></canvas></div>
  <h2>Status subsequently lost: figures for a decision on a batch</h2>
  <p>The annual figure assumes every serving a consumer eats in a year comes from the affected herd, so the
  probability per serving is the better guide to a single batch.</p>
  <div class="tablewrap"><table id="dm-table"></table></div>
  <h2>How to read this page</h2>
  <ul>
    <li>10<sup>-6</sup> per consumer per year is a <b>screening level adopted for this assessment</b>. It is not a
    regulatory limit, and no appropriate level of protection has been set for <i>M. bovis</i> in food.</li>
    <li>All values scale in direct proportion to the oral infectivity of <i>M. bovis</i> in humans, which has not been
    measured. Use the Advanced analysis page to see the result at other infectivity values.</li>
    <li>The inactivation rates behind this table were measured in acid semi-hard cheese (Cheddar, Caerphilly). They do
    not apply to mould-ripened or smear-ripened cheese.</li>
    <li>The Food Safety Authority of Ireland (2008) recommends that cheese made since the last negative test of a herd
    in which tuberculosis is detected be regarded as unsuitable for human consumption. This tool quantifies the risk;
    it does not replace that recommendation or any legal requirement.</li>
  </ul>`;
};
V.decision.after = () => {
  const host = document.getElementById('dm-verdict'); if (host) host.innerHTML = tile('Calculating', '…', '40 model runs');
  setTimeout(() => {
    const M = advMatrix(), o = gather(), iCase = ADV_T.indexOf(M.tCase), lost = advRun(advLost, 20000), held = ensure();
    const mt = ci => { const t = advMinT(M, ci); return t === null ? 'not reached' : (t === ADV_T[0] ? '30 days or less' : t + ' days'); };
    if (host) host.innerHTML =
      tile('Status held, this case', sci(held.meanRisk), 'mean annual risk; ' + fix(100*count(held.risk,1e-6)/held.n,1) + '% of iterations above 10⁻⁶', true) +
      tile('Status subsequently lost', sci(lost.meanRisk), fix(lost.meanRisk/held.meanRisk,1) + ' times the status-held value') +
      tile('Per serving, status lost', sci(lost.riskServing), 'one eating occasion') +
      tile('Maturation for mean below 10⁻⁶', mt(4), 'status lost; status held at national incidence: ' + mt(1));
    chartMatrix(document.getElementById('c-matrix'), M);
    const tb = document.getElementById('dm-table'); if (tb) tb.innerHTML =
      '<tr><th>Maturation</th><th class="num">Mean annual risk</th><th class="num">95th percentile</th><th class="num">Per serving</th><th class="num">Iterations above 10⁻⁶</th><th>Against screening level</th></tr>' +
      ADV_T.map((t, i) => { const x = M.z[i][4]; return `<tr${i === iCase ? ' style="font-weight:600"' : ''}><td>${t} days</td>
        <td class="num">${sci(x.mean)}</td><td class="num">${sci(x.p95)}</td><td class="num">${sci(x.serving)}</td>
        <td class="num">${fix(100*x.exceed,1)}%</td><td>${x.mean < 1e-6 ? pill('low','below') : x.mean < 1e-5 ? pill('mod','above') : pill('high','more than 10 times above')}</td></tr>`; }).join('');
  }, 30);
};

/* ------------------------------------------------------------ advanced analysis */
function advPair(){
  const key = advKey(); if (ADV.pair && ADV.pairKey === key) return ADV.pair;
  ADV.pair = { held:ensure(), lost:advRun(advLost, 20000) }; ADV.pairKey = key; return ADV.pair;
}
function advStats(a){
  const n = a.length; let m = 0; for (let i = 0; i < n; i++) m += a[i]; m /= n;
  let s2 = 0, s3 = 0, s4 = 0; for (let i = 0; i < n; i++){ const d = a[i] - m; s2 += d*d; s3 += d*d*d; s4 += d*d*d*d; }
  s2 /= n; const sd = Math.sqrt(s2); return { mean:m, sd, cv:sd/m, skew:(s3/n)/Math.pow(sd,3), kurt:(s4/n)/(s2*s2) };
}

/* ascending cumulative curves, two cases, with reference lines and exceedance read-out */
function chartCDF(cv, P){
  const s = setup(cv, 320); if (!s) return; const { c, w, h } = s; const L = 54, T = 18, W = w - L - 20, H = h - T - 56;
  const sets = [['Status held', P.held, css('--brand')], ['Status subsequently lost', P.lost, css('--high')]];
  const sorted = sets.map(([, r]) => advSorted(r.risk)); let lo = 0, hi = -99;
  sorted.forEach(a => { lo = Math.min(lo, Math.log10(Math.max(advQ(a, .005), 1e-14))); hi = Math.max(hi, Math.log10(advQ(a, .9995))); });
  lo = Math.floor(lo); hi = Math.ceil(hi); const x = v => L + (v - lo)/(hi - lo)*W, y = p => T + H - p*H; grid(c, L, T, W, H);
  [[-6, 'screening level 10' + sup(-6)], [-4, 'drinking-water target 10' + sup(-4)]].forEach(([e, lab]) => { if (e < lo || e > hi) return;
    c.strokeStyle = css('--mod'); c.setLineDash([5,4]); c.lineWidth = 1.4; c.beginPath(); c.moveTo(x(e), T); c.lineTo(x(e), T + H); c.stroke(); c.setLineDash([]);
    c.save(); c.translate(x(e) - 5, T + 6); c.rotate(-Math.PI/2); c.textAlign = 'right'; c.fillStyle = css('--mod'); c.font = '10.5px Inter,sans-serif'; c.fillText(lab, 0, 0); c.restore(); });
  sets.forEach(([lab, r, col], k) => { const a = sorted[k], n = a.length; c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); let started = false;
    for (let i = 0; i < n; i += Math.max(1, Math.floor(n/600))){ if (a[i] <= 0) continue; const px = x(Math.max(lo, Math.log10(a[i]))), py = y((i+1)/n);
      started ? c.lineTo(px, py) : c.moveTo(px, py); started = true; } c.stroke();
    c.fillStyle = col; c.fillRect(L + 12, T + 8 + k*17, 16, 3); c.fillStyle = css('--ink-2'); c.textAlign = 'left'; c.font = '11.5px Inter,sans-serif';
    c.fillText(lab + ': mean ' + sci(r.meanRisk) + ', ' + fix(100*count(r.risk,1e-6)/r.n,1) + '% above 10' + sup(-6), L + 34, T + 12 + k*17); });
  c.fillStyle = css('--muted'); c.textAlign = 'right'; c.font = '11px Inter,sans-serif'; [0, .25, .5, .75, 1].forEach(p => c.fillText(String(Math.round(p*100)) + '%', L - 6, y(p) + 4));
  advLogTicks(c, x, lo, hi, T + H, 'Annual probability of infection per consumer', L, W);
  c.save(); c.translate(13, T + H/2); c.rotate(-Math.PI/2); c.textAlign = 'center'; c.fillText('Cumulative probability', 0, 0); c.restore();
}

/* tornado: mean output when each input is in its lowest and highest tenth */
function advTornado(r){
  const n = r.risk.length, keys = Object.keys(r.X).filter(k => advVariable(r.X, k)), base = r.meanRisk;
  return keys.map(k => { const a = r.X[k], idx = Array.from({ length:n }, (_, i) => i).sort((p, q) => a[p] - a[q]), m = Math.floor(n/10);
    const dec = []; for (let d = 0; d < 10; d++){ let s = 0; for (let i = d*m; i < (d+1)*m; i++) s += r.risk[idx[i]]; dec.push(s/m); }
    return { k, name:ADV_NAMES[k] || k, lo:dec[0], hi:dec[9], dec, range:Math.abs(Math.log10(dec[9]/dec[0])) }; })
    .sort((p, q) => q.range - p.range);
}
function chartTornado(cv, rows, base){
  const s = setup(cv, 46 + rows.length*30 + 44); if (!s) return; const { c, w } = s; const L = 290, T = 18, W = w - L - 60, bh = 30, H = rows.length*bh;
  let lo = Math.log10(base), hi = lo; rows.forEach(r => { lo = Math.min(lo, Math.log10(r.lo), Math.log10(r.hi)); hi = Math.max(hi, Math.log10(r.lo), Math.log10(r.hi)); });
  lo = Math.floor(lo*2)/2 - .25; hi = Math.ceil(hi*2)/2 + .25; const x = v => L + (Math.log10(v) - lo)/(hi - lo)*W;
  c.strokeStyle = css('--line'); c.beginPath(); c.moveTo(L, T + H); c.lineTo(L + W, T + H); c.stroke();
  rows.forEach((r, i) => { const y = T + i*bh + 6, xb = x(base);
    c.fillStyle = css('--ink-2'); c.textAlign = 'right'; c.font = '12px Inter,sans-serif'; c.fillText(r.name, L - 12, y + 13);
    c.globalAlpha = .85; c.fillStyle = css('--brand'); c.fillRect(Math.min(x(r.lo), xb), y, Math.abs(xb - x(r.lo)), bh - 12);
    c.fillStyle = css('--navy-2'); c.fillRect(Math.min(x(r.hi), xb), y, Math.abs(x(r.hi) - xb), bh - 12); c.globalAlpha = 1;
    c.fillStyle = css('--muted'); c.font = '10.5px Inter,sans-serif';
    c.textAlign = x(r.lo) < xb ? 'right' : 'left'; c.fillText(sci(r.lo, 1), x(r.lo) + (x(r.lo) < xb ? -4 : 4), y + 13);
    c.textAlign = x(r.hi) < xb ? 'right' : 'left'; c.fillText(sci(r.hi, 1), x(r.hi) + (x(r.hi) < xb ? -4 : 4), y + 13); });
  c.strokeStyle = css('--ink'); c.lineWidth = 1.2; c.beginPath(); c.moveTo(x(base), T - 4); c.lineTo(x(base), T + H); c.stroke();
  c.fillStyle = css('--ink'); c.textAlign = 'center'; c.font = '600 10.5px Inter,sans-serif'; c.fillText('baseline ' + sci(base), x(base), T - 7);
  const xe = e => L + (e - lo)/(hi - lo)*W; advLogTicks(c, xe, lo, hi, T + H, 'Mean annual probability of infection', L, W);
  c.fillStyle = css('--brand'); c.fillRect(L, T + H + 40, 12, 9); c.fillStyle = css('--navy-2'); c.fillRect(L + 150, T + H + 40, 12, 9);
  c.fillStyle = css('--muted'); c.textAlign = 'left'; c.font = '11px Inter,sans-serif'; c.fillText('input in its lowest tenth', L + 17, T + H + 48); c.fillText('input in its highest tenth', L + 167, T + H + 48);
}

/* spider: mean output across the percentile range of the six most influential inputs */
function chartSpider(cv, rows, base){
  const s = setup(cv, 320); if (!s) return; const { c, w, h } = s; const L = 62, T = 16, W = w - L - 190, H = h - T - 54, top = rows.slice(0, 6);
  let lo = Infinity, hi = -Infinity; top.forEach(r => r.dec.forEach(v => { lo = Math.min(lo, Math.log10(v)); hi = Math.max(hi, Math.log10(v)); }));
  lo = Math.floor(lo*2)/2; hi = Math.ceil(hi*2)/2; const x = d => L + (d + .5)/10*W, y = v => T + H - (Math.log10(v) - lo)/(hi - lo)*H; grid(c, L, T, W, H);
  const pal = [css('--brand'), css('--navy-2'), css('--mod'), css('--high'), css('--brand-2'), css('--muted')];
  c.strokeStyle = css('--ink-2'); c.setLineDash([3,3]); c.beginPath(); c.moveTo(L, y(base)); c.lineTo(L + W, y(base)); c.stroke(); c.setLineDash([]);
  top.forEach((r, k) => { c.strokeStyle = pal[k]; c.fillStyle = pal[k]; c.lineWidth = 1.8; c.beginPath(); r.dec.forEach((v, d) => d ? c.lineTo(x(d), y(v)) : c.moveTo(x(d), y(v))); c.stroke();
    r.dec.forEach((v, d) => { c.beginPath(); c.arc(x(d), y(v), 2.4, 0, 6.3); c.fill(); });
    c.fillRect(L + W + 16, T + 8 + k*19, 14, 3); c.fillStyle = css('--ink-2'); c.textAlign = 'left'; c.font = '11.5px Inter,sans-serif'; c.fillText(r.name, L + W + 36, T + 12 + k*19); });
  c.fillStyle = css('--muted'); c.font = '11px Inter,sans-serif'; c.textAlign = 'center';
  for (let d = 0; d < 10; d++) c.fillText((d*10 + 5) + '%', x(d), T + H + 16); c.fillText('Percentile of the input', L + W/2, T + H + 34);
  c.textAlign = 'right'; for (let e = Math.ceil(lo); e <= Math.floor(hi); e++) c.fillText('10' + sup(e), L - 6, y(Math.pow(10, e)) + 4);
  c.save(); c.translate(13, T + H/2); c.rotate(-Math.PI/2); c.textAlign = 'center'; c.fillText('Mean annual risk', 0, 0); c.restore();
}

/* scatter of output against one input, with binned median and rank correlation */
function advSpearman(a, b){ const n = a.length, rk = v => { const idx = Array.from({ length:n }, (_, i) => i).sort((p, q) => v[p] - v[q]), r = new Float64Array(n); idx.forEach((j, i) => r[j] = i); return r; };
  const ra = rk(a), rb = rk(b), m = (n - 1)/2; let sab = 0, saa = 0, sbb = 0; for (let i = 0; i < n; i++){ sab += (ra[i]-m)*(rb[i]-m); saa += (ra[i]-m)**2; sbb += (rb[i]-m)**2; } return sab/Math.sqrt(saa*sbb); }
function chartScatter(cv, r, key){
  const s = setup(cv, 320); if (!s) return; const { c, w, h } = s; const L = 62, T = 16, W = w - L - 20, H = h - T - 54, a = r.X[key], n = a.length;
  const logx = key === 'r' || key === 'ccC' || key === 'shedPos', fx = v => logx ? Math.log10(Math.max(v, 1e-12)) : v, sa = advSorted(a);
  const xlo = fx(advQ(sa, .002) || advQ(sa, .05)), xhi = fx(advQ(sa, .998)), sr = advSorted(r.risk), ylo = Math.floor(Math.log10(Math.max(advQ(sr, .002), 1e-14))), yhi = Math.ceil(Math.log10(advQ(sr, .999)));
  const x = v => L + (fx(v) - xlo)/(xhi - xlo)*W, y = v => T + H - (Math.log10(Math.max(v, 1e-14)) - ylo)/(yhi - ylo)*H; grid(c, L, T, W, H);
  c.fillStyle = css('--brand'); c.globalAlpha = .22; const step = Math.max(1, Math.floor(n/4000));
  for (let i = 0; i < n; i += step){ const px = x(a[i]), py = y(r.risk[i]); if (px >= L && px <= L + W && py >= T && py <= T + H) c.fillRect(px - 1, py - 1, 2.2, 2.2); } c.globalAlpha = 1;
  const idx = Array.from({ length:n }, (_, i) => i).sort((p, q) => a[p] - a[q]), nb = 20, m = Math.floor(n/nb); c.strokeStyle = css('--high'); c.lineWidth = 2; c.beginPath();
  for (let b = 0; b < nb; b++){ const xs = [], ys = []; for (let i = b*m; i < (b+1)*m; i++){ xs.push(a[idx[i]]); ys.push(r.risk[idx[i]]); } xs.sort((p, q) => p - q); ys.sort((p, q) => p - q);
    const px = x(xs[Math.floor(m/2)]), py = y(ys[Math.floor(m/2)]); b ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke();
  if (yhi >= -6 && ylo <= -6){ c.strokeStyle = css('--mod'); c.setLineDash([5,4]); c.lineWidth = 1.2; c.beginPath(); c.moveTo(L, y(1e-6)); c.lineTo(L + W, y(1e-6)); c.stroke(); c.setLineDash([]); }
  c.fillStyle = css('--ink-2'); c.textAlign = 'left'; c.font = '600 11.5px Inter,sans-serif'; c.fillText('Spearman rank correlation ' + fix(advSpearman(a, r.risk), 3) + '   (line: median of 20 bins)', L + 10, T + 12);
  c.fillStyle = css('--muted'); c.font = '11px Inter,sans-serif'; c.textAlign = 'center';
  for (let i = 0; i <= 4; i++){ const v = xlo + (xhi - xlo)*i/4; c.fillText(logx ? '10' + sup(v.toFixed(1)) : (Math.abs(v) < 10 ? v.toFixed(2) : v.toFixed(0)), L + W*i/4, T + H + 16); }
  c.fillText(ADV_NAMES[key] || key, L + W/2, T + H + 34); c.textAlign = 'right';
  for (let e = ylo; e <= yhi; e++) c.fillText('10' + sup(e), L - 6, y(Math.pow(10, e)) + 4);
  c.save(); c.translate(13, T + H/2); c.rotate(-Math.PI/2); c.textAlign = 'center'; c.fillText('Annual risk', 0, 0); c.restore();
}

/* infectivity scaling: the result as a function of the unmeasured parameter */
function chartRScale(cv){
  const s = setup(cv, 300); if (!s) return; const { c, w, h } = s; const L = 62, T = 16, W = w - L - 20, H = h - T - 54;
  const ks = [1e-3, 1e-2, 1e-1, .3, 1, 3, 10, 30, 100], run = (k, lost) => advRun(o => { o.rMean *= k; o.rSd *= k; o.rLo *= k; o.rHi *= k; if (lost) advLost(o); }, 4000);
  const A = ks.map(k => run(k, false)), B = ks.map(k => run(k, true)); let lo = 0, hi = -99;
  A.concat(B).forEach(r => { lo = Math.min(lo, Math.log10(Math.max(r.p05, 1e-14))); hi = Math.max(hi, Math.log10(r.p95)); }); lo = Math.floor(lo); hi = Math.ceil(hi);
  const x = k => L + (Math.log10(k) + 3)/5*W, y = v => T + H - (Math.log10(Math.max(v, 1e-14)) - lo)/(hi - lo)*H; grid(c, L, T, W, H);
  [[A, css('--brand'), 'Status held'], [B, css('--high'), 'Status subsequently lost']].forEach(([R, col, lab], j) => {
    c.fillStyle = col; c.globalAlpha = .13; c.beginPath(); R.forEach((r, i) => i ? c.lineTo(x(ks[i]), y(r.p95)) : c.moveTo(x(ks[i]), y(r.p95)));
    for (let i = R.length - 1; i >= 0; i--) c.lineTo(x(ks[i]), y(R[i].p05)); c.fill(); c.globalAlpha = 1;
    c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); R.forEach((r, i) => i ? c.lineTo(x(ks[i]), y(r.meanRisk)) : c.moveTo(x(ks[i]), y(r.meanRisk))); c.stroke();
    c.fillRect(L + 12, T + 8 + j*17, 16, 3); c.fillStyle = css('--ink-2'); c.textAlign = 'left'; c.font = '11.5px Inter,sans-serif'; c.fillText(lab + ' (mean; band 5th to 95th percentile)', L + 34, T + 12 + j*17); });
  [[1e-6, 'screening level'], [1e-4, 'drinking-water target']].forEach(([v, lab]) => { if (Math.log10(v) < lo || Math.log10(v) > hi) return; c.strokeStyle = css('--mod'); c.setLineDash([5,4]); c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(L, y(v)); c.lineTo(L + W, y(v)); c.stroke(); c.setLineDash([]); c.fillStyle = css('--mod'); c.textAlign = 'right'; c.font = '10.5px Inter,sans-serif'; c.fillText(lab, L + W - 4, y(v) - 4); });
  c.fillStyle = css('--muted'); c.font = '11px Inter,sans-serif'; c.textAlign = 'center'; for (let e = -3; e <= 2; e++) c.fillText('×10' + sup(e), x(Math.pow(10, e)), T + H + 16);
  c.fillText('Multiplier applied to the infectivity distribution', L + W/2, T + H + 34); c.textAlign = 'right';
  for (let e = lo; e <= hi; e += Math.max(1, Math.round((hi - lo)/7))) c.fillText('10' + sup(e), L - 6, y(Math.pow(10, e)) + 4);
  c.save(); c.translate(13, T + H/2); c.rotate(-Math.PI/2); c.textAlign = 'center'; c.fillText('Annual risk', 0, 0); c.restore();
}

V.analysis = () => {
  const r = ensure(), st = advStats(r.risk), sr = advSorted(r.risk), q = p => sci(advQ(sr, p));
  const opts = Object.keys(r.X).filter(k => advVariable(r.X, k)).map(k => `<option value="${k}"${k === ADV.scatterKey ? ' selected' : ''}>${ADV_NAMES[k] || k}</option>`).join('');
  return `
  <div class="eyebrow">Assessment</div>
  <h1>Advanced analysis</h1>
  <p class="lead">Distribution statistics, cumulative curves, tornado, spider and scatter plots for the current case,
  computed from the ${r.n.toLocaleString()} iterations of the run.</p>
  <h2>Summary statistics of annual risk</h2>
  <div class="tablewrap"><table>
    <tr><th>Mean</th><th>Standard deviation</th><th>Coefficient of variation</th><th>Skewness</th><th>Kurtosis</th><th>Minimum</th><th>Maximum</th></tr>
    <tr><td class="num">${sci(st.mean)}</td><td class="num">${sci(st.sd)}</td><td class="num">${fix(st.cv,2)}</td><td class="num">${fix(st.skew,1)}</td><td class="num">${fix(st.kurt,0)}</td><td class="num">${q(0)}</td><td class="num">${q(1)}</td></tr>
  </table></div>
  <div class="tablewrap"><table>
    <tr><th>Percentile</th>${[1,5,10,25,50,75,90,95,99].map(p => `<th class="num">${p}%</th>`).join('')}</tr>
    <tr><td>Annual risk</td>${[.01,.05,.1,.25,.5,.75,.9,.95,.99].map(p => `<td class="num">${q(p)}</td>`).join('')}</tr>
  </table></div>
  <div class="card chartbox" style="margin-top:14px"><h3>Cumulative probability: status held and status subsequently lost</h3>
    <div class="cap">Read up from a risk level to the curve to find the share of iterations at or below it.</div>
    <canvas id="c-cdf" role="img" aria-label="Cumulative distribution of annual risk for a herd holding its status and a herd that lost it"></canvas></div>
  <div class="card chartbox" style="margin-top:14px"><h3>Tornado: effect of each input on the mean</h3>
    <div class="cap">Mean annual risk over the iterations in which the input fell in its lowest and its highest tenth. Inputs fixed in this case are not shown.</div>
    <canvas id="c-tornado" role="img" aria-label="Tornado chart of the effect of each input on mean annual risk"></canvas></div>
  <div class="card chartbox" style="margin-top:14px"><h3>Spider: mean risk across the range of each input</h3>
    <div class="cap">Six most influential inputs. A steep line means the result depends strongly on where that input sits in its distribution.</div>
    <canvas id="c-spider" role="img" aria-label="Spider plot of mean annual risk by input percentile"></canvas></div>
  <div class="card chartbox" style="margin-top:14px"><h3>Scatter: annual risk against one input</h3>
    <div class="cap">Input: <select id="adv-scatter">${opts}</select></div>
    <canvas id="c-scatter" role="img" aria-label="Scatter plot of annual risk against the selected input"></canvas></div>
  <div class="card chartbox" style="margin-top:14px"><h3>Result as a function of infectivity</h3>
    <div class="cap">The oral infectivity of <i>M. bovis</i> in humans has not been measured. The whole infectivity distribution is multiplied by a constant; the result moves in direct proportion.</div>
    <canvas id="c-rscale" role="img" aria-label="Annual risk against a multiplier on infectivity"></canvas></div>`;
};
V.analysis.after = () => {
  const r = ensure(), rows = advTornado(r);
  if (!rows.some(x => x.k === ADV.scatterKey)) ADV.scatterKey = rows[0].k;
  chartTornado(document.getElementById('c-tornado'), rows, r.meanRisk);
  chartSpider(document.getElementById('c-spider'), rows, r.meanRisk);
  chartScatter(document.getElementById('c-scatter'), r, ADV.scatterKey);
  const sel = document.getElementById('adv-scatter'); if (sel) sel.onchange = () => { ADV.scatterKey = sel.value; chartScatter(document.getElementById('c-scatter'), r, ADV.scatterKey); };
  setTimeout(() => { chartCDF(document.getElementById('c-cdf'), advPair()); chartRScale(document.getElementById('c-rscale')); }, 30);
};

/* decision report: a herd with a loss-of-status date is a herd that lost its status, so the management
   option is chosen on the result for an infected herd, and that result is shown in the report */
(function(){
  const baseOptions = options, baseReport = V.report, baseAfter = V.report.after;
  options = (r, W) => baseOptions(ADV.reportLost || r, W);
  V.report = () => {
    const held = ensure(), o = gather(); ADV.reportLost = advRun(advLost, Math.min(20000, Math.max(5000, o.iters||10000)));
    const L = ADV.reportLost, html = baseReport(), mark = html.search(/<h[23][^>]*>\s*8\. Critical points/);
    const block = `<h3>7a. Result if the herd is taken as infected</h3>
      <p>A loss-of-status date has been entered, so the herd did lose its tuberculosis-free status. Section 7 averages over the
      chance that a herd is infected at all (about ${fix(100*o.pHerdA/(o.pHerdA+o.pHerdB),1)}% a year). The figures below take the herd
      as infected, and the management option in Section 9 is chosen on them.</p>
      <div class="tablewrap"><table><tr><th>Output</th><th class="num">Status held (Section 7)</th><th class="num">Herd taken as infected</th></tr>
      <tr><td>Risk per serving</td><td class="num">${sci(held.riskServing)}</td><td class="num">${sci(L.riskServing)}</td></tr>
      <tr><td>Annual risk per consumer, mean</td><td class="num">${sci(held.meanRisk)}</td><td class="num">${sci(L.meanRisk)}</td></tr>
      <tr><td>Annual risk, 5th to 95th percentile</td><td class="num">${sci(held.p05,1)} to ${sci(held.p95,1)}</td><td class="num">${sci(L.p05,1)} to ${sci(L.p95,1)}</td></tr>
      <tr><td>Iterations above 10⁻⁶</td><td class="num">${fix(100*count(held.risk,1e-6)/held.n,1)}%</td><td class="num">${fix(100*count(L.risk,1e-6)/L.n,1)}%</td></tr>
      <tr><td>Ratio to 10⁻⁶ screening level</td><td class="num">${fix(held.meanRisk/1e-6,2)}</td><td class="num">${fix(L.meanRisk/1e-6,2)}</td></tr></table></div>
      <p class="small">The Food Safety Authority of Ireland (2008, Zoonotic Tuberculosis and Food Safety, 2nd edition, recommendation 4)
      advises that cheese made from unpasteurised milk since the last negative test of a herd in which tuberculosis is detected be
      regarded as unsuitable for human consumption. This report quantifies the risk for the competent authority; it does not replace that advice.</p>`;
    return mark > 0 ? html.slice(0, mark) + block + html.slice(mark) : html + block;
  };
  V.report.after = baseAfter;
})();

/* add the two pages to the navigation, after Risk characterisation */
(function(){
  const i = NAV.findIndex(n => n.id === 'results');
  if (i >= 0 && !NAV.some(n => n.id === 'decision')) NAV.splice(i + 1, 0, { id:'decision', t:'Decision matrix' }, { id:'analysis', t:'Advanced analysis' });
  if (typeof buildNav === 'function' && document.getElementById('navlinks')) { buildNav(); if (typeof route === 'function') route(); }
})();
