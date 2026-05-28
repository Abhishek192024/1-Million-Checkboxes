import Layout from '../components/Layout.jsx';
import StatsBar from '../components/StatsBar.jsx';
import CheckboxGrid from '../components/CheckboxGrid.jsx';
import { useSocket } from '../hooks/useSocket.js';

export default function DashboardPage() {
  useSocket();
  return (
    <Layout>
      <StatsBar />
      <CheckboxGrid />
    </Layout>
  );
}
