const STORAGE_KEYS = {
  menu: 'restaurant_menu',
  sales: 'restaurant_sales',
  settings: 'restaurant_settings'
};

const MENU_VERSION = 2;

const PLACEHOLDER_IMAGE = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop&q=80';

const DEFAULT_SETTINGS = {
  name: 'South Spice Kitchen',
  upiId: 'yourname@paytm',
  address: '123 Main Street, Chennai'
};

const DEFAULT_MENU = [
  { id: 'idly', name: 'Idly', price: 30, category: 'Breakfast', image: 'https://images.unsplash.com/photo-1630387344185-e4eb32899269?w=400&h=300&fit=crop&q=80' },
  { id: 'puttu', name: 'Puttu', price: 40, category: 'Breakfast', image: 'https://images.unsplash.com/photo-1595853035070-59a39a884145?w=400&h=300&fit=crop&q=80' },
  { id: 'poori', name: 'Poori', price: 35, category: 'Breakfast', image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400&h=300&fit=crop&q=80' },
  { id: 'masala-dosa', name: 'Masala Dosa', price: 60, category: 'Breakfast', image: 'https://images.unsplash.com/photo-1668236541030-9c899543b642?w=400&h=300&fit=crop&q=80' },
  { id: 'plain-dosa', name: 'Plain Dosa', price: 45, category: 'Breakfast', image: 'https://images.unsplash.com/photo-1630387344185-e4eb32899269?w=400&h=300&fit=crop&q=80' },
  { id: 'vada', name: 'Vada', price: 15, category: 'Snacks', image: 'https://images.unsplash.com/photo-1606491956689-2ea866884f7f?w=400&h=300&fit=crop&q=80' },
  { id: 'medu-vada', name: 'Medu Vada', price: 20, category: 'Snacks', image: 'https://images.unsplash.com/photo-1606491956689-2ea866884f7f?w=400&h=300&fit=crop&q=80' },
  { id: 'coffee', name: 'Coffee', price: 20, category: 'Beverages', image: 'https://images.unsplash.com/photo-1514432324607-09f98408209?w=400&h=300&fit=crop&q=80' },
  { id: 'tea', name: 'Tea', price: 15, category: 'Beverages', image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&h=300&fit=crop&q=80' },
  { id: 'filter-coffee', name: 'Filter Coffee', price: 25, category: 'Beverages', image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&h=300&fit=crop&q=80' },
  { id: 'pongal', name: 'Pongal', price: 40, category: 'Breakfast', image: 'https://images.unsplash.com/photo-1585937421612-70a008296f12?w=400&h=300&fit=crop&q=80' },
  { id: 'upma', name: 'Upma', price: 35, category: 'Breakfast', image: 'https://images.unsplash.com/photo-1596797038530-2c107229654b?w=400&h=300&fit=crop&q=80' },
  { id: 'parotta', name: 'Parotta', price: 25, category: 'Main', image: 'https://images.unsplash.com/photo-1601050690597-df0568fa7098?w=400&h=300&fit=crop&q=80' },
  { id: 'chappathi', name: 'Chappathi', price: 30, category: 'Main', image: 'https://images.unsplash.com/photo-1601050690597-df0568fa7098?w=400&h=300&fit=crop&q=80' }
];

function migrateMenuIfNeeded() {
  const version = localStorage.getItem('restaurant_menu_version');
  if (version !== String(MENU_VERSION)) {
    localStorage.setItem(STORAGE_KEYS.menu, JSON.stringify(DEFAULT_MENU));
    localStorage.setItem('restaurant_menu_version', String(MENU_VERSION));
  }
}

function generateId() {
  return 'item_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
}

function getSettings() {
  const stored = localStorage.getItem(STORAGE_KEYS.settings);
  if (!stored) {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(DEFAULT_SETTINGS));
    return { ...DEFAULT_SETTINGS };
  }
  return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) };
}

function saveSettings(settings) {
  localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
}

function getMenu() {
  const stored = localStorage.getItem(STORAGE_KEYS.menu);
  if (!stored) {
    localStorage.setItem(STORAGE_KEYS.menu, JSON.stringify(DEFAULT_MENU));
    return [...DEFAULT_MENU];
  }
  return JSON.parse(stored);
}

function saveMenu(menu) {
  localStorage.setItem(STORAGE_KEYS.menu, JSON.stringify(menu));
}

function getMenuItem(id) {
  return getMenu().find(item => item.id === id);
}

function addMenuItem(item) {
  const menu = getMenu();
  menu.push({ ...item, id: item.id || generateId() });
  saveMenu(menu);
  return menu;
}

function updateMenuItem(id, updates) {
  const menu = getMenu();
  const index = menu.findIndex(item => item.id === id);
  if (index === -1) return menu;
  menu[index] = { ...menu[index], ...updates, id };
  saveMenu(menu);
  return menu;
}

function deleteMenuItem(id) {
  const menu = getMenu().filter(item => item.id !== id);
  saveMenu(menu);
  return menu;
}

function getSales() {
  const stored = localStorage.getItem(STORAGE_KEYS.sales);
  return stored ? JSON.parse(stored) : [];
}

function saveSale(order) {
  const sales = getSales();
  sales.push(order);
  localStorage.setItem(STORAGE_KEYS.sales, JSON.stringify(sales));
  return sales;
}

function getSalesForMonth(year, month) {
  return getSales().filter(order => {
    const d = new Date(order.dateISO);
    return d.getFullYear() === year && d.getMonth() === month;
  });
}

function formatCurrency(amount) {
  return '₹' + Number(amount).toFixed(2);
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}
