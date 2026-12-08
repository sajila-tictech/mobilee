let currentTab = 'products';
const pageSize = 5;
const pages = { products: 1, categories: 1, orders: 1, messages: 1 };
let state = {
  products: [],
  categories: [],
  allCategories: [],
  orders: [],
  messages: [],
  pagination: {
    products: { page: 1, limit: pageSize, total: 0, totalPages: 1 },
    categories: { page: 1, limit: pageSize, total: 0, totalPages: 1 },
    orders: { page: 1, limit: pageSize, total: 0, totalPages: 1 },
    messages: { page: 1, limit: pageSize, total: 0, totalPages: 1 }
  }
};

async function api(url, options = {}) {
  const isFormData = options.body instanceof FormData;
  const headers = isFormData ? {} : { 'Content-Type': 'application/json' };
  const res = await fetch(url, {
    ...options,
    headers: { ...headers, ...(options.headers || {}) }
  });
  if (res.status === 401) {
    location.href = '/login.html';
    throw new Error('Unauthorized');
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

async function loadAll() {
  const me = await api('/api/admin/me');
  document.getElementById('admin-email').textContent = me.admin.email;

  const [productsRes, categoriesRes, allCatsRes, ordersRes, messagesRes] = await Promise.all([
    api(`/api/admin/products?page=${pages.products}&limit=${pageSize}`),
    api(`/api/admin/categories?page=${pages.categories}&limit=${pageSize}`),
    api('/api/admin/categories?page=1&limit=100'),
    api(`/api/admin/orders?page=${pages.orders}&limit=${pageSize}`),
    api(`/api/admin/messages?page=${pages.messages}&limit=${pageSize}`)
  ]);

  state = {
    products: productsRes.data,
    categories: categoriesRes.data,
    allCategories: allCatsRes.data,
    orders: ordersRes.data,
    messages: messagesRes.data,
    pagination: {
      products: productsRes.pagination,
      categories: categoriesRes.pagination,
      orders: ordersRes.pagination,
      messages: messagesRes.pagination
    }
  };
  pages.products = productsRes.pagination.page;
  pages.categories = categoriesRes.pagination.page;
  pages.orders = ordersRes.pagination.page;
  pages.messages = messagesRes.pagination.page;

  renderStats();
  renderTab();
}

function renderStats() {
  document.getElementById('stats-row').innerHTML = `
    <div class="stat-card"><small>Products &amp; Services</small><strong>${state.pagination.products.total}</strong></div>
    <div class="stat-card"><small>Categories</small><strong>${state.pagination.categories.total}</strong></div>
    <div class="stat-card"><small>Orders</small><strong>${state.pagination.orders.total}</strong></div>
    <div class="stat-card"><small>Contact Messages</small><strong>${state.pagination.messages.total}</strong></div>
  `;
}

function renderPagination(pagination, onPageChange) {
  const { page, limit, total, totalPages } = pagination;
  if (total === 0) return '';

  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  let pageButtons = '';
  for (let i = 1; i <= totalPages; i++) {
    pageButtons += `<button class="page-btn ${i === page ? 'active' : ''}" data-page="${i}">${i}</button>`;
  }

  const wrapper = document.createElement('div');
  wrapper.className = 'pagination-bar';
  wrapper.innerHTML = `
    <span class="pagination-info">Showing ${start}–${end} of ${total}</span>
    <div class="pagination-controls">
      <button class="page-btn" data-page="${page - 1}" ${page <= 1 ? 'disabled' : ''}>‹ Prev</button>
      ${pageButtons}
      <button class="page-btn" data-page="${page + 1}" ${page >= totalPages ? 'disabled' : ''}>Next ›</button>
    </div>
  `;

  wrapper.querySelectorAll('.page-btn[data-page]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = Number(btn.dataset.page);
      if (next >= 1 && next <= totalPages && next !== page) {
        onPageChange(next);
      }
    });
  });

  return wrapper;
}

function renderTab() {
  const titleMap = {
    products: 'Products & Services',
    categories: 'Categories',
    orders: 'Orders',
    messages: 'Contact Messages'
  };
  document.getElementById('page-title').textContent = titleMap[currentTab];
  const addBtn = document.getElementById('add-new-btn');
  addBtn.hidden = currentTab !== 'products' && currentTab !== 'categories';
  addBtn.textContent = currentTab === 'categories' ? '+ Add Category' : '+ Add Product';

  const container = document.getElementById('tab-content');
  if (currentTab === 'products') {
    const catMap = Object.fromEntries(state.allCategories.map((c) => [c.id, c.name]));
    container.innerHTML = `
      <table>
        <thead><tr><th>Image</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Flash</th><th>Actions</th></tr></thead>
        <tbody>
          ${state.products.length ? state.products.map((p) => `
            <tr>
              <td><img class="thumb" src="${p.image_url}" alt=""></td>
              <td><b>${p.name}</b><br><small style="color:#6c667a">${p.subtitle || ''}</small></td>
              <td><span class="badge">${catMap[p.category_id] || 'General'}</span></td>
              <td><b>QAR ${Number(p.price).toLocaleString()}</b></td>
              <td>${p.stock}</td>
              <td>${p.is_flash_deal ? '<span class="badge green">Yes</span>' : 'No'}</td>
              <td>
                <button class="btn-sm" onclick="editProduct(${p.id})">Edit</button>
                <button class="btn-sm btn-danger" onclick="deleteItem('products', ${p.id})">Delete</button>
              </td>
            </tr>
          `).join('') : '<tr><td colspan="7" class="empty-cell">No products found.</td></tr>'}
        </tbody>
      </table>`;
  } else if (currentTab === 'categories') {
    container.innerHTML = `
      <table>
        <thead><tr><th>Icon</th><th>Name</th><th>Slug</th><th>Order</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          ${state.categories.length ? state.categories.map((c) => `
            <tr>
              <td style="font-size:20px">${c.icon}</td>
              <td><b>${c.name}</b></td>
              <td>${c.slug}</td>
              <td>${c.sort_order}</td>
              <td><span class="badge ${c.is_active ? 'green' : ''}">${c.is_active ? 'Active' : 'Hidden'}</span></td>
              <td>
                <button class="btn-sm" onclick="editCategory(${c.id})">Edit</button>
                <button class="btn-sm btn-danger" onclick="deleteItem('categories', ${c.id})">Delete</button>
              </td>
            </tr>
          `).join('') : '<tr><td colspan="6" class="empty-cell">No categories found.</td></tr>'}
        </tbody>
      </table>`;
  } else if (currentTab === 'orders') {
    container.innerHTML = `
      <table>
        <thead><tr><th>Order #</th><th>Customer</th><th>Area</th><th>Total</th><th>Payment</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          ${state.orders.length ? state.orders.map((o) => `
            <tr>
              <td><b>${o.order_number}</b></td>
              <td>${o.customer_name}<br><small>${o.phone}</small></td>
              <td>${o.area}</td>
              <td><b>QAR ${Number(o.total).toLocaleString()}</b></td>
              <td>${o.payment_method}</td>
              <td>
                <select onchange="updateStatus('orders', ${o.id}, this.value)">
                  ${['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].map((s) => `<option value="${s}" ${o.status === s ? 'selected' : ''}>${s}</option>`).join('')}
                </select>
              </td>
              <td>
                <a class="btn-sm" href="/order-details.html?id=${o.id}" style="text-decoration:none;color:inherit">View</a>
                <button class="btn-sm btn-danger" onclick="deleteItem('orders', ${o.id})">Delete</button>
              </td>
            </tr>
          `).join('') : '<tr><td colspan="7" class="empty-cell">No orders yet.</td></tr>'}
        </tbody>
      </table>`;
  } else {
    container.innerHTML = `
      <table>
        <thead><tr><th>From</th><th>Topic</th><th>Message</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          ${state.messages.length ? state.messages.map((m) => `
            <tr>
              <td><b>${m.name}</b><br><small>${m.email}</small></td>
              <td><span class="badge">${m.topic}</span></td>
              <td style="max-width:320px">${m.message}</td>
              <td>
                <select onchange="updateStatus('messages', ${m.id}, this.value)">
                  ${['new', 'replied', 'closed'].map((s) => `<option value="${s}" ${m.status === s ? 'selected' : ''}>${s}</option>`).join('')}
                </select>
              </td>
              <td><button class="btn-sm btn-danger" onclick="deleteItem('messages', ${m.id})">Delete</button></td>
            </tr>
          `).join('') : '<tr><td colspan="5" class="empty-cell">No contact messages yet.</td></tr>'}
        </tbody>
      </table>`;
  }

  const pagerEl = renderPagination(state.pagination[currentTab], (nextPage) => {
    pages[currentTab] = nextPage;
    loadAll();
  });
  if (pagerEl) container.appendChild(pagerEl);
}

function openModal(title, html, onSubmit) {
  document.getElementById('modal-title').textContent = title;
  const form = document.getElementById('modal-form');
  form.innerHTML = html + '<button type="submit" class="btn-primary">Save</button>';
  form.onsubmit = async (e) => {
    e.preventDefault();
    await onSubmit(new FormData(form));
    document.getElementById('modal-backdrop').hidden = true;
    await loadAll();
  };
  document.getElementById('modal-backdrop').hidden = false;
}

function bindImagePreview() {
  const input = document.getElementById('modal-image-input');
  const preview = document.getElementById('modal-image-preview');
  if (!input || !preview) return;
  input.addEventListener('change', () => {
    const file = input.files?.[0];
    if (file) {
      preview.src = URL.createObjectURL(file);
      preview.hidden = false;
    }
  });
}

window.editProduct = (id) => {
  const p = id ? state.products.find((x) => x.id === id) : {};
  openModal(id ? 'Edit Product' : 'Add Product', `
    <label>Name<input name="name" required value="${p.name || ''}"></label>
    <label>Category
      <select name="category_id">
        ${state.allCategories.map((c) => `<option value="${c.id}" ${p.category_id === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}
      </select>
    </label>
    <label>Subtitle<input name="subtitle" value="${p.subtitle || ''}"></label>
    <label>Price (QAR)<input name="price" type="number" step="0.01" required value="${p.price || ''}"></label>
    <label>Old Price (QAR)<input name="old_price" type="number" step="0.01" value="${p.old_price || ''}"></label>
    <label>Product Image (Upload from Browser)
      <input id="modal-image-input" name="image" type="file" accept="image/*" ${id ? '' : 'required'}>
      <img id="modal-image-preview" src="${p.image_url || ''}" alt="Preview" style="margin-top:8px;max-height:90px;object-fit:contain;border-radius:8px" ${p.image_url ? '' : 'hidden'}>
    </label>
    <label>Stock<input name="stock" type="number" value="${p.stock ?? 10}"></label>
    <label>Description<textarea name="description" rows="3">${p.description || ''}</textarea></label>
  `, async (fd) => {
    if (id) await api(`/api/admin/products/${id}`, { method: 'PUT', body: fd });
    else await api('/api/admin/products', { method: 'POST', body: fd });
  });
  bindImagePreview();
};

window.editCategory = (id) => {
  const c = id ? state.categories.find((x) => x.id === id) : {};
  openModal(id ? 'Edit Category' : 'Add Category', `
    <label>Name<input name="name" required value="${c.name || ''}"></label>
    <label>Icon Emoji<input name="icon" value="${c.icon || '📱'}"></label>
    <label>Category Image (Upload from Browser)
      <input id="modal-image-input" name="image" type="file" accept="image/*">
      <img id="modal-image-preview" src="${c.image_url || ''}" alt="Preview" style="margin-top:8px;max-height:90px;object-fit:contain;border-radius:8px" ${c.image_url ? '' : 'hidden'}>
    </label>
    <label>Sort Order<input name="sort_order" type="number" value="${c.sort_order ?? 0}"></label>
  `, async (fd) => {
    if (id) await api(`/api/admin/categories/${id}`, { method: 'PUT', body: fd });
    else await api('/api/admin/categories', { method: 'POST', body: fd });
  });
  bindImagePreview();
};

window.updateStatus = async (resource, id, status) => {
  await api(`/api/admin/${resource}/${id}`, { method: 'PUT', body: JSON.stringify({ status }) });
  await loadAll();
};

window.deleteItem = async (resource, id) => {
  if (!confirm('Delete this item?')) return;
  await api(`/api/admin/${resource}/${id}`, { method: 'DELETE' });
  await loadAll();
};

document.querySelectorAll('.nav-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentTab = btn.dataset.tab;
    renderTab();
  });
});

document.getElementById('add-new-btn').addEventListener('click', () => {
  if (currentTab === 'categories') window.editCategory(null);
  else window.editProduct(null);
});

document.getElementById('modal-close').addEventListener('click', () => {
  document.getElementById('modal-backdrop').hidden = true;
});

document.getElementById('logout-btn').addEventListener('click', async () => {
  await fetch('/api/admin/logout', { method: 'POST' });
  location.href = '/login.html';
});

const initialHash = location.hash.replace('#', '');
if (['products', 'categories', 'orders', 'messages'].includes(initialHash)) {
  currentTab = initialHash;
  document.querySelectorAll('.nav-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.tab === currentTab);
  });
}

loadAll().catch(() => {});
