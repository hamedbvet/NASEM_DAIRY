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
// ---- numbered help notes ----
const HELP = {
  Trg_MilkProd:'عددی که خودتان به‌عنوان تولید مورد انتظار وارد کرده‌اید. مبنای محاسبه نیاز انرژی و پروتئین است و خروجی مدل نیست.',
  Mlk_Prod_comp:'برآورد مدل از تولید شیر با این دام و جیره، بر پایه تولید پیش‌بینی‌شده اجزای شیر. با شیر هدف و شیر مجاز فرق دارد.',
  Mlk_Prod_MPalow:'شیری که MP موجود، پس از کسر سایر نیازها، می‌تواند پشتیبانی کند.',
  Mlk_Prod_NEalow:'شیری که انرژی موجود، پس از نگهداری، آبستنی و رشد، می‌تواند پشتیبانی کند. اگر از شیر مجاز MP کمتر باشد، انرژی محدودکننده‌تر است.',
  An_MEIn:'انرژی متابولیسمی که دام از جیره دریافت می‌کند (مگاکالری در روز).',
  Trg_MEuse:'انرژی متابولیسمی لازم برای نگهداری، تولید هدف، آبستنی و رشد یا تغییر ذخایر بدن. با «دریافتی» مقایسه شود.',
  An_MPIn_g:'پروتئین متابولیسمی: پروتئین حقیقی قابل‌هضم رسیده به روده از منبع میکروبی و RUP، به‌علاوه تزریق احتمالی.',
  An_MPuse_g_Trg:'MP لازم برای رسیدن به هدف. با «MP دریافتی» مقایسه شود.',
  An_RDPIn_g:'پروتئین قابل‌تجزیه در شکمبه؛ منبع ازت میکروب‌ها.',
  An_DCADmeq:'تعادل کاتیون و آنیون: (Na+K) منهای (Cl+S). از اندازه عدد برمی‌آید که واحدش meq در کیلو ماده خشک است؛ این را در مستندات تأیید نکرده‌ام.',
  An_IdMetIn:'متیونین قابل‌هضم در روده از مجموع منبع میکروبی و RUP (گرم در روز).',
  Met_pctMP:'محاسبه اپ: متیونین قابل‌هضم تقسیم بر MP ضربدر ۱۰۰. مرجع رایج NRC 2001 حدود ۲٫۴٪ است، ولی مبنای محاسبه آن با NASEM 2021 فرق دارد و مستقیم قابل مقایسه نیست.',
  An_IdLysIn:'لیزین قابل‌هضم در روده از مجموع منبع میکروبی و RUP (گرم در روز).',
  Lys_pctMP:'محاسبه اپ: لیزین قابل‌هضم تقسیم بر MP ضربدر ۱۰۰. مرجع رایج NRC 2001 حدود ۷٫۲٪ است و مستقیم با NASEM 2021 قابل مقایسه نیست.',
  Lys_Met:'لیزین قابل‌هضم تقسیم بر متیونین قابل‌هضم. مرجع رایج NRC 2001 حدود ۳ به ۱ است؛ آن را راهنمای تقریبی بدانید.',
  Eco_DM:'جمع ماده خشک همه اقلام، شامل افزودنی‌های خارج از کتابخانه.',
  Eco_Wet:'جمع وزن تر (به همان شکل عرضه‌شده) همه اقلام؛ آب افزوده به TMR فقط اگر خودتان ثبت کنید.',
  Eco_Cost:'مجموع وزن تر هر قلم ضربدر قیمت آن.',
  Eco_CostDM:'هزینه روزانه تقسیم بر کل ماده خشک.',
  Eco_Fat:'درصد چربی محاسبه‌شده از چربی و شیر پیش‌بینی‌شده مدل.',
  Eco_FE:'کیلو شیر پیش‌بینی‌شده به ازای هر کیلو ماده خشک. تصحیح چربی و انرژی ندارد.',
  Eco_CostMilk:'هزینه خوراک روزانه تقسیم بر شیر پیش‌بینی‌شده.',
  Eco_Price:'قیمت پایه + (چربی شیر − چربی پایه) ÷ ۰٫۱ × مابه‌التفاوت.',
  Inc_Pred:'شیر پیش‌بینی مدل ضربدر قیمت هر کیلو.', Iofc_Pred:'درآمد بر پایه شیر پیش‌بینی مدل منهای هزینه خوراک (IOFC). سایر هزینه‌ها کسر نشده است.',
  Inc_NE:'درآمد اگر تولید برابر شیر مجاز انرژی باشد.', Iofc_NE:'درآمد مجاز انرژی منهای هزینه خوراک.',
  Inc_MP:'درآمد اگر تولید برابر شیر مجاز MP باشد.', Iofc_MP:'درآمد مجاز MP منهای هزینه خوراک.',
  Inc_Trg:'درآمد اگر دام به تولید و چربی هدف برسد.', Iofc_Trg:'درآمد هدف منهای هزینه خوراک فعلی؛ رسیدن به هدف را تضمین نمی‌کند.',
  An_Parity_rl:'۱ برای شکم اول و ۲ برای چندشکم‌زا. عدد بین این دو برای میانگین گروه است.', An_BCS:'نمره وضعیت بدنی در مقیاس ۱ تا ۵.', An_LactDay:'تعداد روزهای گذشته از زایش (DIM).',
  An_GestDay:'روز چندم آبستنی؛ برای گاو غیرآبستن صفر.', Trg_FrmGain:'افزایش وزن ناشی از رشد اسکلتی، جدا از ذخایر بدن.', Trg_RsrvGain:'تغییر وزن ذخایر بدن؛ عدد منفی یعنی برداشت از ذخایر.',
  mode:'«کیلو در تن» یعنی کیلوی محصول به شکل عرضه‌شده در یک تن کل جیره (تر یا ماده خشک)، با احتساب خود محصول.',
  dm:'درصد ماده خشک؛ برای تبدیل وزن تر و خشک. عدد آنالیز خودتان بر مقدار کتابخانه ارجح است.',
  price:'قیمت هر کیلو به شکل عرضه‌شده (وزن تر).',
  ref:'درصد چربی‌ای که قیمت پایه برای آن تعیین شده است.', adj:'مبلغ افزایش یا کاهش قیمت هر کیلو شیر به ازای هر ۰٫۱ درصد چربی بالاتر یا پایین‌تر از پایه.'
};
const HELP_KEYS = Object.keys(HELP);
// Returns a numbered button and the note it opens.
function tip(key) {
  if (!HELP[key]) return null;
  const btn = document.createElement('button'), note = document.createElement('div');
  btn.type = 'button'; btn.className = 'help'; btn.textContent = '؟';
  btn.setAttribute('aria-label', 'راهنما'); btn.setAttribute('aria-expanded', 'false');
  note.className = 'note'; note.textContent = HELP[key]; note.hidden = true;
  btn.onclick = e => { e.preventDefault(); e.stopPropagation(); note.hidden = !note.hidden; btn.setAttribute('aria-expanded', String(!note.hidden)); };
  return {btn, note};
}
let prices = {}, feedDM = {}, missing = [];
let py, diet = [], animal = {}, current = null, baseline = null, nameKey, kgKey;

const el = (tag, text) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; return e; };
const fail = e => { $('err').textContent = String(e.message || e).split('\n').slice(-6).join('\n'); };
const save = () => { try { localStorage.setItem('nasem-input', JSON.stringify({diet, animal, prices})); } catch (e) {} };

function field(text, value, onInput, help) {
  const wrap = el('div'), title = el('div'), inp = el('input');
  wrap.className = 'field'; title.className = 'title'; title.append(el('span', text));
  inp.type = 'number'; inp.step = 'any'; inp.min = '0'; inp.value = value ?? ''; inp.setAttribute('aria-label', text);
  inp.oninput = () => { onInput(inp.value === '' ? '' : Number(inp.value)); save(); };
  wrap.append(title, inp);
  const h = help && tip(help);
  if (h) { title.append(h.btn); wrap.append(h.note); }
  return wrap;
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
    const card = el('div'); card.className = 'item';
    const head = el('div'); head.className = 'head';
    const name = el('b', r.name); name.dir = 'ltr';
    const del = el('button', '×'); del.className = 'del'; del.setAttribute('aria-label', 'حذف ' + r.name);
    del.onclick = () => { diet.splice(i, 1); save(); drawDiet(); };
    head.append(name, del);
    const mode = el('select'); mode.setAttribute('aria-label', 'روش ورود مقدار');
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
    const grid = el('div'); grid.className = 'grid3';
    grid.append(field('مقدار', Math.round(r.value * 10000) / 10000, v => { r.value = v; refresh(); }),
      field('ماده خشک ٪', r.dm, v => { r.dm = v; refresh(); }, 'dm'),
      field('قیمت (تومان)', r.price, v => { r.price = v; }, 'price'));
    const line = el('small'); lines.push(line);
    const mh = tip('mode');
    const how = el('div'); how.className = 'how'; how.append(mode, mh.btn);
    card.append(head, how, mh.note, grid, line);
    if (r.custom) card.append(el('small', ' · خارج از کتابخانه: فقط وزن و هزینه'));
    return card;
  });
  $('diet').replaceChildren(...cards, total);
  refresh();
}

function drawPrices() {
  const box = el('details'), sum = el('summary'); box.className = 'panel'; sum.append(panelTitle('💰', 'قیمت شیر (تومان)', 'Milk Pricing')); box.append(sum);
  box.append(field('قیمت پایه هر کیلو شیر', prices.milk, v => { prices.milk = v; }),
    field('چربی پایه قیمت (٪)', prices.ref, v => { prices.ref = v; }, 'ref'),
    field('مابه‌التفاوت هر ۰٫۱ درصد چربی (تومان/kg)', prices.adj, v => { prices.adj = v; }, 'adj'));
  $('animal').parentElement.before(box);
  return box;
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
    const h = tip(k);
    if (h) { lab.append(h.btn); row.append(h.note); }
    return row;
  }));
}

const num = v => Number.isFinite(v) ? v.toLocaleString('en-US', {maximumFractionDigits: Math.abs(v) >= 1000 ? 0 : 2}) : '—';
// ---- feed library editor ----
const FEED_STORE = 'nasem-feeds';
let myFeeds = {}, libColumns = [], libChoices = {}, allFeeds = [], libDM = {};
const COL_GROUPS = [
  ['شناسه و طبقه‌بندی', /^(Name|Libr|UID|Index|Category|Type)$/],
  ['اسیدهای آمینه (٪ از CP)', /^(Arg|His|Ile|Leu|Lys|Met|Phe|Thr|Trp|Val)t?_CP$/],
  ['پروتئین', /CP|RUP|RDP|NPN|NDIP|ADIP/],
  ['چربی و اسیدهای چرب', /^(CFat|EE)|FA|^C\d/],
  ['کربوهیدرات و الیاف', /NDF|ADF|^Lg|^St|St$|WSC|Conc|^For/],
  ['ویتامین‌ها و افزودنی‌ها', /^(Vit|B_?Car|Biotin|Choline|Niacin)/i],
  ['مواد معدنی و ضرایب جذب', /^(ac)?(Ca|P|Pinorg|Porg|Mg|K|Na|Cl|S|Co|Cr|Cu|Fe|I|Mn|Mo|Se|Zn)(_.*)?$/]];
const COL_FA = {Name:'نام خوراک', Libr:'کتابخانه', Category:'دسته', Type:'نوع (علوفه یا کنسانتره)', DM:'ماده خشک (٪)', Ash:'خاکستر (٪ DM)', CP:'پروتئین خام (٪ DM)', CPARU:'بخش A پروتئین (٪ CP)', CPBRU:'بخش B پروتئین (٪ CP)', CPCRU:'بخش C پروتئین (٪ CP)', RUP_base:'RUP پایه (٪ CP)', dcRUP:'هضم روده‌ای RUP (٪)', NPN_CP:'ازت غیرپروتئینی (٪ CP)', NDF:'NDF (٪ DM)', ADF:'ADF (٪ DM)', Lg:'لیگنین (٪ DM)', St:'نشاسته (٪ DM)', dcSt:'هضم نشاسته (٪)', WSC:'قندهای محلول (٪ DM)', CFat:'چربی خام (٪ DM)', FA:'کل اسید چرب (٪ DM)', Conc:'سهم کنسانتره‌ای (٪)', Ca:'کلسیم (٪ DM)', P:'فسفر (٪ DM)', Mg:'منیزیم (٪ DM)', K:'پتاسیم (٪ DM)', Na:'سدیم (٪ DM)', Cl:'کلر (٪ DM)', S:'گوگرد (٪ DM)'};
const colName = c => {
  const k = c.replace(/^Fd_/, ''), aa = /^(Arg|His|Ile|Leu|Lys|Met|Phe|Thr|Trp|Val)_CP$/.exec(k);
  return COL_FA[k] || (aa ? `${PARTS[aa[1]]} (٪ CP)` : faName(k, {}));
};
function loadMyFeeds() { try { myFeeds = JSON.parse(localStorage.getItem(FEED_STORE)) || {}; } catch (e) { myFeeds = {}; } }
function applyMyFeeds() {
  feedDM = {...libDM};
  for (const [name, row] of Object.entries(myFeeds)) feedDM[name] = Number(row.Fd_DM) > 0 ? Number(row.Fd_DM) : 100;
}
function storeMyFeeds() {
  try { localStorage.setItem(FEED_STORE, JSON.stringify(myFeeds)); }
  catch (e) { fail(new Error('ذخیره در گوشی انجام نشد. پیش از بستن اپ پشتیبان بگیرید.')); }
  applyMyFeeds();
}
const feedList = () => [...new Set([...Object.keys(myFeeds), ...allFeeds])];
function feedWarnings(row) {
  const n = c => Number(row[c]), out = [];
  if (!(n('Fd_DM') > 0 && n('Fd_DM') <= 100)) out.push('ماده خشک باید بین ۰ و ۱۰۰ باشد.');
  if (n('Fd_ADF') > n('Fd_NDF')) out.push('ADF از NDF بیشتر است.');
  if (n('Fd_Lg') > n('Fd_ADF')) out.push('لیگنین از ADF بیشتر است.');
  const abc = n('Fd_CPARU') + n('Fd_CPBRU') + n('Fd_CPCRU');
  if (abc > 0 && Math.abs(abc - 100) > 2) out.push(`جمع بخش‌های A، B و C پروتئین ${abc.toFixed(1)} است، نه ۱۰۰.`);
  const sum = n('Fd_CP') + n('Fd_NDF') + n('Fd_St') + n('Fd_CFat') + n('Fd_Ash');
  if (sum > 105) out.push(`جمع CP، NDF، نشاسته، چربی و خاکستر ${sum.toFixed(0)}٪ است.`);
  return out;
}
function setupLibrary() {
  const box = el('details'), sum = el('summary'); box.className = 'panel'; box.open = true;
  sum.append(panelTitle('📚', 'کتابخانه خوراک', 'Feed Library')); box.append(sum);
  const search = el('input'), list = el('div'), form = el('div'), tools = el('div');
  search.placeholder = 'جست‌وجوی خوراک برای ویرایش'; search.setAttribute('aria-label', search.placeholder);
  list.style.cssText = 'max-height:240px;overflow-y:auto;direction:ltr';
  const show = () => {
    const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
    list.replaceChildren(...feedList().filter(f => words.every(w => f.toLowerCase().includes(w))).map(f => {
      const b = el('button', (myFeeds[f] ? '★ ' : '') + f); b.type = 'button';
      b.style.cssText = 'display:block;width:100%;text-align:left;margin-top:4px';
      b.onclick = () => { list.replaceChildren(); search.value = f; editFeed(f, form); };
      return b;
    }));
  };
  search.oninput = search.onfocus = show;
  const backup = el('button', 'پشتیبان‌گیری'), restore = el('button', 'بازیابی'), file = el('input');
  file.type = 'file'; file.accept = '.json'; file.hidden = true;
  backup.onclick = () => {
    const a = el('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(myFeeds, null, 1)], {type: 'application/json'}));
    a.download = 'nasem-feeds.json'; a.click();
  };
  restore.onclick = () => file.click();
  file.onchange = async () => {
    try {
      const data = JSON.parse(await file.files[0].text());
      if (!data || Array.isArray(data) || !Object.values(data).every(r => r && r.Fd_Name)) throw new Error('فایل پشتیبان معتبر نیست.');
      Object.assign(myFeeds, data); storeMyFeeds(); show();
    } catch (e) { fail(e); }
    file.value = '';
  };
  tools.style.cssText = 'display:flex;gap:8px;margin:10px 0'; tools.append(backup, restore, file);
  box.append(el('small', `${libColumns.length} پارامتر برای هر خوراک. ★ یعنی خوراک اصلاح‌شده یا ساخته شماست. مقدارها روی همین گوشی ذخیره می‌شوند.`), tools, search, list, form);
  $('animal').parentElement.before(box);
  return box;
}
function editFeed(name, form) {
  let base;
  try { base = myFeeds[name] || JSON.parse(py.globals.get('get_feed')(name)); } catch (e) { fail(e); return; }
  const row = {...base}, original = allFeeds.includes(name) ? JSON.parse(py.globals.get('get_feed')(name)) : null;
  const newName = el('input'); newName.value = name; newName.setAttribute('aria-label', 'نام خوراک');
  const groups = COL_GROUPS.map(([title, re]) => ({title, re, cols: []})), rest = {title: 'سایر پارامترها', cols: []};
  for (const c of libColumns) {
    if (c === 'Fd_Name') continue;
    (groups.find(g => g.re.test(c.replace(/^Fd_/, ''))) || rest).cols.push(c);
  }
  const sections = [...groups, rest].filter(g => g.cols.length).map((g, i) => {
    const d = el('details'); d.open = i === 0;
    const s = el('summary', `${g.title} (${g.cols.length})`); s.style.cssText = 'padding:10px 0;color:var(--gold)';
    d.append(s, ...g.cols.map(c => {
      const line = el('div'); line.className = 'kv';
      const lab = el('label', colName(c)), code = el('small', c); code.style.display = 'block'; code.dir = 'ltr'; lab.append(code);
      let inp;
      if (libChoices[c]) {
        inp = el('select'); inp.dir = 'ltr';
        for (const v of [...new Set([...libChoices[c], row[c] ?? ''])]) { const o = el('option', v || '—'); o.value = v; inp.append(o); }
      } else { inp = el('input'); inp.type = 'number'; inp.step = 'any'; }
      inp.value = row[c] ?? ''; inp.setAttribute('aria-label', c);
      const mark = () => { inp.style.borderColor = original && String(row[c] ?? '') !== String(original[c] ?? '') ? 'var(--gold)' : ''; };
      inp.oninput = () => { row[c] = libChoices[c] ? inp.value : inp.value === '' ? base[c] : Number(inp.value); mark(); };
      mark(); line.append(lab, inp); return line;
    }));
    return d;
  });
  const warn = el('div'); warn.className = 'alert'; warn.hidden = true;
  const saveAs = asNew => {
    const n = asNew ? newName.value.trim() : name;
    if (!n || (asNew && (n === name || feedList().includes(n)))) { fail(new Error('برای خوراک جدید، یک نام تازه و غیرتکراری بنویسید.')); newName.focus(); return; }
    const problems = feedWarnings(row);
    $('err').textContent = '';
    myFeeds[n] = {...row, Fd_Name: n}; storeMyFeeds();
    for (const r of diet) if (r.name === n) { r.dm = feedDM[n]; r.custom = false; }
    save(); drawDiet(); editFeed(n, form);
    const note = form.querySelector('.alert'); note.hidden = false;
    note.textContent = 'ذخیره شد. «محاسبه» را دوباره بزنید.' + (problems.length ? ' هشدار: ' + problems.join(' ') : '');
  };
  const keep = el('button', 'ذخیره اصلاح'), copy = el('button', 'ذخیره به‌عنوان خوراک جدید'), undo = el('button', allFeeds.includes(name) ? 'بازگشت به کتابخانه' : 'حذف خوراک');
  keep.onclick = () => saveAs(false); copy.onclick = () => saveAs(true);
  undo.hidden = !myFeeds[name];
  undo.onclick = () => {
    if (!confirm(`تغییرات «${name}» پاک شود؟`)) return;
    delete myFeeds[name]; storeMyFeeds();
    for (const r of diet) if (r.name === name) { r.custom = !(name in feedDM); r.dm = feedDM[name] || r.dm; }
    save(); drawDiet(); form.replaceChildren();
  };
  const actions = el('div'); actions.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin:10px 0'; actions.append(keep, copy, undo);
  form.replaceChildren(el('small', 'نام (برای ساخت خوراک جدید تغییر دهید)'), newName, ...sections, actions, warn);
}

// ---- menu, summary cards and balance bars ----
const TABS = {animal:'دام', diet:'جیره', lib:'کتابخانه', eco:'اقتصاد', results:'نتایج'};
let tabPanels = {}, currentTab = 'diet';
function panelTitle(icon, fa, en) {
  const box = el('div'), mark = el('span', icon), text = el('div');
  box.className = 'ptitle'; mark.className = 'icon'; text.append(el('b', fa), el('small', en));
  box.append(mark, text); return box;
}
function setupTabs() {
  const prices = drawPrices();
  tabPanels = {animal: [$('animal').parentElement], diet: [$('diet').parentElement], lib: [setupLibrary()], eco: [prices], results: [$('results'), $('q').closest('details')]};
  for (const key of ['animal', 'diet', 'eco']) tabPanels[key][0].open = true;
  const menu = $('menu'), btn = $('menubtn');
  const close = () => { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
  for (const [key, text] of Object.entries(TABS)) {
    const b = el('button', text); b.type = 'button'; b.dataset.tab = key;
    b.onclick = () => { close(); showTab(key); };
    menu.append(b);
  }
  btn.disabled = false;
  btn.onclick = e => { e.stopPropagation(); menu.hidden = !menu.hidden; btn.setAttribute('aria-expanded', String(!menu.hidden)); };
  document.addEventListener('click', e => { if (!menu.contains(e.target)) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  if (!$('results').childElementCount) $('results').append(el('p', 'برای دیدن نتایج، دکمه «محاسبه» را بزنید.'));
  showTab('diet');
}
function showTab(tab) {
  currentTab = tab;
  for (const [key, panels] of Object.entries(tabPanels)) panels.forEach(p => { p.hidden = key !== tab; });
  for (const b of $('menu').children) b.toggleAttribute('aria-current', b.dataset.tab === tab);
  $('section').textContent = TABS[tab];
  $('base').hidden = $('csv').hidden = tab !== 'results';
  scrollTo(0, 0);
}
function summaryCards(res) {
  const box = el('div'); box.className = 'cards';
  const ne = res.Mlk_Prod_NEalow, mp = res.Mlk_Prod_MPalow;
  const limit = Math.abs(ne - mp) < 0.5 ? 'هر دو نزدیک‌اند' : ne < mp ? 'انرژی' : 'پروتئین (MP)';
  const money = v => Number.isFinite(v) ? Math.round(v).toLocaleString('en-US') : 'قیمت وارد نشده';
  for (const [title, value] of [['شیر پیش‌بینی مدل (kg)', res.Mlk_Prod_comp.toFixed(1)], ['محدودکننده‌تر', limit],
      ['هزینه خوراک (تومان/روز)', money(res.Eco_Cost)], ['درآمد منهای خوراک (تومان)', money(res.Iofc_Pred)]]) {
    const c = el('div'); c.className = 'card'; c.append(el('small', title), el('b', value)); box.append(c);
  }
  return box;
}
// Supply as a percentage of the requirement at target. Within 3% counts as balanced.
function balanceBars(res) {
  const box = el('div');
  for (const [title, supply, need, unit] of [['انرژی متابولیسمی (ME)', res.An_MEIn, res.Trg_MEuse, 'Mcal/d'], ['پروتئین متابولیسمی (MP)', res.An_MPIn_g, res.An_MPuse_g_Trg, 'g/d']]) {
    if (!(need > 0)) continue;
    const pct = supply / need * 100;
    const [word, color] = pct < 97 ? ['کمبود', 'var(--bad)'] : pct > 103 ? ['مازاد', '#6db7ff'] : ['متعادل', '#7fd18b'];
    const row = el('div'), track = el('div'), fill = el('i'), mark = el('s');
    row.className = 'bal'; track.className = 'track';
    fill.style.width = Math.min(pct, 150) / 1.5 + '%'; fill.style.background = color;
    mark.style.right = 100 / 1.5 + '%';
    track.append(fill, mark);
    const head = el('div', `${title}: ${pct.toFixed(0)}٪ نیاز هدف، ${word}`); head.style.color = color;
    const sub = el('small', `تأمین ${num(supply)} از ${num(need)} ${unit}`); sub.style.color = 'var(--mute)';
    row.append(head, track, sub); box.append(row);
  }
  return box;
}

const GROUPS = [
  ['🥛', 'تولید شیر', 'Milk Production', ['Trg_MilkProd', 'Mlk_Prod_comp', 'Mlk_Prod_MPalow', 'Mlk_Prod_NEalow', 'Eco_Fat']],
  ['⚡', 'انرژی و پروتئین', 'Energy & Protein', ['An_MEIn', 'Trg_MEuse', 'An_MPIn_g', 'An_MPuse_g_Trg', 'An_RDPIn_g', 'An_DCADmeq']],
  ['🧬', 'اسیدهای آمینه', 'Amino Acids', ['An_IdMetIn', 'Met_pctMP', 'An_IdLysIn', 'Lys_pctMP', 'Lys_Met']],
  ['🌾', 'مصرف و هزینه', 'Intake & Cost', ['Eco_DM', 'Eco_Wet', 'Eco_FE', 'Eco_Cost', 'Eco_CostDM', 'Eco_CostMilk', 'Eco_Price']]];
function panel(icon, fa, en) {
  const box = el('div'), head = el('div'); box.className = 'panel'; head.className = 'phead';
  head.append(panelTitle(icon, fa, en)); box.append(head); return box;
}
function resultRow(k) {
  const row = el('div'), name = el('div'), val = el('div'); row.className = 'res'; val.className = 'val';
  name.append(el('span', LABELS[k])); val.append(el('b', num(current[k])));
  if (baseline && Number.isFinite(baseline[k])) {
    const d = current[k] - baseline[k];
    val.append(el('small', `شاهد ${num(baseline[k])} (${d > 0 ? '+' : ''}${num(d)})`));
  }
  row.append(name, val);
  const h = tip(k);
  if (h) { name.append(h.btn); row.append(h.note); }
  return row;
}
function incomeTable() {
  const box = panel('💰', 'درآمد شیر (تومان/روز)', 'Income Over Feed Cost'), t = el('table'), head = el('tr');
  head.append(el('th', 'سناریو'), el('th', 'درآمد'), el('th', 'منهای خوراک')); t.append(head);
  for (const [k, fa] of [['Pred', 'پیش‌بینی مدل'], ['NE', 'مجاز انرژی'], ['MP', 'مجاز MP'], ['Trg', 'هدف']]) {
    if (!Number.isFinite(current['Inc_' + k])) continue;
    const tr = el('tr'), name = el('td', fa); tr.append(name);
    for (const key of ['Inc_' + k, 'Iofc_' + k]) {
      const td = el('td', num(Math.round(current[key])));
      if (baseline && Number.isFinite(baseline[key]) && Number.isFinite(current[key])) {
        const d = Math.round(current[key] - baseline[key]);
        td.append(el('small', `${d > 0 ? '+' : ''}${num(d)}`));
      }
      tr.append(td);
    }
    const h = tip((Number.isFinite(current['Iofc_' + k]) ? 'Iofc_' : 'Inc_') + k);
    name.append(h.btn); t.append(tr);
    const nr = el('tr'), cell = el('td'); cell.colSpan = 3; cell.className = 'notecell'; cell.append(h.note); nr.append(cell); t.append(nr);
  }
  box.append(t); return box;
}
function drawResults() {
  const box = $('results'); box.replaceChildren();
  box.append(summaryCards(current));
  const alert = text => { const a = el('div', text); a.className = 'alert'; box.append(a); };
  if (missing.length) alert('هزینه محاسبه نشد. قیمت این اقلام وارد نشده است: ' + missing.join('، '));
  if (diet.some(r => r.custom)) alert('اقلام خارج از کتابخانه در محاسبات تغذیه‌ای مدل نیستند.');
  const bal = panel('⚖️', 'تأمین در برابر نیاز', 'Supply vs Requirement'); bal.append(balanceBars(current)); box.append(bal);
  for (const [icon, fa, en, keys] of GROUPS) {
    const shown = keys.filter(k => Number.isFinite(current[k]));
    if (!shown.length) continue;
    const p = panel(icon, fa, en); p.append(...shown.map(resultRow)); box.append(p);
  }
  if (Number.isFinite(current.Inc_Pred)) box.append(incomeTable());
}

$('run').onclick = () => {
  $('err').textContent = '';
  try {
    const a = amounts(diet);
    const feeds = {};
    diet.forEach((r, i) => { if (!r.custom && a.list[i].dry > 0) feeds[r.name] = (feeds[r.name] || 0) + a.list[i].dry; });
    const payload = Object.entries(feeds).map(([n, kg]) => ({[nameKey]: n, [kgKey]: kg}));
    if (!payload.length) throw new Error('حداقل یک خوراک کتابخانه با مقدار بیشتر از صفر لازم است.');
    current = JSON.parse(py.globals.get('run')(JSON.stringify(payload), JSON.stringify(animal), JSON.stringify(Object.fromEntries(Object.entries(myFeeds).filter(([n]) => n in feeds)))));
    const libDiffers = current.Lib_Differs; delete current.Lib_Differs;
    for (const aa of ['Met', 'Lys']) for (const k of [`Dt_${aa}In`, `Dt_${aa}RUPIn`, `Dt_Id${aa}RUPIn`]) delete current[k];
    current = {Trg_MilkProd: Number(animal.Trg_MilkProd), ...current};
    const eco = economics(diet, a, prices, current, Number(animal.Trg_MilkFatp));
    delete current.Pred_Fat;
    current = {...current, ...eco.out};
    missing = eco.missing;
    $('err').textContent = libDiffers ? 'هشدار: اجرای کتابخانه با فایل خارجی، حتی بدون تغییر، نتیجه متفاوتی می‌دهد. نتایج خوراک‌های اصلاح‌شده را معتبر ندانید.' : '';
    drawResults(); $('base').disabled = $('csv').disabled = $('find').disabled = false;
    scrollTo(0, 0);
  } catch (e) {
    current = null; $('results').replaceChildren();
    $('base').disabled = $('csv').disabled = $('find').disabled = true; fail(e);
  }
};
$('run').addEventListener('click', () => { if (current) showTab('results'); });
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
    rows.forEach(r => {
      const tr = el('tr'), name = bilingual('td', r[0], VARS), h = tip(r[0]); tr.append(name, el('td', pretty(r[1])));
      if (h) name.append(h.btn, h.note);
      t.append(tr);
    });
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
function setupSuggest(getFeeds) {
  const input = $('newfeed'), list = el('div');
  input.removeAttribute('list'); input.autocomplete = 'off';
  list.style.cssText = 'max-height:260px;overflow-y:auto;direction:ltr';
  input.parentElement.after(list);
  const show = () => {
    const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    list.replaceChildren(...getFeeds().filter(f => words.every(w => f.toLowerCase().includes(w))).map(f => {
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
    libDM = d.dm; libColumns = d.columns; libChoices = d.choices; allFeeds = d.feeds;
    loadMyFeeds(); applyMyFeeds();
    prices = saved?.prices ?? {};
    // rows saved by older versions only had a name and DM kg
    diet = (saved?.diet ?? d.diet).map(r => r.mode ? r : {name: r[nameKey], mode: 'dm', value: r[kgKey], dm: feedDM[r[nameKey]] || 100, price: '', custom: !(r[nameKey] in feedDM)});
    animal = {...d.animal, ...saved?.animal};
    setupSuggest(feedList);
    drawDiet(); drawAnimal(); setupTabs();
    $('run').disabled = false;
    $('status').textContent = `نسخه ۱۱ · ${d.feeds.length} خوراک · ${d.columns.length} پارامتر`;
  } catch (e) { $('status').textContent = 'راه‌اندازی انجام نشد. اینترنت را بررسی و صفحه را دوباره باز کنید.'; fail(e); }
})();
