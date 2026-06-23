import React, { useEffect, useState } from 'react';
import { PortfolioSummary } from '../../types';
import { getPortfolioSummary } from '../../api';
import { formatCurrency, formatPercent } from '../../utils/format';
import { TrendingUp, TrendingDown, DollarSign, Activity, Briefcase } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

const COLORS = ['#4f8ef7', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4', '#ec4899', '#84cc16'];

export default function PortfolioSummaryPanel() {
  const [summary, setSummary] = useState<PortfolioSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPortfolioSummary()
      .then(setSummary)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={styles.loading}>Loading summary…</div>;
  if (!summary) return null;

  const isProfit = summary.profit >= 0;

  const cards = [
    {
      label: 'Total Invested',
      value: formatCurrency(summary.totalInvested),
      icon: <DollarSign size={20} color="var(--accent)" />,
      bg: 'var(--accent-glow)',
    },
    {
      label: 'Current Value',
      value: formatCurrency(summary.currentValue),
      icon: <Activity size={20} color="var(--green)" />,
      bg: 'var(--green-bg)',
    },
    {
      label: isProfit ? 'Total Profit' : 'Total Loss',
      value: formatCurrency(Math.abs(summary.profit)),
      sub: formatPercent(summary.profitPercentage),
      icon: isProfit ? <TrendingUp size={20} color="var(--green)" /> : <TrendingDown size={20} color="var(--red)" />,
      bg: isProfit ? 'var(--green-bg)' : 'var(--red-bg)',
      color: isProfit ? 'var(--green)' : 'var(--red)',
    },
    {
      label: 'Total Holdings',
      value: summary.totalInvestments.toString(),
      icon: <Briefcase size={20} color="var(--gold)" />,
      bg: 'var(--gold-bg)',
    },
  ];

  return (
    <div>
      <div style={styles.grid}>
        {cards.map((card) => (
          <div key={card.label} style={{ ...styles.card, ...(card.color ? { borderColor: card.color + '33' } : {}) }}>
            <div style={{ ...styles.iconWrap, background: card.bg }}>{card.icon}</div>
            <div>
              <div style={styles.cardLabel}>{card.label}</div>
              <div style={{ ...styles.cardValue, ...(card.color ? { color: card.color } : {}) }}>
                {card.value}
              </div>
              {card.sub && (
                <div style={{ fontSize: 13, color: card.color, marginTop: 2 }}>{card.sub}</div>
              )}
            </div>
          </div>
        ))}
      </div>

      {summary.breakdown.length > 0 && (
        <div style={styles.breakdown}>
          <h3 style={styles.breakdownTitle}>Allocation by Type</h3>
          <div style={styles.breakdownContent}>
            <div style={{ width: 200, height: 200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={summary.breakdown}
                    dataKey="currentValue"
                    nameKey="type"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    innerRadius={40}
                  >
                    {summary.breakdown.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v: any) => formatCurrency(Number(v))}
                    contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8 }}
                    labelStyle={{ color: 'var(--text-primary)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div style={styles.legend}>
              {summary.breakdown.map((b, i) => (
                <div key={b.type} style={styles.legendItem}>
                  <div style={{ ...styles.dot, background: COLORS[i % COLORS.length] }} />
                  <div>
                    <div style={styles.legendType}>{b.type}</div>
                    <div style={styles.legendValue}>
                      {formatCurrency(b.currentValue)}
                      <span style={{ color: b.profit >= 0 ? 'var(--green)' : 'var(--red)', marginLeft: 6 }}>
                        {formatPercent(b.profitPercentage)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  loading: { color: 'var(--text-secondary)', padding: 20 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 16, marginBottom: 24 },
  card: {
    background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12,
    padding: 20, display: 'flex', alignItems: 'center', gap: 16,
  },
  iconWrap: { width: 44, height: 44, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  cardLabel: { fontSize: 12, color: 'var(--text-muted)', marginBottom: 4, fontWeight: 500 },
  cardValue: { fontSize: 22, fontWeight: 700, fontFamily: 'Space Grotesk,sans-serif' },
  breakdown: { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: 24 },
  breakdownTitle: { fontSize: 16, marginBottom: 20 },
  breakdownContent: { display: 'flex', gap: 32, alignItems: 'center', flexWrap: 'wrap' },
  legend: { display: 'flex', flexDirection: 'column', gap: 12 },
  legendItem: { display: 'flex', alignItems: 'center', gap: 10 },
  dot: { width: 10, height: 10, borderRadius: '50%', flexShrink: 0 },
  legendType: { fontSize: 13, fontWeight: 500 },
  legendValue: { fontSize: 12, color: 'var(--text-secondary)' },
};
