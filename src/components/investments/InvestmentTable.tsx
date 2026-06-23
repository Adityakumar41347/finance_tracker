import React, { useState, useEffect, useCallback } from 'react';
import { Investment, INVESTMENT_TYPES } from '../../types';
import { getInvestments, deleteInvestment } from '../../api';
import { formatCurrency, formatDate, formatPercent } from '../../utils/format';
import InvestmentModal from './InvestmentModal';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Search, ChevronLeft, ChevronRight, Filter } from 'lucide-react';

const TYPE_BADGE: Record<string, string> = {
  'Mutual Fund': 'badge-blue', 'Stock': 'badge-green', 'ETF': 'badge-gold',
  'Bond': 'badge-blue', 'Cryptocurrency': 'badge-red',
};

export default function InvestmentTable() {
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Investment | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getInvestments({ page, limit: 10, search: search || undefined, type: typeFilter || undefined });
      setInvestments(res.data);
      setMeta(res.meta);
    } catch {
      toast.error('Failed to load investments');
    } finally {
      setLoading(false);
    }
  }, [page, search, typeFilter]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleDelete = async (id: string) => {
    try {
      await deleteInvestment(id);
      toast.success('Investment deleted');
      setDeleteConfirm(null);
      fetchData();
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <div>
      <div style={styles.toolbar}>
        <div style={styles.filters}>
          <div style={styles.searchWrap}>
            <Search size={15} color="var(--text-muted)" style={styles.searchIcon} />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search investments…"
              style={styles.searchInput}
            />
          </div>
          <div style={styles.filterWrap}>
            <Filter size={15} color="var(--text-muted)" style={styles.filterIcon} />
            <select
              value={typeFilter}
              onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}
              style={styles.select}
            >
              <option value="">All types</option>
              {INVESTMENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditTarget(null); setModalOpen(true); }}>
          <Plus size={16} /> Add Investment
        </button>
      </div>

      {loading ? (
        <div style={styles.empty}>Loading…</div>
      ) : investments.length === 0 ? (
        <div style={styles.empty}>
          <div style={styles.emptyIcon}>📊</div>
          <div style={styles.emptyText}>No investments yet</div>
          <div style={styles.emptyHint}>Add your first investment to get started</div>
        </div>
      ) : (
        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead>
              <tr>
                {['Name', 'Type', 'Invested', 'Current Value', 'Gain/Loss', 'Purchase Date', 'Actions'].map((h) => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {investments.map((inv) => {
                const gain = Number(inv.currentValue) - Number(inv.investedAmount);
                const gainPct = Number(inv.investedAmount) > 0 ? (gain / Number(inv.investedAmount)) * 100 : 0;
                return (
                  <tr key={inv.id} style={styles.tr}>
                    <td style={styles.td}>
                      <div style={styles.invName}>{inv.investmentName}</div>
                    </td>
                    <td style={styles.td}>
                      <span className={`badge ${TYPE_BADGE[inv.investmentType] || 'badge-blue'}`}>
                        {inv.investmentType}
                      </span>
                    </td>
                    <td style={styles.td}>{formatCurrency(Number(inv.investedAmount))}</td>
                    <td style={styles.td}>{formatCurrency(Number(inv.currentValue))}</td>
                    <td style={styles.td}>
                      <div style={{ color: gain >= 0 ? 'var(--green)' : 'var(--red)' }}>
                        {gain >= 0 ? '+' : ''}{formatCurrency(gain)}
                        <div style={{ fontSize: 12 }}>{formatPercent(gainPct)}</div>
                      </div>
                    </td>
                    <td style={{ ...styles.td, color: 'var(--text-secondary)' }}>{formatDate(inv.purchaseDate)}</td>
                    <td style={styles.td}>
                      <div style={styles.actions}>
                        <button
                          onClick={() => { setEditTarget(inv); setModalOpen(true); }}
                          style={styles.actionBtn}
                          title="Edit"
                        >
                          <Pencil size={15} />
                        </button>
                        {deleteConfirm === inv.id ? (
                          <div style={styles.confirmWrap}>
                            <button onClick={() => handleDelete(inv.id)} className="btn btn-danger" style={{ padding: '4px 10px', fontSize: 12 }}>Confirm</button>
                            <button onClick={() => setDeleteConfirm(null)} className="btn btn-ghost" style={{ padding: '4px 10px', fontSize: 12 }}>Cancel</button>
                          </div>
                        ) : (
                          <button onClick={() => setDeleteConfirm(inv.id)} style={{ ...styles.actionBtn, color: 'var(--red)' }} title="Delete">
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {meta.totalPages > 1 && (
        <div style={styles.pagination}>
          <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            Showing {(meta.page - 1) * meta.limit + 1}–{Math.min(meta.page * meta.limit, meta.total)} of {meta.total}
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="btn btn-ghost" style={{ padding: '6px 12px' }}>
              <ChevronLeft size={16} />
            </button>
            <button disabled={page === meta.totalPages} onClick={() => setPage(p => p + 1)} className="btn btn-ghost" style={{ padding: '6px 12px' }}>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {modalOpen && (
        <InvestmentModal
          investment={editTarget}
          onClose={() => { setModalOpen(false); setEditTarget(null); }}
          onSaved={fetchData}
        />
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  toolbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, gap: 12, flexWrap: 'wrap' },
  filters: { display: 'flex', gap: 12, flexWrap: 'wrap' },
  searchWrap: { position: 'relative' },
  searchIcon: { position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' },
  searchInput: {
    background: 'var(--bg-card)', border: '1px solid var(--border-light)',
    borderRadius: 8, padding: '9px 12px 9px 32px', color: 'var(--text-primary)',
    fontSize: 14, outline: 'none', width: 220,
  },
  filterWrap: { position: 'relative' },
  filterIcon: { position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', zIndex: 1 },
  select: {
    background: 'var(--bg-card)', border: '1px solid var(--border-light)',
    borderRadius: 8, padding: '9px 12px 9px 32px', color: 'var(--text-primary)',
    fontSize: 14, outline: 'none', appearance: 'none', cursor: 'pointer',
  },
  tableWrap: { overflowX: 'auto', borderRadius: 12, border: '1px solid var(--border)' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: {
    background: 'var(--bg-secondary)', padding: '12px 16px',
    textAlign: 'left', fontSize: 12, fontWeight: 600,
    color: 'var(--text-muted)', letterSpacing: '0.05em',
    textTransform: 'uppercase', whiteSpace: 'nowrap',
  },
  tr: { borderBottom: '1px solid var(--border)', transition: 'background 0.1s' },
  td: { padding: '14px 16px', fontSize: 14, verticalAlign: 'middle' },
  invName: { fontWeight: 500, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  actions: { display: 'flex', gap: 8, alignItems: 'center' },
  actionBtn: { background: 'none', border: 'none', color: 'var(--text-secondary)', padding: 6, borderRadius: 6 },
  confirmWrap: { display: 'flex', gap: 6 },
  pagination: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, padding: '0 4px' },
  empty: { textAlign: 'center', padding: '60px 20px' },
  emptyIcon: { fontSize: 40, marginBottom: 12 },
  emptyText: { fontSize: 18, fontWeight: 600, marginBottom: 6 },
  emptyHint: { color: 'var(--text-secondary)', fontSize: 14 },
};
