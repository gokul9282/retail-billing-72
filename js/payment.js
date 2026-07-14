const SHOP_CONFIG = {
  name: 'South Spice Kitchen',
  upiId: 'yourname@paytm',
  address: '123 Main Street, Chennai'
};

function buildUpiUri(amount) {
  const settings = getSettings();
  const upiId = settings.upiId || SHOP_CONFIG.upiId;
  const shopName = encodeURIComponent(settings.name || SHOP_CONFIG.name);
  const amt = Number(amount).toFixed(2);
  const note = encodeURIComponent('Order ' + new Date().toLocaleString('en-IN'));
  return `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${shopName}&am=${amt}&cu=INR&tn=${note}`;
}

function openPayModal() {
  if (cart.length === 0) {
    alert('Cart is empty. Add items before paying.');
    return;
  }

  const total = getCartTotal();
  const modal = document.getElementById('pay-modal');
  const amountEl = document.getElementById('pay-amount');
  const canvas = document.getElementById('qr-canvas');

  amountEl.textContent = formatCurrency(total);
  modal.classList.add('open');

  const upiUri = buildUpiUri(total);
  canvas.dataset.upiUri = upiUri;

  QRCode.toCanvas(canvas, upiUri, {
    width: 220,
    margin: 2,
    color: { dark: '#1a1a1a', light: '#ffffff' }
  }, (err) => {
    if (err) console.error('QR generation failed:', err);
  });
}

function closePayModal() {
  document.getElementById('pay-modal').classList.remove('open');
}

function copyUpiLink() {
  const canvas = document.getElementById('qr-canvas');
  const uri = canvas.dataset.upiUri;
  if (!uri) return;

  navigator.clipboard.writeText(uri).then(() => {
    const btn = document.getElementById('btn-copy-upi');
    const original = btn.textContent;
    btn.textContent = 'Copied!';
    setTimeout(() => { btn.textContent = original; }, 2000);
  }).catch(() => {
    alert('Could not copy. UPI link: ' + uri);
  });
}

function confirmPayment() {
  if (cart.length === 0) return;

  const order = buildOrderFromCart();
  saveSale(order);
  clearCart();
  closePayModal();

  if (typeof renderReport === 'function') {
    renderReport();
  }

  alert('Payment recorded! Order total: ' + formatCurrency(order.total));
}

function initPayment() {
  document.getElementById('btn-pay-now').addEventListener('click', openPayModal);
  document.getElementById('pay-modal-close').addEventListener('click', closePayModal);
  document.getElementById('btn-copy-upi').addEventListener('click', copyUpiLink);
  document.getElementById('btn-confirm-payment').addEventListener('click', confirmPayment);

  document.getElementById('pay-modal').addEventListener('click', (e) => {
    if (e.target.id === 'pay-modal') closePayModal();
  });
}
