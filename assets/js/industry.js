/* =========================================================
   Industry page charts (Chart.js). Every number here comes from the
   sources cited under each chart on industry.html.
   ========================================================= */
(function () {
  if (typeof Chart === 'undefined') return;

  const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const INK = css('--ink') || '#111111';
  const BRASS = css('--brass') || '#8A6414';
  const MUTED = css('--muted') || '#5E5E5E';
  const GREY = '#9AA0A6';
  const GRID = 'rgba(128,128,128,.18)';

  Chart.defaults.font.family = "'Roboto', system-ui, sans-serif";
  Chart.defaults.color = MUTED;
  Chart.defaults.animation = false;
  Chart.defaults.maintainAspectRatio = false;

  const title = text => ({ display: true, text, color: INK, font: { size: 14, weight: '600' }, padding: { bottom: 12 } });
  const axis = (text, extra = {}) => ({
    title: { display: true, text, color: MUTED },
    grid: { color: GRID },
    ticks: { color: MUTED },
    ...extra,
  });
  const make = (id, config) => { const el = document.getElementById(id); if (el) new Chart(el, config); };

  // A: rare coin market size, actuals solid, forecast dashed
  make('chart-market', {
    type: 'line',
    data: {
      labels: ['2019', '2021', '2023', '2025', '2026', '2029'],
      datasets: [
        { label: 'Actual', data: [3.8, 4.4, 4.8, 5.2, null, null], borderColor: INK, backgroundColor: INK, borderWidth: 3, pointRadius: 4, tension: 0 },
        { label: 'Forecast (5.4% CAGR)', data: [null, null, null, 5.2, 5.48, 6.34], borderColor: BRASS, backgroundColor: BRASS, borderWidth: 3, borderDash: [7, 6], pointRadius: 4, tension: 0 },
      ],
    },
    options: {
      plugins: {
        title: title('Rare coin market size, 2019–2029'),
        legend: { labels: { color: INK, usePointStyle: true, pointStyle: 'line', pointStyleWidth: 30 } },
        tooltip: { callbacks: { label: c => `${c.dataset.label}: $${c.parsed.y}B` } },
      },
      scales: {
        x: axis('Year', { grid: { display: false } }),
        y: axis('Market size (USD billions)', { min: 3, ticks: { color: MUTED, callback: v => '$' + v + 'B' } }),
      },
    },
  });

  // B: record price for a single coin
  make('chart-records', {
    type: 'bar',
    data: {
      labels: ['1999', '2002', '2013', '2021'],
      datasets: [{ data: [4.14, 7.59, 10.02, 18.87], backgroundColor: [GREY, GREY, GREY, BRASS], borderRadius: 2 }],
    },
    options: {
      plugins: {
        title: title('Auction record for one coin (USD millions)'),
        legend: { display: false },
        tooltip: { callbacks: {
          title: c => ['1999: 1804 Draped Bust dollar PR68', '2002: 1933 Double Eagle', '2013: 1794 Flowing Hair dollar SP66', '2021: 1933 Double Eagle (Sotheby\'s)'][c[0].dataIndex],
          label: c => `$${c.parsed.y}M`,
        } },
      },
      scales: {
        x: axis('Year of record sale', { grid: { display: false } }),
        y: axis('Sale price (USD millions)', { beginAtZero: true, ticks: { color: MUTED, callback: v => '$' + v + 'M' } }),
      },
    },
  });

  // C: other multi-million-dollar coins
  make('chart-sales', {
    type: 'bar',
    data: {
      labels: ['1933 Double Eagle (2021)', '1794 Flowing Hair $1, private (2022)', '1787 Brasher Doubloon (2021)', '1804 dollar (2021)', '1794 Flowing Hair MS66+ (2021)'],
      datasets: [{ data: [18.9, 12, 9.36, 7.68, 6.6], backgroundColor: [BRASS, INK, INK, INK, INK], borderRadius: 2 }],
    },
    options: {
      indexAxis: 'y',
      plugins: {
        title: title('Multi-million-dollar coin sales (USD millions)'),
        legend: { display: false },
        tooltip: { callbacks: { label: c => `$${c.parsed.x}M` } },
      },
      scales: {
        x: axis('Sale price (USD millions)', { beginAtZero: true, ticks: { color: MUTED, callback: v => '$' + v + 'M' } }),
        y: { ticks: { color: INK, font: { size: 11 } }, grid: { display: false } },
      },
    },
  });

  // Customer 1: reader age shift
  make('chart-age', {
    type: 'bar',
    data: { labels: ['Late 1970s', 'Today'], datasets: [{ data: [50, 63.2], backgroundColor: [GREY, INK], borderRadius: 2 }] },
    options: {
      plugins: { title: title('Average Numismatic News reader age'), legend: { display: false }, tooltip: { callbacks: { label: c => `${c.parsed.y} years${c.dataIndex === 0 ? ' (about)' : ''}` } } },
      scales: {
        x: axis('Period', { grid: { display: false } }),
        y: axis('Average age (years)', { beginAtZero: true, max: 70 }),
      },
    },
  });

  // Customer 2: Royal Mint findings
  make('chart-genz', {
    type: 'bar',
    data: {
      labels: ['Invest part of income', 'Considering precious metals', 'Use trending online topics', 'Use social media'],
      datasets: [{ data: [80, 68, 42, 38], backgroundColor: [INK, BRASS, INK, INK], borderRadius: 2 }],
    },
    options: {
      plugins: { title: title('Young investors (Royal Mint, 2022)'), legend: { display: false }, tooltip: { callbacks: { label: c => c.parsed.y + '%' } } },
      scales: {
        x: { ticks: { color: INK, font: { size: 10 }, maxRotation: 0, autoSkip: false, callback: function (v) { return this.getLabelForValue(v).split(' ').reduce((a, w) => { const l = a[a.length - 1]; if (l && (l + ' ' + w).length <= 14) a[a.length - 1] = l + ' ' + w; else a.push(w); return a; }, []); } }, grid: { display: false }, title: { display: true, text: 'Finding', color: MUTED } },
        y: axis('Share of respondents (%)', { beginAtZero: true, max: 100, ticks: { color: MUTED, callback: v => v + '%' } }),
      },
    },
  });

  // ---------- my survey (n = 39) ----------
  const N = 39;
  const pct = v => Math.round(v / N * 100) + '%';

  // S1: worries, sorted
  make('chart-s1', {
    type: 'bar',
    data: {
      labels: ['Getting a fake coin', 'High fees or shipping costs', 'Overpaying for a coin', 'Nothing worries me', 'Lost/damaged in shipping'],
      datasets: [{ data: [13, 11, 8, 6, 1], backgroundColor: [BRASS, BRASS, INK, GREY, GREY], borderRadius: 2 }],
    },
    options: {
      indexAxis: 'y',
      plugins: { title: title('Biggest worry buying coins online'), legend: { display: false }, tooltip: { callbacks: { label: c => `${c.parsed.x} people (${pct(c.parsed.x)})` } } },
      scales: {
        x: axis('Respondents (count)', { beginAtZero: true, max: 15, ticks: { color: MUTED, stepSize: 5 } }),
        y: { ticks: { color: INK, font: { size: 11 } }, grid: { display: false } },
      },
    },
  });

  // S2: trust rating histogram
  make('chart-s2', {
    type: 'bar',
    data: {
      labels: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'],
      datasets: [{ data: [2, 3, 2, 1, 2, 4, 5, 10, 6, 4], backgroundColor: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'].map(r => (+r >= 7 ? BRASS : GREY)), borderRadius: 2 }],
    },
    options: {
      plugins: { title: title('Trust boost from weight + close-up photos'), legend: { display: false }, tooltip: { callbacks: { title: c => `Rating ${c[0].label} / 10`, label: c => `${c.parsed.y} people` } } },
      scales: {
        x: axis('Rating (1 = no change, 10 = much more trust)', { grid: { display: false } }),
        y: axis('Respondents (count)', { beginAtZero: true, ticks: { color: MUTED, stepSize: 2 } }),
      },
    },
  });

  const donut = (id, heading, labels, data, colors) => make(id, {
    type: 'doughnut',
    data: { labels, datasets: [{ data, backgroundColor: colors, borderColor: css('--bg') || '#fff', borderWidth: 2 }] },
    options: {
      cutout: '58%',
      plugins: {
        title: title(heading),
        legend: { position: 'bottom', labels: { color: INK, boxWidth: 12, generateLabels: chart => chart.data.labels.map((l, i) => ({ text: `${l}: ${data[i]} (${pct(data[i])})`, fillStyle: colors[i], strokeStyle: colors[i], index: i, fontColor: INK })) } },
        tooltip: { callbacks: { label: c => `${c.label}: ${c.parsed} people (${pct(c.parsed)})` } },
      },
    },
  });

  // S3: who is the business for
  donut('chart-s3', 'Who is this business mainly for? (count)',
    ['New or younger collectors', 'Experienced collectors', 'Investing in gold and silver', 'Not sure'],
    [11, 11, 10, 7], [BRASS, INK, '#C8A35A', GREY]);

  // S4: most spent on one coin
  make('chart-s4', {
    type: 'bar',
    data: {
      labels: ["I don't buy coins", 'Under $20', '$20–$99', '$100–$299', '$300 or more'],
      datasets: [{ data: [18, 8, 2, 5, 6], backgroundColor: [GREY, INK, INK, BRASS, BRASS], borderRadius: 2 }],
    },
    options: {
      plugins: { title: title('Most you would spend on one coin'), legend: { display: false }, tooltip: { callbacks: { label: c => `${c.parsed.y} people (${pct(c.parsed.y)})` } } },
      scales: {
        x: axis('Amount (USD)', { grid: { display: false }, ticks: { color: INK, font: { size: 11 } } }),
        y: axis('Respondents (count)', { beginAtZero: true, ticks: { color: MUTED, stepSize: 5 } }),
      },
    },
  });

  // S5: order this week
  donut('chart-s5', 'Would you order this week? (count)', ['Yes', 'Maybe', 'No'], [8, 11, 20], [BRASS, '#C8A35A', GREY]);
})();
