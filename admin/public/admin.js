let currentTab = 'dashboard';
const pageSize = 5;
const pages = { products: 1, categories: 1, orders: 1, sales: 1, messages: 1 };
const productFilter = { q: '', category_id: '' };
const categoryFilter = { q: '' };
const orderFilter = { status: '', fromDate: '', toDate: '' };
const salesFilter = { month: '', year: '', status: '' };
let state = {
  products: [],
  categories: [],
  allCategories: [],
  orders: [],
  sales: [],
  salesSummary: {
    completedAmount: 0,
    completedCount: 0,
    pendingAmount: 0,
    pendingCount: 0,
    cancelledAmount: 0,
    cancelledCount: 0
  },
  messages: [],
  pagination: {
    products: { page: 1, limit: pageSize, total: 0, totalPages: 1 },
    categories: { page: 1, limit: pageSize, total: 0, totalPages: 1 },
    orders: { page: 1, limit: pageSize, total: 0, totalPages: 1 },
    sales: { page: 1, limit: pageSize, total: 0, totalPages: 1 },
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

  const productQs = new URLSearchParams({
    q: productFilter.q,
    category_id: productFilter.category_id,
    page: String(pages.products),
    limit: String(pageSize)
  });
  const categoryQs = new URLSearchParams({
    q: categoryFilter.q,
    page: String(pages.categories),
    limit: String(pageSize)
  });
  const orderQs = new URLSearchParams({
    status: orderFilter.status,
    fromDate: orderFilter.fromDate,
    toDate: orderFilter.toDate,
    page: String(pages.orders),
    limit: String(pageSize)
  });
  const salesQs = new URLSearchParams({
    month: salesFilter.month,
    year: salesFilter.year,
    status: salesFilter.status,
    page: String(pages.sales),
    limit: String(pageSize)
  });

  const [productsRes, categoriesRes, allCatsRes, ordersRes, salesRes, messagesRes] = await Promise.all([
    api(`/api/admin/products?${productQs.toString()}`),
    api(`/api/admin/categories?${categoryQs.toString()}`),
    api('/api/admin/categories?page=1&limit=100'),
    api(`/api/admin/orders?${orderQs.toString()}`),
    api(`/api/admin/sales-report?${salesQs.toString()}`),
    api(`/api/admin/messages?page=${pages.messages}&limit=${pageSize}`)
  ]);

  state = {
    products: productsRes.data,
    categories: categoriesRes.data,
    allCategories: allCatsRes.data,
    orders: ordersRes.data,
    sales: salesRes.data,
    salesSummary: salesRes.summary,
    messages: messagesRes.data,
    pagination: {
      products: productsRes.pagination,
      categories: categoriesRes.pagination,
      orders: ordersRes.pagination,
      sales: salesRes.pagination,
      messages: messagesRes.pagination
    }
  };
  pages.products = productsRes.pagination.page;
  pages.categories = categoriesRes.pagination.page;
  pages.orders = ordersRes.pagination.page;
  pages.sales = salesRes.pagination.page;
  pages.messages = messagesRes.pagination.page;

  renderTab();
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
    dashboard: 'Dashboard',
    products: 'Products & Services',
    categories: 'Categories',
    orders: 'Orders',
    sales: 'Sales Report',
    messages: 'Contact Messages'
  };
  document.getElementById('page-title').textContent = titleMap[currentTab];
  const addBtn = document.getElementById('add-new-btn');
  addBtn.hidden = currentTab !== 'products' && currentTab !== 'categories';
  addBtn.textContent = currentTab === 'categories' ? '+ Add Category' : '+ Add Product';

  const container = document.getElementById('tab-content');
  if (currentTab === 'dashboard') {
    const s = state.salesSummary;
    const statusBadgeClass = (st) => {
      const val = String(st || '').toLowerCase();
      if (val === 'completed' || val === 'delivered') return 'green';
      if (val === 'cancelled') return 'red';
      return 'orange';
    };

    container.innerHTML = `
      <div class="dash-cards">
        <div class="dash-card clickable" onclick="switchTab('products')">
          <small>Total Products &amp; Services</small>
          <strong>${state.pagination.products.total}</strong>
          <span>Manage products →</span>
        </div>
        <div class="dash-card clickable" onclick="switchTab('categories')">
          <small>Total Categories</small>
          <strong>${state.pagination.categories.total}</strong>
          <span>Manage categories →</span>
        </div>
        <div class="dash-card clickable" onclick="switchTab('orders')">
          <small>Total Orders</small>
          <strong>${state.pagination.orders.total}</strong>
          <span>View all orders →</span>
        </div>
        <div class="dash-card clickable" onclick="switchTab('messages')">
          <small>Contact Messages</small>
          <strong>${state.pagination.messages.total}</strong>
          <span>View messages →</span>
        </div>
      </div>

      <div class="report-boxes">
        <div class="report-box green clickable" onclick="switchTab('sales')">
          <small>Total Completed Sales</small>
          <strong>QAR ${Number(s.completedAmount || 0).toLocaleString()}</strong>
          <span>${s.completedCount} completed order(s)</span>
        </div>
        <div class="report-box orange clickable" onclick="switchTab('sales')">
          <small>Total Pending / Processing</small>
          <strong>QAR ${Number(s.pendingAmount || 0).toLocaleString()}</strong>
          <span>${s.pendingCount} pending/processing order(s)</span>
        </div>
        <div class="report-box red clickable" onclick="switchTab('sales')">
          <small>Total Cancelled</small>
          <strong>QAR ${Number(s.cancelledAmount || 0).toLocaleString()}</strong>
          <span>${s.cancelledCount} cancelled order(s)</span>
        </div>
      </div>

      <div class="dash-section-head">
        <h3>Recent Sales &amp; Orders</h3>
        <button class="btn-sm" onclick="switchTab('sales')">View Sales Report →</button>
      </div>
      <table>
        <thead><tr><th>Order #</th><th>Date</th><th>Customer</th><th>Payment</th><th>Status</th><th>Amount</th><th>Action</th></tr></thead>
        <tbody>
          ${state.orders.length ? state.orders.map((o) => `
            <tr>
              <td><b>${o.order_number}</b></td>
              <td>${o.created_at ? new Date(o.created_at).toLocaleDateString() : '-'}</td>
              <td>${o.customer_name}<br><small>${o.phone}</small></td>
              <td>${o.payment_method}</td>
              <td><span class="badge ${statusBadgeClass(o.status)}">${o.status}</span></td>
              <td><b>QAR ${Number(o.total).toLocaleString()}</b></td>
              <td><a class="btn-sm" href="/order-details.html?id=${o.id}" style="text-decoration:none;color:inherit">View</a></td>
            </tr>
          `).join('') : '<tr><td colspan="7" class="empty-cell">No orders yet.</td></tr>'}
        </tbody>
      </table>`;
    return;
  }

  if (currentTab === 'products') {
    const catMap = Object.fromEntries(state.allCategories.map((c) => [c.id, c.name]));
    container.innerHTML = `
      <form class="report-filters" id="product-search-form">
        <label>Search by Product
          <input id="product-search-q" type="text" value="${productFilter.q}" placeholder="Enter product name...">
        </label>
        <label>Search by Category
          <select id="product-search-cat">
            <option value="">All Categories</option>
            ${state.allCategories.map((c) => `<option value="${c.id}" ${String(productFilter.category_id) === String(c.id) ? 'selected' : ''}>${c.name}</option>`).join('')}
          </select>
        </label>
        <button type="submit" class="btn-primary">Search</button>
        <button type="button" id="product-reset-btn" class="btn-sm">Reset</button>
      </form>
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

    document.getElementById('product-search-form').addEventListener('submit', (e) => {
      e.preventDefault();
      productFilter.q = document.getElementById('product-search-q').value.trim();
      productFilter.category_id = document.getElementById('product-search-cat').value;
      pages.products = 1;
      loadAll();
    });
    document.getElementById('product-search-cat').addEventListener('change', () => {
      productFilter.category_id = document.getElementById('product-search-cat').value;
      pages.products = 1;
      loadAll();
    });
    document.getElementById('product-reset-btn').addEventListener('click', () => {
      productFilter.q = '';
      productFilter.category_id = '';
      pages.products = 1;
      loadAll();
    });
  } else if (currentTab === 'categories') {
    container.innerHTML = `
      <form class="report-filters" id="category-search-form">
        <label>Search by Category
          <input id="category-search-q" type="text" value="${categoryFilter.q}" placeholder="Enter category name...">
        </label>
        <button type="submit" class="btn-primary">Search</button>
        <button type="button" id="category-reset-btn" class="btn-sm">Reset</button>
      </form>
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

    document.getElementById('category-search-form').addEventListener('submit', (e) => {
      e.preventDefault();
      categoryFilter.q = document.getElementById('category-search-q').value.trim();
      pages.categories = 1;
      loadAll();
    });
    document.getElementById('category-reset-btn').addEventListener('click', () => {
      categoryFilter.q = '';
      pages.categories = 1;
      loadAll();
    });
  } else if (currentTab === 'orders') {
    container.innerHTML = `
      <form class="report-filters" id="order-search-form">
        <label>Order Status
          <select id="order-search-status">
            <option value="">All Statuses</option>
            <option value="confirmed" ${orderFilter.status === 'confirmed' ? 'selected' : ''}>Confirmed</option>
            <option value="pending" ${orderFilter.status === 'pending' ? 'selected' : ''}>Pending</option>
            <option value="cancelled" ${orderFilter.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
            <option value="processing" ${orderFilter.status === 'processing' ? 'selected' : ''}>Processing</option>
            <option value="shipped" ${orderFilter.status === 'shipped' ? 'selected' : ''}>Shipped</option>
            <option value="completed" ${orderFilter.status === 'completed' ? 'selected' : ''}>Completed</option>
            <option value="delivered" ${orderFilter.status === 'delivered' ? 'selected' : ''}>Delivered</option>
          </select>
        </label>
        <label>From Date
          <input id="order-from-date" type="date" value="${orderFilter.fromDate}">
        </label>
        <label>To Date
          <input id="order-to-date" type="date" value="${orderFilter.toDate}">
        </label>
        <button type="submit" class="btn-primary">Search</button>
        <button type="button" id="order-reset-btn" class="btn-sm">Reset</button>
      </form>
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
                  ${['pending', 'processing', 'confirmed', 'shipped', 'completed', 'delivered', 'cancelled'].map((s) => `<option value="${s}" ${o.status === s ? 'selected' : ''}>${s}</option>`).join('')}
                </select>
              </td>
              <td>
                <a class="btn-sm" href="/order-details.html?id=${o.id}" style="text-decoration:none;color:inherit">View</a>
                <button class="btn-sm btn-danger" onclick="deleteItem('orders', ${o.id})">Delete</button>
              </td>
            </tr>
          `).join('') : '<tr><td colspan="7" class="empty-cell">No orders found.</td></tr>'}
        </tbody>
      </table>`;

    document.getElementById('order-search-form').addEventListener('submit', (e) => {
      e.preventDefault();
      orderFilter.status = document.getElementById('order-search-status').value;
      orderFilter.fromDate = document.getElementById('order-from-date').value;
      orderFilter.toDate = document.getElementById('order-to-date').value;
      pages.orders = 1;
      loadAll();
    });
    document.getElementById('order-search-status').addEventListener('change', () => {
      orderFilter.status = document.getElementById('order-search-status').value;
      pages.orders = 1;
      loadAll();
    });
    document.getElementById('order-reset-btn').addEventListener('click', () => {
      orderFilter.status = '';
      orderFilter.fromDate = '';
      orderFilter.toDate = '';
      pages.orders = 1;
      loadAll();
    });
  } else if (currentTab === 'sales') {
    const months = [
      ['', 'All Months'], ['1', 'Jan'], ['2', 'Feb'], ['3', 'Mar'], ['4', 'Apr'],
      ['5', 'May'], ['6', 'Jun'], ['7', 'Jul'], ['8', 'Aug'], ['9', 'Sep'],
      ['10', 'Oct'], ['11', 'Nov'], ['12', 'Dec']
    ];
    const years = ['', '2024', '2025', '2026', '2027'];
    const s = state.salesSummary;

    const statusBadgeClass = (st) => {
      const val = String(st || '').toLowerCase();
      if (val === 'completed' || val === 'delivered') return 'green';
      if (val === 'cancelled') return 'red';
      return 'orange';
    };

    container.innerHTML = `
      <div class="report-boxes">
        <div class="report-box green">
          <small>Total Completed Sales</small>
          <strong>QAR ${Number(s.completedAmount || 0).toLocaleString()}</strong>
          <span>${s.completedCount} completed order(s)</span>
        </div>
        <div class="report-box orange">
          <small>Total Pending / Processing</small>
          <strong>QAR ${Number(s.pendingAmount || 0).toLocaleString()}</strong>
          <span>${s.pendingCount} pending/processing order(s)</span>
        </div>
        <div class="report-box red">
          <small>Total Cancelled</small>
          <strong>QAR ${Number(s.cancelledAmount || 0).toLocaleString()}</strong>
          <span>${s.cancelledCount} cancelled order(s)</span>
        </div>
      </div>

      <div class="report-filters">
        <label>Month
          <select id="report-month">
            ${months.map(([val, label]) => `<option value="${val}" ${salesFilter.month === val ? 'selected' : ''}>${label}</option>`).join('')}
          </select>
        </label>
        <label>Year
          <select id="report-year">
            ${years.map((y) => `<option value="${y}" ${salesFilter.year === y ? 'selected' : ''}>${y || 'All Years'}</option>`).join('')}
          </select>
        </label>
        <label>Status
          <select id="report-status">
            <option value="" ${salesFilter.status === '' ? 'selected' : ''}>All Statuses</option>
            <option value="completed" ${salesFilter.status === 'completed' ? 'selected' : ''}>Completed</option>
            <option value="pending" ${salesFilter.status === 'pending' ? 'selected' : ''}>Pending / Processing</option>
            <option value="cancelled" ${salesFilter.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
          </select>
        </label>
      </div>

      <table>
        <thead><tr><th>Order #</th><th>Date</th><th>Customer</th><th>Items</th><th>Payment</th><th>Status</th><th>Amount</th><th>Action</th></tr></thead>
        <tbody>
          ${state.sales.length ? state.sales.map((o) => {
            const itemsCount = Array.isArray(o.items) ? o.items.reduce((sum, it) => sum + Number(it.qty || 0), 0) : 0;
            const dateStr = o.created_at ? new Date(o.created_at).toLocaleDateString() : '-';
            return `
              <tr>
                <td><b>${o.order_number}</b></td>
                <td>${dateStr}</td>
                <td>${o.customer_name}<br><small>${o.phone}</small></td>
                <td>${itemsCount} item(s)</td>
                <td>${o.payment_method}</td>
                <td><span class="badge ${statusBadgeClass(o.status)}">${o.status}</span></td>
                <td><b>QAR ${Number(o.total).toLocaleString()}</b></td>
                <td><a class="btn-sm" href="/order-details.html?id=${o.id}" style="text-decoration:none;color:inherit">View</a></td>
              </tr>`;
          }).join('') : '<tr><td colspan="8" class="empty-cell">No sales found for the selected filter.</td></tr>'}
        </tbody>
      </table>`;

    document.getElementById('report-month').addEventListener('change', (e) => {
      salesFilter.month = e.target.value;
      pages.sales = 1;
      loadAll();
    });
    document.getElementById('report-year').addEventListener('change', (e) => {
      salesFilter.year = e.target.value;
      pages.sales = 1;
      loadAll();
    });
    document.getElementById('report-status').addEventListener('change', (e) => {
      salesFilter.status = e.target.value;
      pages.sales = 1;
      loadAll();
    });
  } else {
    container.innerHTML = `
      <table>
        <thead><tr><th>From</th><th>Topic</th><th>Message</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          ${state.messages.length ? state.messages.map((m) => `
            <tr>
              <td><b>${m.name}</b><br><small>${m.email}</small></td>
              <td><span class="badge">${m.topic}</span></td>
              <td style="max-width:320px">${m.message}${m.admin_reply ? `<div style="margin-top:6px;padding:6px 8px;background:#f2ecfb;border-radius:6px;font-size:12px"><b>Reply:</b> ${m.admin_reply}</div>` : ''}</td>
              <td>
                <select onchange="updateStatus('messages', ${m.id}, this.value)">
                  ${['new', 'replied', 'closed'].map((s) => `<option value="${s}" ${m.status === s ? 'selected' : ''}>${s}</option>`).join('')}
                </select>
              </td>
              <td>
                <button class="btn-sm" onclick="replyMessage(${m.id})">✉️ Reply</button>
                <button class="btn-sm btn-danger" onclick="deleteItem('messages', ${m.id})">Delete</button>
              </td>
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

window.replyMessage = (id) => {
  const m = state.messages.find((x) => x.id === id);
  if (!m) return;
  openModal(`Reply to ${m.name}`, `
    <label>To<input type="email" value="${m.email}" readonly></label>
    <label>Subject<input name="subject" required value="Re: ${m.topic} - Mobilee Qatar"></label>
    <label>Original Message<textarea rows="2" readonly>${m.message}</textarea></label>
    <label>Your Reply<textarea name="replyMessage" rows="5" required placeholder="Type your email reply...">${m.admin_reply || ''}</textarea></label>
  `, async (fd) => {
    const res = await api(`/api/admin/messages/${id}/reply`, {
      method: 'POST',
      body: JSON.stringify({
        subject: fd.get('subject'),
        replyMessage: fd.get('replyMessage')
      })
    });
    if (res.emailSent) {
      alert(`Email reply sent to ${m.email}!`);
    } else {
      alert(`Reply saved in database, but email was not sent (${res.reason || 'Configure SMTP_USER & SMTP_PASS in admin/.env'}).`);
    }
  });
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

window.switchTab = (tab) => {
  currentTab = tab;
  document.querySelectorAll('.nav-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.tab === tab);
  });
  renderTab();
};

document.querySelectorAll('.nav-btn').forEach((btn) => {
  btn.addEventListener('click', () => window.switchTab(btn.dataset.tab));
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
if (['dashboard', 'products', 'categories', 'orders', 'sales', 'messages'].includes(initialHash)) {
  currentTab = initialHash;
  document.querySelectorAll('.nav-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.tab === currentTab);
  });
}

loadAll().catch(() => {});
