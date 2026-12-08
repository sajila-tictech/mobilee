class Order {
  /**
   * @param {import('./Database')} db
   */
  constructor(db) {
    this.db = db;
    this.table = 'orders';
  }

  async list(status = '') {
    const fields = [
      'id', 'order_number', 'customer_name', 'phone', 'email',
      'area', 'address', 'notes', 'delivery_method', 'delivery_fee',
      'payment_method', 'items', 'subtotal', 'total', 'status', 'created_at'
    ];
    const conditions = status ? [['status', status]] : [];
    return this.db.get_all(this.table, fields, conditions, { orderBy: 'id', direction: 'DESC' });
  }

  async paginate(filters = {}, page = 1, limit = 5) {
    const fields = [
      'id', 'order_number', 'customer_name', 'phone', 'email',
      'area', 'address', 'notes', 'delivery_method', 'delivery_fee',
      'payment_method', 'items', 'subtotal', 'total', 'status', 'created_at'
    ];
    const conditions = [];
    if (typeof filters === 'string') {
      if (filters) conditions.push(['status', filters]);
    } else if (filters && typeof filters === 'object') {
      if (filters.status) conditions.push(['status', filters.status]);
      if (filters.fromDate) {
        const start = new Date(`${filters.fromDate}T00:00:00`);
        if (!Number.isNaN(start.getTime())) conditions.push(['created_at', '>=', start]);
      }
      if (filters.toDate) {
        const end = new Date(`${filters.toDate}T00:00:00`);
        if (!Number.isNaN(end.getTime())) {
          end.setDate(end.getDate() + 1);
          conditions.push(['created_at', '<', end]);
        }
      }
    }
    return this.db.paginate(this.table, fields, conditions, {
      page,
      limit,
      orderBy: 'id',
      direction: 'DESC'
    });
  }

  async getById(id) {
    return this.db.get_row_by_id(this.table, id, [
      'id', 'order_number', 'customer_name', 'phone', 'email',
      'area', 'address', 'notes', 'delivery_method', 'delivery_fee',
      'payment_method', 'items', 'subtotal', 'total', 'status', 'created_at'
    ]);
  }

  async create(data) {
    const orderNumber = data.order_number || `MQ-${Math.floor(100000 + Math.random() * 900000)}`;
    return this.db.add(this.table, [
      ['order_number', orderNumber],
      ['customer_name', data.customer_name],
      ['phone', data.phone],
      ['email', data.email],
      ['area', data.area || 'Doha'],
      ['address', data.address],
      ['notes', data.notes || ''],
      ['delivery_method', data.delivery_method || 'Standard Delivery'],
      ['delivery_fee', Number(data.delivery_fee || 0)],
      ['payment_method', data.payment_method || 'Cash on Delivery'],
      ['items', JSON.stringify(data.items || [])],
      ['subtotal', Number(data.subtotal || 0)],
      ['total', Number(data.total || 0)],
      ['status', data.status || 'pending']
    ]);
  }

  async updateStatus(id, status) {
    const rows = await this.db.update(
      this.table,
      [['status', status]],
      [['id', id]]
    );
    return rows[0] || null;
  }

  async remove(id) {
    const rows = await this.db.delete(this.table, [['id', id]]);
    return rows[0] || null;
  }
}

module.exports = Order;
