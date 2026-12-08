class Category {
  /**
   * @param {import('./Database')} db
   */
  constructor(db) {
    this.db = db;
    this.table = 'categories';
  }

  async list(onlyActive = false) {
    const fields = ['id', 'name', 'slug', 'icon', 'image_url', 'sort_order', 'is_active', 'created_at'];
    const conditions = onlyActive ? [['is_active', true]] : [];
    return this.db.get_all(this.table, fields, conditions, { orderBy: 'sort_order', direction: 'ASC' });
  }

  async paginate(filters = {}, page = 1, limit = 5) {
    const fields = ['id', 'name', 'slug', 'icon', 'image_url', 'sort_order', 'is_active', 'created_at'];
    const conditions = [];
    if (typeof filters === 'boolean') {
      if (filters) conditions.push(['is_active', true]);
    } else if (filters && typeof filters === 'object') {
      if (filters.onlyActive) conditions.push(['is_active', true]);
      if (filters.q) conditions.push(['name', 'ILIKE', `%${String(filters.q).trim()}%`]);
    }
    return this.db.paginate(this.table, fields, conditions, {
      page,
      limit,
      orderBy: 'sort_order',
      direction: 'ASC'
    });
  }

  async getById(id) {
    return this.db.get_row_by_id(this.table, id, ['id', 'name', 'slug', 'icon', 'image_url', 'sort_order', 'is_active', 'created_at']);
  }

  async create(data) {
    const slug = (data.slug || data.name || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    return this.db.add(this.table, [
      ['name', data.name],
      ['slug', slug],
      ['icon', data.icon || '📱'],
      ['image_url', data.image_url || ''],
      ['sort_order', Number(data.sort_order || 0)],
      ['is_active', data.is_active !== false]
    ]);
  }

  async update(id, data) {
    const fields = [];
    if (data.name !== undefined) fields.push(['name', data.name]);
    if (data.slug !== undefined) fields.push(['slug', data.slug]);
    if (data.icon !== undefined) fields.push(['icon', data.icon]);
    if (data.image_url !== undefined) fields.push(['image_url', data.image_url]);
    if (data.sort_order !== undefined) fields.push(['sort_order', Number(data.sort_order)]);
    if (data.is_active !== undefined) fields.push(['is_active', Boolean(data.is_active)]);
    const rows = await this.db.update(this.table, fields, [['id', id]]);
    return rows[0] || null;
  }

  async remove(id) {
    const rows = await this.db.delete(this.table, [['id', id]]);
    return rows[0] || null;
  }
}

module.exports = Category;
