function switchTab(tabId) {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabId);
  });
  document.querySelectorAll('.view').forEach(view => {
    view.classList.toggle('active', view.id === 'view-' + tabId);
  });

  if (tabId === 'report') {
    populateReportFilters();
    renderReport();
  }
  if (tabId === 'manage') {
    renderManageMenuList();
  }
}

function initApp() {
  const settings = getSettings();
  document.getElementById('shop-name').textContent = settings.name;
  document.getElementById('receipt-shop-name').textContent = settings.name;
  document.getElementById('receipt-address').textContent = settings.address || '';

  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  document.getElementById('btn-clear-cart').addEventListener('click', () => {
    if (cart.length === 0) return;
    if (confirm('Clear all items from cart?')) {
      clearCart();
    }
  });

  document.getElementById('btn-print-bill').addEventListener('click', () => {
    if (cart.length === 0) {
      alert('Cart is empty. Nothing to print.');
      return;
    }
    printBill();
  });

  initMenu();
  initPayment();
  initReport();
  renderCart();
}

document.addEventListener('DOMContentLoaded', initApp);
