/* Ritmo 2027. Todo se guarda en este dispositivo; no hay servidor ni cuentas. */
(() => {
'use strict';
// Contacto de soporte: completar antes de publicar. Vacío = se remite al correo de compra.
const SOPORTE = { correo: '', whatsapp: '' };

const KEY = 'ritmo2027';
const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const D1 = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
const MONEDAS = { MXN: 'Peso mexicano', COP: 'Peso colombiano', ARS: 'Peso argentino', CLP: 'Peso chileno', PEN: 'Sol peruano', USD: 'Dólar (EE. UU., Ecuador, El Salvador, Panamá)', EUR: 'Euro', UYU: 'Peso uruguayo', PYG: 'Guaraní', BOB: 'Boliviano', GTQ: 'Quetzal', HNL: 'Lempira', NIO: 'Córdoba', CRC: 'Colón costarricense', DOP: 'Peso dominicano', VES: 'Bolívar' };
const AREAS = { salud: ['Salud', 1, 'hoja'], trabajo: ['Trabajo y estudios', 2, 'libro'], finanzas: ['Finanzas', 3, 'moneda'], casa: ['Casa y personal', 4, 'casa'] };
const IDEAS = ['Tomar agua', 'Caminar 20 min', 'Leer 10 páginas', 'Dormir a tiempo', 'Tender la cama', 'Estudiar', 'Cocinar en casa', 'Estirar', 'Sin pantallas al dormir', 'Anotar mis gastos'];
const ESTILOS = { crema: 'Crema Café', salvia: 'Salvia y Oliva', terracota: 'Terracota', lino: 'Lino Minimal', rosa: 'Rosa Palo', noche: 'Noche Espresso' };
const TEMAS = { cafe: '#F8F4EE', salvia: '#F3F5EC', terracota: '#FBF3EC', lino: '#FAF9F6', rosa: '#FCF5F3', noche: '#1E1815' };

/* ---------- utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const p2 = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const de = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d || 1, 12); };
const mas = (s, n) => { const d = de(s); d.setDate(d.getDate() + n); return iso(d); };
const hoy = () => iso(new Date());
const mesMas = (m, n) => { const d = de(m); d.setMonth(d.getMonth() + n); return iso(d).slice(0, 7); };
const diasMes = m => { const d = de(m); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); };
const Cap = s => s[0].toUpperCase() + s.slice(1);
const mesTxt = m => `${Cap(MES[+m.slice(5, 7) - 1])} ${m.slice(0, 4)}`;
const inicioSem = s => mas(s, -((de(s).getDay() - S.weekStart + 7) % 7));
const claveSem = ini => (de(ini).getDay() === 0 ? mas(ini, 1) : ini); // lunes de la semana mostrada
const plata = n => {
  const cero = ['CLP', 'COP', 'PYG', 'CRC', 'ARS'].includes(S.currency) || Number.isInteger(n);
  try { return new Intl.NumberFormat('es-' + ({ EUR: 'ES', USD: 'US' }[S.currency] || 'MX'), { style: 'currency', currency: S.currency, currencyDisplay: 'narrowSymbol', minimumFractionDigits: cero ? 0 : 2, maximumFractionDigits: cero ? 0 : 2 }).format(n); }
  catch { return S.currency + ' ' + n.toFixed(cero ? 0 : 2); }
};
// Acepta 1250,50 · 1.250,50 · 1,250.50 · 1250.5
const monto = t => {
  t = String(t).replace(/[^\d.,]/g, '');
  const i = Math.max(t.lastIndexOf('.'), t.lastIndexOf(','));
  const fin = i < 0 ? '' : t.slice(i + 1);
  const n = i >= 0 && fin.length <= 2 ? +(t.slice(0, i).replace(/\D/g, '') + '.' + (fin || 0)) : +t.replace(/\D/g, '');
  return Math.round(Math.min(n || 0, 1e12) * 100) / 100;
};
const I = {
  sol: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>',
  semana: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  check: '<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.3 2.4 2.4 4.6-5"/>',
  meta: '<path d="M5 21V4M5 5h12l-2.5 4L17 13H5"/>',
  moneda: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10.5h18M15.5 15h2"/>',
  bajar: '<path d="M12 4v11M7.5 11 12 15.5 16.500 11M5 20h14"/>',
  ayuda: '<path d="M4 12a8 8 0 1 1 3.6 6.700L4 20l1.200-3.400A8 8 0 0 1 4 12Z"/><path d="M9.800 10a2.300 2.300 0 1 1 3.300 2.100c-.8.4-1.100.8-1.100 1.500M12 16v.1"/>',
  aj: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  izq: '<path d="m14.500 6-6 6 6 6"/>', der: '<path d="m9.500 6 6 6-6 6"/>', mas: '<path d="M12 5v14M5 12h14"/>',
  x: '<path d="m7 7 10 10M17 7 7 17"/>', pasa: '<path d="M4 12h14M13 7l5 5-5 5"/>', lapiz: '<path d="m5 19 .8-3.600L15.500 5.700a1.800 1.800 0 0 1 2.600 0l.2.2a1.800 1.800 0 0 1 0 2.600L8.600 18.200 5 19Z"/>',
  hoja: '<path d="M5 19c0-9 5-14 15-14 0 10-5 14-12 14-1 0-2-.3-3-1M5 19c2-5 5-8 9-9.500"/>', libro: '<path d="M12 6.500C10 5 7 4.500 4 5v13c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.5-6 0-8 1.500ZM12 6.500v13"/>',
  casa: '<path d="m4 11 8-7 8 7M6 9.500V20h12V9.500M10 20v-5h4v5"/>', cel: '<rect x="7" y="3" width="10" height="18" rx="2.500"/><path d="M11 18h2"/>'
};
const ico = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

// Moneda sugerida según el dispositivo: primero la zona horaria, luego el idioma. Siempre se puede cambiar.
const monedaLocal = () => {
  const P = { MX: 'MXN', CO: 'COP', AR: 'ARS', CL: 'CLP', PE: 'PEN', US: 'USD', EC: 'USD', SV: 'USD', PA: 'USD', PR: 'USD', ES: 'EUR', UY: 'UYU', PY: 'PYG', BO: 'BOB', GT: 'GTQ', HN: 'HNL', NI: 'NIO', CR: 'CRC', DO: 'DOP', VE: 'VES' };
  const Z = { Costa_Rica: 'CR', Bogota: 'CO', Lima: 'PE', Santiago: 'CL', Punta_Arenas: 'CL', Guayaquil: 'EC', El_Salvador: 'SV', Panama: 'PA', Puerto_Rico: 'PR', Montevideo: 'UY', Asuncion: 'PY', La_Paz: 'BO', Guatemala: 'GT', Tegucigalpa: 'HN', Managua: 'NI', Santo_Domingo: 'DO', Caracas: 'VE', Mexico_City: 'MX', Monterrey: 'MX', Merida: 'MX', Cancun: 'MX', Tijuana: 'MX', Hermosillo: 'MX', Mazatlan: 'MX', Chihuahua: 'MX', Ciudad_Juarez: 'MX', Matamoros: 'MX', Bahia_Banderas: 'MX', Madrid: 'ES', Canary: 'ES' };
  try {
    const z = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const pais = Z[z.split('/').pop()] || (/Argentina|Buenos_Aires/.test(z) ? 'AR' : (navigator.language.match(/-([A-Z]{2})$/) || [])[1]);
    return P[pais] || 'USD';
  } catch { return 'USD'; }
};

/* ---------- estado ---------- */
const CATS = ['Comida', 'Vivienda', 'Servicios', 'Transporte', 'Salud', 'Personal', 'Ocio', 'Ahorro'];
const vacio = () => ({ app: 'ritmo2027', v: 1, name: '', currency: monedaLocal(), weekStart: 1, h0: 6, h1: 22, theme: 'cafe', onboarded: false, created: hoy(), lastBackup: '', days: {}, weeks: {}, habits: [], marks: {}, goals: [], cats: CATS.map((n, i) => ({ id: 'c' + i, n })), months: {} });
const txt = (x, n = 300) => (typeof x === 'string' ? x.slice(0, n) : '');
const obj = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
const arr = x => (Array.isArray(x) ? x : []);
const cid = x => (typeof x === 'string' && /^[\w-]{1,40}$/.test(x) ? String(x) : id());
const entero = (x, a, b, d) => (Number.isInteger(x) && x >= a && x <= b ? x : d);
const DRE = /^\d{4}-\d{2}-\d{2}$/, MRE = /^\d{4}-\d{2}$/;
// Reconstruye el estado campo por campo: un respaldo dañado o ajeno no puede romper la App.
function limpiar(r) {
  r = obj(r);
  const s = vacio(), li = x => ({ id: cid(x.id), t: txt(x.t), d: x.d ? 1 : 0, ...(x.mv ? { mv: 1 } : {}) });
  s.name = txt(r.name, 40);
  if (MONEDAS[r.currency]) s.currency = r.currency;
  s.weekStart = r.weekStart === 0 ? 0 : 1;
  s.h0 = entero(r.h0, 0, 12, 6); s.h1 = entero(r.h1, 13, 23, 22);
  if (Object.hasOwn(TEMAS, r.theme)) s.theme = r.theme;
  s.onboarded = !!r.onboarded;
  if (DRE.test(r.created)) s.created = r.created;
  if (DRE.test(r.lastBackup)) s.lastBackup = r.lastBackup;
  for (const [k, v] of Object.entries(obj(r.days))) if (DRE.test(k)) {
    const o = obj(v), h = {};
    for (const [a, b] of Object.entries(obj(o.h))) if (/^\d{1,2}$/.test(a) && +a < 24 && b) h[+a] = txt(b);
    s.days[k] = { p: arr(o.p).slice(0, 3).map(x => li(obj(x))), t: arr(o.t).map(x => li(obj(x))), h, n: txt(o.n, 20000) };
  }
  for (const [k, v] of Object.entries(obj(r.weeks))) if (DRE.test(k)) s.weeks[k] = txt(v);
  s.habits = arr(r.habits).map(x => ({ id: cid(obj(x).id), n: txt(obj(x).n, 60) || 'Hábito', f: entero(obj(x).f, 1, 7, 7) }));
  for (const h of s.habits) { s.marks[h.id] = {}; for (const k of Object.keys(obj(obj(r.marks)[h.id]))) if (DRE.test(k)) s.marks[h.id][k] = 1; }
  s.goals = arr(r.goals).map(obj).map(x => ({ id: cid(x.id), a: AREAS[x.a] ? x.a : 'casa', n: txt(x.n, 120) || 'Meta', w: txt(x.w), f: DRE.test(x.f) ? x.f : '', d: x.d ? 1 : 0, s: arr(x.s).map(y => li(obj(y))) }));
  if (arr(r.cats).length) s.cats = r.cats.map(obj).map(x => ({ id: cid(x.id), n: txt(x.n, 40) || 'Categoría' }));
  for (const [k, v] of Object.entries(obj(r.months))) if (MRE.test(k)) {
    const o = obj(v), m = { tx: arr(o.tx).map(obj).filter(x => DRE.test(x.f) && x.m > 0 && isFinite(x.m)).map(x => ({ id: cid(x.id), f: x.f, k: x.k === 'in' ? 'in' : 'out', c: txt(x.c, 40), n: txt(x.n, 80), m: +x.m })) };
    if (o.b) { m.b = {}; for (const [a, b] of Object.entries(obj(o.b))) if (b > 0 && isFinite(b)) m.b[a] = +b; }
    s.months[k] = m;
  }
  return s;
}
let S, sinGuardar = false, reloj;
const leer = () => { try { return limpiar(JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { return vacio(); } };
S = leer();
try { const raw = localStorage.getItem(KEY); if (raw) JSON.parse(raw); } catch { try { localStorage.setItem(KEY + '-danado', localStorage.getItem(KEY)); } catch {} }
function escribir() {
  clearTimeout(reloj); reloj = 0;
  try { localStorage.setItem(KEY, JSON.stringify(S)); sinGuardar = false; }
  catch { if (!sinGuardar) aviso('Tu navegador no está guardando. Descarga una copia en Ajustes.'); sinGuardar = true; }
}
const guardar = () => { clearTimeout(reloj); reloj = setTimeout(escribir, 250); };
addEventListener('pagehide', () => reloj && escribir());
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (reloj) escribir(); } else if (ruta.v === 'hoy' && !ruta.p && diaVisto !== hoy()) pintar();
});
addEventListener('storage', e => { if (e.key === KEY && e.newValue) { S = leer(); tema(); if (!$('dialog[open]')) pintar(); } });

const verDia = f => S.days[f] || { p: [], t: [], h: {}, n: '' };
const dia = f => (S.days[f] ||= { p: [], t: [], h: {}, n: '' });
const mesD = m => (S.months[m] ||= { tx: [] });
const txs = m => S.months[m]?.tx || [];
const limites = m => {
  if (S.months[m]?.b) return S.months[m].b;
  const k = Object.keys(S.months).filter(x => x < m && S.months[x].b).sort().pop();
  return k ? S.months[k].b : {};
};
const hecho = (h, f) => !!S.marks[h.id]?.[f];
const activos = f => { const d = verDia(f); return [...d.p.filter(x => x?.t), ...d.t]; };
function racha(h) {
  let f = hoy(), n = 0;
  if (!hecho(h, f)) f = mas(f, -1);
  while (hecho(h, f)) { n++; f = mas(f, -1); }
  return n;
}
function pendientes() {
  const r = [], h = hoy();
  for (let i = 1; i <= 14; i++) for (const x of activos(mas(h, -i))) if (!x.d && !x.mv) r.push(x);
  return r;
}

/* ---------- vistas ---------- */
let ruta = { v: 'hoy', p: '' }, diaVisto = '';
let desc = { ed: '2027', fm: 'Tablet' };
const NAV = [['hoy', 'Hoy', 'sol'], ['semana', 'Semana', 'semana'], ['habitos', 'Hábitos', 'check'], ['metas', 'Metas', 'meta'], ['dinero', 'Dinero', 'moneda']];
const casilla = (on, a, t, extra = '') => `<button class="cas" data-a="${a}" ${extra} aria-pressed="${!!on}" aria-label="${on ? 'Desmarcar' : 'Marcar'}: ${esc(t || 'sin texto')}"><i></i></button>`;
const barra = (v, c = '') => `<div class="barra ${c}" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(v)}" aria-label="Avance"><i style="--v:${Math.min(100, Math.max(0, v))}%"></i></div>`;
const pasos = (v, a, b, ahora) => `<div class="pasos"><a href="#${v}/${a}" aria-label="Anterior">${ico('izq')}</a>${ahora ? `<a class="txt" href="#${v}">${ahora}</a>` : ''}<a href="#${v}/${b}" aria-label="Siguiente">${ico('der')}</a></div>`;

const V = {
  hoy(f) {
    f = DRE.test(f) ? f : hoy(); diaVisto = f;
    const d = verDia(f), dt = de(f), es = f === hoy(), ini = inicioSem(f), pend = es ? pendientes() : [];
    const h0 = new Date().getHours(), sal = h0 < 5 || h0 >= 19 ? 'Buenas noches' : h0 < 12 ? 'Buenos días' : 'Buenas tardes';
    const tira = [...Array(7)].map((_, i) => { const x = mas(ini, i), t = de(x); return `<a href="#hoy/${x}" class="${x === hoy() ? 'hoy ' : ''}${activos(x).length ? 'con' : ''}" ${x === f ? 'aria-current="date"' : ''} aria-label="${DIA[t.getDay()]} ${t.getDate()} de ${MES[t.getMonth()]}">${D1[t.getDay()]}<b>${t.getDate()}</b><em></em></a>`; }).join('');
    const pr = [0, 1, 2].map(i => { const x = d.p[i] || {}; return `<div class="fila ${x.d ? 'ok' : ''} ${x.mv ? 'mv' : ''}">${casilla(x.d, 'prio', x.t, `data-i="${i}"`)}<input type="text" maxlength="300" data-in="prio" data-i="${i}" value="${esc(x.t)}" placeholder="${['Lo más importante de hoy', 'Lo segundo', 'Si queda tiempo'][i]}" aria-label="Prioridad ${i + 1}"></div>`; }).join('');
    const ts = d.t.map(x => `<div class="fila ${x.d ? 'ok' : ''} ${x.mv ? 'mv' : ''}">${casilla(x.d, 'tarea', x.t, `data-id="${esc(x.id)}"`)}<input type="text" maxlength="300" data-in="tarea" data-id="${esc(x.id)}" value="${esc(x.t)}" aria-label="Tarea">${x.d || x.mv ? '' : `<button class="ic" data-a="manana" data-id="${esc(x.id)}" aria-label="Pasar al día siguiente: ${esc(x.t)}" title="Pasar al día siguiente">${ico('pasa')}</button>`}<button class="ic" data-a="quita-t" data-id="${esc(x.id)}" aria-label="Quitar: ${esc(x.t)}">${ico('x')}</button></div>`).join('');
    const nh = S.habits.filter(h => hecho(h, f)).length, todo = activos(f), fut = f > hoy();
    let hs = '';
    for (let h = S.h0; h <= S.h1; h++) hs += `<label class="hora ${d.h[h] ? 'llena' : ''} ${es && h === h0 ? 'ya' : ''}"><b class="num">${p2(h)}:00</b><input type="text" maxlength="300" data-in="hora" data-h="${h}" value="${esc(d.h[h])}" aria-label="A las ${h}:00"></label>`;
    return `<div class="cab"><div><h1>${es ? sal + (S.name ? ', ' + esc(S.name) : '') : Cap(DIA[dt.getDay()]) + ' ' + dt.getDate()}</h1><p>${es ? `${Cap(DIA[dt.getDay()])} ${dt.getDate()} de ${MES[dt.getMonth()]}` : `${Cap(MES[dt.getMonth()])} ${dt.getFullYear()}`}</p></div>${pasos('hoy', mas(f, -1), mas(f, 1), es ? '' : 'Hoy')}</div>
<nav class="tira" aria-label="Días de la semana">${tira}</nav>
${pend.length ? `<div class="nota-p"><span>${pend.length === 1 ? 'Quedó 1 pendiente' : `Quedaron ${pend.length} pendientes`} de días anteriores.</span><button class="btn txt" data-a="traer">Traer a hoy</button></div>` : ''}
<div class="dia"><div>
<section class="prio"><div class="sec-t"><h2>Tres prioridades</h2><span class="sv num">${d.p.filter(x => x?.t && x.d).length} de 3</span></div>${pr}</section>
<section><div class="sec-t"><h2>Hábitos</h2><span class="sv num">${S.habits.length ? `${nh} de ${S.habits.length}` : ''}</span></div>
${S.habits.length ? `<div class="hoyh">${S.habits.map(h => `<button class="hb" data-a="marca" data-id="${esc(h.id)}" data-f="${f}" aria-pressed="${hecho(h, f)}" ${fut ? 'disabled' : ''}><i></i>${esc(h.n)}</button>`).join('')}</div>` : `<button class="btn lin" data-a="nuevo-h">Elegir mi primer hábito</button>`}</section>
<section><div class="sec-t"><h2>Tareas</h2><span class="sv num">${todo.length ? `${todo.filter(x => x.d).length} de ${todo.length} con prioridades` : ''}</span></div>${ts}
<form class="nueva" data-s="tarea" data-f="${f}">${ico('mas')}<input name="t" maxlength="300" placeholder="Agregar tarea" autocomplete="off" enterkeyhint="done" aria-label="Agregar tarea"><button class="ic">Agregar</button></form></section>
</div><div>
<section><div class="sec-t"><h2>Mi día por horas</h2></div>${hs}</section>
<section><div class="sec-t"><h2>Notas</h2></div><textarea class="libre" data-in="nota" maxlength="20000" placeholder="Ideas, recados, lo que no quieres olvidar" aria-label="Notas del día">${esc(d.n)}</textarea></section>
</div></div>`;
  },

  semana(f) {
    const ini = inicioSem(DRE.test(f) ? f : hoy()), fin = mas(ini, 6), a = de(ini), b = de(fin);
    let tot = 0, ok = 0, ma = 0;
    const ds = [...Array(7)].map((_, i) => {
      const x = mas(ini, i), t = de(x), d = verDia(x), l = activos(x);
      tot += l.length; ok += l.filter(y => y.d).length; ma += S.habits.filter(h => hecho(h, x)).length;
      const fila = (y, tipo, k) => `<div class="fila ${tipo} ${y.d ? 'ok' : ''}">${casilla(y.d, 'sem', y.t, `data-f="${x}" data-k="${k}"`)}<span>${esc(y.t)}</span></div>`;
      return `<section class="sd ${x === hoy() ? 'hoy' : ''}"><header><a href="#hoy/${x}"><b class="num">${t.getDate()}</b><span class="ch">${Cap(DIA[t.getDay()])}</span></a></header>${d.p.map((y, k) => (y?.t ? fila(y, 'p', 'p' + k) : '')).join('')}${d.t.map((y, k) => fila(y, '', 't' + k)).join('')}<form class="nueva" data-s="tarea" data-f="${x}">${ico('mas')}<input name="t" maxlength="300" placeholder="Agregar" autocomplete="off" enterkeyhint="done" aria-label="Agregar tarea el ${DIA[t.getDay()]}"></form></section>`;
    }).join('');
    const rango = a.getMonth() === b.getMonth() ? `${a.getDate()} al ${b.getDate()} de ${MES[b.getMonth()]}` : `${a.getDate()} de ${MES[a.getMonth()]} al ${b.getDate()} de ${MES[b.getMonth()]}`;
    return `<div class="cab"><div><h1>${Cap(rango)}</h1><p class="num">${tot ? `${ok} de ${tot} tareas hechas` : 'Reparte aquí lo que tienes pendiente'}${S.habits.length ? ` · ${ma} de ${S.habits.length * 7} hábitos marcados` : ''}</p></div>${pasos('semana', mas(ini, -7), mas(ini, 7), ini === inicioSem(hoy()) ? '' : 'Esta semana')}</div>
<label class="foco"><span class="sv ch">Esta semana me enfoco en</span><textarea rows="1" data-in="foco" data-k="${claveSem(ini)}" maxlength="300" placeholder="Una sola cosa">${esc(S.weeks[claveSem(ini)])}</textarea></label><div class="sem">${ds}</div>`;
  },

  habitos(m) {
    m = MRE.test(m) ? m : hoy().slice(0, 7);
    const n = diasMes(m), h = hoy(), off = (de(m).getDay() - S.weekStart + 7) % 7, cu = m === h.slice(0, 7);
    let hechos = 0, meta = 0;
    const cs = S.habits.map(x => {
      let c = 0, g = '';
      for (let i = 1; i <= n; i++) {
        const f = `${m}-${p2(i)}`, on = hecho(x, f); c += on;
        g += `<button data-a="marca" data-id="${esc(x.id)}" data-f="${f}" class="num ${f === h ? 'hoy' : ''}" aria-pressed="${on}" ${f > h ? 'disabled' : ''} aria-label="${esc(x.n)}, ${i} de ${MES[+m.slice(5) - 1]}" ${i === 1 ? `style="grid-column:${off + 1}"` : ''}>${i}</button>`;
      }
      const t = Math.round(n * x.f / 7), r = racha(x); hechos += Math.min(c, t); meta += t;
      return `<section class="hab"><header><h2>${esc(x.n)}</h2><button class="ic" data-a="edita-h" data-id="${esc(x.id)}" aria-label="Editar ${esc(x.n)}">${ico('lapiz')}</button></header>${barra(c / t * 100)}<div class="dato num"><span>${c} de ${t} días</span><span>${r > 1 ? `${r} días seguidos` : x.f < 7 ? `${x.f} por semana` : 'Todos los días'}</span></div><div class="cal">${[...Array(7)].map((_, i) => `<span>${D1[(i + S.weekStart) % 7]}</span>`).join('')}${g}</div></section>`;
    }).join('');
    const pc = meta ? Math.round(hechos / meta * 100) : 0;
    return `<div class="cab"><div><h1>Hábitos de ${MES[+m.slice(5) - 1]}</h1><p>${cu ? 'Toca un día para marcarlo.' : m.slice(0, 4)}</p></div>${pasos('habitos', mesMas(m, -1), mesMas(m, 1), cu ? '' : 'Este mes')}</div>
${S.habits.length ? `<div class="resumen"><b class="serif num">${pc}%</b><span class="ch sv num">${hechos} de ${meta} marcas del mes</span>${barra(pc, 'gr')}</div><div class="habs">${cs}</div><div class="acc" style="margin-top:32px"><button class="btn lin" data-a="nuevo-h">${ico('mas')}Agregar hábito</button></div>`
    : `<p class="sv" style="max-width:46ch;margin-bottom:18px">Empieza con uno o dos. Es más fácil sostener poco que retomar mucho.</p><button class="btn" data-a="nuevo-h">Elegir mi primer hábito</button>`}`;
  },

  metas() {
    const tot = S.goals.length, ok = S.goals.filter(g => g.d).length;
    return `<div class="cab"><div><h1>Mapa de Metas 2027</h1><p class="num">${tot ? `${ok} de ${tot} metas cumplidas` : 'Una meta por área alcanza para empezar.'}</p></div><button class="btn" data-a="nueva-m">${ico('mas')}Nueva meta</button></div>
<div class="mapa">${Object.entries(AREAS).map(([k, [n, c, i]]) => {
      const gs = S.goals.filter(g => g.a === k);
      return `<section class="area" style="--c:var(--a${c})"><header><h2>${ico(i)}${n}</h2><button class="ic" data-a="nueva-m" data-k="${k}" aria-label="Agregar meta en ${n}">${ico('mas')}</button></header>${gs.map(g => {
        const s = g.s.filter(x => x.d).length, v = g.d ? 100 : g.s.length ? s / g.s.length * 100 : 0;
        return `<article class="meta"><div class="meta-t"><h3>${esc(g.n)}</h3><button class="ic" data-a="edita-m" data-id="${esc(g.id)}" aria-label="Editar ${esc(g.n)}">${ico('lapiz')}</button></div>${g.w ? `<p class="sv ch">${esc(g.w)}</p>` : ''}${barra(v)}<p class="sv ch num">${g.d ? 'Cumplida' : g.s.length ? `${s} de ${g.s.length} pasos` : 'Escribe el primer paso'}${g.f ? ` · para el ${de(g.f).getDate()} de ${MES[de(g.f).getMonth()]} ${g.f.slice(0, 4)}` : ''}</p>${g.s.map(x => `<div class="fila ${x.d ? 'ok' : ''}">${casilla(x.d, 'paso', x.t, `data-g="${esc(g.id)}" data-id="${esc(x.id)}"`)}<span>${esc(x.t)}</span><button class="ic" data-a="quita-p" data-g="${esc(g.id)}" data-id="${esc(x.id)}" aria-label="Quitar paso: ${esc(x.t)}">${ico('x')}</button></div>`).join('')}<form class="nueva" data-s="paso" data-g="${esc(g.id)}">${ico('mas')}<input name="t" maxlength="300" placeholder="Agregar paso" autocomplete="off" enterkeyhint="done" aria-label="Agregar paso a ${esc(g.n)}"></form></article>`;
      }).join('') || `<p class="sv ch" style="padding:10px 0">${{ salud: 'Por ejemplo: caminar tres veces por semana.', trabajo: 'Por ejemplo: terminar un curso.', finanzas: 'Por ejemplo: guardar un mes de gastos fijos.', casa: 'Por ejemplo: ordenar una habitación al mes.' }[k]}</p>`}</section>`;
    }).join('')}</div>`;
  },

  dinero(m) {
    m = MRE.test(m) ? m : hoy().slice(0, 7);
    const t = txs(m), b = limites(m), cu = m === hoy().slice(0, 7);
    const inn = t.filter(x => x.k === 'in').reduce((a, x) => a + x.m, 0), out = t.filter(x => x.k === 'out').reduce((a, x) => a + x.m, 0);
    const por = {}; t.forEach(x => { if (x.k === 'out') por[x.c] = (por[x.c] || 0) + x.m; });
    const lim = S.cats.reduce((a, c) => a + (b[c.id] || 0), 0), resto = lim - S.cats.reduce((a, c) => a + (b[c.id] ? por[c.id] || 0 : 0), 0), dq = diasMes(m) - de(hoy()).getDate() + 1;
    const cats = S.cats.filter(c => b[c.id] || por[c.id]).map(c => { const g = por[c.id] || 0, l = b[c.id] || 0; return `<div class="cat"><div><span>${esc(c.n)}</span><span class="num">${plata(g)}${l ? ` <span class="sv">de ${plata(l)}</span>` : ''}</span></div>${l ? barra(g / l * 100, g > l ? 'pasa' : '') : ''}${g > l && l ? `<p class="ch sv num" style="margin-top:4px">Pasaste el límite por ${plata(g - l)}</p>` : ''}</div>`; }).join('');
    const otros = Object.entries(por).filter(([k]) => !S.cats.some(c => c.id === k)).reduce((a, [, v]) => a + v, 0);
    const l = [...t].sort((x, y) => (x.f < y.f ? 1 : x.f > y.f ? -1 : 0));
    return `<div class="cab"><div><h1>Dinero de ${MES[+m.slice(5) - 1]}</h1><p>${m.slice(0, 4)}</p></div>${pasos('dinero', mesMas(m, -1), mesMas(m, 1), cu ? '' : 'Este mes')}</div>
<div class="saldo"><div class="gran"><span class="sv">${inn - out < 0 ? 'Salió más de lo que entró' : 'Queda'}</span><b class="num">${plata(inn - out)}</b></div><div><span class="sv ch">Entró</span><b class="num">${plata(inn)}</b></div><div><span class="sv ch">Salió</span><b class="num">${plata(out)}</b></div></div>
<div class="acc" style="margin:-8px 0 30px"><button class="btn" data-a="mov" data-m="${m}">${ico('mas')}Anotar movimiento</button><button class="btn lin" data-a="limites" data-m="${m}">${lim ? 'Editar límites' : 'Poner límites'}</button></div>
<div class="din"><section><div class="sec-t"><h2>Límites por categoría</h2></div>${lim ? `<p class="sv ch num" style="margin-bottom:6px">${resto >= 0 ? `Te quedan ${plata(resto)} de tus límites${cu ? `, unos ${plata(Math.floor(resto / dq))} por día` : ''}.` : `Llevas ${plata(-resto)} por encima de tus límites.`}</p>` : ''}${cats || '<p class="sv">Pon un límite mensual a cada categoría y verás cuánto te queda.</p>'}${otros ? `<div class="cat"><div><span>Sin categoría</span><span class="num">${plata(otros)}</span></div></div>` : ''}</section>
<section><div class="sec-t"><h2>Movimientos</h2><span class="sv num">${t.length || ''}</span></div>${l.map(x => `<div class="mov"><time datetime="${x.f}"><b class="num">${de(x.f).getDate()}</b>${MES[de(x.f).getMonth()].slice(0, 3)}</time><div><p>${esc(x.n || (x.k === 'in' ? 'Ingreso' : S.cats.find(c => c.id === x.c)?.n || 'Gasto'))}</p><span class="sv ch">${x.k === 'in' ? 'Ingreso' : esc(S.cats.find(c => c.id === x.c)?.n || 'Sin categoría')}</span></div><span class="m num ${x.k}">${x.k === 'in' ? '+' : '−'}${plata(x.m)}</span><button class="ic" data-a="quita-x" data-m="${m}" data-id="${esc(x.id)}" aria-label="Quitar movimiento">${ico('x')}</button></div>`).join('') || '<p class="sv">Anota lo primero que gastaste hoy. Toma cinco segundos.</p>'}</section></div>`;
  },

  descargas() {
    const { ed, fm } = desc, ra = (n, v, t) => `<label><input type="radio" name="${n}" value="${v}" data-in="desc" ${desc[n] === v ? 'checked' : ''}><span>${t}</span></label>`;
    return `<div class="cab"><div><h1>Planners en PDF</h1><p>${ed === '2027' ? '606 páginas con fechas de 2027' : '613 páginas sin fecha, para cualquier año'}, con pestañas que se tocan.</p></div></div>
<div class="opc"><div class="seg" role="radiogroup" aria-label="Edición">${ra('ed', '2027', '2027')}${ra('ed', 'perpetuo', 'Perpetuo')}</div><div class="seg" role="radiogroup" aria-label="Tamaño">${ra('fm', 'Tablet', 'Tablet')}${ra('fm', 'A4', 'Imprimir A4')}${ra('fm', 'Carta', 'Carta')}</div></div>
<div class="tapas">${Object.entries(ESTILOS).map(([k, n]) => `<a class="tapa" href="descargas/ritmo-planner-${ed}-${k}-${fm}.pdf" download><img src="portadas/${ed}-${k}.webp" width="360" height="480" loading="lazy" alt="Portada del planner ${n}"><b>${n}</b><span class="d">${ico('bajar')}Descargar</span></a>`).join('')}</div>
<div class="cols"><section class="lista-d"><h2 style="margin-bottom:10px">Stickers</h2>
<a href="descargas/ritmo-stickers-png.zip" download>${ico('bajar')}<span><b>111 stickers con fondo transparente</b><br><span class="sv ch">Para GoodNotes, Samsung Notes o Noteful (ZIP de imágenes PNG)</span></span></a>
<a href="descargas/ritmo-stickers-A4.pdf" download>${ico('bajar')}<span><b>Hojas para imprimir, A4</b><br><span class="sv ch">3 hojas para papel adhesivo</span></span></a>
<a href="descargas/ritmo-stickers-Carta.pdf" download>${ico('bajar')}<span><b>Hojas para imprimir, Carta</b><br><span class="sv ch">3 hojas para papel adhesivo</span></span></a></section>
<section><h2 style="margin-bottom:12px">Cómo abrirlo en tu tablet</h2><ol class="guia"><li>Elige <b>Tablet</b> y descarga tu estilo favorito.</li><li>Abre el archivo y toca <b>Compartir</b> o <b>Abrir con</b>. Elige GoodNotes, Samsung Notes o Noteful.</li><li>Activa el modo de solo lectura para usar las pestañas. Para escribir, vuelve al modo de edición.</li></ol><p class="sv ch">Para papel, usa A4 o Carta e imprime al 100 %. Puedes imprimir solo las páginas que necesites.</p></section></div>`;
  },

  ajustes() {
    const T = [['cafe', 'Papel Crema', '#F8F4EE', '#3B2A22', '#B86B43', '#5D7052'], ['salvia', 'Salvia y Oliva', '#E3E9D9', '#2C3727', '#5D7052', '#96692F'], ['terracota', 'Terracota', '#F5DFD0', '#43241A', '#A8502F', '#5F6B45'], ['lino', 'Lino Minimal', '#EFEDE7', '#262523', '#33312E', '#75644D'], ['rosa', 'Rosa Palo', '#F6E3E0', '#4A2B33', '#A8566A', '#69663F'], ['noche', 'Modo Oscuro', '#1E1815', '#F3E9DC', '#DB9563', '#A3B792']];
    const hs = (a, b, v) => { let r = ''; for (let i = a; i <= b; i++) r += `<option value="${i}" ${i === v ? 'selected' : ''}>${p2(i)}:00</option>`; return r; };
    return `<div class="cab"><h1>Ajustes</h1></div><div class="aj dosc">
<section style="grid-column:1/-1"><h2 style="margin-bottom:12px">Tema</h2><div class="temas">${T.map(([k, n, a, b, c, d]) => `<button data-a="tema" data-k="${k}" aria-pressed="${S.theme === k}"><i style="background:${a};--t:${b};--k:${c};--g:${d}"></i>${n}</button>`).join('')}</div></section>
<section><h2 style="margin-bottom:12px">Tus datos</h2>
<label class="campo"><span>Nombre</span><input data-in="aj" data-k="name" maxlength="40" value="${esc(S.name)}" autocomplete="given-name"></label>
<label class="campo"><span>Moneda</span><select data-in="aj" data-k="currency">${opMon()}</select></label>
<label class="campo"><span>La semana empieza el</span><select data-in="aj" data-k="weekStart"><option value="1" ${S.weekStart ? 'selected' : ''}>Lunes</option><option value="0" ${S.weekStart ? '' : 'selected'}>Domingo</option></select></label>
<div class="dos"><label class="campo"><span>El día va de</span><select data-in="aj" data-k="h0">${hs(0, 12, S.h0)}</select></label><label class="campo"><span>hasta</span><select data-in="aj" data-k="h1">${hs(13, 23, S.h1)}</select></label></div></section>
<section><h2 style="margin-bottom:12px">Copia de seguridad</h2><p>Lo que escribes se guarda solo en este dispositivo y en este navegador. No pasa por ningún servidor. Para usarlo en otro dispositivo, o por si borras el historial, descarga una copia y restáurala allá.</p><p class="sv ch" style="margin-top:8px">${S.lastBackup ? `Última copia: ${de(S.lastBackup).getDate()} de ${MES[de(S.lastBackup).getMonth()]} de ${S.lastBackup.slice(0, 4)}` : 'Todavía no has descargado una copia.'}</p>
<div class="acc"><button class="btn" data-a="exporta">${ico('bajar')}Descargar copia</button><button class="btn lin" data-a="importa">Restaurar copia</button><input type="file" id="arch" accept=".json,application/json" hidden></div>
<h2 style="margin:32px 0 8px">Tenerlo como App</h2><p>En iPhone abre esta página en Safari, toca Compartir y luego <b>Agregar a inicio</b>. En Android abre el menú de Chrome y toca <b>Agregar a la pantalla principal</b>.</p>
<h2 style="margin:32px 0 12px">Empezar de cero</h2><button class="btn rojo" data-a="borra">Borrar todo</button></section></div>`;
  }
};
const opMon = () => Object.entries(MONEDAS).map(([k, n]) => `<option value="${k}" ${k === S.currency ? 'selected' : ''}>${k} · ${n}</option>`).join('');

function tema() {
  document.documentElement.dataset.tema = S.theme;
  $('meta[name=theme-color]').content = TEMAS[S.theme];
}
function pintar(nueva) {
  const y = scrollY;
  $('#nav').innerHTML = NAV.map(([k, n, i]) => `<a href="#${k}" ${ruta.v === k ? 'aria-current="page"' : ''}>${ico(i)}${n}</a>`).join('');
  $('#acciones').innerHTML = `<a href="#descargas" ${ruta.v === 'descargas' ? 'aria-current="page"' : ''}>${ico('bajar')}<span><span class="solo-esc">Planners </span>PDF</span></a><button data-a="soporte" aria-label="Soporte Rápido">${ico('ayuda')}<span>Soporte<span class="solo-esc"> Rápido</span></span></button><a href="#ajustes" aria-label="Ajustes" ${ruta.v === 'ajustes' ? 'aria-current="page"' : ''}>${ico('aj')}<span class="solo-esc">Ajustes</span></a>`;
  $('#contenido').innerHTML = V[ruta.v](ruta.p);
  document.title = ({ hoy: 'Hoy', semana: 'Semana', habitos: 'Hábitos', metas: 'Metas', dinero: 'Dinero', descargas: 'Planners en PDF', ajustes: 'Ajustes' })[ruta.v] + ' · Ritmo 2027';
  scrollTo(0, nueva ? 0 : y);
}
function navegar() {
  const [v, p] = location.hash.slice(1).split('/');
  if (v === 'contenido') { $('#contenido').focus(); return; }
  const antes = ruta.v;
  ruta = { v: V[v] ? v : 'hoy', p: p || '' };
  pintar(antes !== ruta.v);
}
addEventListener('hashchange', navegar);

/* ---------- avisos y diálogos ---------- */
let tAviso, deshacer;
function aviso(t, fn) {
  deshacer = fn; const a = $('#aviso');
  a.innerHTML = `<span>${esc(t)}</span>${fn ? '<button data-a="deshacer">Deshacer</button>' : '<span></span>'}`;
  a.classList.add('si'); clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove('si'), fn ? 6000 : 3500);
}
// Copia completa: deshacer devuelve exactamente lo que había.
const conDeshacer = (t, fn) => { const c = JSON.stringify(S); fn(); escribir(); pintar(); aviso(t, () => { S = limpiar(JSON.parse(c)); escribir(); pintar(); }); };
const dlg = $('#dlg');
function abrir(tit, html, form) {
  dlg.innerHTML = `<${form ? `form data-s="${form}" novalidate` : 'div class="cu"'}><div class="dt"><h2 id="dlgT">${tit}</h2><button type="button" class="ic" data-a="cierra" aria-label="Cerrar">${ico('x')}</button></div>${html}</${form ? 'form' : 'div'}>`;
  if (!dlg.open) dlg.showModal();
  const a = $('[autofocus]', dlg); a && a.focus();
}
dlg.addEventListener('click', e => { if (e.target === dlg && paso < 0) dlg.close(); });
dlg.addEventListener('cancel', () => { if (paso >= 0) finBienvenida(); });

const radio = (n, v, t, c) => `<label><input type="radio" name="${n}" value="${esc(v)}" ${c ? 'checked' : ''}><span>${esc(t)}</span></label>`;
const D = {
  habito(h) {
    const ya = S.habits.map(x => x.n);
    abrir(h ? 'Editar hábito' : 'Nuevo hábito', `<label class="campo"><span>¿Qué quieres repetir?</span><input name="n" maxlength="60" value="${esc(h?.n)}" placeholder="Caminar 20 min" autocomplete="off" ${h ? '' : 'autofocus'}></label>
${h ? '' : `<div class="chips" style="margin-bottom:18px">${IDEAS.filter(x => !ya.includes(x)).slice(0, 6).map(x => `<label><input type="radio" name="idea" value="${esc(x)}" data-in="idea"><span>${esc(x)}</span></label>`).join('')}</div>`}
<label class="campo"><span>Días por semana</span><select name="f">${[7, 6, 5, 4, 3, 2, 1].map(n => `<option value="${n}" ${n === (h?.f || 7) ? 'selected' : ''}>${n === 7 ? 'Todos los días' : n === 1 ? '1 día' : n + ' días'}</option>`).join('')}</select></label><input type="hidden" name="id" value="${esc(h?.id)}">
<div class="pie">${h ? `<button type="button" class="btn rojo" data-a="quita-h" data-id="${esc(h.id)}">Quitar</button>` : ''}<button class="btn">Guardar</button></div>`, 'habito');
  },
  meta(g, k) {
    abrir(g ? 'Editar meta' : 'Nueva meta', `<div class="chips" style="margin-bottom:16px">${Object.entries(AREAS).map(([a, [n]]) => radio('a', a, n, a === (g?.a || k || 'salud'))).join('')}</div>
<label class="campo"><span>Mi meta</span><input name="n" maxlength="120" value="${esc(g?.n)}" placeholder="Terminar mi curso de inglés" autocomplete="off" ${g ? '' : 'autofocus'}></label>
<label class="campo"><span>¿Por qué me importa? <span class="sv">(opcional)</span></span><input name="w" maxlength="300" value="${esc(g?.w)}" autocomplete="off"></label>
<div class="dos"><label class="campo"><span>Fecha <span class="sv">(opcional)</span></span><input type="date" name="f" value="${esc(g?.f)}"></label>${g ? '' : '<label class="campo"><span>Primer paso</span><input name="s" maxlength="300" autocomplete="off"></label>'}</div><input type="hidden" name="id" value="${esc(g?.id)}">
${g ? `<button type="button" class="btn txt" data-a="cumple" data-id="${esc(g.id)}">${g.d ? 'Volver a abrir esta meta' : 'Marcar como cumplida'}</button>` : ''}
<div class="pie">${g ? `<button type="button" class="btn rojo" data-a="quita-m" data-id="${esc(g.id)}">Quitar</button>` : ''}<button class="btn">Guardar</button></div>`, 'meta');
  },
  mov(m) {
    const f = m === hoy().slice(0, 7) ? hoy() : m + '-01';
    abrir('Anotar movimiento', `<div class="seg" style="margin-bottom:16px">${radio('k', 'out', 'Gasto', 1)}${radio('k', 'in', 'Ingreso')}</div>
<label class="campo"><span>Monto en ${S.currency}</span><input class="monto num" name="m" inputmode="decimal" maxlength="18" placeholder="0" autocomplete="off" autofocus></label>
<div class="chips" id="cats" style="margin-bottom:16px">${S.cats.map((c, i) => radio('c', c.id, c.n, !i)).join('')}</div>
<div class="dos"><label class="campo"><span>Detalle <span class="sv">(opcional)</span></span><input name="n" maxlength="80" autocomplete="off"></label><label class="campo"><span>Fecha</span><input type="date" name="f" value="${f}" required></label></div><div class="pie"><button class="btn">Guardar</button></div>`, 'mov');
  },
  limites(m) {
    const b = limites(m);
    abrir('Límites del mes', `<p class="sv" style="margin-bottom:14px">Escribe cuánto quieres gastar como máximo en ${MES[+m.slice(5) - 1]}. Los meses siguientes empiezan con estos números.</p><div id="lims">${S.cats.map(c => pfila(c, b[c.id])).join('')}</div><button type="button" class="btn txt" data-a="otra-c">${ico('mas')}Otra categoría</button><input type="hidden" name="m" value="${m}"><div class="pie"><button class="btn">Guardar</button></div>`, 'limites');
  },
  soporte() {
    const w = SOPORTE.whatsapp.replace(/\D/g, '');
    abrir('Soporte Rápido', `<details open><summary>No veo lo que escribí</summary><p>Tus datos viven en el navegador donde los escribiste. Ábrelo desde el mismo dispositivo y navegador. Si cambiaste de equipo, restaura tu copia en Ajustes.</p></details>
<details><summary>Las pestañas del PDF no responden</summary><p>En GoodNotes, Samsung Notes y Noteful los enlaces funcionan en modo de solo lectura. Actívalo, toca la pestaña y vuelve a editar cuando quieras escribir.</p></details>
<details><summary>El PDF no se descarga en mi iPhone</summary><p>Abre esta página en Safari, no dentro de otra App. Toca Descargar y búscalo en Archivos, carpeta Descargas.</p></details>
<details><summary>¿Se sincroniza entre mi teléfono y mi computadora?</summary><p>No de forma automática. Descarga una copia en uno y restáurala en el otro desde Ajustes.</p></details>
<div style="border-top:1px solid var(--linea);padding-top:16px"><h3>¿Sigues con dudas?</h3><p class="sv" style="margin:4px 0 12px">${SOPORTE.correo || w ? 'Cuéntanos qué pasó y qué dispositivo usas.' : 'Escríbenos con los datos de contacto que aparecen en el correo de tu compra. Cuéntanos qué pasó y qué dispositivo usas.'}</p>${SOPORTE.correo ? `<a class="btn" href="mailto:${esc(SOPORTE.correo)}?subject=${encodeURIComponent('Ayuda con Ritmo 2027')}">Escribir a soporte</a> ` : ''}${w ? `<a class="btn lin" href="https://wa.me/${w}" target="_blank" rel="noopener">WhatsApp</a>` : ''}</div><div class="pie"><button class="btn lin" data-a="guia">Ver la guía de inicio</button></div>`);
  }
};
const pfila = (c, v) => `<div class="pfila" data-id="${esc(c.id)}"><input value="${esc(c.n)}" maxlength="40" aria-label="Categoría" placeholder="Categoría"><input class="num" inputmode="decimal" maxlength="18" value="${v ? String(v).replace('.', ',') : ''}" placeholder="0" aria-label="Límite de ${esc(c.n)}"><button type="button" class="ic" data-a="quita-c" aria-label="Quitar ${esc(c.n)}">${ico('x')}</button></div>`;

/* ---------- bienvenida: 3 pasos ---------- */
let paso = -1;
function bienvenida(n) {
  paso = n;
  const pt = `<div class="puntos" aria-label="Paso ${n + 1} de 3">${[0, 1, 2].map(i => `<i class="${i <= n ? 'si' : ''}"></i>`).join('')}</div>`;
  const pie = t => `<div class="pie"><button type="button" class="btn txt" data-a="salta">Saltar</button><button class="btn">${t}</button></div>`;
  const ya = S.habits.map(h => h.n);
  const c = [
    ['Bienvenida a Ritmo', `<p class="sv" style="margin-bottom:16px">Tres pasos cortos y tu día queda listo.</p><label class="campo"><span>¿Cómo te llamas?</span><input name="name" maxlength="40" value="${esc(S.name)}" autocomplete="given-name" autofocus></label><label class="campo"><span>¿Qué moneda usas?</span><select name="currency">${opMon()}</select></label>${pie('Seguir')}`],
    ['Elige uno o dos hábitos', `<p class="sv" style="margin-bottom:16px">Los marcas con un toque. Después puedes cambiarlos.</p><div class="chips">${IDEAS.map(x => `<label><input type="checkbox" name="h" value="${esc(x)}" ${ya.includes(x) ? 'checked' : ''}><span>${esc(x)}</span></label>`).join('')}</div>${pie('Seguir')}`],
    ['¿Qué es lo más importante de hoy?', `<p class="sv" style="margin-bottom:16px">Una sola cosa. Será tu primera prioridad.</p><label class="campo"><span>Mi prioridad</span><input name="p" maxlength="300" value="${esc(verDia(hoy()).p[0]?.t)}" placeholder="Llamar al banco" autocomplete="off" autofocus></label>${pie('Ver mi día')}`]
  ][n];
  abrir(c[0].replace('Bienvenida a', 'Te damos la bienvenida a'), pt + c[1], 'bien');
  $('.dt .ic', dlg).dataset.a = 'salta';
}
function finBienvenida(t) {
  paso = -1; S.onboarded = true; escribir(); dlg.open && dlg.close();
  if (location.hash.slice(1).split('/')[0] !== 'hoy') location.hash = 'hoy'; else pintar();
  if (t) aviso(t);
  navigator.storage?.persist?.().catch(() => {});
}

/* ---------- acciones ---------- */
const A = {
  prio(b) { const d = dia(diaVisto), i = +b.dataset.i, x = d.p[i]; if (!x?.t) { $(`[data-in=prio][data-i="${i}"]`).focus(); return; } x.d = x.d ? 0 : 1; fin(b); },
  tarea(b) { const x = dia(diaVisto).t.find(t => t.id === b.dataset.id); x.d = x.d ? 0 : 1; fin(b); },
  sem(b) { const k = b.dataset.k, x = dia(b.dataset.f)[k[0]][+k.slice(1)]; x.d = x.d ? 0 : 1; fin(b); },
  marca(b) { const { id: i, f } = b.dataset; if (f > hoy()) return; const m = (S.marks[i] ||= {}); m[f] ? delete m[f] : (m[f] = 1); fin(b); },
  manana(b) { const d = dia(diaVisto), x = d.t.find(t => t.id === b.dataset.id), f = mas(diaVisto, 1); conDeshacer(`Pasó al ${DIA[de(f).getDay()]} ${de(f).getDate()}`, () => { d.t = d.t.filter(t => t !== x); dia(f).t.push(x); }); },
  'quita-t'(b) { conDeshacer('Tarea quitada', () => { const d = dia(diaVisto); d.t = d.t.filter(t => t.id !== b.dataset.id); }); },
  traer() { conDeshacer('Listo, están en tus tareas de hoy', () => { const t = dia(hoy()).t; for (const x of pendientes()) { x.mv = 1; t.push({ id: id(), t: x.t, d: 0 }); } }); },
  'nuevo-h'() { D.habito(); }, 'edita-h'(b) { D.habito(S.habits.find(h => h.id === b.dataset.id)); },
  'quita-h'(b) { dlg.close(); conDeshacer('Hábito quitado', () => { S.habits = S.habits.filter(h => h.id !== b.dataset.id); delete S.marks[b.dataset.id]; }); },
  'nueva-m'(b) { D.meta(null, b.dataset.k); }, 'edita-m'(b) { D.meta(S.goals.find(g => g.id === b.dataset.id)); },
  'quita-m'(b) { dlg.close(); conDeshacer('Meta quitada', () => { S.goals = S.goals.filter(g => g.id !== b.dataset.id); }); },
  cumple(b) { const g = S.goals.find(x => x.id === b.dataset.id); g.d = g.d ? 0 : 1; dlg.close(); escribir(); pintar(); if (g.d) aviso('Meta cumplida. Bien hecho.'); },
  paso(b) { const g = S.goals.find(x => x.id === b.dataset.g), x = g.s.find(y => y.id === b.dataset.id); x.d = x.d ? 0 : 1; fin(b); },
  'quita-p'(b) { conDeshacer('Paso quitado', () => { const g = S.goals.find(x => x.id === b.dataset.g); g.s = g.s.filter(y => y.id !== b.dataset.id); }); },
  mov(b) { D.mov(b.dataset.m); }, limites(b) { D.limites(b.dataset.m); }, soporte() { D.soporte(); },
  'quita-x'(b) { conDeshacer('Movimiento quitado', () => { const m = mesD(b.dataset.m); m.tx = m.tx.filter(x => x.id !== b.dataset.id); }); },
  'otra-c'() { $('#lims').insertAdjacentHTML('beforeend', pfila({ id: id(), n: '' })); $('#lims').lastElementChild.firstElementChild.focus(); },
  'quita-c'(b) { b.parentElement.remove(); },
  tema(b) { S.theme = b.dataset.k; tema(); fin(b); },
  cierra() { dlg.close(); }, salta() { finBienvenida(); }, guia() { bienvenida(0); },
  deshacer() { $('#aviso').classList.remove('si'); deshacer?.(); deshacer = null; },
  exporta() {
    S.lastBackup = hoy(); escribir();
    const u = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })), a = document.createElement('a');
    a.href = u; a.download = `ritmo-copia-${hoy()}.json`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000);
    pintar(); aviso('Copia descargada. Guárdala en un lugar seguro.');
  },
  importa() { $('#arch').click(); },
  borra() { abrir('¿Borrar todo?', `<p>Se borran tus días, hábitos, metas y movimientos de este dispositivo. Si quieres conservarlos, descarga una copia antes.</p><div class="pie"><button class="btn lin" data-a="cierra">Cancelar</button><button class="btn rojo" data-a="borra-si">Borrar todo</button></div>`); },
  'borra-si'() { S = vacio(); escribir(); tema(); location.hash = 'hoy'; pintar(true); bienvenida(0); },
  'usa-copia'() { const n = nuevoEstado; nuevoEstado = null; dlg.close(); if (n) { S = n; S.onboarded = true; escribir(); tema(); location.hash = 'hoy'; pintar(true); aviso('Copia restaurada'); } }
};
// Repinta y devuelve el foco al mismo control.
function fin(b) {
  guardar();
  const q = Object.entries(b.dataset).map(([k, v]) => `[data-${k}="${CSS.escape(v)}"]`).join('');
  pintar(); $('#contenido ' + q)?.focus({ preventScroll: true });
}
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && A[b.dataset.a]) A[b.dataset.a](b); });

const EN = {
  prio(e) { const d = dia(diaVisto), i = +e.dataset.i; while (d.p.length <= i) d.p.push({ id: id(), t: '', d: 0 }); d.p[i].t = e.value; if (!e.value) d.p[i].d = 0; },
  tarea(e) { dia(diaVisto).t.find(t => t.id === e.dataset.id).t = e.value; },
  hora(e) { const h = dia(diaVisto).h; e.value ? (h[e.dataset.h] = e.value) : delete h[e.dataset.h]; e.parentElement.classList.toggle('llena', !!e.value); },
  nota(e) { dia(diaVisto).n = e.value; },
  foco(e) { S.weeks[e.dataset.k] = e.value; },
  idea(e) { dlg.querySelector('[name=n]').value = e.value; },
  aj(e) { const k = e.dataset.k; S[k] = ['weekStart', 'h0', 'h1'].includes(k) ? +e.value : e.value; },
  desc(e) { desc[e.name] = e.value; pintar(); $(`[name=${e.name}][value="${e.value}"]`).focus({ preventScroll: true }); }
};
document.addEventListener('input', e => { const k = e.target.dataset.in; if (k) { EN[k](e.target); guardar(); } });
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || e.isComposing || !['prio', 'tarea', 'hora', 'foco'].includes(e.target.dataset.in)) return;
  e.preventDefault(); const l = [...document.querySelectorAll('#contenido input, #contenido textarea')], n = l[l.indexOf(e.target) + 1]; n ? n.focus() : e.target.blur();
});
document.addEventListener('change', async e => {
  if (e.target.name === 'k' && $('#cats')) $('#cats').hidden = e.target.value === 'in';
  if (e.target.id !== 'arch') return;
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  try {
    if (f.size > 2e7) throw 0;
    const r = JSON.parse(await f.text()); if (r?.app !== 'ritmo2027') throw 0;
    nuevoEstado = limpiar(r);
    abrir('¿Restaurar esta copia?', `<p>La copia tiene ${Object.keys(nuevoEstado.days).length} días, ${nuevoEstado.habits.length} hábitos y ${nuevoEstado.goals.length} metas. Reemplaza lo que hay ahora en este dispositivo.</p><div class="pie"><button class="btn lin" data-a="cierra">Cancelar</button><button class="btn" data-a="usa-copia">Restaurar</button></div>`);
  } catch { aviso('Ese archivo no es una copia de Ritmo.'); }
});
let nuevoEstado = null;

const F = {
  tarea(d, f) { const t = d.get('t').trim(); if (!t) return; const q = f.dataset.f; dia(q).t.push({ id: id(), t, d: 0 }); guardar(); pintar(); $(`form[data-s=tarea][data-f="${q}"] input`)?.focus(); },
  paso(d, f) { const t = d.get('t').trim(); if (!t) return; const g = S.goals.find(x => x.id === f.dataset.g); g.s.push({ id: id(), t, d: 0 }); guardar(); pintar(); $(`form[data-s=paso][data-g="${CSS.escape(g.id)}"] input`)?.focus(); },
  habito(d) { const n = d.get('n').trim(); if (!n) return falta('n'); const h = S.habits.find(x => x.id === d.get('id')); h ? Object.assign(h, { n, f: +d.get('f') }) : S.habits.push({ id: id(), n, f: +d.get('f') }); cerrar(); },
  meta(d) {
    const n = d.get('n').trim(); if (!n) return falta('n');
    const o = { a: d.get('a'), n, w: d.get('w').trim(), f: DRE.test(d.get('f')) ? d.get('f') : '' }, g = S.goals.find(x => x.id === d.get('id')), s = (d.get('s') || '').trim();
    g ? Object.assign(g, o) : S.goals.push({ id: id(), d: 0, s: s ? [{ id: id(), t: s, d: 0 }] : [], ...o }); cerrar();
  },
  mov(d) {
    const m = monto(d.get('m')); if (!m) return falta('m'); const f = d.get('f'); if (!DRE.test(f)) return falta('f');
    mesD(f.slice(0, 7)).tx.push({ id: id(), f, k: d.get('k'), c: d.get('k') === 'in' ? '' : d.get('c') || '', n: d.get('n').trim(), m });
    cerrar(); if (f.slice(0, 7) !== (ruta.p || hoy().slice(0, 7))) location.hash = 'dinero/' + f.slice(0, 7); aviso('Anotado');
  },
  limites(d) {
    const b = {}, c = [];
    for (const r of document.querySelectorAll('#lims .pfila')) { const [n, v] = r.querySelectorAll('input'); if (!n.value.trim()) continue; c.push({ id: r.dataset.id, n: n.value.trim() }); const m = monto(v.value); if (m) b[r.dataset.id] = m; }
    if (c.length) S.cats = c; mesD(d.get('m')).b = b; cerrar();
  },
  bien(d) {
    if (paso === 0) { S.name = d.get('name').trim(); S.currency = d.get('currency'); escribir(); bienvenida(1); }
    else if (paso === 1) { for (const n of d.getAll('h')) if (!S.habits.some(h => h.n === n)) S.habits.push({ id: id(), n, f: 7 }); escribir(); bienvenida(2); }
    else { const t = d.get('p').trim(); if (t) { const x = dia(hoy()); x.p[0] = { id: id(), t, d: 0 }; } finBienvenida('Tu día está listo. Marca un hábito para empezar.'); }
  }
};
const cerrar = () => { escribir(); dlg.close(); pintar(); };
const falta = n => { const e = dlg.querySelector(`[name=${n}]`); e.focus(); e.style.borderColor = '#B3402E'; e.setAttribute('aria-invalid', 'true'); aviso('Falta completar este dato.'); };
document.addEventListener('submit', e => { const f = e.target.closest('[data-s]'); if (f) { e.preventDefault(); F[f.dataset.s](new FormData(f), f); } });

/* ---------- arranque ---------- */
tema(); navegar();
if (!S.onboarded) bienvenida(0);
else {
  const d = Math.round((de(hoy()) - de(S.lastBackup || S.created)) / 864e5);
  if (d >= 14 && Object.keys(S.days).length > 5) setTimeout(() => aviso('Hace dos semanas o más que no descargas tu copia. Está en Ajustes.'), 1500);
}
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
