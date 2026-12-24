const $ = id => document.getElementById(id);
const LABELS = {Mlk_Prod_comp:'تولید شیر پیش‌بینی‌شده (kg)',Mlk_Prod_MPalow:'شیر مجاز بر پایه MP (kg)',Mlk_Prod_NEalow:'شیر مجاز بر پایه انرژی (kg)',An_MEIn:'ME دریافتی (Mcal/d)',Trg_MEuse:'ME مورد نیاز هدف (Mcal/d)',An_MPIn_g:'MP دریافتی (g/d)',An_MPuse_g_Trg:'MP مورد نیاز هدف (g/d)',An_RDPIn_g:'RDP دریافتی (g/d)',An_DCADmeq:'DCAD (meq)'};
for (const [aa, fa] of [['Met', 'متیونین'], ['Lys', 'لیزین']]) Object.assign(LABELS, {
  [`Dt_${aa}In`]: `کل ${fa} خورده‌شده (g/d)`,
  [`Dt_${aa}RUPIn`]: `${fa} همراه RUP (g/d)`,
  [`Dt_Id${aa}RUPIn`]: `${fa} قابل‌هضم از RUP (g/d)`,
  [`An_Id${aa}In`]: `کل ${fa} قابل‌هضم (g/d)`,
  [`${aa}_pctMP`]: `${fa} قابل‌هضم (درصد از MP)`
});
LABELS.Lys_Met = 'نسبت لیزین به متیونین قابل‌هضم';
const VARS = {...LABELS, DtMetRUP_DtMet: 'سهم متیونین RUP از کل متیونین خوراک', DtLysRUP_DtLys: 'سهم لیزین RUP از کل لیزین خوراک', Body_Met_TP: 'درصد متیونین در پروتئین بدن', Body_Lys_TP: 'درصد لیزین در پروتئین بدن', EndMetProf: 'درصد متیونین در پروتئین اندوژنوس', EndLysProf: 'درصد لیزین در پروتئین اندوژنوس'};
const pretty = v => v === 'pd.Series' ? 'به تفکیک خوراک' : (v.trim() !== '' && !isNaN(v) ? String(Math.round(Number(v) * 1000) / 1000) : v);
let py, diet = [], animal = {}, current = null, baseline = null, nameKey, kgKey;

const el = (tag, text) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; return e; };
const fail = e => { $('err').textContent = String(e.message || e).split('\n').slice(-6).join('\n'); };
const save = () => { try { localStorage.setItem('nasem-input', JSON.stringify({diet, animal})); } catch (e) {} };

function drawDiet() {
  $('diet').replaceChildren(...diet.map((r, i) => {
    const row = el('div'); row.className = 'row';
    const inp = el('input'); inp.type = 'number'; inp.step = '0.01'; inp.min = '0'; inp.value = Math.round(r[kgKey] * 1000) / 1000;
    inp.setAttribute('aria-label', r[nameKey]);
    inp.oninput = () => { r[kgKey] = Number(inp.value); save(); };
    const del = el('button', '×'); del.setAttribute('aria-label', 'حذف ' + r[nameKey]);
    del.onclick = () => { diet.splice(i, 1); save(); drawDiet(); };
    row.append(el('span', r[nameKey]), inp, del);
    return row;
  }));
}

function drawAnimal() {
  $('animal').replaceChildren(...Object.entries(animal).map(([k, v]) => {
    const row = el('div'); row.className = 'kv';
    const lab = el('label', k); const inp = el('input'); inp.id = 'a_' + k; lab.htmlFor = inp.id;
    inp.value = v ?? '';
    if (typeof v === 'number') inp.type = 'number';
    inp.onchange = () => {
      if (typeof v === 'number' && inp.value === '') { inp.value = animal[k]; return; }
      animal[k] = typeof v === 'number' ? Number(inp.value) : inp.value; save();
    };
    row.append(lab, inp);
    return row;
  }));
}

function drawResults() {
  const box = $('results'); box.replaceChildren();
  const max = Math.max(current.Mlk_Prod_MPalow, current.Mlk_Prod_NEalow) || 1;
  for (const k of ['Mlk_Prod_NEalow', 'Mlk_Prod_MPalow']) {
    const d = el('div'); d.className = 'milk';
    const m = el('div'); m.className = 'meter';
    const fill = el('i'); fill.style.width = Math.max(0, current[k] / max * 100) + '%';
    m.append(fill); d.append(el('div', `${LABELS[k]}: ${current[k].toFixed(1)}`), m); box.append(d);
  }
  const t = el('table'), head = el('tr');
  head.append(el('th', 'شاخص'), el('th', 'فعلی'));
  if (baseline) head.append(el('th', 'شاهد'), el('th', 'اختلاف'));
  t.append(head);
  for (const [k, v] of Object.entries(current)) {
    const tr = el('tr'); tr.append(el('td', LABELS[k]), el('td', Number(v).toFixed(2)));
    if (baseline) tr.append(el('td', Number(baseline[k]).toFixed(2)), el('td', (v - baseline[k]).toFixed(2)));
    t.append(tr);
  }
  box.append(t);
}

$('run').onclick = () => {
  $('err').textContent = '';
  try {
    current = JSON.parse(py.globals.get('run')(JSON.stringify(diet), JSON.stringify(animal)));
    drawResults(); $('base').disabled = $('csv').disabled = $('find').disabled = false;
    scrollTo(0, 0);
  } catch (e) {
    current = null; $('results').replaceChildren();
    $('base').disabled = $('csv').disabled = $('find').disabled = true; fail(e);
  }
};
$('base').onclick = () => { baseline = {...current}; drawResults(); $('status').textContent = 'شاهد ثبت شد. جیره را تغییر دهید و دوباره محاسبه کنید.'; };
$('add').onclick = () => {
  const n = $('newfeed').value.trim();
  if (!n || !py) return;
  diet.push({[nameKey]: n, [kgKey]: 0}); $('newfeed').value = ''; save(); drawDiet();
};
$('find').onclick = () => {
  try {
    const rows = JSON.parse(py.globals.get('search')($('q').value.trim()));
    const t = el('table');
    rows.forEach(r => { const tr = el('tr'); tr.append(el('td', VARS[r[0]] ? `${VARS[r[0]]} — ${r[0]}` : r[0]), el('td', pretty(r[1]))); t.append(tr); });
    $('found').replaceChildren(rows.length ? t : el('p', 'متغیری با این نام پیدا نشد.'));
  } catch (e) { fail(e); }
};
$('csv').onclick = () => {
  const q = s => `"${String(s).replace(/"/g, '""')}"`;
  const lines = [['شاخص', 'فعلی', 'شاهد'], ...Object.entries(current).map(([k, v]) => [LABELS[k], v, baseline ? baseline[k] : '']), [], ['خوراک', 'kg/d'], ...diet.map(r => [r[nameKey], r[kgKey]])];
  const a = el('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + lines.map(l => l.map(q).join(',')).join('\n')], {type: 'text/csv'}));
  a.download = 'nasem-result.csv'; a.click();
};

// SALib is only used by nasem_dairy's sensitivity tool, which this app does not use.
const STUB = `
import sys, types, importlib.abc, importlib.util
class _Stub(importlib.abc.MetaPathFinder, importlib.abc.Loader):
    def find_spec(self, name, path=None, target=None):
        if name == "SALib" or name.startswith("SALib."):
            return importlib.util.spec_from_loader(name, self, is_package=True)
    def create_module(self, spec):
        return None
    def exec_module(self, module):
        def missing(attr):
            if attr.startswith("__"):
                raise AttributeError(attr)
            return types.SimpleNamespace()
        module.__getattr__ = missing
sys.meta_path.insert(0, _Stub())
`;

// Install any other missing dependency and retry.
async function importModel() {
  py.runPython(STUB);
  const tried = new Set();
  for (;;) {
    try { py.runPython('import nasem_dairy'); return; }
    catch (e) {
      const name = /No module named '([^'.]+)/.exec(e.message)?.[1];
      if (!name || tried.has(name)) throw e;
      tried.add(name);
      $('status').textContent = 'در حال نصب وابستگی: ' + name;
      await py.loadPackage('micropip');
      try { await py.loadPackage(name); } catch (x) {}
      try { py.runPython('import ' + name); }
      catch (x) { await py.pyimport('micropip').install(name); }
    }
  }
}

// Android Chrome shows <datalist> unreliably, so draw the suggestions here.
function setupSuggest(feeds) {
  const input = $('newfeed'), list = el('div');
  input.removeAttribute('list'); input.autocomplete = 'off';
  list.style.cssText = 'max-height:260px;overflow-y:auto;direction:ltr';
  input.parentElement.after(list);
  const show = () => {
    const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    list.replaceChildren(...feeds.filter(f => words.every(w => f.toLowerCase().includes(w))).map(f => {
      const b = el('button', f); b.type = 'button';
      b.style.cssText = 'display:block;width:100%;text-align:left;margin-bottom:4px';
      b.onclick = () => { input.value = f; list.replaceChildren(); };
      return b;
    }));
  };
  input.oninput = input.onfocus = show;
  $('add').addEventListener('click', () => list.replaceChildren());
}

(async () => {
  try {
    if ('serviceWorker' in navigator) {
      await navigator.serviceWorker.register('sw.js');
      await navigator.serviceWorker.ready;
      if (!navigator.serviceWorker.controller)
        await new Promise(r => navigator.serviceWorker.addEventListener('controllerchange', r, {once: true}));
    }
    py = await loadPyodide();
    await py.loadPackage(['micropip', 'numpy', 'pandas']);
    await py.runPythonAsync('import micropip\nawait micropip.install("nasem_dairy==1.0.2", deps=False)');
    await importModel();
    py.runPython(await (await fetch('model.py')).text());
    const d = JSON.parse(py.globals.get('defaults')());
    nameKey = Object.keys(d.diet[0]).find(k => typeof d.diet[0][k] === 'string');
    kgKey = Object.keys(d.diet[0]).find(k => typeof d.diet[0][k] === 'number');
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem('nasem-input')); } catch (e) {}
    diet = saved?.diet ?? d.diet;
    animal = {...d.animal, ...saved?.animal};
    setupSuggest(d.feeds);
    drawDiet(); drawAnimal();
    $('run').disabled = false;
    $('status').textContent = `آماده است (${d.feeds.length} خوراک در کتابخانه). داده‌های اولیه، سناریوی نمونه گاو شیرده است.`;
  } catch (e) { $('status').textContent = 'راه‌اندازی انجام نشد. اینترنت را بررسی و صفحه را دوباره باز کنید.'; fail(e); }
})();
