const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

function populateReportFilters() {
  const monthSelect = document.getElementById('report-month');
  const yearSelect = document.getElementById('report-year');
  const now = new Date();

  monthSelect.innerHTML = MONTH_NAMES.map((name, i) =>
    `<option value="${i}" ${i === now.getMonth() ? 'selected' : ''}>${name}</option>`
  ).join('');

  const sales = getSales();
  const years = new Set([now.getFullYear()]);
  sales.forEach(o => years.add(new Date(o.dateISO).getFullYear()));

  yearSelect.innerHTML = [...years].sort((a, b) => b - a).map(y =>
    `<option value="${y}" ${y === now.getFullYear() ? 'selected' : ''}>${y}</option>`
  ).join('');
}

function getTopItems(orders) {
  const counts = {};
  orders.forEach(order => {
    order.items.forEach(item => {
      if (!counts[item.name]) counts[item.name] = 0;
      counts[item.name] += item.qty;
    });
  });
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
}

function renderReport() {
  const month = parseInt(document.getElementById('report-month').value, 10);
  const year = parseInt(document.getElementById('report-year').value, 10);
  const orders = getSalesForMonth(year, month);

  const summaryEl = document.getElementById('report-summary');
  const topEl = document.getElementById('report-top-items');
  const tbody = document.getElementById('report-orders-list');

  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);

  summaryEl.innerHTML = `
    <div class="stat-card">
      <span class="stat-label">Total Orders</span>
      <span class="stat-value">${orders.length}</span>
    </div>
    <div class="stat-card">
      <span class="stat-label">Total Revenue</span>
      <span class="stat-value">${formatCurrency(totalRevenue)}</span>
    </div>
    <div class="stat-card">
      <span class="stat-label">Period</span>
      <span class="stat-value">${MONTH_NAMES[month]} ${year}</span>
    </div>
  `;

  const topItems = getTopItems(orders);
  if (topItems.length > 0) {
    topEl.innerHTML = `
      <h3>Top Selling Items</h3>
      <ul class="top-items-list">
        ${topItems.map(([name, qty]) => `<li><span>${name}</span><span>${qty} sold</span></li>`).join('')}
      </ul>
    `;
  } else {
    topEl.innerHTML = '';
  }

  if (orders.length === 0) {
    tbody.innerHTML = '<tr><td colspan="3" class="empty-state">No sales this month.</td></tr>';
    return;
  }

  tbody.innerHTML = [...orders].reverse().map(order => {
    const itemsSummary = order.items.map(i => `${i.name} x${i.qty}`).join(', ');
    return `
      <tr>
        <td>${formatDate(order.dateISO)}</td>
        <td>${itemsSummary}</td>
        <td>${formatCurrency(order.total)}</td>
      </tr>
    `;
  }).join('');
}

function initReport() {
  populateReportFilters();
  renderReport();

  document.getElementById('report-month').addEventListener('change', renderReport);
  document.getElementById('report-year').addEventListener('change', renderReport);
}
