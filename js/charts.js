// =====================================================================
//  GRAFIK (Chart.js) — gaya sesuai design system
// =====================================================================
const CH = { lime: '#86A862', limeDeep: '#5E8A2E', forest: '#2F4A1C', red: '#B3431F', green: '#4F8A31', blue: '#2F6573', amber: '#C98A1E', grid: '#EEF0E8', text: '#6D7562' };
if (window.Chart) {
  Chart.defaults.font.family = "'Plus Jakarta Sans', system-ui, sans-serif";
  Chart.defaults.font.size = 12;
  Chart.defaults.color = CH.text;
  Chart.defaults.plugins.legend.display = false;
  Chart.defaults.plugins.tooltip.backgroundColor = '#22301A';
  Chart.defaults.plugins.tooltip.padding = 10;
  Chart.defaults.plugins.tooltip.cornerRadius = 8;
  Chart.defaults.plugins.tooltip.titleFont = { weight: '600' };
  Chart.defaults.maintainAspectRatio = false;
  // Garis KKM putus-putus
  Chart.register({
    id: 'kkmLine',
    afterDatasetsDraw(chart, args, o) {
      if (!o || o.value === undefined || o.value === null) return;
      const { ctx, chartArea: a } = chart, horizontal = chart.options.indexAxis === 'y';
      const sc = horizontal ? chart.scales.x : chart.scales.y; if (!sc) return;
      // KKM berbeda per kelas (tingkat berbeda) → garis pendek di atas tiap batang
      const per = Array.isArray(o.value) && new Set(o.value).size > 1 ? o.value : null;
      const satu = Array.isArray(o.value) ? o.value[0] : o.value;
      ctx.save(); ctx.strokeStyle = CH.red; ctx.lineWidth = 1.6; ctx.setLineDash([6, 5]); ctx.beginPath();
      if (per && !horizontal && chart.scales.x) {
        const sx = chart.scales.x, lebar = (a.right - a.left) / Math.max(per.length, 1) * .86;
        per.forEach((v, i) => { if (v === null || v === undefined) return; const x = sx.getPixelForValue(i), p = sc.getPixelForValue(v); ctx.moveTo(x - lebar / 2, p); ctx.lineTo(x + lebar / 2, p); });
      } else {
        const p = sc.getPixelForValue(satu);
        if (horizontal) { ctx.moveTo(p, a.top); ctx.lineTo(p, a.bottom); } else { ctx.moveTo(a.left, p); ctx.lineTo(a.right, p); }
      }
      ctx.stroke(); ctx.restore();
    }
  });
}
function chartOn(canvas, config) {
  if (!canvas || !window.Chart) return null;
  if (canvas._chart) canvas._chart.destroy();
  canvas._chart = new Chart(canvas, config);
  return canvas._chart;
}
function skalaNilai(min) { return { min: min === undefined ? 0 : min, max: 100, grid: { color: CH.grid }, border: { display: false }, ticks: { stepSize: 10 } }; }

function barKelas(canvas, labels, values, kkm, o = {}) {
  return chartOn(canvas, {
    type: 'bar',
    data: { labels, datasets: [{ data: values, borderRadius: 8, maxBarThickness: o.thick || 90, backgroundColor: values.map((v, i) => o.highlight === i ? CH.forest : (v !== null && v < (Array.isArray(kkm) ? kkm[i] : kkm) ? CH.red : (o.deep ? CH.limeDeep : CH.lime))) }] },
    options: {
      animation: o.animation === false ? false : undefined,
      scales: { y: skalaNilai(o.min), x: { grid: { display: false }, border: { display: false } } },
      plugins: { kkmLine: { value: kkm }, tooltip: { callbacks: { label: c => ' Rata-rata: ' + fmt(c.raw) } } }
    }
  });
}
function lineTren(canvas, labels, values, kkm, o = {}) {
  return chartOn(canvas, {
    type: 'line',
    data: { labels, datasets: [{ data: values, borderColor: CH.limeDeep, backgroundColor: 'rgba(155,191,90,.18)', fill: true, tension: .15, spanGaps: true, pointRadius: 5, pointHoverRadius: 7, pointBackgroundColor: CH.forest, pointBorderColor: CH.limeDeep, pointBorderWidth: 2, borderWidth: 2.5 }] },
    options: {
      animation: o.animation === false ? false : undefined,
      scales: { y: Object.assign(skalaNilai(o.min !== undefined ? o.min : 40), { ticks: { stepSize: 10 } }), x: { grid: { display: false }, border: { display: false } } },
      plugins: { kkmLine: { value: kkm }, tooltip: { callbacks: { title: c => (o.titles && o.titles[c[0].dataIndex]) || c[0].label, label: c => ' Nilai: ' + fmt(c.raw) } } }
    }
  });
}
function hbarMateri(canvas, labels, values, kkm, o = {}) {
  return chartOn(canvas, {
    type: 'bar',
    data: { labels, datasets: [{ data: values, borderRadius: 6, maxBarThickness: 26, backgroundColor: values.map(v => v !== null && v < kkm ? CH.red : CH.limeDeep) }] },
    options: {
      indexAxis: 'y', animation: o.animation === false ? false : undefined,
      scales: { x: Object.assign(skalaNilai(0), { ticks: { stepSize: 20 } }), y: { grid: { display: false }, border: { display: false }, ticks: { color: '#22301A', font: { size: 12 } } } },
      plugins: { kkmLine: { value: kkm }, tooltip: { callbacks: { label: c => ' Rata-rata: ' + fmt(c.raw) } } }
    }
  });
}
function donut(canvas, values, colors, labels) {
  return chartOn(canvas, {
    type: 'doughnut',
    data: { labels, datasets: [{ data: values, backgroundColor: colors, borderWidth: 3, borderColor: '#F1F2EB', hoverOffset: 4 }] },
    options: { cutout: '64%', plugins: { tooltip: { callbacks: { label: c => ` ${c.label}: ${c.raw}%` } } } }
  });
}
function lineJumlah(canvas, labels, values) {
  return chartOn(canvas, {
    type: 'line',
    data: { labels, datasets: [{ data: values, borderColor: CH.red, backgroundColor: 'rgba(179,67,31,.07)', fill: true, tension: .3, pointRadius: 4, pointBackgroundColor: CH.red, borderWidth: 2.5 }] },
    options: { scales: { y: { beginAtZero: true, grid: { color: CH.grid }, border: { display: false }, ticks: { precision: 0 } }, x: { grid: { display: false }, border: { display: false } } }, plugins: { tooltip: { callbacks: { label: c => ' ' + c.raw + ' siswa' } } } }
  });
}

/** Render grafik ke gambar PNG (untuk disisipkan ke PDF laporan) */
function grafikPng(fn, args, w = 680, h = 360) {
  const host = document.createElement('div');
  host.style.cssText = `position:fixed;left:-10000px;top:0;width:${w}px;height:${h}px;background:#fff`;
  const c = document.createElement('canvas');
  host.appendChild(c); document.body.appendChild(host);
  const prevDpr = Chart.defaults.devicePixelRatio;
  Chart.defaults.devicePixelRatio = 2;
  const ch = fn(c, ...args, { animation: false });
  ch.options.responsive = false; ch.resize(w, h); ch.update('none');
  const url = c.toDataURL('image/png');
  ch.destroy(); host.remove(); Chart.defaults.devicePixelRatio = prevDpr;
  return url;
}
