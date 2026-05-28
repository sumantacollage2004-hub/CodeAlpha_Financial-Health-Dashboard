/* ================================================================
   FinPulse — SME Financial Dashboard
   app.js — Charts, Data, Interactivity
   ================================================================ */

'use strict';

// ── CHART.JS GLOBAL DEFAULTS ──────────────────────────────────
Chart.defaults.color = '#8894b0';
Chart.defaults.borderColor = 'rgba(255,255,255,0.06)';
Chart.defaults.font.family = "'Outfit', sans-serif";
Chart.defaults.plugins.legend.display = false;
Chart.defaults.plugins.tooltip.backgroundColor = '#1a2035';
Chart.defaults.plugins.tooltip.borderColor = 'rgba(255,255,255,0.1)';
Chart.defaults.plugins.tooltip.borderWidth = 1;
Chart.defaults.plugins.tooltip.titleColor = '#e8ecf4';
Chart.defaults.plugins.tooltip.bodyColor = '#8894b0';
Chart.defaults.plugins.tooltip.padding = 10;
Chart.defaults.plugins.tooltip.cornerRadius = 8;

// ── COLOR PALETTE ─────────────────────────────────────────────
const C = {
  blue:   '#4f8ef7',
  green:  '#22c55e',
  amber:  '#f59e0b',
  red:    '#ef4444',
  purple: '#a78bfa',
  teal:   '#2dd4bf',
  pink:   '#f472b6',
  orange: '#fb923c',
  // with alpha
  blueA:  'rgba(79,142,247,0.15)',
  greenA: 'rgba(34,197,94,0.15)',
  amberA: 'rgba(245,158,11,0.15)',
  redA:   'rgba(239,68,68,0.15)',
};

const MONTHS = ['Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec','Jan','Feb','Mar'];

// ── DATA ──────────────────────────────────────────────────────
const DATA = {
  revenue: [34.2, 36.8, 38.1, 39.4, 41.2, 40.8, 43.1, 44.6, 42.9, 46.3, 47.8, 48.6],
  profit:  [6.2,  7.1,  7.8,  7.4,  8.2,  7.9,  8.8,  9.1,  8.4,  9.6, 10.2,  9.4],
  opex:    [22.4, 23.1, 23.9, 25.1, 26.2, 25.8, 27.3, 28.1, 27.6, 29.4, 30.1, 31.2],
  cash:    [8.2,  9.4, 10.1,  9.8, 11.2, 10.6, 11.8, 12.4, 11.9, 13.1, 12.4, 12.8],
  margin:  [18.1,19.3,20.5,18.8,19.9,19.4,20.4,20.4,19.6,20.7,21.3,19.3],
  grossM:  [35.2,36.4,37.8,36.1,37.9,37.4,38.6,38.3,37.7,39.1,39.8,38.4],

  // Revenue split
  revProduct: [20.1,21.4,22.6,23.2,24.1,23.8,25.4,26.2,25.1,27.3,28.1,28.8],
  revService: [10.2,11.1,11.4,12.0,12.8,12.5,13.2,13.6,13.2,14.1,14.7,15.1],
  revLicense: [3.9, 4.3, 4.1, 4.2, 4.3, 4.5, 4.5, 4.8, 4.6, 4.9, 5.0, 4.7],

  // Cash flow
  cfOp: [10.2,11.4,12.1,11.8,13.2,12.9,13.8,14.4,13.8,15.1,14.8,14.2],
  cfInv:[-5.8,-6.2,-7.1,-6.8,-8.2,-7.9,-8.5,-9.1,-8.4,-9.6,-8.8,-8.6],
  cfFin: [2.1, 1.8, 2.4, 2.1, 2.8, 2.5, 3.1, 2.9, 2.6, 3.4, 3.2, 3.1],

  // Balance trend
  bsYears: ['FY22','FY23','FY24'],
  bsAssets:[62.4, 74.8, 89.0],
  bsLiab:  [35.6, 41.3, 43.5],
  bsEquity:[26.8, 33.5, 45.5],

  // Expense donut
  expenseLabels:['Payroll','Marketing','Operations','Rent','R&D','Admin'],
  expenseData:  [38, 18, 16, 10, 11, 7],
  expenseColors:[C.blue, C.amber, C.green, C.purple, C.teal, C.pink],

  // Forecast months
  forecastMonths:["Apr'25","May'25","Jun'25","Jul'25","Aug'25","Sep'25","Oct'25","Nov'25","Dec'25","Jan'26","Feb'26","Mar'26"],
};

// ── SPARKLINE FACTORY ─────────────────────────────────────────
function makeSparkline(id, values, color) {
  const ctx = document.getElementById(id);
  if (!ctx) return;
  const grad = ctx.getContext('2d');
  const g = grad.createLinearGradient(0, 0, 0, 36);
  g.addColorStop(0, color + '55');
  g.addColorStop(1, color + '00');
  new Chart(ctx, {
    type: 'line',
    data: {
      labels: values.map((_,i) => i),
      datasets: [{
        data: values,
        borderColor: color,
        borderWidth: 1.5,
        fill: true,
        backgroundColor: g,
        tension: 0.4,
        pointRadius: 0,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 1200 },
      plugins: { tooltip: { enabled: false }, legend: { display: false } },
      scales: { x: { display: false }, y: { display: false } },
    }
  });
}

// ── GRADIENT HELPER ───────────────────────────────────────────
function linearGradient(ctx, color, alpha1=0.25, alpha2=0.0) {
  const g = ctx.createLinearGradient(0, 0, 0, 300);
  g.addColorStop(0, color + Math.round(alpha1*255).toString(16).padStart(2,'0'));
  g.addColorStop(1, color + Math.round(alpha2*255).toString(16).padStart(2,'0'));
  return g;
}

// ── CHART INSTANCES ───────────────────────────────────────────
const charts = {};

function initOverviewCharts() {
  // --- Sparklines ---
  makeSparkline('spark1', DATA.revenue.slice(-8), C.blue);
  makeSparkline('spark2', DATA.profit.slice(-8),  C.green);
  makeSparkline('spark3', DATA.opex.slice(-8),    C.amber);
  makeSparkline('spark4', DATA.cash.slice(-8),    C.teal);
  makeSparkline('spark5', DATA.grossM.slice(-8),  C.purple);
  makeSparkline('spark6', [1.6,1.7,1.8,1.9,2.0,2.1,2.2,2.3], C.blue);

  // --- Revenue vs Profit trend ---
  const rCtx = document.getElementById('revenueTrendChart');
  const rGrad = linearGradient(rCtx.getContext('2d'), '#4f8ef7');
  charts.revTrend = new Chart(rCtx, {
    type: 'bar',
    data: {
      labels: MONTHS,
      datasets: [
        {
          label: 'Revenue',
          data: DATA.revenue,
          backgroundColor: C.blueA,
          borderColor: C.blue,
          borderWidth: 1.5,
          borderRadius: 4,
          type: 'bar',
          yAxisID: 'y',
        },
        {
          label: 'Net Profit',
          data: DATA.profit,
          borderColor: C.green,
          borderWidth: 2,
          fill: false,
          tension: 0.4,
          type: 'line',
          pointRadius: 3,
          pointBackgroundColor: C.green,
          yAxisID: 'y',
        },
        {
          label: 'Gross Margin%',
          data: DATA.grossM,
          borderColor: C.purple,
          borderWidth: 1.5,
          fill: false,
          tension: 0.4,
          type: 'line',
          pointRadius: 0,
          yAxisID: 'y2',
          borderDash: [5,3],
        }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      animation: { duration: 1000, easing: 'easeOutQuart' },
      plugins: {
        legend: { display: false },
        tooltip: { mode: 'index', intersect: false }
      },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.04)' } },
        y: {
          grid: { color: 'rgba(255,255,255,0.04)' },
          ticks: { callback: v => '₹' + v + 'L' }
        },
        y2: {
          position: 'right',
          grid: { display: false },
          ticks: { callback: v => v + '%' }
        }
      }
    }
  });
  buildCustomLegend('revLegend', [
    {color:C.blue, label:'Revenue'},
    {color:C.green, label:'Net Profit'},
    {color:C.purple, label:'Gross Margin%', dashed:true},
  ]);

  // --- Expense Donut ---
  const eCtx = document.getElementById('expenseDonut');
  charts.expenseDonut = new Chart(eCtx, {
    type: 'doughnut',
    data: {
      labels: DATA.expenseLabels,
      datasets: [{
        data: DATA.expenseData,
        backgroundColor: DATA.expenseColors.map(c => c + 'cc'),
        borderColor: DATA.expenseColors,
        borderWidth: 1.5,
        hoverOffset: 8,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      cutout: '65%',
      animation: { animateRotate: true, duration: 1200 },
      plugins: {
        tooltip: {
          callbacks: {
            label: ctx => ` ${ctx.label}: ${ctx.parsed}%`
          }
        }
      }
    }
  });
  buildDonutLegend();

  // --- Cash Waterfall ---
  const wCtx = document.getElementById('cashWaterfall');
  charts.cashWaterfall = new Chart(wCtx, {
    type: 'bar',
    data: {
      labels: MONTHS,
      datasets: [
        {
          label: 'Operating',
          data: DATA.cfOp.slice(0,6),
          backgroundColor: C.green + 'aa',
          borderColor: C.green,
          borderWidth: 1,
          borderRadius: 4,
        },
        {
          label: 'Investing',
          data: DATA.cfInv.slice(0,6),
          backgroundColor: C.red + 'aa',
          borderColor: C.red,
          borderWidth: 1,
          borderRadius: 4,
        },
        {
          label: 'Financing',
          data: DATA.cfFin.slice(0,6),
          backgroundColor: C.blue + 'aa',
          borderColor: C.blue,
          borderWidth: 1,
          borderRadius: 4,
        }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      animation: { duration: 900 },
      scales: {
        x: { stacked: true, grid: { color: 'rgba(255,255,255,0.04)' } },
        y: { stacked: true, grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { callback: v => '₹'+v+'L' } }
      },
      plugins: { tooltip: { mode: 'index', intersect: false } }
    }
  });

  // --- Working Capital ---
  const wcCtx = document.getElementById('workingCapital');
  charts.workingCapital = new Chart(wcCtx, {
    type: 'line',
    data: {
      labels: MONTHS,
      datasets: [
        { label:'DSO', data:[42,40,39,38,37,38,36,35,37,36,35,38], borderColor:C.blue,   borderWidth:2, tension:0.4, pointRadius:3, fill:false },
        { label:'DPO', data:[28,29,30,28,31,30,32,31,30,29,31,32], borderColor:C.amber,  borderWidth:2, tension:0.4, pointRadius:3, fill:false },
        { label:'DIO', data:[35,34,36,37,35,36,34,33,35,34,33,34], borderColor:C.purple, borderWidth:2, tension:0.4, pointRadius:3, fill:false },
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      animation: { duration: 900 },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.04)' } },
        y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { callback: v => v+'d' } }
      },
      plugins: { tooltip: { mode: 'index', intersect: false } }
    }
  });

  // --- Ratio Radar ---
  const rrCtx = document.getElementById('ratioRadar');
  charts.ratioRadar = new Chart(rrCtx, {
    type: 'radar',
    data: {
      labels: ['ROE','ROA','EBITDA','Liquidity','Asset Turn','Margin'],
      datasets: [
        {
          label: 'Company',
          data: [83, 88, 97, 90, 79, 77],
          borderColor: C.blue,
          backgroundColor: C.blueA,
          borderWidth: 2,
          pointBackgroundColor: C.blue,
          pointRadius: 3,
        },
        {
          label: 'Industry',
          data: [72, 67, 80, 60, 70, 65],
          borderColor: C.amber + '88',
          backgroundColor: C.amberA,
          borderWidth: 1.5,
          borderDash: [4,3],
          pointBackgroundColor: C.amber,
          pointRadius: 2,
        }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      animation: { duration: 1100 },
      scales: {
        r: {
          beginAtZero: true, max: 100,
          grid: { color: 'rgba(255,255,255,0.06)' },
          angleLines: { color: 'rgba(255,255,255,0.06)' },
          pointLabels: { color: '#8894b0', font: { size: 11 } },
          ticks: { display: false }
        }
      }
    }
  });
}

function initIncomeCharts() {
  // Revenue Stack
  const rsCtx = document.getElementById('revenueStackChart');
  charts.revStack = new Chart(rsCtx, {
    type: 'bar',
    data: {
      labels: MONTHS,
      datasets: [
        { label:'Products', data: DATA.revProduct, backgroundColor: C.blue+'bb', borderRadius:4 },
        { label:'Services', data: DATA.revService, backgroundColor: C.green+'bb', borderRadius:4 },
        { label:'Licensing',data: DATA.revLicense, backgroundColor: C.purple+'bb', borderRadius:4 },
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      scales: {
        x: { stacked: true, grid: { color: 'rgba(255,255,255,0.04)' } },
        y: { stacked: true, grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { callback: v => '₹'+v+'L' } }
      },
      plugins: { tooltip: { mode: 'index' } }
    }
  });

  // Margin trend
  const mtCtx = document.getElementById('marginTrendChart');
  const g1 = linearGradient(mtCtx.getContext('2d'), '#4f8ef7', 0.2);
  const g2 = linearGradient(mtCtx.getContext('2d'), '#22c55e', 0.15);
  charts.marginTrend = new Chart(mtCtx, {
    type: 'line',
    data: {
      labels: ['Q1','Q2','Q3','Q4'],
      datasets: [
        { label:'Gross Margin', data:[36.5,37.1,38.4,39.1], borderColor:C.blue,  fill:true, backgroundColor:g1, borderWidth:2, tension:0.4, pointRadius:5, pointBackgroundColor:C.blue },
        { label:'Net Margin',   data:[18.9,19.4,20.3,20.7], borderColor:C.green, fill:true, backgroundColor:g2, borderWidth:2, tension:0.4, pointRadius:5, pointBackgroundColor:C.green },
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.04)' } },
        y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { callback: v => v+'%' } }
      },
      plugins: { tooltip: { mode: 'index' } }
    }
  });

  buildPLTable();
}

function initBalanceCharts() {
  // Assets donut
  const aCtx = document.getElementById('assetsChart');
  charts.assets = new Chart(aCtx, {
    type: 'doughnut',
    data: {
      labels:['Cash','Receivables','Inventory','Prepaid','PP&E','Intangibles','Investments'],
      datasets:[{ data:[12.8,18.4,9.1,2.3,28.5,6.2,11.7],
        backgroundColor:[C.green,C.blue,C.amber,C.teal,C.purple,C.pink,C.orange].map(c=>c+'cc'),
        borderWidth:1.5 }]
    },
    options:{
      responsive:true, maintainAspectRatio:false, cutout:'60%',
      plugins:{ tooltip:{ callbacks:{ label:c=>` ${c.label}: ₹${c.parsed}L` }}}
    }
  });

  // Liabilities donut
  const lCtx = document.getElementById('liabChart');
  charts.liab = new Chart(lCtx, {
    type: 'doughnut',
    data: {
      labels:['A/P','Short-term Loans','Accruals','LT Debt','Deferred Tax','Share Cap','Retained'],
      datasets:[{ data:[8.7,5.2,4.1,22.4,3.1,20.0,25.5],
        backgroundColor:[C.red,C.amber,C.pink,C.orange,C.purple,C.blue,C.green].map(c=>c+'cc'),
        borderWidth:1.5 }]
    },
    options:{
      responsive:true, maintainAspectRatio:false, cutout:'60%',
      plugins:{ tooltip:{ callbacks:{ label:c=>` ${c.label}: ₹${c.parsed}L` }}}
    }
  });

  // BS Trend
  const btCtx = document.getElementById('bsTrendChart');
  charts.bsTrend = new Chart(btCtx, {
    type: 'bar',
    data: {
      labels: DATA.bsYears,
      datasets: [
        { label:'Assets',   data: DATA.bsAssets, backgroundColor: C.blue+'aa', borderRadius:6 },
        { label:'Liabilities', data: DATA.bsLiab, backgroundColor: C.red+'aa', borderRadius:6 },
        { label:'Equity',   data: DATA.bsEquity, backgroundColor: C.green+'aa', borderRadius:6 },
      ]
    },
    options: {
      responsive:true, maintainAspectRatio:false,
      scales:{
        x:{ grid:{ color:'rgba(255,255,255,0.04)' } },
        y:{ grid:{ color:'rgba(255,255,255,0.04)' }, ticks:{ callback:v=>'₹'+v+'L' } }
      }
    }
  });
}

function initCashFlowCharts() {
  // Monthly CF
  const mCtx = document.getElementById('monthlyCfChart');
  charts.monthlyCf = new Chart(mCtx, {
    type: 'bar',
    data: {
      labels: MONTHS,
      datasets: [
        { label:'Operating', data:DATA.cfOp, backgroundColor:C.green+'99', borderRadius:4 },
        { label:'Investing',  data:DATA.cfInv, backgroundColor:C.red+'99', borderRadius:4 },
        { label:'Financing',  data:DATA.cfFin, backgroundColor:C.blue+'99', borderRadius:4 },
        {
          label:'Net CF',
          data: DATA.cfOp.map((v,i) => +(v + DATA.cfInv[i] + DATA.cfFin[i]).toFixed(1)),
          type:'line',
          borderColor:C.amber, borderWidth:2.5, fill:false, tension:0.4, pointRadius:4, pointBackgroundColor:C.amber
        }
      ]
    },
    options:{
      responsive:true, maintainAspectRatio:false,
      scales:{
        x:{ grid:{ color:'rgba(255,255,255,0.04)' } },
        y:{ grid:{ color:'rgba(255,255,255,0.04)' }, ticks:{ callback:v=>'₹'+v+'L' } }
      },
      plugins:{ tooltip:{ mode:'index', intersect:false } }
    }
  });

  // Cash Runway
  let cumulative = [];
  let running = 8.2;
  DATA.cfOp.forEach((v,i) => {
    running += v + DATA.cfInv[i] + DATA.cfFin[i];
    cumulative.push(+running.toFixed(1));
  });
  const crCtx = document.getElementById('cashRunwayChart');
  const crGrad = linearGradient(crCtx.getContext('2d'), '#4f8ef7', 0.3);
  charts.cashRunway = new Chart(crCtx, {
    type:'line',
    data:{
      labels: MONTHS,
      datasets:[{
        label:'Cash Position',
        data: cumulative,
        borderColor:C.blue, borderWidth:2.5,
        fill:true, backgroundColor:crGrad,
        tension:0.4, pointRadius:4, pointBackgroundColor:C.blue
      }]
    },
    options:{
      responsive:true, maintainAspectRatio:false,
      scales:{
        x:{ grid:{ color:'rgba(255,255,255,0.04)' } },
        y:{ grid:{ color:'rgba(255,255,255,0.04)' }, ticks:{ callback:v=>'₹'+v+'L' } }
      }
    }
  });
}

// ── FORECAST ─────────────────────────────────────────────────
let currentScenario = 'base';
const SCENARIOS = {
  base: { mult:1.0,  info:'Moderate growth, stable margins assumed' },
  bull: { mult:1.20, info:'Aggressive 20% upside — new market entry, strong demand' },
  bear: { mult:0.85, info:'Conservative view — macro headwinds, market slowdown' },
};

function buildForecastData(scenario='base') {
  const mult = SCENARIOS[scenario].mult;
  const base = 50.0;
  return DATA.forecastMonths.map((_,i) => +(base * mult * (1 + i*0.014)).toFixed(1));
}

function initForecastCharts() {
  const fCtx = document.getElementById('forecastChart');
  const actuals = [...DATA.revenue.slice(-3), null, null, null, null, null, null, null, null, null, null, null];
  const projected = buildForecastData('base');
  const upper = projected.map(v => +(v*1.08).toFixed(1));
  const lower = projected.map(v => +(v*0.93).toFixed(1));

  charts.forecast = new Chart(fCtx, {
    type:'line',
    data:{
      labels:[...MONTHS.slice(9), ...DATA.forecastMonths],
      datasets:[
        {
          label:'Actuals',
          data:[...DATA.revenue.slice(9), ...new Array(12).fill(null)],
          borderColor:C.blue, borderWidth:2.5,
          pointRadius:4, pointBackgroundColor:C.blue,
          fill:false, tension:0.3
        },
        {
          label:'Projected',
          data:[...new Array(3).fill(null), ...projected],
          borderColor:C.green, borderWidth:2, borderDash:[6,3],
          pointRadius:3, pointBackgroundColor:C.green,
          fill:false, tension:0.4
        },
        {
          label:'Upper Band',
          data:[...new Array(3).fill(null), ...upper],
          borderColor:'transparent',
          backgroundColor:'rgba(34,197,94,0.08)',
          fill:'+1', tension:0.4, pointRadius:0
        },
        {
          label:'Lower Band',
          data:[...new Array(3).fill(null), ...lower],
          borderColor:'transparent',
          backgroundColor:'rgba(34,197,94,0.08)',
          fill:false, tension:0.4, pointRadius:0
        },
      ]
    },
    options:{
      responsive:true, maintainAspectRatio:false,
      scales:{
        x:{ grid:{ color:'rgba(255,255,255,0.04)' } },
        y:{ grid:{ color:'rgba(255,255,255,0.04)' }, ticks:{ callback:v=>'₹'+v+'L' } }
      },
      plugins:{ tooltip:{ mode:'index', intersect:false } }
    }
  });

  // Budget vs Actual
  const bCtx = document.getElementById('budgetChart');
  charts.budget = new Chart(bCtx, {
    type:'bar',
    data:{
      labels:['Revenue','Gross Profit','EBITDA','Net Profit'],
      datasets:[
        { label:'Budget', data:[186,72,45,38], backgroundColor:C.blueA, borderColor:C.blue, borderWidth:1.5, borderRadius:4 },
        { label:'Actual', data:[201,77,47,42], backgroundColor:C.greenA, borderColor:C.green, borderWidth:1.5, borderRadius:4 },
      ]
    },
    options:{
      responsive:true, maintainAspectRatio:false,
      scales:{
        x:{ grid:{ color:'rgba(255,255,255,0.04)' } },
        y:{ grid:{ color:'rgba(255,255,255,0.04)' }, ticks:{ callback:v=>'₹'+v+'L' } }
      },
      plugins:{ tooltip:{ mode:'index' } }
    }
  });

  buildForecastTable('base');
  initSliders();
}

function updateForecast(scenario) {
  if (!charts.forecast) return;
  const projected = buildForecastData(scenario);
  const upper = projected.map(v => +(v*1.08).toFixed(1));
  const lower = projected.map(v => +(v*0.93).toFixed(1));
  charts.forecast.data.datasets[1].data = [...new Array(3).fill(null), ...projected];
  charts.forecast.data.datasets[2].data = [...new Array(3).fill(null), ...upper];
  charts.forecast.data.datasets[3].data = [...new Array(3).fill(null), ...lower];
  const color = scenario === 'bull' ? C.green : scenario === 'bear' ? C.red : C.green;
  charts.forecast.data.datasets[1].borderColor = color;
  charts.forecast.update('active');
  buildForecastTable(scenario);
  document.getElementById('scenario-info').textContent = SCENARIOS[scenario].info;
}

function initKPICharts() {
  // Benchmark bar
  const kbCtx = document.getElementById('kpiBenchChart');
  charts.kpiBench = new Chart(kbCtx, {
    type:'bar',
    data:{
      labels:['ROE (%)','ROA (%)','EBITDA Margin (%)','Current Ratio (x)','Inv Turnover (x)','DSO (days)'],
      datasets:[
        { label:'Company',   data:[20.7,10.6,24.3,2.3,5.3,38], backgroundColor:C.blue+'bb', borderRadius:4 },
        { label:'Industry',  data:[18.0, 8.0,20.0,1.8,4.0,45], backgroundColor:C.amber+'88', borderRadius:4, borderDash:[4,3] },
        { label:'Target',    data:[25.0,12.0,25.0,2.5,6.0,30], backgroundColor:C.green+'44', borderColor:C.green, borderWidth:1.5, borderRadius:4 },
      ]
    },
    options:{
      responsive:true, maintainAspectRatio:false,
      scales:{
        x:{ grid:{ color:'rgba(255,255,255,0.04)' } },
        y:{ grid:{ color:'rgba(255,255,255,0.04)' } }
      },
      plugins:{ tooltip:{ mode:'index' } }
    }
  });

  // Health Radar
  const hrCtx = document.getElementById('healthRadar');
  charts.healthRadar = new Chart(hrCtx, {
    type:'radar',
    data:{
      labels:['Profitability','Liquidity','Solvency','Efficiency','Growth','Stability'],
      datasets:[{
        label:'Financial Health',
        data:[78,90,68,72,85,80],
        borderColor:C.blue,
        backgroundColor:C.blueA,
        borderWidth:2,
        pointBackgroundColor:C.blue,
        pointRadius:4,
      }]
    },
    options:{
      responsive:true, maintainAspectRatio:false,
      scales:{
        r:{
          beginAtZero:true, max:100,
          grid:{ color:'rgba(255,255,255,0.06)' },
          angleLines:{ color:'rgba(255,255,255,0.06)' },
          pointLabels:{ color:'#8894b0', font:{ size:11 } },
          ticks:{ display:false }
        }
      }
    }
  });
}

// ── TABLES ───────────────────────────────────────────────────
function buildPLTable() {
  const tbody = document.getElementById('plTableBody');
  if (!tbody) return;

  const rows = [
    { label:'REVENUE', section:true },
    { label:'Product Sales', values: DATA.revProduct },
    { label:'Service Revenue', values: DATA.revService },
    { label:'Licensing Income', values: DATA.revLicense },
    { label:'Total Revenue', values: DATA.revenue, subtotal:true },
    { label:'COST OF GOODS SOLD', section:true },
    { label:'Direct Materials', values: DATA.revenue.map(v=>+(v*0.32).toFixed(1)) },
    { label:'Direct Labour', values:  DATA.revenue.map(v=>+(v*0.18).toFixed(1)) },
    { label:'Total COGS', values: DATA.revenue.map(v=>+(v*0.50).toFixed(1)), subtotal:true },
    { label:'GROSS PROFIT', values: DATA.revenue.map(v=>+(v*0.50).toFixed(1)), total:true },
    { label:'OPERATING EXPENSES', section:true },
    { label:'Payroll', values: DATA.opex.map(v=>+(v*0.38).toFixed(1)) },
    { label:'Marketing', values: DATA.opex.map(v=>+(v*0.18).toFixed(1)) },
    { label:'Operations', values: DATA.opex.map(v=>+(v*0.16).toFixed(1)) },
    { label:'Rent & Utilities', values: DATA.opex.map(v=>+(v*0.10).toFixed(1)) },
    { label:'Total Operating Expenses', values: DATA.opex, subtotal:true },
    { label:'NET PROFIT', values: DATA.profit, total:true },
  ];

  tbody.innerHTML = rows.map(row => {
    if (row.section) return `<tr class="row-section"><td>${row.label}</td>${'<td></td>'.repeat(13)}</tr>`;
    const total = row.values.reduce((a,b)=>a+b,0).toFixed(1);
    const cells = row.values.map(v=>`<td>₹${v}L</td>`).join('');
    const cls = row.total ? 'row-total' : row.subtotal ? 'row-subtotal' : '';
    return `<tr class="${cls}"><td>${row.label}</td>${cells}<td class="total-col">₹${total}L</td></tr>`;
  }).join('');
}

function buildForecastTable(scenario) {
  const tbody = document.getElementById('forecastTableBody');
  if (!tbody) return;
  const mult = SCENARIOS[scenario].mult;
  const baseRevs = DATA.forecastMonths.map((_,i) => +(50 * mult * (1 + i*0.014)).toFixed(1));
  const grossP   = baseRevs.map(v => +(v * 0.40).toFixed(1));
  const opexF    = baseRevs.map(v => +(v * 0.30).toFixed(1));
  const ebitda   = baseRevs.map(v => +(v * 0.24).toFixed(1));
  const netP     = baseRevs.map(v => +(v * 0.18).toFixed(1));

  const tableRows = [
    { label:'Revenue', vals:baseRevs, cls:'row-total' },
    { label:'Gross Profit', vals:grossP },
    { label:'EBITDA', vals:ebitda },
    { label:'Net Profit', vals:netP, cls:'row-subtotal' },
  ];

  tbody.innerHTML = tableRows.map(({label,vals,cls=''}) => {
    const total = vals.reduce((a,b)=>a+b,0).toFixed(1);
    return `<tr class="${cls}">
      <td>${label}</td>
      ${vals.map(v=>`<td>₹${v}L</td>`).join('')}
      <td class="total-col">₹${total}L</td>
    </tr>`;
  }).join('');
}

function initSliders() {
  ['growth','margin','opex','tax'].forEach(id => {
    const slider = document.getElementById(`${id}Slider`);
    const val    = document.getElementById(`${id}Val`);
    if (!slider || !val) return;
    slider.addEventListener('input', () => {
      val.textContent = slider.value + '%';
    });
  });
}

// ── LEGEND HELPERS ────────────────────────────────────────────
function buildCustomLegend(containerId, items) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = items.map(({color, label, dashed}) => `
    <div class="chart-legend-item">
      <div class="legend-line" style="background:${color}; ${dashed ? 'background: repeating-linear-gradient(90deg,'+color+' 0,'+color+' 5px,transparent 5px,transparent 9px)' : ''}"></div>
      ${label}
    </div>
  `).join('');
}

function buildDonutLegend() {
  const el = document.getElementById('donutLegend');
  if (!el) return;
  el.innerHTML = DATA.expenseLabels.map((l,i) => `
    <div class="legend-item">
      <span class="legend-label"><span class="legend-dot" style="background:${DATA.expenseColors[i]}"></span>${l}</span>
      <span class="legend-val">${DATA.expenseData[i]}%</span>
    </div>
  `).join('');
}

// ── COUNTER ANIMATION ─────────────────────────────────────────
function animateCounters() {
  document.querySelectorAll('.kpi-value[data-target]').forEach(el => {
    const target   = parseFloat(el.dataset.target);
    const isRaw    = el.dataset.raw === 'true';
    const suffix   = el.dataset.suffix || '';
    const prefix   = isRaw ? '' : '₹';
    const postfix  = isRaw ? '' : 'L';
    let start = 0, dur = 1200, startTime = null;

    function step(ts) {
      if (!startTime) startTime = ts;
      const prog = Math.min((ts - startTime) / dur, 1);
      const ease = 1 - Math.pow(1 - prog, 3);
      const val  = start + (target - start) * ease;
      el.textContent = prefix + val.toFixed(1) + postfix + suffix;
      if (prog < 1) requestAnimationFrame(step);
      else el.textContent = prefix + target + postfix + suffix;
    }
    requestAnimationFrame(step);
  });
}

// ── NAVIGATION ────────────────────────────────────────────────
const chartInitMap = {
  overview: initOverviewCharts,
  income:   initIncomeCharts,
  balance:  initBalanceCharts,
  cashflow: initCashFlowCharts,
  forecast: initForecastCharts,
  kpis:     initKPICharts,
};
const initialized = new Set();

function navigateTo(sectionId) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

  const section = document.getElementById(`section-${sectionId}`);
  const navItem = document.querySelector(`.nav-item[data-section="${sectionId}"]`);
  if (section) section.classList.add('active');
  if (navItem) navItem.classList.add('active');

  const title = navItem ? navItem.textContent.trim() : sectionId;
  document.getElementById('breadcrumb-title').textContent = title;

  if (!initialized.has(sectionId) && chartInitMap[sectionId]) {
    setTimeout(() => {
      chartInitMap[sectionId]();
      initialized.add(sectionId);
    }, 50);
  }
}

// ── INIT ──────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Update time
  const now = new Date();
  document.getElementById('update-time').textContent =
    now.toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' });

  // Initial load
  setTimeout(() => {
    document.getElementById('loadingOverlay').classList.add('hidden');
    navigateTo('overview');
    animateCounters();
  }, 900);

  // Nav
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', e => {
      e.preventDefault();
      navigateTo(item.dataset.section);
      if (window.innerWidth < 768) {
        document.getElementById('sidebar').classList.remove('open');
      }
    });
  });

  // Mobile menu toggle
  document.getElementById('menu-toggle').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
  });

  // Period buttons
  document.querySelectorAll('.period-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.period-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // Alert close
  document.getElementById('close-alert').addEventListener('click', () => {
    document.getElementById('alert-banner').classList.add('hidden');
  });

  // Scenario buttons
  document.querySelectorAll('.scenario-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.scenario-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentScenario = btn.dataset.scenario;
      updateForecast(currentScenario);
    });
  });

  // Table tabs
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // Export
  document.getElementById('export-btn').addEventListener('click', () => {
    const blob = new Blob([
      `FinPulse Export — ${new Date().toLocaleDateString()}\n\n` +
      'REVENUE SUMMARY (₹ Lakhs)\n' +
      MONTHS.map((m,i) => `${m}: ₹${DATA.revenue[i]}L`).join('\n') +
      '\n\nNET PROFIT\n' +
      MONTHS.map((m,i) => `${m}: ₹${DATA.profit[i]}L`).join('\n')
    ], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'FinPulse_Export.txt';
    a.click();
  });

  // Year selector
  document.getElementById('year-select').addEventListener('change', function() {
    // Visual feedback — in real app would reload data
    document.querySelectorAll('.kpi-value').forEach(el => {
      el.style.opacity = '0.4';
      setTimeout(() => { el.style.opacity = '1'; }, 600);
    });
  });
});