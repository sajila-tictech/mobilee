class SalesReport {
  /**
   * @param {import('./Database')} db
   */
  constructor(db) {
    this.db = db;
    this.table = 'orders';
  }

  buildDateConditions(year, month) {
    const conditions = [];
    const y = Number.parseInt(year, 10);
    const m = Number.parseInt(month, 10);

    if (y && m >= 1 && m <= 12) {
      const start = new Date(y, m - 1, 1, 0, 0, 0, 0);
      const end = new Date(y, m, 1, 0, 0, 0, 0);
      conditions.push(['created_at', '>=', start]);
      conditions.push(['created_at', '<', end]);
    } else if (y) {
      const start = new Date(y, 0, 1, 0, 0, 0, 0);
      const end = new Date(y + 1, 0, 1, 0, 0, 0, 0);
      conditions.push(['created_at', '>=', start]);
      conditions.push(['created_at', '<', end]);
    }
    return conditions;
  }

  normalizeStatusGroup(status) {
    const s = String(status || '').toLowerCase();
    if (s === 'completed' || s === 'delivered') return 'completed';
    if (s === 'cancelled') return 'cancelled';
    return 'pending';
  }

  async getReport({ year = '', month = '', status = '', page = 1, limit = 5 } = {}) {
    const fields = [
      'id', 'order_number', 'customer_name', 'phone', 'area',
      'payment_method', 'delivery_method', 'items', 'subtotal', 'delivery_fee',
      'total', 'status', 'created_at'
    ];
    const dateConditions = this.buildDateConditions(year, month);

    // Fetch all rows in the selected month/year to compute exact totals for the 3 summary boxes
    const allInPeriod = await this.db.get_all(
      this.table,
      fields,
      dateConditions,
      { orderBy: 'id', direction: 'DESC' }
    );

    const mFilter = Number.parseInt(month, 10);
    const yFilter = Number.parseInt(year, 10);
    const periodRows = (!yFilter && mFilter >= 1 && mFilter <= 12)
      ? allInPeriod.filter((r) => new Date(r.created_at).getMonth() + 1 === mFilter)
      : allInPeriod;

    const summary = {
      completedAmount: 0,
      completedCount: 0,
      pendingAmount: 0,
      pendingCount: 0,
      cancelledAmount: 0,
      cancelledCount: 0
    };

    for (const row of periodRows) {
      const amount = Number(row.total || 0);
      const group = this.normalizeStatusGroup(row.status);
      if (group === 'completed') {
        summary.completedAmount += amount;
        summary.completedCount += 1;
      } else if (group === 'cancelled') {
        summary.cancelledAmount += amount;
        summary.cancelledCount += 1;
      } else {
        summary.pendingAmount += amount;
        summary.pendingCount += 1;
      }
    }

    const wantedStatus = String(status || '').toLowerCase();
    const filteredRows = wantedStatus
      ? periodRows.filter((row) => this.normalizeStatusGroup(row.status) === wantedStatus)
      : periodRows;

    const safeLimit = Math.max(1, Math.min(100, Number.parseInt(limit, 10) || 5));
    const total = filteredRows.length;
    const totalPages = Math.max(1, Math.ceil(total / safeLimit));
    const safePage = Math.min(Math.max(1, Number.parseInt(page, 10) || 1), totalPages);
    const startIdx = (safePage - 1) * safeLimit;

    return {
      summary,
      data: filteredRows.slice(startIdx, startIdx + safeLimit),
      pagination: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages
      }
    };
  }
}

module.exports = SalesReport;
