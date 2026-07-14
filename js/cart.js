let cart = [];

function getCart() {
  return cart;
}

function getCartTotal() {
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function getCartItemCount() {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

function addToCart(menuItem) {
  const existing = cart.find(c => c.id === menuItem.id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      id: menuItem.id,
      name: menuItem.name,
      price: menuItem.price,
      qty: 1
    });
  }
  renderCart();
}

function updateCartQty(id, delta) {
  const item = cart.find(c => c.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter(c => c.id !== id);
  }
  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter(c => c.id !== id);
  renderCart();
}

function clearCart() {
  cart = [];
  renderCart();
}

function renderCart() {
  const container = document.getElementById('cart-items');
  const countEl = document.getElementById('cart-count');
  const totalEl = document.getElementById('cart-total');
  const count = getCartItemCount();
  const total = getCartTotal();

  countEl.textContent = count + (count === 1 ? ' item' : ' items');
  totalEl.textContent = formatCurrency(total);

  if (cart.length === 0) {
    container.innerHTML = '<p class="empty-state">Cart is empty. Click a menu item to add.</p>';
    return;
  }

  container.innerHTML = cart.map(item => `
    <div class="cart-item" data-id="${item.id}">
      <div class="cart-item-info">
        <span class="cart-item-name">${item.name}</span>
        <span class="cart-item-price">${formatCurrency(item.price)} each</span>
      </div>
      <div class="cart-item-controls">
        <button class="qty-btn" data-action="decrease" data-id="${item.id}">−</button>
        <span class="qty-value">${item.qty}</span>
        <button class="qty-btn" data-action="increase" data-id="${item.id}">+</button>
      </div>
      <span class="cart-item-total">${formatCurrency(item.price * item.qty)}</span>
    </div>
  `).join('');

  container.querySelectorAll('.qty-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const delta = btn.dataset.action === 'increase' ? 1 : -1;
      updateCartQty(id, delta);
    });
  });
}

function renderPrintReceipt() {
  const settings = getSettings();
  document.getElementById('receipt-shop-name').textContent = settings.name;
  document.getElementById('receipt-address').textContent = settings.address || '';
  document.getElementById('receipt-date').textContent = formatDate(new Date().toISOString());
  document.getElementById('receipt-total').textContent = formatCurrency(getCartTotal());

  const tbody = document.getElementById('receipt-items');
  tbody.innerHTML = cart.map(item => `
    <tr>
      <td>${item.name}</td>
      <td>${item.qty}</td>
      <td>${formatCurrency(item.price * item.qty)}</td>
    </tr>
  `).join('');
}

function buildOrderFromCart() {
  const items = cart.map(c => ({ ...c }));
  const total = getCartTotal();
  return {
    id: 'order_' + Date.now(),
    dateISO: new Date().toISOString(),
    items,
    subtotal: total,
    total,
    paymentMethod: 'UPI'
  };
}

function printBill() {
  if (cart.length === 0) return;

  renderPrintReceipt();
  const receipt = document.getElementById('print-receipt');
  const printStyles = `
    body { font-family: monospace; font-size: 12px; margin: 10mm; width: 80mm; }
    .receipt-header { text-align: center; margin-bottom: 1rem; border-bottom: 1px dashed #000; padding-bottom: 0.5rem; }
    .receipt-header h2 { font-size: 16px; margin: 0 0 0.25rem; }
    .receipt-header p { font-size: 11px; margin: 0.15rem 0; }
    .receipt-table { width: 100%; border-collapse: collapse; margin-bottom: 0.75rem; }
    .receipt-table th, .receipt-table td { padding: 0.25rem 0; text-align: left; font-size: 11px; }
    .receipt-total { display: flex; justify-content: space-between; font-weight: bold; font-size: 14px; border-top: 1px dashed #000; padding-top: 0.5rem; }
    .receipt-footer { text-align: center; font-size: 11px; margin-top: 0.5rem; }
  `;

  const printWindow = window.open('', '_blank', 'width=320,height=600');
  if (!printWindow) {
    alert('Please allow pop-ups to print the bill.');
    return;
  }

  printWindow.document.write(
    '<!DOCTYPE html><html><head><title>Bill</title><style>' + printStyles + '</style></head><body>' +
    receipt.innerHTML +
    '</body></html>'
  );
  printWindow.document.close();
  printWindow.focus();
  printWindow.onload = () => {
    printWindow.print();
    printWindow.close();
  };
}
