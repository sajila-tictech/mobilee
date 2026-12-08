const crypto = require('crypto');

class Login {
  /**
   * @param {import('./Database')} db
   * @param {string} secret
   */
  constructor(db, secret = process.env.ADMIN_SECRET || 'mobilee-qatar-dev-secret') {
    this.db = db;
    this.table = 'admins';
    this.secret = secret;
    this.cookieName = 'mobilee_admin_token';
  }

  hashPassword(password) {
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(password, salt, 64).toString('hex');
    return `${salt}:${hash}`;
  }

  verifyPassword(password, storedHash) {
    if (!storedHash || !storedHash.includes(':')) return false;
    const [salt, key] = storedHash.split(':');
    const derived = crypto.scryptSync(password, salt, 64);
    const keyBuf = Buffer.from(key, 'hex');
    if (derived.length !== keyBuf.length) return false;
    return crypto.timingSafeEqual(derived, keyBuf);
  }

  createToken(admin) {
    const payload = Buffer.from(
      JSON.stringify({
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
        exp: Date.now() + 1000 * 60 * 60 * 24 * 7
      })
    ).toString('base64url');
    const sig = crypto.createHmac('sha256', this.secret).update(payload).digest('base64url');
    return `${payload}.${sig}`;
  }

  verifyToken(token) {
    if (!token || !token.includes('.')) return null;
    const [payload, sig] = token.split('.');
    const expected = crypto.createHmac('sha256', this.secret).update(payload).digest('base64url');
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    try {
      const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
      if (!data.exp || data.exp < Date.now()) return null;
      return data;
    } catch {
      return null;
    }
  }

  async ensureDefaultAdmin() {
    const email = process.env.DEFAULT_ADMIN_EMAIL || 'admin@mobileeqatar.com';
    const existing = await this.db.get_all(
      this.table,
      ['id', 'email'],
      [['email', email]],
      { limit: 1 }
    );
    if (existing.length > 0) return existing[0];

    const name = process.env.DEFAULT_ADMIN_NAME || 'Mobilee Admin';
    const password = process.env.DEFAULT_ADMIN_PASSWORD || 'Admin@12345';
    return this.db.add(this.table, [
      ['name', name],
      ['email', email],
      ['password_hash', this.hashPassword(password)],
      ['role', 'admin']
    ]);
  }

  async authenticate(email, password) {
    const rows = await this.db.get_all(
      this.table,
      ['id', 'name', 'email', 'password_hash', 'role'],
      [['email', String(email || '').trim().toLowerCase()]],
      { limit: 1 }
    );
    const admin = rows[0];
    if (!admin || !this.verifyPassword(password, admin.password_hash)) {
      return null;
    }
    const token = this.createToken(admin);
    return {
      token,
      admin: { id: admin.id, name: admin.name, email: admin.email, role: admin.role }
    };
  }

  async getCurrentAdmin(id) {
    return this.db.get_row_by_id(this.table, id, ['id', 'name', 'email', 'role', 'created_at']);
  }

  requireAuth() {
    return (req, res, next) => {
      const bearer = req.headers.authorization?.startsWith('Bearer ')
        ? req.headers.authorization.slice(7)
        : null;
      const token = req.cookies?.[this.cookieName] || bearer;
      const session = this.verifyToken(token);
      if (!session) {
        return res.status(401).json({ error: 'Unauthorized. Please log in.' });
      }
      req.admin = session;
      return next();
    };
  }
}

module.exports = Login;
