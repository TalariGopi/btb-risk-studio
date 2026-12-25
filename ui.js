/* bTB-RISK Studio interface layer: icons, toolbar, page motion, form controls, command palette.
   Loaded last. It decorates what app.js renders; it never changes a model value except through
   the same change event the plain inputs used. */
'use strict';
(function(){
  const I = {  /* 24 x 24 line icons */
    home:'<path d="M4 11.5 12 5l8 6.5"/><path d="M6.5 10v8.5h11V10"/><path d="M10 18.5v-5h4v5"/>',
    project:'<rect x="4" y="4.5" width="16" height="15" rx="3"/><path d="M8 9h8M8 12.5h8M8 16h5"/>',
    how:'<circle cx="6" cy="12" r="2.2"/><circle cx="18" cy="6.5" r="2.2"/><circle cx="18" cy="17.5" r="2.2"/><path d="M8 11 16 7.4M8 13l8 3.6"/>',
    case:'<path d="M5 7h9M18 7h1M5 12h3M12 12h7M5 17h10M19 17h0"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="17" cy="17" r="2"/>',
    window:'<rect x="4" y="5.5" width="16" height="14" rx="3"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/><path d="M8 14.5h5"/>',
    results:'<path d="M4 19.5h16"/><path d="M5 17c3 0 3.5-10 7-10s4 10 7 10"/>',
    decision:'<rect x="4" y="4" width="7" height="7" rx="1.8"/><rect x="13" y="4" width="7" height="7" rx="1.8"/><rect x="4" y="13" width="7" height="7" rx="1.8"/><rect x="13" y="13" width="7" height="7" rx="1.8"/>',
    analysis:'<path d="M4 19.5h16M4 19.5V5"/><circle cx="8.5" cy="14" r="1.3"/><circle cx="12" cy="10.5" r="1.3"/><circle cx="15" cy="12.5" r="1.3"/><circle cx="18" cy="7" r="1.3"/>',
    scenarios:'<path d="M5 19V11M10 19V6M15 19v-9M20 19v-5"/>',
    sensitivity:'<path d="M12 4v16"/><path d="M12 7h6M12 11h3.5M12 15h-5M12 18.5h-2.5"/>',
    primary:'<path d="M4 6c5 0 7 12 16 12"/><path d="M4 19.5h16M4 19.5V4.5"/>',
    secondary:'<path d="M4 19.5h16M4 19.5V4.5"/><path d="M6 16c3-1 5-3 6.5-5.500S16 6 19 5.500"/>',
    spec:'<path d="M8 4.500H6.500A2.500 2.500 0 0 0 4 7v3l-1.500 2L4 14v3a2.500 2.500 0 0 0 2.500 2.500H8M16 4.500h1.500A2.500 2.500 0 0 1 20 7v3l1.500 2L20 14v3a2.500 2.500 0 0 1-2.500 2.500H16"/>',
    params:'<path d="M4 7.500h16M4 12h16M4 16.500h16"/><circle cx="9" cy="7.500" r="1.800"/><circle cx="15" cy="12" r="1.800"/><circle cx="7.500" cy="16.500" r="1.800"/>',
    surveillance:'<path d="M12 20s6-5.200 6-10a6 6 0 1 0-12 0c0 4.800 6 10 6 10z"/><circle cx="12" cy="10" r="2.200"/>',
    legislation:'<path d="M12 4v15.500M7 19.500h10M5 8h14"/><path d="M5 8l-2 5a2.500 2.500 0 0 0 4 0zM19 8l-2 5a2.500 2.500 0 0 0 4 0z"/>',
    validation:'<path d="M12 3.500 19 6v5.500c0 4.500-3 7.500-7 9-4-1.500-7-4.500-7-9V6z"/><path d="m9 12 2.200 2.200L15.200 10"/>',
    report:'<path d="M7 3.500h7l4 4V20a.5.5 0 0 1-.5.5h-10.500a.5.5 0 0 1-.5-.5V4a.5.5 0 0 1 .5-.5z"/><path d="M14 3.500v4h4M9.500 12h5M9.500 15.500h5"/>',
    about:'<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5.500"/><circle cx="12" cy="7.800" r=".6"/>',
    side:'<rect x="3.500" y="5" width="17" height="14" rx="3"/><path d="M9.500 5v14"/>',
    search:'<circle cx="11" cy="11" r="6"/><path d="m20 20-4.200-4.200"/>',
    theme:'<path d="M20 14.500A8 8 0 1 1 9.500 4a6.500 6.500 0 0 0 10.500 10.500z"/>',
    param:'<path d="M5 12h14"/><circle cx="12" cy="12" r="2.500"/>'
  };
  const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[k] || I.about}</svg>`;
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const DEF = {}; Object.keys(P).forEach(k => DEF[k] = P[k].v);

  /* ---------------- navigation with icons and a sliding highlight ---------------- */
  buildNav = function(){
    $('#navlinks').innerHTML = '<div id="navpill"></div>' + NAV.map(n => n.g ? `<div class="grp">${n.g}</div>`
      : `<a class="nav" href="#${n.id}" data-id="${n.id}" title="${n.t}">${svg(n.id)}<span class="t">${n.t}</span></a>`).join('');
    $('#mobnav').innerHTML = NAV.filter(n => !n.g).map(n => `<a href="#${n.id}" data-id="${n.id}">${n.t}</a>`).join('');
  };
  function movePill(){ const a = $('#rail a.nav.on'), p = $('#navpill'); if (!p) return;
    if (!a){ p.style.opacity = 0; return; } p.style.opacity = 1; p.style.height = a.offsetHeight + 'px'; p.style.transform = `translateY(${a.offsetTop}px)`; }

  /* ---------------- toolbar ---------------- */
  const bar = document.createElement('div'); bar.id = 'appbar';
  bar.innerHTML = `<button class="ib" id="ab-side" aria-label="Show or hide the sidebar">${svg('side')}</button>
    <div class="title" id="ab-title"></div><div class="chips" id="ab-chips"></div>
    <div class="risk" id="ab-risk" title="Mean annual probability of infection, current case"><i></i><span></span></div>
    <button class="search" id="ab-search">${svg('search')}<span>Go to</span><kbd>⌘K</kbd></button>
    <button class="ib" id="ab-theme" aria-label="Switch between light and dark">${svg('theme')}</button>`;
  $('#main').insertBefore(bar, $('#main').firstChild);
  const sc = () => bar.classList.toggle('scrolled', window.scrollY > 40); window.addEventListener('scroll', sc, { passive:true });
  $('#ab-side').onclick = () => { document.body.classList.toggle('rail-min'); setTimeout(movePill, 440); window.dispatchEvent(new Event('resize')); };
  $('#ab-theme').onclick = () => { const r = document.documentElement, dark = r.dataset.theme ? r.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches;
    r.dataset.theme = dark ? 'light' : 'dark'; try{ route(); }catch(e){} };
  function refreshBar(){
    const id = (location.hash || '#home').slice(1), n = NAV.find(x => x.id === id); $('#ab-title').textContent = n ? n.t : 'bTB-RISK Studio';
    let o; try{ o = gather(); }catch(e){ return; }
    const ch = CHEESETYPES[o.cheese] ? CHEESETYPES[o.cheese].label.split(',')[0] : o.cheese;
    $('#ab-chips').innerHTML = [['Area', P.county.v, 'county'], ['Cheese', ch, 'cheese'], ['Maturation', o.maturationFixed + ' d', 'maturationFixed'], ['Milk', +o.pasteurised ? 'pasteurised' : 'unpasteurised', 'pasteurised']]
      .map(([k, v, key]) => `<span class="chip" data-jump="${key}">${k} <b>${esc(String(v))}</b></span>`).join('');
    const r = typeof RESULT !== 'undefined' && RESULT; const el = $('#ab-risk'); if (!r){ el.style.display = 'none'; return; }
    el.style.display = ''; el.className = 'risk' + (r.meanRisk >= 1e-5 ? ' high' : r.meanRisk >= 1e-6 ? ' mod' : ''); $('span', el).textContent = 'Mean risk ' + sci(r.meanRisk);
  }

  /* ---------------- form controls ---------------- */
  const groupOf = k => { const g = GROUPS.find(g => g.keys.includes(k)); return g ? g.id : null; };
  function rule(k){ const L = (P[k].label || '').toLowerCase();
    if (k === 'iters') return { min:1000, max:200000, int:true };
    if (/probability|sensitivity|specificity|retention|pconsume/.test(L + k.toLowerCase())) return { min:0, max:1 };
    if (/temperature/.test(L)) return { min:-5, max:40 };
    return { min:0 }; }
  function check(k, raw){ if (raw === '' || raw === null) return 'Enter a number.'; const v = Number(raw); if (!isFinite(v)) return 'Enter a number.';
    const r = rule(k); if (r.min !== undefined && v < r.min) return 'Must be ' + r.min + ' or more.'; if (r.max !== undefined && v > r.max) return 'Must be ' + r.max + ' or less.';
    if (r.int && Math.round(v) !== v) return 'Must be a whole number.'; return ''; }
  function stepOf(k, v){ if (P[k].step && P[k].step !== 'any') return +P[k].step; const a = Math.abs(+v) || 1; return Math.pow(10, Math.floor(Math.log10(a)) - 1); }
  function fire(el){ el.dispatchEvent(new Event('change', { bubbles:true })); }

  function dress(f){
    const el = $('[data-k]', f); if (!el || f.dataset.ui) return; f.dataset.ui = 1; const k = el.dataset.k, p = P[k];
    const lab = $('label', f), m = (p.label || '').match(/\(([^)]+)\)\s*$/), unit = m ? m[1] : '';
    if (unit && lab && lab.firstChild && lab.firstChild.nodeType === 3) lab.firstChild.textContent = p.label.replace(/\s*\([^)]+\)\s*$/, '') + ' ';
    const hints = $$('.hint', f);
    if (el.tagName === 'SELECT' && (k === 'pasteurised' || k === 'useSeason')){
      const w = document.createElement('div'); w.className = 'sw'; const on = +el.value === 1, t = k === 'pasteurised' ? ['Unpasteurised milk', 'Pasteurised before making'] : ['Not applied', 'Month factor applied'];
      w.innerHTML = `<button type="button" role="switch" aria-checked="${on}" aria-label="${esc(p.label)}"></button><span>${t[+on]}</span>`;
      el.style.display = 'none'; el.after(w); $('button', w).onclick = e => { const now = e.currentTarget.getAttribute('aria-checked') !== 'true';
        e.currentTarget.setAttribute('aria-checked', now); $('span', w).textContent = t[+now]; el.value = now ? '1' : '0'; setTimeout(() => fire(el), 260); };
    } else {
      const c = document.createElement('div'); c.className = 'ctl' + (el.tagName === 'SELECT' ? ' sel' : ''); el.before(c); c.appendChild(el);
      if (el.type === 'number'){ el.setAttribute('inputmode', 'decimal');
        if (unit){ const u = document.createElement('span'); u.className = 'unit'; u.textContent = unit; c.appendChild(u); }
        const s = document.createElement('span'); s.className = 'stp'; s.innerHTML = '<button type="button" aria-label="Decrease" data-d="-1">−</button><button type="button" aria-label="Increase" data-d="1">+</button>'; c.appendChild(s);
        s.onclick = e => { const b = e.target.closest('button'); if (!b) return; const st = stepOf(k, el.value), v = (+el.value || 0) + (+b.dataset.d) * st;
          el.value = String(+v.toPrecision(10)); validate(f, el); fire(el); };
        el.addEventListener('input', () => validate(f, el));
        const er = document.createElement('div'); er.className = 'err'; er.setAttribute('role', 'alert'); c.after(er);
      }
      if (String(p.v) !== String(DEF[k])){ c.classList.add('changed'); f.classList.add('is-changed'); }
    }
    if (hints.length){ const d = document.createElement('details'); d.className = 'more';
      d.innerHTML = `<summary>${p.dist ? esc(p.dist) : 'Source'}</summary><div class="body"></div>`; hints.forEach(h => { if (!(p.dist && h.textContent.trim() === p.dist)) $('.body', d).appendChild(h); else h.remove(); });
      f.appendChild(d); if (!$('.body', d).children.length) d.replaceWith(Object.assign(document.createElement('div'), { className:'hint', textContent:p.dist })); }
    if (!TEXT_KEYS.has(k) && lab){ const r = document.createElement('button'); r.type = 'button'; r.className = 'reset'; r.textContent = 'Reset to ' + DEF[k];
      r.onclick = () => { el.value = DEF[k]; fire(el); }; lab.appendChild(r); }
  }
  function validate(f, el){ if (el.type !== 'number') return true; const msg = check(el.dataset.k, el.value), c = el.closest('.ctl'), er = $('.err', f);
    f.classList.toggle('invalid', !!msg); if (c) c.classList.toggle('bad', !!msg); if (er) er.textContent = msg; return !msg; }
  /* a value that fails its check never reaches the model */
  document.addEventListener('change', e => { const el = e.target; if (!el.dataset || !el.dataset.k || el.type !== 'number') return;
    const f = el.closest('.field'); if (f && !validate(f, el)){ e.stopImmediatePropagation(); el.focus(); } }, true);

  /* ---------------- count-up for plain numbers in tiles ---------------- */
  function countUp(el){ const t = el.textContent.trim(), m = t.match(/^([\d,]*\.?\d+)(\s?%| days| d)?$/); if (!m) return;
    const end = parseFloat(m[1].replace(/,/g, '')), dec = (m[1].split('.')[1] || '').length, suf = m[2] || '', t0 = performance.now(), D = 620;
    if (!isFinite(end) || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const tick = now => { const q = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - q, 4), v = end * e;
      el.textContent = (dec ? v.toFixed(dec) : Math.round(v).toLocaleString()) + suf; if (q < 1) requestAnimationFrame(tick); else el.textContent = t; };
    requestAnimationFrame(tick); }

  /* ---------------- after every page render ---------------- */
  let lastPage = '';
  function enhance(){
    const v = $('#view'), id = (location.hash || '#home').slice(1);
    $$('.field', v).forEach(dress);
    $$('.card,.tile,.tablewrap', v).forEach((el, i) => el.style.setProperty('--i', Math.min(i, 9)));
    if (id !== lastPage){ v.classList.remove('enter'); void v.offsetWidth; v.classList.add('enter'); $$('.tile .v', v).forEach(countUp); lastPage = id; }
    movePill(); refreshBar();
    if (pendingFocus){ const el = $('#f-' + pendingFocus); pendingFocus = null; if (el){ el.scrollIntoView({ block:'center', behavior:'smooth' }); setTimeout(() => el.focus({ preventScroll:true }), 350); } }
  }
  let queued = false; new MutationObserver(() => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; enhance(); }); })
    .observe($('#view'), { childList:true });
  window.addEventListener('resize', movePill);

  /* ---------------- jump to a parameter ---------------- */
  let pendingFocus = null;
  function jump(key){ const g = groupOf(key); if (!g) return; pendingFocus = key; GROUP = g; if (location.hash === '#case') route(); else location.hash = '#case'; }
  document.addEventListener('click', e => { const c = e.target.closest('[data-jump]'); if (c) jump(c.dataset.jump); });

  /* ---------------- command palette ---------------- */
  const pal = document.createElement('div'); pal.id = 'pal'; pal.innerHTML = '<div class="box" role="dialog" aria-label="Go to a page or an input"><input placeholder="Go to a page or an input" aria-label="Search"><ul></ul></div>';
  document.body.appendChild(pal); const pin = $('input', pal), pul = $('ul', pal); let items = [], sel = 0;
  function all(){ return NAV.filter(n => !n.g).map(n => ({ t:n.t, s:'Page', i:n.id, go:() => location.hash = '#' + n.id }))
    .concat(Object.keys(P).filter(k => groupOf(k)).map(k => ({ t:P[k].label, s:'Input · ' + P[k].v, i:'param', go:() => jump(k) }))); }
  function draw(){ const q = pin.value.trim().toLowerCase(); items = all().filter(x => !q || x.t.toLowerCase().includes(q)).slice(0, 40); sel = Math.min(sel, Math.max(0, items.length - 1));
    pul.innerHTML = items.map((x, i) => `<li class="${i === sel ? 'sel' : ''}" data-i="${i}">${svg(x.i)}<span>${esc(x.t)}</span><small>${esc(String(x.s))}</small></li>`).join('') || '<li>No match. Try a page name or an input such as “maturation”.</li>';
    const s = $('li.sel', pul); if (s) s.scrollIntoView({ block:'nearest' }); }
  const open = () => { pal.classList.add('open'); pin.value = ''; sel = 0; draw(); pin.focus(); }, close = () => pal.classList.remove('open');
  $('#ab-search').onclick = open; pal.addEventListener('click', e => { if (e.target === pal) return close(); const li = e.target.closest('li[data-i]'); if (li){ close(); items[+li.dataset.i].go(); } });
  pin.addEventListener('input', () => { sel = 0; draw(); });
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k'){ e.preventDefault(); pal.classList.contains('open') ? close() : open(); return; }
    if (!pal.classList.contains('open')) return;
    if (e.key === 'Escape') close(); else if (e.key === 'ArrowDown'){ e.preventDefault(); sel = Math.min(items.length - 1, sel + 1); draw(); }
    else if (e.key === 'ArrowUp'){ e.preventDefault(); sel = Math.max(0, sel - 1); draw(); } else if (e.key === 'Enter' && items[sel]){ close(); items[sel].go(); } });

  buildNav(); try{ route(); }catch(e){ console.error(e); }
  requestAnimationFrame(() => { enhance(); sc(); });
})();
