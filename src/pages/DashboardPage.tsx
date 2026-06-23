import React from 'react';
import Layout from '../components/layout/Layout';
import PortfolioSummaryPanel from '../components/portfolio/PortfolioSummary';
import { useAuth } from '../hooks/useAuth';

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <Layout>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Dashboard</h1>
          <p style={styles.greeting}>Welcome back, {user?.name?.split(' ')[0]}!</p>
        </div>
      </div>
      <PortfolioSummaryPanel />
    </Layout>
  );
}

const styles: Record<string, React.CSSProperties> = {
  header: { marginBottom: 28 },
  title: { fontSize: 28, marginBottom: 4 },
  greeting: { color: 'var(--text-secondary)', fontSize: 15 },
};
