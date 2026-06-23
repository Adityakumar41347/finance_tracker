import React, { useState, useEffect } from 'react';
import { Investment, InvestmentFormData, INVESTMENT_TYPES } from '../../types';
import { createInvestment, updateInvestment } from '../../api';
import toast from 'react-hot-toast';
import { X } from 'lucide-react';

interface Props {
  investment?: Investment | null;
  onClose: () => void;
  onSaved: () => void;
}

const empty: InvestmentFormData = {
  investmentName: '', investmentType: 'Mutual Fund',
  investedAmount: '', currentValue: '', purchaseDate: '',
};

export default function InvestmentModal({ investment, onClose, onSaved }: Props) {
  const [form, setForm] = useState<InvestmentFormData>(empty);
  const [loading, setLoading] = useState(false);
  const isEdit = !!investment;

  useEffect(() => {
    if (investment) {
      setForm({
        investmentName: investment.investmentName,
        investmentType: investment.investmentType,
        investedAmount: investment.investedAmount.toString(),
        currentValue: investment.currentValue.toString(),
        purchaseDate: investment.purchaseDate,
      });
    }
  }, [investment]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        investedAmount: parseFloat(form.investedAmount),
        currentValue: parseFloat(form.currentValue),
      };
      if (isEdit) {
        await updateInvestment(investment!.id, payload);
        toast.success('Investment updated');
      } else {
        await createInvestment(payload as any);
        toast.success('Investment added');
      }
      onSaved();
      onClose();
    } catch (err: any) {
      const msg = err.response?.data?.message;
      toast.error(Array.isArray(msg) ? msg[0] : msg || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { key: 'investmentName', label: 'Investment Name', type: 'text', placeholder: 'e.g. HDFC Flexi Cap Fund' },
    { key: 'investedAmount', label: 'Invested Amount (₹)', type: 'number', placeholder: '10000' },
    { key: 'currentValue', label: 'Current Value (₹)', type: 'number', placeholder: '12500' },
    { key: 'purchaseDate', label: 'Purchase Date', type: 'date', placeholder: '' },
  ];

  return (
    <div style={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={styles.modal}>
        <div style={styles.header}>
          <h2 style={styles.title}>{isEdit ? 'Edit Investment' : 'Add Investment'}</h2>
          <button onClick={onClose} style={styles.closeBtn}><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          {fields.map(({ key, label, type, placeholder }) => (
            <div key={key} style={styles.field}>
              <label style={styles.label}>{label}</label>
              <input
                type={type}
                value={(form as any)[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                placeholder={placeholder}
                required
                min={type === 'number' ? '0.01' : undefined}
                step={type === 'number' ? '0.01' : undefined}
                style={styles.input}
              />
            </div>
          ))}

          <div style={styles.field}>
            <label style={styles.label}>Investment Type</label>
            <select
              value={form.investmentType}
              onChange={(e) => setForm({ ...form, investmentType: e.target.value })}
              style={styles.select}
            >
              {INVESTMENT_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div style={styles.actions}>
            <button type="button" onClick={onClose} className="btn btn-ghost">Cancel</button>
            <button type="submit" disabled={loading} className="btn btn-primary">
              {loading ? 'Saving…' : isEdit ? 'Save changes' : 'Add investment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 1000, padding: 16,
  },
  modal: {
    background: 'var(--bg-card)', border: '1px solid var(--border)',
    borderRadius: 16, width: '100%', maxWidth: 500,
    maxHeight: '90vh', overflow: 'auto',
  },
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '24px 24px 0',
  },
  title: { fontSize: 20 },
  closeBtn: { background: 'none', border: 'none', color: 'var(--text-muted)', padding: 4 },
  form: { padding: 24, display: 'flex', flexDirection: 'column', gap: 16 },
  field: { display: 'flex', flexDirection: 'column', gap: 6 },
  label: { fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)' },
  input: {
    background: 'var(--bg-secondary)', border: '1px solid var(--border-light)',
    borderRadius: 8, padding: '10px 12px', color: 'var(--text-primary)',
    fontSize: 14, outline: 'none', width: '100%',
  },
  select: {
    background: 'var(--bg-secondary)', border: '1px solid var(--border-light)',
    borderRadius: 8, padding: '10px 12px', color: 'var(--text-primary)',
    fontSize: 14, outline: 'none', width: '100%',
  },
  actions: { display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 },
};
