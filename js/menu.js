let activeCategory = 'All';
let editingItemId = null;

function getCategories() {
  const menu = getMenu();
  const cats = [...new Set(menu.map(item => item.category))];
  return ['All', ...cats.sort()];
}

function renderCategoryFilter() {
  const container = document.getElementById('category-filter');
  const categories = getCategories();
  container.innerHTML = categories.map(cat => `
    <button class="filter-btn ${cat === activeCategory ? 'active' : ''}" data-category="${cat}">${cat}</button>
  `).join('');

  container.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.category;
      renderCategoryFilter();
      renderMenuGrid();
    });
  });
}

function renderMenuGrid() {
  const grid = document.getElementById('menu-grid');
  let menu = getMenu();

  if (activeCategory !== 'All') {
    menu = menu.filter(item => item.category === activeCategory);
  }

  if (menu.length === 0) {
    grid.innerHTML = '<p class="empty-state">No menu items found.</p>';
    return;
  }

  grid.innerHTML = menu.map(item => `
    <button class="menu-card" data-id="${item.id}" type="button">
      <div class="menu-card-image">
        <img src="${item.image}" alt="${item.name}" loading="lazy" onerror="this.src=PLACEHOLDER_IMAGE">
      </div>
      <div class="menu-card-body">
        <h3>${item.name}</h3>
        <span class="menu-card-category">${item.category}</span>
        <span class="menu-card-price">${formatCurrency(item.price)}</span>
      </div>
    </button>
  `).join('');

  grid.querySelectorAll('.menu-card').forEach(card => {
    card.addEventListener('click', () => {
      const item = getMenuItem(card.dataset.id);
      if (item) addToCart(item);
    });
  });
}

function renderManageMenuList() {
  const tbody = document.getElementById('manage-menu-list');
  const menu = getMenu();

  if (menu.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="empty-state">No menu items. Add one to get started.</td></tr>';
    return;
  }

  tbody.innerHTML = menu.map(item => `
    <tr data-id="${item.id}">
      <td><img class="table-thumb" src="${item.image}" alt="${item.name}" onerror="this.src='images/placeholder.svg'"></td>
      <td>${item.name}</td>
      <td>${item.category}</td>
      <td>${formatCurrency(item.price)}</td>
      <td class="table-actions">
        <button class="btn btn-sm btn-outline btn-edit" data-id="${item.id}">Edit</button>
        <button class="btn btn-sm btn-danger btn-delete" data-id="${item.id}">Delete</button>
      </td>
    </tr>
  `).join('');

  tbody.querySelectorAll('.btn-edit').forEach(btn => {
    btn.addEventListener('click', () => openItemModal(btn.dataset.id));
  });

  tbody.querySelectorAll('.btn-delete').forEach(btn => {
    btn.addEventListener('click', () => {
      if (confirm('Delete this menu item?')) {
        deleteMenuItem(btn.dataset.id);
        refreshMenuViews();
      }
    });
  });
}

function openItemModal(id) {
  const modal = document.getElementById('item-modal');
  const form = document.getElementById('item-form');
  const title = document.getElementById('item-modal-title');
  const preview = document.getElementById('item-image-preview');

  form.reset();
  preview.innerHTML = '';
  editingItemId = id || null;

  if (id) {
    const item = getMenuItem(id);
    if (!item) return;
    title.textContent = 'Edit Menu Item';
    document.getElementById('item-id').value = item.id;
    document.getElementById('item-name').value = item.name;
    document.getElementById('item-price').value = item.price;
    document.getElementById('item-category').value = item.category;
    document.getElementById('item-image-url').value = item.image.startsWith('data:') ? '' : item.image;
    preview.innerHTML = `<img src="${item.image}" alt="Preview">`;
  } else {
    title.textContent = 'Add Menu Item';
    document.getElementById('item-id').value = '';
  }

  modal.classList.add('open');
}

function closeItemModal() {
  document.getElementById('item-modal').classList.remove('open');
  editingItemId = null;
}

function handleItemFormSubmit(e) {
  e.preventDefault();

  const name = document.getElementById('item-name').value.trim();
  const price = parseFloat(document.getElementById('item-price').value);
  const category = document.getElementById('item-category').value;
  const imageUrl = document.getElementById('item-image-url').value.trim();
  const imageFile = document.getElementById('item-image-file').files[0];

  if (!name || !price || price <= 0) {
    alert('Please enter a valid name and price.');
    return;
  }

  const saveItem = (image) => {
    const data = { name, price, category, image: image || 'images/placeholder.svg' };
    if (editingItemId) {
      updateMenuItem(editingItemId, data);
    } else {
      addMenuItem(data);
    }
    closeItemModal();
    refreshMenuViews();
  };

  if (imageFile) {
    const reader = new FileReader();
    reader.onload = (ev) => saveItem(ev.target.result);
    reader.readAsDataURL(imageFile);
  } else if (imageUrl) {
    saveItem(imageUrl);
  } else if (editingItemId) {
    const existing = getMenuItem(editingItemId);
    saveItem(existing ? existing.image : 'images/placeholder.svg');
  } else {
    saveItem('images/placeholder.svg');
  }
}

function handleImagePreview() {
  const url = document.getElementById('item-image-url').value.trim();
  const file = document.getElementById('item-image-file').files[0];
  const preview = document.getElementById('item-image-preview');

  if (file) {
    const reader = new FileReader();
    reader.onload = (ev) => {
      preview.innerHTML = `<img src="${ev.target.result}" alt="Preview">`;
    };
    reader.readAsDataURL(file);
  } else if (url) {
    preview.innerHTML = `<img src="${url}" alt="Preview" onerror="this.parentElement.innerHTML='<p>Invalid image URL</p>'">`;
  } else {
    preview.innerHTML = '';
  }
}

function refreshMenuViews() {
  renderCategoryFilter();
  renderMenuGrid();
  renderManageMenuList();
}

function initMenu() {
  document.getElementById('btn-add-item').addEventListener('click', () => openItemModal());
  document.getElementById('item-modal-close').addEventListener('click', closeItemModal);
  document.getElementById('item-form-cancel').addEventListener('click', closeItemModal);
  document.getElementById('item-form').addEventListener('submit', handleItemFormSubmit);
  document.getElementById('item-image-url').addEventListener('input', handleImagePreview);
  document.getElementById('item-image-file').addEventListener('change', handleImagePreview);

  document.getElementById('item-modal').addEventListener('click', (e) => {
    if (e.target.id === 'item-modal') closeItemModal();
  });

  refreshMenuViews();
}
