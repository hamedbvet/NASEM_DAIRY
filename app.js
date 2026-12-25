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
// Persian names for model variables. Exact names first, otherwise built from the parts of the code.
const ANIMAL_FA = {An_Parity_rl:'شکم زایش', Trg_MilkProd:'تولید شیر هدف (kg/d)', An_BW:'وزن بدن (kg)', An_BCS:'نمره وضعیت بدنی', An_LactDay:'روز شیردهی', Trg_MilkFatp:'چربی شیر (٪)', Trg_MilkTPp:'پروتئین حقیقی شیر (٪)', Trg_MilkLacp:'لاکتوز شیر (٪)', DMI:'ماده خشک مصرفی (kg/d)', An_BW_mature:'وزن بلوغ (kg)', Trg_FrmGain:'رشد اسکلتی هدف (kg/d)', An_GestDay:'روز آبستنی', An_GestLength:'طول آبستنی (روز)', Trg_RsrvGain:'تغییر ذخایر بدن هدف (kg/d)', Fet_BWbrth:'وزن تولد گوساله (kg)', An_AgeDay:'سن (روز)', An_305RHA_MlkTP:'پروتئین شیر ۳۰۵ روزه گله (kg)', An_StatePhys:'وضعیت فیزیولوژیک', An_Breed:'نژاد', An_AgeDryFdStart:'سن شروع خوراک خشک (روز)', Env_TempCurr:'دمای محیط (°C)', Env_DistParlor:'فاصله تا شیردوشی (m)', Env_TripsParlor:'دفعات رفتن به شیردوشی', Env_Topo:'پستی‌وبلندی مسیر'};
const PARTS = {
  An:'دام', Dt:'جیره', Fd:'هر خوراک', Trg:'هدف', Rum:'شکمبه', Du:'دوازدهه', SI:'روده باریک', Fe:'مدفوع', Ur:'ادرار', Body:'بدن', Gest:'آبستنی', Mlk:'شیر', Milk:'شیر', Scrf:'پوست و مو', Inf:'تزریق', Env:'محیط', Mm:'نگهداری', Frm:'اسکلت', Rsrv:'ذخایر بدن', Uter:'رحم',
  Arg:'آرژنین', His:'هیستیدین', Ile:'ایزولوسین', Leu:'لوسین', Lys:'لیزین', Met:'متیونین', Phe:'فنیل‌آلانین', Thr:'ترئونین', Trp:'تریپتوفان', Val:'والین', EAA:'اسیدهای آمینه ضروری', NEAA:'اسیدهای آمینه غیرضروری', AA:'اسید آمینه',
  RUP:'RUP (پروتئین عبوری)', RDP:'RDP (پروتئین قابل‌تجزیه)', MiCP:'پروتئین خام میکروبی', MiTP:'پروتئین حقیقی میکروبی', Mi:'میکروبی', CP:'پروتئین خام', TP:'پروتئین حقیقی', NPN:'ازت غیرپروتئینی', MP:'پروتئین متابولیسمی', NDF:'NDF', ADF:'ADF', St:'نشاسته', FA:'اسید چرب', CFat:'چربی خام', Ash:'خاکستر', DM:'ماده خشک', OM:'ماده آلی',
  DE:'انرژی قابل‌هضم', ME:'انرژی متابولیسمی', NE:'انرژی خالص', GE:'انرژی خام', DCAD:'تعادل کاتیون–آنیون', Ca:'کلسیم', Mg:'منیزیم', Na:'سدیم', Cl:'کلر', Id:'قابل‌هضم', dc:'ضریب هضم', Abs:'جذب‌شده', In:'دریافتی', Use:'مصرف (نیاز)', use:'مصرف (نیاز)', Out:'خروجی', Gain:'افزایش', Prod:'تولید', Prot:'پروتئین', Fat:'چربی', Lac:'لاکتوز', Prof:'نیمرخ', End:'اندوژنوس', Eff:'بازده', eff:'بازده', NEalow:'مجاز بر پایه انرژی', MPalow:'مجاز بر پایه MP', AAMet:'متابولیک اسید آمینه', Metab:'متابولیک'};
const PART_RE = new RegExp(Object.keys(PARTS).sort((a, b) => b.length - a.length).join('|') + '|[A-Z]?[a-z]+|[A-Z]+|[0-9]+', 'g');
function faName(code, exact) {
  if (exact[code]) return exact[code];
  if (ANIMAL_FA[code]) return ANIMAL_FA[code];
  return (code.match(PART_RE) || [code]).map(p => PARTS[p] || p).join(' · ');
}
function bilingual(tag, code, exact) {
  const box = document.createElement(tag), small = document.createElement('small');
  box.textContent = faName(code, exact);
  small.textContent = code; small.dir = 'ltr';
  small.style.cssText = 'display:block;color:var(--mute);text-align:right';
  box.append(small);
  return box;
}
LABELS.Trg_MilkProd = 'تولید شیر هدف، ورودی شما (kg)';
// ---- amounts and economics (pure functions) ----
const MODES = {dm:'ماده خشک (kg/d)', wet:'وزن تر (kg/d)', ton_wet:'kg در تن خوراک تر', ton_dm:'kg در تن ماده خشک'};
// Returns wet (as-fed) and DM kg/d per row. A per-ton rate counts the product itself inside the ton.
function amounts(rows) {
  let baseW = 0, baseD = 0, rw = 0, rwd = 0, rd = 0, rdd = 0;
  for (const r of rows) {
    const v = Number(r.value) || 0, f = r.dm / 100;
    if (!(f > 0 && f <= 1)) throw new Error('درصد ماده خشک باید بین ۰ و ۱۰۰ باشد: ' + r.name);
    if (r.mode === 'wet') { baseW += v; baseD += v * f; }
    else if (r.mode === 'dm') { baseW += v / f; baseD += v; }
    else if (r.mode === 'ton_wet') { rw += v / 1000; rwd += v / 1000 * f; }
    else { rd += v / 1000; rdd += v / 1000 * f; }
  }
  // wet T = baseW + rw*T + rd*D ; dry D = baseD + rwd*T + rdd*D
  const det = (1 - rw) * (1 - rdd) - rd * rwd;
  if (!(det > 0 && rw < 1 && rdd < 1)) throw new Error('مقدار «kg در تن» بیش از حد است.');
  const T = (baseW * (1 - rdd) + rd * baseD) / det, D = ((1 - rw) * baseD + rwd * baseW) / det;
  const list = rows.map(r => {
    const v = Number(r.value) || 0, f = r.dm / 100;
    const wet = r.mode === 'wet' ? v : r.mode === 'dm' ? v / f : r.mode === 'ton_wet' ? v / 1000 * T : v / 1000 * D;
    return {wet, dry: wet * f};
  });
  return {list, T, D};
}
function economics(rows, a, prices, res, targetFat) {
  const out = {Eco_DM: a.D, Eco_Wet: a.T}, missing = [];
  let cost = 0, priced = false;
  rows.forEach((r, i) => {
    if (!(a.list[i].wet > 0)) return;
    if (Number(r.price) > 0) { cost += a.list[i].wet * r.price; priced = true; } else missing.push(r.name);
  });
  const complete = priced && !missing.length;
  if (complete) { out.Eco_Cost = cost; out.Eco_CostDM = cost / a.D; }
  const fat = res.Pred_Fat || targetFat;
  if (res.Pred_Fat) out.Eco_Fat = res.Pred_Fat;
  if (res.Mlk_Prod_comp > 0 && a.D > 0) out.Eco_FE = res.Mlk_Prod_comp / a.D;
  if (complete && res.Mlk_Prod_comp > 0) out.Eco_CostMilk = cost / res.Mlk_Prod_comp;
  if (Number(prices.milk) > 0) {
    const price = f => Number(prices.milk) + (prices.ref && prices.adj && f ? (f - prices.ref) / 0.1 * prices.adj : 0);
    out.Eco_Price = price(fat);
    for (const [k, milk, f] of [['Pred', res.Mlk_Prod_comp, fat], ['NE', res.Mlk_Prod_NEalow, fat], ['MP', res.Mlk_Prod_MPalow, fat], ['Trg', res.Trg_MilkProd, targetFat]]) {
      if (!(milk > 0)) continue;
      out['Inc_' + k] = milk * price(f);
      if (complete) out['Iofc_' + k] = milk * price(f) - cost;
    }
  }
  return {out, missing};
}
// ---- end economics ----
Object.assign(LABELS, {Eco_DM:'کل ماده خشک (kg/d)', Eco_Wet:'کل وزن تر (kg/d)', Eco_Cost:'هزینه خوراک (تومان/رأس/روز)', Eco_CostDM:'هزینه هر کیلو ماده خشک (تومان)', Eco_Fat:'چربی شیر پیش‌بینی مدل (٪)', Eco_FE:'بازده خوراک (شیر/ماده خشک)', Eco_CostMilk:'هزینه خوراک هر کیلو شیر (تومان)', Eco_Price:'قیمت هر کیلو شیر با تعدیل چربی (تومان)'});
for (const [k, fa] of [['Pred', 'پیش‌بینی مدل'], ['NE', 'مجاز انرژی'], ['MP', 'مجاز MP'], ['Trg', 'هدف']]) Object.assign(LABELS, {['Inc_' + k]: `درآمد شیر، ${fa} (تومان)`, ['Iofc_' + k]: `درآمد منهای خوراک، ${fa} (تومان)`});
let prices = {}, feedDM = {}, missing = [];
let py, diet = [], animal = {}, current = null, baseline = null, nameKey, kgKey;

const el = (tag, text) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; return e; };
const fail = e => { $('err').textContent = String(e.message || e).split('\n').slice(-6).join('\n'); };
const save = () => { try { localStorage.setItem('nasem-input', JSON.stringify({diet, animal, prices})); } catch (e) {} };

function field(text, value, onInput) {
  const lab = el('label', text), inp = el('input');
  inp.type = 'number'; inp.step = 'any'; inp.min = '0'; inp.value = value ?? '';
  inp.oninput = () => { onInput(inp.value === '' ? '' : Number(inp.value)); save(); };
  lab.style.cssText = 'display:block;font-size:13px';
  lab.append(inp);
  return lab;
}

function drawDiet() {
  const lines = [];
  const refresh = () => {
    try {
      const a = amounts(diet);
      lines.forEach((line, i) => { line.textContent = `تر: ${a.list[i].wet.toFixed(3)} kg | خشک: ${a.list[i].dry.toFixed(3)} kg`; });
      total.textContent = `جمع: تر ${a.T.toFixed(2)} kg | خشک ${a.D.toFixed(2)} kg`;
    } catch (e) { total.textContent = e.message; }
  };
  const total = el('p');
  const cards = diet.map((r, i) => {
    const card = el('div'); card.style.cssText = 'border:1px solid var(--line);border-radius:6px;padding:8px;margin:8px 0';
    const head = el('div'); head.style.cssText = 'display:flex;justify-content:space-between;gap:8px;align-items:center';
    const name = el('b', r.name); name.dir = 'ltr';
    const del = el('button', '×'); del.setAttribute('aria-label', 'حذف ' + r.name);
    del.onclick = () => { diet.splice(i, 1); save(); drawDiet(); };
    head.append(name, del);
    const mode = el('select'); mode.setAttribute('aria-label', 'روش ورود مقدار');
    mode.style.cssText = 'width:100%;margin:6px 0;padding:9px;background:var(--panel);color:var(--text);border:1px solid var(--line);font:inherit';
    for (const [k, t] of Object.entries(MODES)) { const o = el('option', t); o.value = k; mode.append(o); }
    mode.value = r.mode;
    mode.onchange = () => {
      try {
        const a = amounts(diet), q = a.list[i], m = mode.value;
        const v = m === 'dm' ? q.dry : m === 'wet' ? q.wet : q.wet / (m === 'ton_wet' ? a.T : a.D) * 1000;
        r.value = Number.isFinite(v) ? Math.round(v * 10000) / 10000 : 0;
      } catch (e) {}
      r.mode = mode.value; save(); drawDiet();
    };
    const grid = el('div'); grid.style.cssText = 'display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px';
    grid.append(field('مقدار', Math.round(r.value * 10000) / 10000, v => { r.value = v; refresh(); }),
      field('ماده خشک ٪', r.dm, v => { r.dm = v; refresh(); }),
      field('قیمت تر (تومان/kg)', r.price, v => { r.price = v; }));
    const line = el('small'); line.style.color = 'var(--mute)'; lines.push(line);
    card.append(head, mode, grid, line);
    if (r.custom) card.append(el('div', 'خارج از کتابخانه: فقط در وزن و هزینه حساب می‌شود و اثر تغذیه‌ای ندارد.'));
    return card;
  });
  $('diet').replaceChildren(...cards, total);
  refresh();
}

function drawPrices() {
  const box = el('details'), sum = el('summary', 'قیمت شیر (تومان)'); box.append(sum);
  box.append(field('قیمت پایه هر کیلو شیر', prices.milk, v => { prices.milk = v; }),
    field('چربی پایه قیمت (٪)', prices.ref, v => { prices.ref = v; }),
    field('مابه‌التفاوت هر ۰٫۱ درصد چربی (تومان/kg)', prices.adj, v => { prices.adj = v; }));
  $('animal').parentElement.before(box);
}

function drawAnimal() {
  $('animal').replaceChildren(...Object.entries(animal).filter(([k]) => k !== 'DMI').map(([k, v]) => {
    const row = el('div'); row.className = 'kv';
    const lab = bilingual('label', k, VARS); const inp = el('input'); inp.id = 'a_' + k; lab.htmlFor = inp.id;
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

const num = v => Number.isFinite(v) ? v.toLocaleString('en-US', {maximumFractionDigits: 2}) : '—';
function drawResults() {
  const box = $('results'); box.replaceChildren();
  const max = Math.max(current.Mlk_Prod_MPalow, current.Mlk_Prod_NEalow) || 1;
  for (const k of ['Mlk_Prod_NEalow', 'Mlk_Prod_MPalow']) {
    const d = el('div'); d.className = 'milk';
    const m = el('div'); m.className = 'meter';
    const fill = el('i'); fill.style.width = Math.max(0, current[k] / max * 100) + '%';
    m.append(fill); d.append(el('div', `${LABELS[k]}: ${current[k].toFixed(1)}`), m); box.append(d);
  }
  if (missing.length) box.append(el('p', 'هزینه محاسبه نشد. قیمت این اقلام وارد نشده است: ' + missing.join('، ')));
  if (diet.some(r => r.custom)) box.append(el('p', 'توجه: اقلام خارج از کتابخانه در محاسبات تغذیه‌ای مدل نیستند.'));
  const t = el('table'), head = el('tr');
  head.append(el('th', 'شاخص'), el('th', 'فعلی'));
  if (baseline) head.append(el('th', 'شاهد'), el('th', 'اختلاف'));
  t.append(head);
  for (const [k, v] of Object.entries(current)) {
    const tr = el('tr'); tr.append(el('td', LABELS[k]), el('td', num(v)));
    if (baseline) tr.append(el('td', num(baseline[k])), el('td', num(v - baseline[k])));
    t.append(tr);
  }
  box.append(t);
}

$('run').onclick = () => {
  $('err').textContent = '';
  try {
    const a = amounts(diet);
    const feeds = {};
    diet.forEach((r, i) => { if (!r.custom && a.list[i].dry > 0) feeds[r.name] = (feeds[r.name] || 0) + a.list[i].dry; });
    const payload = Object.entries(feeds).map(([n, kg]) => ({[nameKey]: n, [kgKey]: kg}));
    if (!payload.length) throw new Error('حداقل یک خوراک کتابخانه با مقدار بیشتر از صفر لازم است.');
    current = JSON.parse(py.globals.get('run')(JSON.stringify(payload), JSON.stringify(animal)));
    for (const aa of ['Met', 'Lys']) for (const k of [`Dt_${aa}In`, `Dt_${aa}RUPIn`, `Dt_Id${aa}RUPIn`]) delete current[k];
    current = {Trg_MilkProd: Number(animal.Trg_MilkProd), ...current};
    const eco = economics(diet, a, prices, current, Number(animal.Trg_MilkFatp));
    delete current.Pred_Fat;
    current = {...current, ...eco.out};
    missing = eco.missing;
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
  diet.push({name: n, mode: 'dm', value: 0, dm: feedDM[n] || 100, price: '', custom: !(n in feedDM)}); $('newfeed').value = ''; save(); drawDiet();
};
$('find').onclick = () => {
  try {
    const rows = JSON.parse(py.globals.get('search')($('q').value.trim().replace('متیونین', 'Met').replace('لیزین', 'Lys')));
    const t = el('table');
    rows.forEach(r => { const tr = el('tr'); tr.append(bilingual('td', r[0], VARS), el('td', pretty(r[1]))); t.append(tr); });
    $('found').replaceChildren(rows.length ? t : el('p', 'متغیری با این نام پیدا نشد.'));
  } catch (e) { fail(e); }
};
$('csv').onclick = () => {
  const q = s => `"${String(s).replace(/"/g, '""')}"`;
  const lines = [['شاخص', 'فعلی', 'شاهد'], ...Object.entries(current).map(([k, v]) => [LABELS[k], v, baseline ? baseline[k] : '']), [], ['خوراک', 'وزن تر kg/d', 'ماده خشک kg/d', 'ماده خشک ٪', 'قیمت (تومان/kg)'], ...amounts(diet).list.map((q, i) => [diet[i].name, q.wet, q.dry, diet[i].dm, diet[i].price])];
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
    feedDM = d.dm;
    prices = saved?.prices ?? {};
    // rows saved by older versions only had a name and DM kg
    diet = (saved?.diet ?? d.diet).map(r => r.mode ? r : {name: r[nameKey], mode: 'dm', value: r[kgKey], dm: feedDM[r[nameKey]] || 100, price: '', custom: !(r[nameKey] in feedDM)});
    animal = {...d.animal, ...saved?.animal};
    setupSuggest(d.feeds);
    drawDiet(); drawAnimal(); drawPrices();
    $('run').disabled = false;
    $('status').textContent = `نسخه ۷ آماده است (${d.feeds.length} خوراک در کتابخانه). داده‌های اولیه، سناریوی نمونه گاو شیرده است.`;
  } catch (e) { $('status').textContent = 'راه‌اندازی انجام نشد. اینترنت را بررسی و صفحه را دوباره باز کنید.'; fail(e); }
})();
