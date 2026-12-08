const { Pool } = require('pg');

const IDENTIFIER_RE = /^[a-zA-Z_][a-zA-Z0-9_]*$/;
const ALLOWED_OPERATORS = new Set(['=', '!=', '<>', '>', '>=', '<', '<=', 'ILIKE', 'LIKE']);

function assertIdentifier(name, label = 'identifier') {
  if (typeof name !== 'string' || !IDENTIFIER_RE.test(name)) {
    throw new Error(`Invalid SQL ${label}: "${name}"`);
  }
  return `"${name}"`;
}

function normalizePair(entry) {
  if (Array.isArray(entry) && entry.length >= 2) {
    return [entry[0], entry[1]];
  }
  if (entry && typeof entry === 'object' && 'column' in entry) {
    return [entry.column, entry.value];
  }
  throw new Error('Field entries must be [column, value] arrays.');
}

function buildWhereClause(conditions = [], startIndex = 1) {
  if (!Array.isArray(conditions)) {
    throw new Error('conditions must be passed as an array.');
  }
  if (conditions.length === 0) {
    return { clause: '', values: [], nextIndex: startIndex };
  }

  const parts = [];
  const values = [];
  let idx = startIndex;

  for (const cond of conditions) {
    if (!Array.isArray(cond) || cond.length < 2 || cond.length > 3) {
      throw new Error('Each condition must be [column, value] or [column, operator, value].');
    }
    const col = assertIdentifier(cond[0], 'column');
    const op = cond.length === 3 ? String(cond[1]).toUpperCase() : '=';
    const val = cond.length === 3 ? cond[2] : cond[1];

    if (val === null && (op === '=' || op === '!=' || op === '<>')) {
      parts.push(`${col} IS ${op === '=' ? 'NULL' : 'NOT NULL'}`);
      continue;
    }

    if (!ALLOWED_OPERATORS.has(op)) {
      throw new Error(`Unsupported SQL operator: "${op}"`);
    }

    parts.push(`${col} ${op} $${idx++}`);
    values.push(val);
  }

  return {
    clause: ` WHERE ${parts.join(' AND ')}`,
    values,
    nextIndex: idx
  };
}

/**
 * Common PostgreSQL Database class.
 * All module classes pass fields and conditions as arrays.
 */
class Database {
  constructor(connectionString = process.env.DATABASE_URL) {
    this.pool = new Pool({
      connectionString: connectionString || 'postgresql://postgres:postgres@localhost:5432/mobilee_qatar'
    });
  }

  async query(sql, params = []) {
    return this.pool.query(sql, params);
  }

  /**
   * Insert a new row.
   * @param {string} table
   * @param {Array<[string, any]>} fields
   */
  async add(table, fields = []) {
    if (!Array.isArray(fields) || fields.length === 0) {
      throw new Error('fields must be a non-empty array of [column, value] pairs.');
    }
    const safeTable = assertIdentifier(table, 'table');
    const columns = [];
    const placeholders = [];
    const values = [];

    fields.forEach((entry, index) => {
      const [col, val] = normalizePair(entry);
      columns.push(assertIdentifier(col, 'column'));
      placeholders.push(`$${index + 1}`);
      values.push(val);
    });

    const sql = `INSERT INTO ${safeTable} (${columns.join(', ')}) VALUES (${placeholders.join(', ')}) RETURNING *`;
    const result = await this.pool.query(sql, values);
    return result.rows[0];
  }

  /**
   * Update rows matching conditions.
   * @param {string} table
   * @param {Array<[string, any]>} fields
   * @param {Array<[string, any] | [string, string, any]>} conditions
   */
  async update(table, fields = [], conditions = []) {
    if (!Array.isArray(fields) || fields.length === 0) {
      throw new Error('fields must be a non-empty array of [column, value] pairs.');
    }
    if (!Array.isArray(conditions) || conditions.length === 0) {
      throw new Error('conditions must be a non-empty array for update().');
    }

    const safeTable = assertIdentifier(table, 'table');
    const setParts = [];
    const values = [];
    let idx = 1;

    for (const entry of fields) {
      const [col, val] = normalizePair(entry);
      setParts.push(`${assertIdentifier(col, 'column')} = $${idx++}`);
      values.push(val);
    }

    const where = buildWhereClause(conditions, idx);
    values.push(...where.values);

    const sql = `UPDATE ${safeTable} SET ${setParts.join(', ')}${where.clause} RETURNING *`;
    const result = await this.pool.query(sql, values);
    return result.rows;
  }

  /**
   * Fetch all rows matching optional conditions.
   * @param {string} table
   * @param {Array<string>} fields
   * @param {Array<[string, any] | [string, string, any]>} conditions
   * @param {{ orderBy?: string, direction?: 'ASC'|'DESC', limit?: number }} options
   */
  async get_all(table, fields = ['*'], conditions = [], options = {}) {
    if (!Array.isArray(fields) || fields.length === 0) {
      throw new Error('fields must be an array of column names.');
    }

    const safeTable = assertIdentifier(table, 'table');
    const selectCols = fields.map((f) => (f === '*' ? '*' : assertIdentifier(f, 'column'))).join(', ');
    const where = buildWhereClause(conditions, 1);

    let sql = `SELECT ${selectCols} FROM ${safeTable}${where.clause}`;

    if (options.orderBy) {
      const safeOrder = assertIdentifier(options.orderBy, 'orderBy column');
      const dir = String(options.direction || 'ASC').toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
      sql += ` ORDER BY ${safeOrder} ${dir}`;
    }

    if (Number.isInteger(options.limit) && options.limit > 0) {
      sql += ` LIMIT ${options.limit}`;
    }

    if (Number.isInteger(options.offset) && options.offset >= 0) {
      sql += ` OFFSET ${options.offset}`;
    }

    const result = await this.pool.query(sql, where.values);
    return result.rows;
  }

  /**
   * Fetch paginated rows and total count.
   * @param {string} table
   * @param {Array<string>} fields
   * @param {Array<[string, any] | [string, string, any]>} conditions
   * @param {{ page?: number, limit?: number, orderBy?: string, direction?: 'ASC'|'DESC' }} options
   */
  async paginate(table, fields = ['*'], conditions = [], options = {}) {
    const safeTable = assertIdentifier(table, 'table');
    const page = Math.max(1, Number.parseInt(options.page, 10) || 1);
    const limit = Math.max(1, Math.min(100, Number.parseInt(options.limit, 10) || 5));
    const offset = (page - 1) * limit;

    const where = buildWhereClause(conditions, 1);
    const countSql = `SELECT COUNT(*)::int AS total FROM ${safeTable}${where.clause}`;
    const countRes = await this.pool.query(countSql, where.values);
    const total = countRes.rows[0]?.total || 0;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const safeOffset = (safePage - 1) * limit;

    const data = await this.get_all(table, fields, conditions, {
      orderBy: options.orderBy,
      direction: options.direction,
      limit,
      offset: safeOffset
    });

    return {
      data,
      pagination: {
        page: safePage,
        limit,
        total,
        totalPages
      }
    };
  }

  /**
   * Fetch a single row by ID.
   * @param {string} table
   * @param {number|string} id
   * @param {Array<string>} fields
   * @param {string} idColumn
   */
  async get_row_by_id(table, id, fields = ['*'], idColumn = 'id') {
    const rows = await this.get_all(table, fields, [[idColumn, id]], { limit: 1 });
    return rows[0] || null;
  }

  /**
   * Delete rows matching conditions.
   * @param {string} table
   * @param {Array<[string, any] | [string, string, any]>} conditions
   */
  async delete(table, conditions = []) {
    if (!Array.isArray(conditions) || conditions.length === 0) {
      throw new Error('conditions must be a non-empty array for delete().');
    }
    const safeTable = assertIdentifier(table, 'table');
    const where = buildWhereClause(conditions, 1);
    const sql = `DELETE FROM ${safeTable}${where.clause} RETURNING *`;
    const result = await this.pool.query(sql, where.values);
    return result.rows;
  }
}

module.exports = Database;
