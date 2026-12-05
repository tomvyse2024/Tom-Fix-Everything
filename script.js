
const $ = id => document.getElementById(id);

const num = id => {
  const v = Number($(id).value);
  return $(id).value.trim() !== '' && Number.isFinite(v) ? v : NaN;
};

const fmt = (n, digits = 4) =>
  Number(n).toLocaleString('en-US', {
    maximumFractionDigits: digits
  });

const show = (id, html) => {
  $(id).innerHTML = html;
};

const err = msg =>
  `<span style="color:#ff9c91">${msg}</span>`;

// TAB SWITCHING
document.querySelectorAll('.tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(b =>
      b.classList.toggle('active', b === btn)
    );

    document.querySelectorAll('.calculator').forEach(c =>
      c.classList.toggle('active', c.id === btn.dataset.tab)
    );
  });
});

// 1. OHM'S LAW CALCULATOR
$('ohmBtn').addEventListener('click', () => {
  const ids = ['ohmV', 'ohmI', 'ohmR', 'ohmP'];
  const vals = ids.map(num);

  const [V, I, R, P] = vals;

  if (vals.filter(Number.isFinite).length < 2) {
    show('ohmResult', err('အနည်းဆုံး တန်ဖိုး ၂ ခု ထည့်ပါ။'));
    return;
  }

  let v = V, i = I, r = R, p = P;

  if (!Number.isFinite(v) && Number.isFinite(i) && Number.isFinite(r)) {
    v = i * r;
  }

  if (!Number.isFinite(i) && Number.isFinite(v) && Number.isFinite(r) && r !== 0) {
    i = v / r;
  }

  if (!Number.isFinite(r) && Number.isFinite(v) && Number.isFinite(i) && i !== 0) {
    r = v / i;
  }

  if (!Number.isFinite(p) && Number.isFinite(v) && Number.isFinite(i)) {
    p = v * i;
  }

  if (!Number.isFinite(v) && Number.isFinite(p) && Number.isFinite(i) && i !== 0) {
    v = p / i;
  }

  if (!Number.isFinite(i) && Number.isFinite(p) && Number.isFinite(v) && v !== 0) {
    i = p / v;
  }

  if (!Number.isFinite(r) && Number.isFinite(v) && Number.isFinite(p) && p !== 0) {
    r = v * v / p;
  }

  if (![v, i, r].every(Number.isFinite)) {
    show('ohmResult', err('ဒီတန်ဖိုးတွေနဲ့ မတွက်နိုင်သေးပါ။'));
    return;
  }

  const power = Number.isFinite(p) ? p : v * i;

  show('ohmResult', `
    <strong>တွက်ချက်ရလဒ်</strong>
    <span class="big">${fmt(v)} V</span>
    Voltage: ${fmt(v)} V<br>
    Current: ${fmt(i)} A<br>
    Resistance: ${fmt(r)} Ω<br>
    Power: ${fmt(power)} W
  `);
});

// 2. SERIES / PARALLEL RESISTOR
$('resBtn').addEventListener('click', () => {

  const values = $('resValues').value
    .split(',')
    .map(x => Number(x.trim()));

  if (
    values.length < 2 ||
    values.some(x => !Number.isFinite(x) || x <= 0)
  ) {
    show('resResult', err('Resistor တန်ဖိုး အနည်းဆုံး ၂ ခု ထည့်ပါ။'));
    return;
  }

  const series = values.reduce((a, b) => a + b, 0);

  const parallel = 1 / values.reduce(
    (a, b) => a + 1 / b, 0
  );

  const type = $('resType').value;

  const result = type === 'series' ? series : parallel;

  show('resResult', `
    <strong>${type === 'series' ? 'Series' : 'Parallel'} Result</strong>
    <span class="big">${fmt(result)} Ω</span>
    Resistor အရေအတွက်: ${values.length}<br>
    Series: ${fmt(series)} Ω<br>
    Parallel: ${fmt(parallel)} Ω
  `);
});

// 3. VOLTAGE DIVIDER
$('divBtn').addEventListener('click', () => {

  const v = num('divVin');
  const r1 = num('divR1');
  const r2 = num('divR2');

  if ([v, r1, r2].some(x => !Number.isFinite(x) || x <= 0)) {
    show('divResult', err('တန်ဖိုးအားလုံး မှန်ကန်စွာထည့်ပါ။'));
    return;
  }

  const out = v * r2 / (r1 + r2);
  const current = v / (r1 + r2) * 1000;

  show('divResult', `
    <strong>Output Voltage</strong>
    <span class="big">${fmt(out)} V</span>
    Divider Current: ${fmt(current)} mA<br>
    R1 Voltage Drop: ${fmt(v - out)} V<br>
    R2 Voltage Drop: ${fmt(out)} V
  `);
});

// 4. LED RESISTOR CALCULATOR
$('ledBtn').addEventListener('click', () => {

  const vs = num('ledVs');
  const vf = num('ledVf');
  const ma = num('ledMa');

  if (
    [vs, vf, ma].some(x => !Number.isFinite(x) || x <= 0) ||
    vs <= vf
  ) {
    show('ledResult', err('Supply Voltage က LED Voltage ထက်ကြီးရပါမယ်။'));
    return;
  }

  const amps = ma / 1000;
  const r = (vs - vf) / amps;
  const p = (vs - vf) * amps;

  const standard = [
    10, 15, 22, 33, 47, 68,
    100, 150, 220, 330, 470,
    680, 1000, 1500, 2200,
    3300, 4700, 6800, 10000
  ];

  const next = standard.find(x => x >= r) ||
    Math.ceil(r / 1000) * 1000;

  show('ledResult', `
    <strong>လိုအပ်သော Resistance</strong>
    <span class="big">${fmt(r)} Ω</span>
    Standard Resistor: ${fmt(next)} Ω<br>
    Power Dissipation: ${fmt(p)} W<br>
    Recommended Wattage: ${fmt(p * 2)} W သို့မဟုတ် ပိုမြင့်
  `);
});

// 5. DC CONVERTER CALCULATOR
$('convBtn').addEventListener('click', () => {

  const vin = num('convIn');
  const vout = num('convOut');
  const a = num('convA');
  const eff = num('convEff') / 100;

  if (
    [vin, vout, a, eff].some(x => !Number.isFinite(x) || x <= 0) ||
    eff > 1
  ) {
    show('convResult', err('တန်ဖိုးတွေ မှန်ကန်စွာထည့်ပါ။'));
    return;
  }

  const pout = vout * a;
  const pin = pout / eff;
  const iin = pin / vin;
  const loss = pin - pout;

  let note = '';

  if (vin > vout) {
    note = 'Buck Converter (Step-down) လိုအပ်ပါတယ်။';
  } else if (vin < vout) {
    note = 'Boost Converter (Step-up) လိုအပ်ပါတယ်။';
  } else {
    note = 'Voltage မပြောင်းပါ။';
  }

  show('convResult', `
    <strong>Converter Result</strong>
    <span class="big">${fmt(pout)} W Output</span>
    ${note}<br>
    Input Power: ${fmt(pin)} W<br>
    Input Current: ${fmt(iin)} A<br>
    Power Loss: ${fmt(loss)} W<br>
    Output: ${fmt(vout)} V × ${fmt(a)} A
    <span class="sub">
      Efficiency ပေါ်မူတည်၍ ခန့်မှန်းတွက်ချက်ထားခြင်းဖြစ်ပါတယ်။
    </span>
  `);
});

// 6. BATTERY CALCULATOR
$('batBtn').addEventListener('click', () => {

  const v = num('batV');
  const mah = num('batMah');
  const w = num('batW');
  const eff = num('batEff') / 100;

  if (
    [v, mah, w, eff].some(x => !Number.isFinite(x) || x <= 0) ||
    eff > 1
  ) {
    show('batResult', err('တန်ဖိုးအားလုံး မှန်ကန်စွာထည့်ပါ။'));
    return;
  }

  const wh = v * mah / 1000;
  const usable = wh * eff;
  const hours = usable / w;

  show('batResult', `
    <strong>Battery Result</strong>
    <span class="big">${fmt(wh)} Wh</span>
    Battery Energy: ${fmt(wh)} Wh<br>
    Usable Energy: ${fmt(usable)} Wh<br>
    Runtime: ${fmt(hours)} Hours<br>
    Runtime: ${fmt(hours * 60)} Minutes
    <span class="sub">
      လက်တွေ့အသုံးခံချိန် ကွာခြားနိုင်ပါတယ်။
    </span>
  `);
});

console.log('TECH X Electronic Calculator Loaded Successfully!');


// 7. AUTO POWER SUPPLY DESIGNER
$('autoCalcBtn').addEventListener('click', () => {
  const vin = num('autoVin');
  const iinMax = num('autoIinMax');
  const vout = num('autoVout');
  const iout = num('autoIout');
  const effPct = num('autoEff');
  const eff = effPct / 100;

  if ([vin, iinMax, vout, iout, effPct].some(x => !Number.isFinite(x) || x <= 0) || effPct > 99 || effPct < 50) {
    show('autoResult', err('တန်ဖိုးအားလုံးကို မှန်ကန်စွာထည့်ပါ။ Efficiency ကို 50% မှ 99% အတွင်း ထည့်ပါ။'));
    $('autoDiagram').textContent = 'တန်ဖိုးမှန်ကန်စွာထည့်ပြီးမှ Circuit ပုံစံကို ပြပါမယ်။';
    return;
  }

  if (vin === vout) {
    show('autoResult', err('Input နဲ့ Output Voltage တူနေပါတယ်။ Voltage ပြောင်းဖို့ Converter မလိုနိုင်ပေမဲ့ Load အတွက် သင့်တော်တဲ့ Regulator/Power supply ကို စစ်ဆေးပါ။'));
    $('autoDiagram').textContent = 'Input voltage နဲ့ output voltage တူညီနေသောကြောင့် converter topology ကို အလိုအလျောက် မသတ်မှတ်ထားပါ။';
    return;
  }

  const pout = vout * iout;
  const pin = pout / eff;
  const iin = pin / vin;
  const maxOutA = vin * iinMax * eff / vout;
  const loss = pin - pout;
  const topology = vin > vout ? 'Buck Converter (Step-down)' : 'Boost Converter (Step-up)';
  const feasible = iin <= iinMax;
  const recommendedA = iout * 1.5;
  const recommendedW = pout * 1.5;

  const status = feasible
    ? '<span class="auto-ok">Input Power လုံလောက်ပါတယ် (တွက်ချက်မှုအရ)</span>'
    : '<span class="auto-bad">Input Power မလုံလောက်ပါ။ Load Current လျှော့ပါ သို့မဟုတ် ပိုအားကောင်းတဲ့ Supply သုံးပါ။</span>';

  show('autoResult', `
    <strong>အလိုအလျောက်တွက်ချက်ရလဒ်</strong>
    <div class="auto-result-grid">
      <div class="auto-metric"><small>လိုအပ်သော Converter</small><b>${topology}</b></div>
      <div class="auto-metric"><small>Output Power</small><b>${fmt(pout)} W</b></div>
      <div class="auto-metric"><small>ခန့်မှန်း Input Current</small><b>${fmt(iin)} A</b></div>
      <div class="auto-metric"><small>Input Current Limit</small><b>${fmt(iinMax)} A</b></div>
      <div class="auto-metric"><small>Input အရ ခန့်မှန်းရနိုင်သော Output Current</small><b>${fmt(maxOutA)} A</b></div>
      <div class="auto-metric"><small>Converter မှာ အပူအဖြစ်ဆုံးရှုံးမည့် Power</small><b>${fmt(loss)} W</b></div>
    </div>
    <p>${status}</p>
    <ul class="auto-list">
      <li>Converter ရွေးချယ်ရန်: Input ${fmt(vin)}V ကို ခံနိုင်ရမည်၊ Output ကို ${fmt(vout)}V ချိန်နိုင်ရမည်။</li>
      <li>Output Current rating: အနည်းဆုံး ${fmt(recommendedA)}A continuous (လိုချင်တဲ့ ${fmt(iout)}A ထက် 50% margin) ရှိတာရွေးပါ။</li>
      <li>Power rating: အနည်းဆုံး ${fmt(recommendedW)}W ခန့် continuous rating ကို ရည်မှန်းပါ။ Datasheet နဲ့ cooling ကိုစစ်ပါ။</li>
      <li>Series Resistor: <b>မလိုပါ</b>။ Power converter ကိုသုံးပါ။</li>
    </ul>
    <span class="sub">Efficiency ${fmt(effPct,1)}% ကို ယူဆထားတဲ့ ခန့်မှန်းချက်ဖြစ်ပြီး လက်တွေ့ရလဒ်က Converter အရည်အသွေး၊ အပူချိန်နဲ့ ဝါယာကြိုးပေါ်မူတည်ပြီး ကွာနိုင်ပါတယ်။</span>
  `);

  $('autoDiagram').innerHTML = `<strong>လက်တွေ့ချိတ်ဆက်ပုံ</strong>
DC Input (+) ──── IN+   [${topology}]
DC Input (-) ──── IN-

                    OUT+ ──── Load (+) ${fmt(vout)}V
                    OUT- ──── Load (-)

<strong>ချိတ်ဆက်ရန်</strong>
1. Power ပိတ်ထားပြီး Input (+/-) ကို IN+ / IN- မှန်ကန်စွာချိတ်ပါ။
2. Output ကို Load မချိတ်သေးဘဲ Power ဖွင့်ပြီး Multimeter နဲ့ ${fmt(vout)}V ဖြစ်အောင် ချိန်ပါ။
3. Power ပိတ်ပြီးမှ Load ကိုချိတ်ပါ။ ပြန်ဖွင့်ပြီး Voltage, Current နဲ့ အပူချိန် စစ်ပါ။
4. Converter ရဲ့ polarity နဲ့ datasheet ကို အရင်စစ်ဆေးပါ။`;
});
