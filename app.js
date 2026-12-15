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

function renderGovernmentPopulation() {
  const charts = [
    ['年齡分布', [['19歲以下',13],['20～29歲',11],['30～39歲',14],['40～49歲',16],['50歲以上',47]]],
    ['教育程度', [['博士',null],['碩士',14],['大學院校',38],['專科',13],['高中職',22],['國中初職',6],['小學',6]]],
    ['婚姻狀況', [['未婚',35],['有偶（不同性別）',49],['有偶（相同性別）',null],['離婚（不同性別）',10],['離婚（相同性別）',null],['喪偶（不同性別）',7],['喪偶（相同性別）',null]]],
  ];
  const palette = ['#477a64','#ac7341','#4d7796','#81669a','#9a5749','#608587','#755e47'];
  byId('population-donuts').innerHTML = charts.map(([name,rows]) => {
    const sum = rows.reduce((total, row) => total + (row[1] ?? 0), 0);
    let offset = 0;
    const stops = rows.flatMap(([, value], idx) => {
      if (value === null) return [];
      const start = offset / sum * 100;
      offset += value;
      return [`${palette[idx]} ${start}% ${offset / sum * 100}%`];
    }).join(', ');
    return `<div class="card"><h4>${name}</h4><div class="population-ring" style="--ring:conic-gradient(${stops})" aria-hidden="true"></div>
    <ul class="v104-legend population-legend">${rows.map(([label, value], idx) => `<li><i style="background:${value === null ? '#dce0d9' : palette[idx]}"></i><span>${label}</span><b>${value === null ? '原圖未標示' : value + '%'}</b></li>`).join('')}</ul></div>`;
  }).join('');
  // Ordinal bars from the visible rank in each original chart, not estimates of volume.
  const periods = [['06～10', 3, '中低'], ['11～14', 4, '次高'], ['15～16', 2, '偏低'], ['17～22', 5, '最高'], ['23～05', 1, '最低']];
  byId('population-traffic').innerHTML = ['整體','平日','假日'].map(name =>
    `<div class="card"><h4>${name}來客時段</h4><p class="muted">各時段相對高低</p>
    <ul class="population-times">${periods.map(([label, rank, grade]) => `<li><span>${label}</span><span class="bar" aria-hidden="true"><i style="width:${rank * 20}%"></i></span><b>${grade}</b></li>`).join('')}</ul></div>`).join('');
}
renderGovernmentPopulation();

bars('rentbars', [['區域最低', 734], ['區域中位數', 1157], ['區域平均', 1552], ['區域最高', 5785], ['本案試算租金', 6600]], 6600);
bars('agebars', [['19歲以下', 22], ['20–29歲', 20], ['30–39歲', 21], ['40–49歲', 21], ['50歲以上', 17]], 100, '%');
bars('flowbars', [['流動人口', 53], ['全時段', 26], ['白天', 12], ['夜晚', 9]], 100, '%');

const competitors = [
  ['聖德科斯', '約 3,700', 225.7, 601, '食品零售、健康選品與加購的參照'],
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
  `<tr><th scope="row">${name}</th><td>${typeof visits === 'number' ? number.format(visits) : visits}</td><td>${sales}</td><td>${order}</td><td>${position}</td></tr>`).join('');

function renderTable(id, headers, rows) {
  byId(id).innerHTML = `<thead><tr>${headers.map(header => `<th scope="col">${header}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(([label, ...values]) => `<tr><th scope="row">${label}</th>${values.map(value => `<td>${value}</td>`).join('')}</tr>`).join('')}</tbody>`;
}

const floorArea = 25;
const initialCapital = 2700000;
const plannedRent = 165000;
const marketMonthlySales = 92230000;
const goalMargin = .4;
const staffing = { manager: 50000, fullTime: 4, monthlyWage: 35000, partTime: 2, hours: 80, hourlyWage: 220, employerRate: .22, holidayReserve: 10000 };
const minimumWage2027 = { monthly: 30900, hourly: 205 };
const wageBudget = staffing.manager + staffing.fullTime * staffing.monthlyWage +
  staffing.partTime * staffing.hours * staffing.hourlyWage;
const minimumWageComparison = staffing.manager + staffing.fullTime * minimumWage2027.monthly +
  staffing.partTime * staffing.hours * minimumWage2027.hourly;
const employerCosts = Math.round(wageBudget * staffing.employerRate);
const laborBudget = wageBudget + employerCosts + staffing.holidayReserve;
const electricBudget = 15000;
const waterBudget = 1200;
const utilitiesReserve = 3800;
const utilitiesBudget = electricBudget + waterBudget + utilitiesReserve;
function powerBill(kwh, rates) {
  const cutoffs = [330,700,1500,3000,Infinity];
  return rates.reduce((sum,rate,i)=>sum+Math.max(0,Math.min(kwh,cutoffs[i])-(cutoffs[i-1]||0))*rate,0);
}
const lowPower = powerBill(2100,[2.28,3.10,3.61,5.56,5.83]);
const highPower = powerBill(3400,[2.71,3.76,4.46,7.08,7.43]);
renderTable('sitecosts', ['月費用', '估算依據', '預算列支'], [
  ['店租', '25 坪；每坪每月 6,600 元', money(plannedRent)],
  ['電費', '月用電約 2,100–3,400 度；非夏低用量至夏月高用量約 ' + money(lowPower) + '～' + money(highPower), money(electricBudget)],
  ['水費', '月用水約 60–120 度；連同基本費及污水費估 700～1,500 元', money(waterBudget)],
  ['水電預留', '冷氣、烘焙尖峰和費率差異', money(utilitiesReserve)],
  ['店租＋水電預算', '尚不包含未確認的店面管理費', money(plannedRent + utilitiesBudget)]
]);
const marketingBudget = 20000;
const otherFixedBudget = 20000;
const overheadBudget = utilitiesBudget + marketingBudget + otherFixedBudget;
renderTable('staffing', ['每月人事項目', '估算', '費用'], [
  ['店長 1 人', money(staffing.manager) + '／月', money(staffing.manager)],
  ['正職 4 人', money(staffing.monthlyWage) + '／人', money(staffing.fullTime * staffing.monthlyWage)],
  ['工讀 2 人', '每人 ' + staffing.hours + ' 小時 × ' + money(staffing.hourlyWage), money(staffing.partTime * staffing.hours * staffing.hourlyWage)],
  ['薪資小計', '不含雇主負擔及加給', money(wageBudget)],
  ['勞健保、職災保險與勞退', '預留薪資 22%，不是法定統一費率', money(employerCosts)],
  ['國定假日出勤與加班', '預算預留，依實際排班結算', money(staffing.holidayReserve)],
  ['人事成本合計', '1 店長＋4 正職＋2 工讀', money(laborBudget)],
  ['最低工資對照（不入帳）', '店長仍 50,000 元、正職 30,900 元、工讀 205 元／時；只比較薪資', money(minimumWageComparison)]
]);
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
  ['人事', money(laborBudget), '7 人輪班與雇主負擔預留'],
  ['水電與預留', money(utilitiesBudget), '水電基準預算，另含尖峰預留'],
  ['每月行銷', money(20000), 'LINE 內容、會員與商圈活動'],
  ['其他固定費', money(20000), '清潔、維護、記帳與系統'],
  ['合計', money(plannedRent + laborBudget + overheadBudget), '固定現金成本']
]);

const common = { capital: initialCapital, rent: plannedRent, labor: laborBudget, overhead: overheadBudget, supplies: 2, days: 30 };
const scenarios = {
  low: { ...common, visitors: 150, conversion: 55, ticket: 180, gross: 53, fees: 3, online: 20000 },
  base: { ...common, visitors: 250, conversion: 65, ticket: 220, gross: 60, fees: 3, online: 50000 },
  high: { ...common, visitors: 320, conversion: 70, ticket: 240, gross: 64, fees: 2, online: 90000 }
};
const scenarioLabels = { low: '保守', base: '基準', high: '樂觀' };
const specifications = [
  ['capital', '初期投資（元）', 0, 100000000],
  ['rent', '每月租金（元）', 0, 10000000],
  ['visitors', '每日進店人數', 0, 5000],
  ['conversion', '購買轉換率（%）', 0, 100],
  ['ticket', '門市平均客單價（元）', 0, 100000],
  ['gross', '綜合商品毛利率（%）', 0, 100],
  ['supplies', '耗材費率（%）', 0, 100],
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
  const supplyCost = sales * input.supplies / 100;
  const fee = sales * input.fees / 100;
  const fixed = input.rent + input.labor + input.overhead;
  const depreciation = 25000;
  const contributionRate = (input.gross - input.supplies - input.fees) / 100;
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
    return { sales: sales * ramp, flow, balance, ramp };
  });
  if (payback === null && operatingCash > 0) payback = 12 + (input.capital - recovered) / operatingCash;
  if (profit <= 0 || input.capital === 0 || reserve < 0) payback = null;
  return { orders, store, sales, grossProfit, supplyCost, fee, fixed, depreciation, operatingCash, profit, breakEven, visitorThreshold,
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

function renderFirstYearRevenue(input, result) {
  const months = result.cash;
  byId('revenue-year').textContent = money(months.reduce((sum, month) => sum + month.sales, 0));
  const top = 36, bottom = 225, left = 68, step = 85, width = left + months.length * step + 3;
  const maxSales = Math.max(1, ...months.map(month => month.sales));
  const magnitude = 10 ** Math.floor(Math.log10(maxSales / 4));
  const candidate = maxSales / (4 * magnitude);
  const tick = ([1, 2, 2.5, 5, 10].find(value => value >= candidate) ?? 10) * magnitude;
  const y = value => bottom - value / (4 * tick) * (bottom - top);
  const axis = Array.from({length: 5}, (_, i) => {
    const amount = i * tick;
    const pos = y(amount);
    const label = amount >= 10000 ? +(amount / 10000).toFixed(2) + '萬' : number.format(amount);
    return `<line x1="${left}" y1="${pos}" x2="${width - 4}" y2="${pos}" stroke="#d9dfd1"/><text x="${left - 7}" y="${pos + 4}" text-anchor="end" font-size="13">${label}</text>`;
  }).join('');
  const columns = months.map((month, index) => {
    const x = left + step * (index + .5);
    const cap = y(month.sales);
    const storeY = y(result.store * month.ramp);
    const ratio = Math.round(month.ramp * 100) + '%';
    return `<g class="revenue-month" data-month="${index + 1}" data-sales="${month.sales}">
      <title>第 ${index + 1} 月：${money(month.sales)}，達成率 ${ratio}</title>
      <rect class="revenue-online" x="${x - 23}" y="${cap}" width="46" height="${Math.max(0, storeY - cap)}"/>
      <rect class="revenue-store" x="${x - 23}" y="${storeY}" width="46" height="${bottom - storeY}"/>
      <text x="${x}" y="${cap - 7}" text-anchor="middle" font-size="12" font-weight="700">${number.format(month.sales)}</text>
      <text x="${x}" y="250" text-anchor="middle" font-size="14">第${index + 1}月</text>
      <text x="${x}" y="270" text-anchor="middle" font-size="13">${ratio}</text></g>`;
  }).join('');
  byId('revenue-chart').innerHTML = `<svg viewBox="0 0 ${width} 282" role="img" aria-label="第 1 至 12 月預估營收及達成率，完整金額見下方明細">
    <text x="4" y="18" font-size="13">營收（元）</text>${axis}${columns}</svg>`;
  renderTable('revenue-months', ['月份', '穩態營收達成率', '預估月營收'], months.map((month, index) => [
    `第 ${index + 1} 月`, Math.round(month.ramp * 100) + '%', money(month.sales)
  ]));
  const storePct = result.sales ? result.store / result.sales : 0;
  const onlinePct = result.sales ? input.online / result.sales : 0;
  byId('revenue-formula').textContent = `目前試算：每日 ${number.format(input.visitors)} 人 × ${number.format(input.conversion)}% × ${money(input.ticket)} × ${input.days} 天＝門市 ${money(result.store)}；加上線上 ${money(input.online)}，穩態合計 ${money(result.sales)}／月。`;
  byId('revenue-stack').innerHTML = `<span class="revenue-store" style="width:${storePct * 100}%"></span><span class="revenue-online" style="width:${onlinePct * 100}%"></span>`;
  byId('revenue-legend').innerHTML = `<li><i class="revenue-store"></i>門市：${money(result.store)}${result.sales ? '（' + percent(storePct) + '）' : ''}</li><li><i class="revenue-online"></i>線上：${money(input.online)}${result.sales ? '（' + percent(onlinePct) + '）' : ''}</li>`;
}

const caseButtons = [...document.querySelectorAll('[data-case]')];
function targetSales(input, target) {
  const margin = (input.gross - input.supplies - input.fees) / 100;
  const fixedIncludingDepreciation = input.rent + input.labor + input.overhead + 25000;
  return margin > target ? Math.max(input.online, fixedIncludingDepreciation / (margin - target))
    : (Math.abs(margin - target) < 1e-9 && fixedIncludingDepreciation === 0 ? input.online : Infinity);
}
const marketPct = value => (value * 100 / marketMonthlySales).toFixed(2) + '%';
function renderSensitivity(input, m) {
  const headcountSaving = Math.min(input.labor, 30000);
  const rentSaving = Math.min(input.rent, 25000);
  const cases = [
    ['目前輸入', input],
    ['門市營收＋10%（進店量增加）', { ...input, visitors: input.visitors * 1.1 }],
    ['人事減 ' + money(headcountSaving), { ...input, labor: input.labor - headcountSaving }],
    ['租金減 ' + money(rentSaving), { ...input, rent: input.rent - rentSaving }],
    ['三項同時變動', { ...input, visitors: input.visitors * 1.1, labor: input.labor - headcountSaving, rent: input.rent - rentSaving }]
  ];
  renderTable('cost-swings', ['情境', '月總營收', '月營業利益', '差額', '營業利益率', '40%所需月總營收'], cases.map(([name, inputs]) => {
    const r = model(inputs);
    const delta = r.profit - m.profit;
    return [name, money(r.sales), money(r.profit), (delta > 0 ? '+' : '') + money(delta),
      r.sales ? percent(r.profit / r.sales) : '—', money(Math.ceil(targetSales(inputs, goalMargin)))];
  }));
  const targets = [0.01,0.02,0.03].map(share=>[percent(share), marketMonthlySales*share]);
  renderTable('market-targets', ['門市占商圈假設', '門市月營收', '含線上的月總營收', '月營業利益'], targets.map(([label,store]) => {
    const sales = store + input.online;
    const contribution = (input.gross - input.supplies - input.fees) / 100;
    return [label, money(store), money(sales), money(sales * contribution - m.fixed - m.depreciation)];
  }));
  const goal = targetSales(input, goalMargin);
  renderTable('goal-sales', ['月總營收情境', '月總營收', '門市要占商圈', '門市日成交約', '營業利益率'], [
    ['目前輸入',m.sales],['200 萬對照',2000000],['40% 利益率門檻',Math.ceil(goal)],['500 萬對照',5000000]
  ].map(([label,sales])=>{
    if (!Number.isFinite(sales) || sales < input.online) return [label, money(sales), '—', '—', '—'];
    const store = sales - input.online;
    const contribution = (input.gross - input.supplies - input.fees) / 100;
    const profit = sales * contribution - m.fixed - m.depreciation;
    return [label,money(sales),marketPct(store),input.ticket ? '約 ' + number.format(store/input.ticket/input.days) + ' 筆' : '—',
      sales ? percent(profit/sales) : '—'];
  }));
}

function renderMonthly(input, m) {
  byId('ops-summary').innerHTML = [
    ['月總營收', money(m.sales)], ['月人事費', money(input.labor)],
    ['月租與水電預算', money(input.rent + utilitiesBudget)], ['月營業利益', money(m.profit), m.profit < 0]
  ].map(resultCard).join('');

  const operatingRows = [
    ['門市營收', '進店人數 × 成交率 × 客單價 × 營業天數', money(m.store)],
    ['線上淨營收', '獨立線上訂單，不與門市重複計入', money(input.online)],
    ['總營收', '門市＋線上', money(m.sales)],
    ['減：進貨成本', (100-input.gross) + '% × 總營收', money(m.sales-m.grossProfit)],
    ['商品毛利', '營收減進貨成本，只扣一次', money(m.grossProfit)],
    ['減：耗材', input.supplies + '% × 總營收', money(m.supplyCost)],
    ['減：其他變動費', input.fees + '% × 總營收', money(m.fee)],
    ['減：店租', '每月租金', money(input.rent)],
    ['減：人事', '基準取 7 人輪班預算', money(input.labor)],
    ...(input.overhead === overheadBudget ? [
      ['減：電費', '月用電預算', money(electricBudget)],
      ['減：水費', '月用水預算', money(waterBudget)],
      ['減：水電預留', '含季節及用量差異', money(utilitiesReserve)],
      ['減：每月行銷', '固定月費', money(marketingBudget)],
      ['減：其餘固定費', '清潔、維護、記帳與系統', money(otherFixedBudget)]
    ] : [['減：其他固定費', '依試算填入值', money(input.overhead)]]),
    ['減：設備與裝潢折舊', '每月帳列費用', money(m.depreciation)],
    ['月營業利益', '商品毛利減營運費用及折舊', money(m.profit)]
  ];
  renderTable('pnl', ['項目', '估算口徑', '金額'], operatingRows);
  renderTable('diversion', ['進店減幅', '門市月營收', '門市月營收減少', '月營業利益'], [0,.05,.10,.20].map(drop => {
    const stressed = model({ ...input, visitors: input.visitors * (1-drop) });
    return [drop ? '減少 ' + percent(drop) : '未減少', money(stressed.store),
      money(Math.max(0,m.store-stressed.store)), money(stressed.profit)];
  }));
}

function calculate() {
  const fields = specifications.map(([key]) => byId(key));
  const input = Object.fromEntries(fields.map(field => [field.id, field.valueAsNumber]));
  const result = byId('results');
  const verdict = byId('verdict');
  const valid = fields.every(field => field.checkValidity());
  byId('finance-detail').hidden = !valid;
  if (!valid) {
    result.replaceChildren();
    byId('ops-summary').replaceChildren();
    byId('pnl').replaceChildren();
    byId('diversion').replaceChildren();
    for (const id of ['cost-swings','market-targets','goal-sales']) byId(id).replaceChildren();
    verdict.textContent = '請依各欄位的有效範圍輸入整數，再查看試算結果。';
    return;
  }
  const m = model(input);
  const values = [
    ['門市月營收', money(m.store)],
    ['線上月淨營收', money(input.online)],
    ['穩態月總營收', money(m.sales)],
    ['月商品毛利', money(m.grossProfit)],
    ['月耗材費', money(m.supplyCost)],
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
  renderMonthly(input, m);
  renderSensitivity(input, m);
  renderCash(m);
  renderFirstYearRevenue(input, m);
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
const largeFacade = byId('large-facade');
let currentLarge = large;
for (const image of document.querySelectorAll('#design figure img, #design figure .design-facade')) {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', '放大' + (image.alt || image.getAttribute('aria-label')));
  image.before(button);
  button.append(image);
  button.addEventListener('click', () => {
    const facade = image.matches('.design-facade');
    large.hidden = facade;
    largeFacade.hidden = !facade;
    currentLarge = facade ? largeFacade : large;
    if (!facade) { large.src = image.src; large.alt = image.alt; }
    currentLarge.classList.remove('full');
    zoom.setAttribute('aria-pressed', 'false');
    zoom.textContent = '查看原尺寸';
    viewer.showModal();
  });
}
zoom.addEventListener('click', () => {
  const full = currentLarge.classList.toggle('full');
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
