'use strict';

const byId = id => document.getElementById(id);
const number = new Intl.NumberFormat('zh-TW', { maximumFractionDigits: 0 });
const money = value => Number.isFinite(value) ? number.format(value) + ' 元' : '無法達成';
const percent = value => Number.isFinite(value) ? (value * 100).toFixed(1) + '%' : '—';

function bars(id, items, max, unit = '') {
  byId(id).innerHTML = items.map(([label, value]) => `
    <div class="barrow"><span><b>${label}</b>${number.format(value)}${unit}</span>
      <div class="bar" aria-hidden="true"><i style="width:${value / max * 100}%"></i></div>
    </div>`).join('');
}

bars('rentbars', [['區域最低', 734], ['區域中位數', 1157], ['區域平均', 1552], ['區域最高', 5785], ['本案指定租金', 6600]], 6600);
bars('agebars', [['19歲以下', 22], ['20–29歲', 20], ['30–39歲', 21], ['40–49歲', 21], ['50歲以上', 17]], 100, '%');
bars('flowbars', [['流動人口', 53], ['全時段', 26], ['白天', 12], ['夜晚', 9]], 100, '%');

const timeButtons = [...document.querySelectorAll('[data-day]')];
function showTimes(day) {
  for (const button of timeButtons) button.setAttribute('aria-pressed', button.dataset.day === day);
  const periods = [['17:00～22:00', '主要尖峰'], ['11:00～14:00', '次要尖峰'],
    ['06:00～10:00', '晨間離峰'], ['15:00～16:00', '下午離峰'], ['23:00～05:00', '深夜最低']];
  byId('timing').innerHTML = `<strong>${day}來客時段排序</strong><ol class="timing-list">${periods
    .map(([period, label]) => `<li>${period}｜${label}</li>`).join('')}</ol>`;
}
for (const button of timeButtons) button.addEventListener('click', () => showTimes(button.dataset.day));
showTimes('平日');

const competitors = [
  ['路易莎', 7833, 98.6, 126, '連鎖咖啡、輕食與快速外帶'],
  ['怡客咖啡', 2425, 66.8, 276, '咖啡與複合餐飲'],
  ['7-ELEVEN', 22308, 264.6, 119, '即食、咖啡與便利服務'],
  ['全家便利商店', 27103, 254.7, 94, '平價即食、咖啡與便利服務'],
  ['義美', 11747, 216.7, 185, '食品零售、烘焙與伴手禮'],
  ['福鼎湯包店', 10218, 250.6, 245, '中式餐飲'],
  ['Im PASTA', 4008, 142.1, 354, '義式主餐'],
  ['月香小館', 4708, 121.6, 258, '簡餐與越式餐點'],
  ['星馬泰', 1731, 102.2, 591, '東南亞餐飲'],
  ['妃鍋', 1091, 80.4, 736, '個人鍋物'],
  ['呷尚寶', 5681, 78.5, 138, '早餐與輕食'],
  ['西紅柿麵食店', 698, 19, 272, '麵食']
];
byId('competitors').innerHTML = competitors.map(([name, visits, sales, order, position]) =>
  `<tr><th scope="row">${name}</th><td>${number.format(visits)}</td><td>${sales}</td><td>${order}</td><td>${position}</td></tr>`).join('');

function renderTable(id, headers, rows) {
  byId(id).innerHTML = `<thead><tr>${headers.map(header => `<th scope="col">${header}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(([label, ...values]) => `<tr><th scope="row">${label}</th>${values.map(value => `<td>${value}</td>`).join('')}</tr>`).join('')}</tbody>`;
}

const floorArea = 25;
const initialCapital = 2700000;
const plannedRent = 165000;
const funds = [
  ['押金', 330000, '按兩個月租金估算'],
  ['首期租金', plannedRent, '預付首月租金'],
  ['裝潢', 850000, '25 坪 × 每坪 3.4 萬，含基礎水電與木作'],
  ['設備', 650000, '咖啡、磨豆與淨水 22 萬，烘焙 18 萬，冷藏與展示 19 萬，POS 等 6 萬'],
  ['開辦費用', 80000, '開幕行銷、登錄、清潔與耗材'],
  ['首批存貨', 120000, '食品、飲品、包材及選品備貨'],
  ['週轉金', 505000, '扣除開辦支出後保留資金']
];
renderTable('funds', ['用途', '金額', '估算依據'], [
  ...funds.map(([label, value, basis]) => [label, money(value), basis]),
  ['合計', money(funds.reduce((total, row) => total + row[1], 0)), '基準資金']
]);
renderTable('costs', ['項目', '金額', '估算依據'], [
  ['店租', money(plannedRent), '本案指定租金'],
  ['人事', money(180000), '店長／吧台及烘焙、尖峰工讀與雇主負擔預留'],
  ['水電管理', money(30000), '咖啡、冷藏、烘焙設備用電與管理'],
  ['每月行銷', money(20000), 'LINE 內容、會員與商圈活動'],
  ['其他固定費', money(20000), '清潔、維護、記帳與系統'],
  ['合計', money(415000), '固定現金成本']
]);

const common = { capital: initialCapital, rent: plannedRent, labor: 180000, overhead: 70000, days: 30 };
const scenarios = {
  low: { ...common, visitors: 150, conversion: 55, ticket: 180, gross: 53, fees: 5, online: 20000 },
  base: { ...common, visitors: 250, conversion: 65, ticket: 220, gross: 60, fees: 5, online: 50000 },
  high: { ...common, visitors: 320, conversion: 70, ticket: 240, gross: 64, fees: 4, online: 90000 }
};
const scenarioLabels = { low: '保守', base: '基準', high: '樂觀' };
const specifications = [
  ['capital', '初期投資（元）', 0, 100000000],
  ['rent', '每月租金（元）', 0, 10000000],
  ['visitors', '每日進店人數', 0, 5000],
  ['conversion', '購買轉換率（%）', 0, 100],
  ['ticket', '門市平均客單價（元）', 0, 100000],
  ['gross', '綜合商品毛利率（%）', 0, 100],
  ['fees', '其他變動費率（%）', 0, 100],
  ['labor', '每月人事費（元）', 0, 10000000],
  ['overhead', '每月其他固定費（元）', 0, 10000000],
  ['days', '每月營業天數', 1, 31],
  ['online', '額外線上月淨營收（元）', 0, 10000000]
];

function model(input) {
  const orders = input.visitors * input.conversion / 100;
  const store = orders * input.ticket * input.days;
  const sales = store + input.online;
  const grossProfit = sales * input.gross / 100;
  const fee = sales * input.fees / 100;
  const fixed = input.rent + input.labor + input.overhead;
  const depreciation = 25000;
  const contributionRate = (input.gross - input.fees) / 100;
  const operatingCash = sales * contributionRate - fixed;
  const profit = operatingCash - depreciation;
  const breakEven = contributionRate > 0 ? (fixed + depreciation) / contributionRate : Infinity;
  const salesPerVisitor = input.conversion / 100 * input.ticket * input.days;
  const gap = Math.max(0, breakEven - input.online);
  const visitorThreshold = gap === 0 ? 0 : salesPerVisitor > 0 ? Math.ceil(gap / salesPerVisitor) : Infinity;
  const reserve = input.capital - (2030000 + input.rent);
  let balance = reserve;
  let recovered = 0;
  let payback = null;
  let yearProfit = 0;
  const cash = Array.from({ length: 12 }, (_, month) => {
    const ramp = [0.6, 0.75, 0.9][month] ?? 1;
    const accrualCash = sales * ramp * contributionRate - fixed;
    yearProfit += accrualCash - depreciation;
    const flow = accrualCash + (month === 0 ? input.rent : 0);
    if (payback === null && flow > 0 && recovered + flow >= input.capital) {
      payback = month + (input.capital - recovered) / flow;
    }
    balance += flow;
    recovered += flow;
    return { sales: sales * ramp, flow, balance };
  });
  if (payback === null && operatingCash > 0) payback = 12 + (input.capital - recovered) / operatingCash;
  if (profit <= 0 || input.capital === 0 || reserve < 0) payback = null;
  return { orders, store, sales, grossProfit, fee, fixed, operatingCash, profit, breakEven, visitorThreshold,
    reserve, cash, payback, yearProfit, roi: input.capital > 0 ? yearProfit / input.capital : NaN };
}

const paybackText = result => result.payback === null ? '無可列回收期' : result.payback.toFixed(1) + ' 個月';
const resultCard = ([label, value, negative]) => `<div class="card result${negative ? ' negative' : ''}"><small>${label}</small><strong class="num">${value}</strong></div>`;
const baseline = model(scenarios.base);
const conservative = model(scenarios.low);
byId('headline').innerHTML = [
  ['建議募資', '270 萬元'],
  ['基準穩態月營收', (baseline.sales / 10000).toFixed(2) + ' 萬元'],
  ['基準穩態月營業利益', (baseline.profit / 10000).toFixed(2) + ' 萬元'],
  ['基準現金回收', paybackText(baseline)]
].map(resultCard).join('');
byId('invest-conclusion').textContent = `基準穩態損平需月營收 ${money(baseline.breakEven)}，折合每日進店至少 ${baseline.visitorThreshold} 人。基準預測現金回收 ${paybackText(baseline)}。保守情境第 ${conservative.cash.findIndex(month => month.balance < 0) + 1} 月底現金轉負，因此需以試賣驗證基準假設、議低租金或另備資金才可簽約。`;

renderTable('comparison', ['情境', '進店／日 · 轉換率', '客單／商品毛利', '穩態月營收', '穩態月營業利益', '首年營業 ROI', '現金回收'],
  Object.entries(scenarios).map(([key, input]) => {
    const result = model(input);
    return [scenarioLabels[key], `${input.visitors} 人 · ${input.conversion}%`, `${input.ticket} 元／${input.gross}%`,
      money(result.sales), money(result.profit), percent(result.roi), paybackText(result)];
  })
);
byId('fields').innerHTML = specifications.map(([key, label, min, max]) =>
  `<div class="card"><label for="${key}">${label}</label>
  <input id="${key}" type="number" inputmode="numeric" required min="${min}" max="${max}" step="1" value="${scenarios.base[key]}"></div>`).join('');

function renderCash(result) {
  const balances = [result.reserve, ...result.cash.map(month => month.balance)];
  const min = Math.min(0, ...balances);
  const max = Math.max(1, ...balances);
  const x = month => 44 + month * 39;
  const y = balance => 163 - 145 * (balance - min) / (max - min);
  const points = balances.map((balance, month) => `${x(month)},${y(balance)}`).join(' ');
  const marks = balances.map((balance, month) =>
    `<circle cx="${x(month)}" cy="${y(balance)}" r="3.6" fill="${balance < 0 ? '#a04435' : '#42755d'}"><title>第 ${month} 月：${money(balance)}</title></circle>`).join('');
  byId('cashchart').innerHTML = `<strong>月末可用現金</strong><p>開幕前 ${money(result.reserve)} · 年底 ${money(balances.at(-1))} · 全年最低 ${money(Math.min(...balances))}</p>
  <svg viewBox="0 0 540 195" role="img" aria-label="開幕前與第1至12月底現金餘額趨勢，完整金額見下方表格">
    <line x1="40" x2="520" y1="${y(0)}" y2="${y(0)}"></line><text x="10" y="${y(0) + 4}" font-size="12">0 元</text>
    <polyline points="${points}"></polyline>${marks}
    ${[0, 3, 6, 9, 12].map(month => `<text x="${x(month)}" y="186" text-anchor="middle" font-size="12">${month}月</text>`).join('')}
  </svg>`;
  renderTable('cash', ['月份', '營收', '營運現金流', '當月底可用現金'], result.cash.map((month, index) =>
    [`第 ${index + 1} 月`, money(month.sales), money(month.flow), money(month.balance)]));
}

const caseButtons = [...document.querySelectorAll('[data-case]')];
function calculate() {
  const fields = specifications.map(([key]) => byId(key));
  const input = Object.fromEntries(fields.map(field => [field.id, field.valueAsNumber]));
  const result = byId('results');
  const verdict = byId('verdict');
  const valid = fields.every(field => field.checkValidity());
  byId('finance-detail').hidden = !valid;
  if (!valid) {
    result.replaceChildren();
    verdict.textContent = '請依各欄位的有效範圍輸入整數，再查看試算結果。';
    return;
  }
  const m = model(input);
  const values = [
    ['門市月營收', money(m.store)],
    ['線上月淨營收', money(input.online)],
    ['穩態月總營收', money(m.sales)],
    ['月商品毛利', money(m.grossProfit)],
    ['月其他變動費', money(m.fee)],
    ['月固定現金成本', money(m.fixed)],
    ['穩態月營運現金流', money(m.operatingCash), m.operatingCash < 0],
    ['穩態月營業利益', money(m.profit), m.profit < 0],
    ['首年營業利益', money(m.yearProfit), m.yearProfit < 0],
    ['首年營業 ROI', percent(m.roi), m.roi < 0],
    ['月損平營收', money(m.breakEven)],
    ['每日損平進店人數', Number.isFinite(m.visitorThreshold) ? number.format(m.visitorThreshold) + ' 人' : '無法達成'],
    ['現金回收期', paybackText(m), m.payback === null],
    ['門市月坪效', money(m.store / floorArea) + '／坪'],
    ['租金占月總營收', percent(m.sales ? input.rent / m.sales : NaN)]
  ];
  result.innerHTML = values.map(resultCard).join('');
  const firstShortfall = m.cash.findIndex(month => month.balance < 0);
  if (m.reserve < 0) verdict.textContent = '初期投資不足以支付開辦費用與首期租金。';
  else if (firstShortfall >= 0) verdict.textContent = `第 ${firstShortfall + 1} 月底出現現金缺口，需要補充週轉金或調整經營條件。`;
  else if (m.profit < 0) verdict.textContent = '營業利益尚未損平，需調整租金、營運規模或轉換策略。';
  else verdict.textContent = '現金餘額為正，仍須以實測、成本報價及安全週轉水位決定是否投資。';
  renderCash(m);
}

byId('fields').addEventListener('input', () => {
  for (const button of caseButtons) button.setAttribute('aria-pressed', 'false');
  calculate();
});
for (const button of caseButtons) {
  button.addEventListener('click', () => {
    for (const option of caseButtons) option.setAttribute('aria-pressed', option === button);
    for (const [key, value] of Object.entries(scenarios[button.dataset.case])) byId(key).value = value;
    calculate();
  });
}
calculate();

const viewer = byId('viewer');
const large = byId('large');
const zoom = byId('zoom');
for (const image of document.querySelectorAll('#design figure img')) {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', '放大' + image.alt);
  image.before(button);
  button.append(image);
  button.addEventListener('click', () => {
    large.src = image.src;
    large.alt = image.alt;
    large.classList.remove('full');
    zoom.setAttribute('aria-pressed', 'false');
    zoom.textContent = '查看原尺寸';
    viewer.showModal();
  });
}
zoom.addEventListener('click', () => {
  const full = large.classList.toggle('full');
  zoom.setAttribute('aria-pressed', full);
  zoom.textContent = full ? '符合視窗' : '查看原尺寸';
});
byId('close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => { if (event.target === viewer) viewer.close(); });

byId('print').addEventListener('click', () => window.print());
let installPrompt;
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installPrompt = event;
});
byId('install').addEventListener('click', async () => {
  if (!installPrompt) {
    byId('install-help').showModal();
    return;
  }
  await installPrompt.prompt();
  installPrompt = null;
});
window.addEventListener('appinstalled', () => { byId('install').hidden = true; });

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  let refreshing = false;
  const hadController = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController && !refreshing) {
      refreshing = true;
      location.reload();
    }
  });
  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
    .then(() => navigator.serviceWorker.ready)
    .then(() => { byId('offline-status').textContent = '可離線瀏覽'; })
    .catch(() => { byId('offline-status').textContent = '目前使用線上瀏覽'; });
}
