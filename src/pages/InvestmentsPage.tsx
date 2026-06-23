import React from 'react';
import Layout from '../components/layout/Layout';
import InvestmentTable from '../components/investments/InvestmentTable';

export default function InvestmentsPage() {
  return (
    <Layout>
      <div style={styles.header}>
        <h1 style={styles.title}>Investments</h1>
        <p style={styles.subtitle}>Manage and track all your investment holdings</p>
      </div>
      <InvestmentTable />
    </Layout>
  );
}

const styles: Record<string, React.CSSProperties> = {
  header: { marginBottom: 28 },
  title: { fontSize: 28, marginBottom: 4 },
  subtitle: { color: 'var(--text-secondary)', fontSize: 15 },
};
