class Product {
  /**
   * @param {import('./Database')} db
   */
  constructor(db) {
    this.db = db;
    this.table = 'products';
  }

  async list(filters = {}) {
    const fields = [
      'id', 'category_id', 'name', 'slug', 'subtitle', 'description',
      'price', 'old_price', 'discount_percent', 'rating', 'reviews_count',
      'image_url', 'stock', 'is_flash_deal', 'is_active', 'created_at'
    ];
    const conditions = [];
    if (filters.onlyActive) conditions.push(['is_active', true]);
    if (filters.category_id) conditions.push(['category_id', Number(filters.category_id)]);
    if (filters.is_flash_deal !== undefined) conditions.push(['is_flash_deal', Boolean(filters.is_flash_deal)]);
    if (filters.q) conditions.push(['name', 'ILIKE', `%${filters.q.trim()}%`]);
    if (filters.minPrice) conditions.push(['price', '>=', Number(filters.minPrice)]);
    if (filters.maxPrice) conditions.push(['price', '<=', Number(filters.maxPrice)]);

    const orderBy = filters.sort === 'low' || filters.sort === 'high' ? 'price' : 'id';
    const direction = filters.sort === 'high' ? 'DESC' : 'ASC';
    return this.db.get_all(this.table, fields, conditions, { orderBy, direction });
  }

  async paginate(filters = {}, page = 1, limit = 5) {
    const fields = [
      'id', 'category_id', 'name', 'slug', 'subtitle', 'description',
      'price', 'old_price', 'discount_percent', 'rating', 'reviews_count',
      'image_url', 'stock', 'is_flash_deal', 'is_active', 'created_at'
    ];
    const conditions = [];
    if (filters.onlyActive) conditions.push(['is_active', true]);
    if (filters.category_id) conditions.push(['category_id', Number(filters.category_id)]);
    if (filters.is_flash_deal !== undefined) conditions.push(['is_flash_deal', Boolean(filters.is_flash_deal)]);
    if (filters.q) conditions.push(['name', 'ILIKE', `%${filters.q.trim()}%`]);
    if (filters.minPrice) conditions.push(['price', '>=', Number(filters.minPrice)]);
    if (filters.maxPrice) conditions.push(['price', '<=', Number(filters.maxPrice)]);

    const orderBy = filters.sort === 'low' || filters.sort === 'high' ? 'price' : 'id';
    const direction = filters.sort === 'high' ? 'DESC' : 'ASC';
    return this.db.paginate(this.table, fields, conditions, { page, limit, orderBy, direction });
  }

  async getById(id) {
    return this.db.get_row_by_id(this.table, id, [
      'id', 'category_id', 'name', 'slug', 'subtitle', 'description',
      'price', 'old_price', 'discount_percent', 'rating', 'reviews_count',
      'image_url', 'stock', 'is_flash_deal', 'is_active', 'created_at'
    ]);
  }

  async create(data) {
    const slug = (data.slug || data.name || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') + '-' + Date.now().toString().slice(-4);

    return this.db.add(this.table, [
      ['category_id', data.category_id ? Number(data.category_id) : null],
      ['name', data.name],
      ['slug', slug],
      ['subtitle', data.subtitle || ''],
      ['description', data.description || ''],
      ['price', Number(data.price || 0)],
      ['old_price', data.old_price ? Number(data.old_price) : null],
      ['discount_percent', Number(data.discount_percent || 0)],
      ['rating', Number(data.rating || 4.8)],
      ['reviews_count', Number(data.reviews_count || 0)],
      ['image_url', data.image_url || ''],
      ['stock', Number(data.stock || 0)],
      ['is_flash_deal', Boolean(data.is_flash_deal)],
      ['is_active', data.is_active !== false]
    ]);
  }

  async update(id, data) {
    const fields = [];
    if (data.category_id !== undefined) fields.push(['category_id', data.category_id ? Number(data.category_id) : null]);
    if (data.name !== undefined) fields.push(['name', data.name]);
    if (data.subtitle !== undefined) fields.push(['subtitle', data.subtitle]);
    if (data.description !== undefined) fields.push(['description', data.description]);
    if (data.price !== undefined) fields.push(['price', Number(data.price)]);
    if (data.old_price !== undefined) fields.push(['old_price', data.old_price ? Number(data.old_price) : null]);
    if (data.discount_percent !== undefined) fields.push(['discount_percent', Number(data.discount_percent)]);
    if (data.image_url !== undefined) fields.push(['image_url', data.image_url]);
    if (data.stock !== undefined) fields.push(['stock', Number(data.stock)]);
    if (data.is_flash_deal !== undefined) fields.push(['is_flash_deal', Boolean(data.is_flash_deal)]);
    if (data.is_active !== undefined) fields.push(['is_active', Boolean(data.is_active)]);
    const rows = await this.db.update(this.table, fields, [['id', id]]);
    return rows[0] || null;
  }

  async remove(id) {
    const rows = await this.db.delete(this.table, [['id', id]]);
    return rows[0] || null;
  }
}

module.exports = Product;
