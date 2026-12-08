class ContactMessage {
  /**
   * @param {import('./Database')} db
   */
  constructor(db) {
    this.db = db;
    this.table = 'contact_messages';
  }

  async list(status = '') {
    const fields = ['id', 'name', 'email', 'phone', 'topic', 'message', 'status', 'admin_reply', 'replied_at', 'created_at'];
    const conditions = status ? [['status', status]] : [];
    return this.db.get_all(this.table, fields, conditions, { orderBy: 'id', direction: 'DESC' });
  }

  async paginate(status = '', page = 1, limit = 5) {
    const fields = ['id', 'name', 'email', 'phone', 'topic', 'message', 'status', 'admin_reply', 'replied_at', 'created_at'];
    const conditions = status ? [['status', status]] : [];
    return this.db.paginate(this.table, fields, conditions, {
      page,
      limit,
      orderBy: 'id',
      direction: 'DESC'
    });
  }

  async getById(id) {
    return this.db.get_row_by_id(this.table, id, ['id', 'name', 'email', 'phone', 'topic', 'message', 'status', 'admin_reply', 'replied_at', 'created_at']);
  }

  async create(data) {
    return this.db.add(this.table, [
      ['name', data.name],
      ['email', data.email],
      ['phone', data.phone || ''],
      ['topic', data.topic || 'General Inquiry'],
      ['message', data.message],
      ['status', 'new']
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

  async saveReply(id, replyText) {
    const rows = await this.db.update(
      this.table,
      [
        ['admin_reply', replyText],
        ['replied_at', new Date()],
        ['status', 'replied']
      ],
      [['id', id]]
    );
    return rows[0] || null;
  }

  async remove(id) {
    const rows = await this.db.delete(this.table, [['id', id]]);
    return rows[0] || null;
  }
}

module.exports = ContactMessage;
