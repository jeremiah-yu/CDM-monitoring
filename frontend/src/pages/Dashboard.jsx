import { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import KPICard from '../components/KPICard';
import RiskBadge from '../components/RiskBadge';
import { PageLoader } from '../components/LoadingSpinner';
import { analyticsAPI, studentAPI } from '../services/api';

const RISK_COLORS = ['#22c55e', '#eab308', '#ef4444', '#94a3b8'];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [dashRes, studentsRes] = await Promise.all([
          analyticsAPI.dashboard(),
          studentAPI.getAll({ status: 'active' }),
        ]);
        setStats(dashRes.data.data);
        setStudents(studentsRes.data.data.slice(0, 5));
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <PageLoader />;
  if (error) return <div className="text-red-600">{error}</div>;

  const riskData = stats?.riskDistribution
    ? [
        { name: 'Low', value: stats.riskDistribution.low },
        { name: 'Medium', value: stats.riskDistribution.medium },
        { name: 'High', value: stats.riskDistribution.high },
        { name: 'Unknown', value: stats.riskDistribution.unknown },
      ]
    : [];

  const kpiIcons = {
    students: () => <span>👨‍🎓</span>,
    gpa: () => <span>📊</span>,
    attendance: () => <span>📅</span>,
    alerts: () => <span>⚠️</span>,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-slate-500">Institution-wide academic monitoring overview</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="Active Students" value={stats?.activeStudents || 0} subtitle={`${stats?.totalStudents || 0} total`} icon={kpiIcons.students} color="primary" />
        <KPICard title="Average GPA" value={stats?.averageGpa || '0.00'} icon={kpiIcons.gpa} color="green" />
        <KPICard title="Avg Attendance" value={`${stats?.averageAttendance || 0}%`} icon={kpiIcons.attendance} color="yellow" />
        <KPICard title="Recent Alerts" value={stats?.recentAlerts || 0} subtitle="Last 7 days" icon={kpiIcons.alerts} color="red" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold mb-4">Risk Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={riskData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                {riskData.map((_, i) => <Cell key={i} fill={RISK_COLORS[i]} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="font-semibold mb-4">Risk Overview</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={riskData}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <h3 className="font-semibold mb-4">Students at a Glance</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700">
                <th className="text-left py-3 px-2">Student</th>
                <th className="text-left py-3 px-2">Grade</th>
                <th className="text-left py-3 px-2">GPA</th>
                <th className="text-left py-3 px-2">Attendance</th>
                <th className="text-left py-3 px-2">Risk</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s._id} className="border-b border-slate-100 dark:border-slate-700/50">
                  <td className="py-3 px-2">{s.firstName} {s.lastName}</td>
                  <td className="py-3 px-2">{s.gradeLevel}-{s.section}</td>
                  <td className="py-3 px-2">{s.gpa}</td>
                  <td className="py-3 px-2">{s.attendanceRate}%</td>
                  <td className="py-3 px-2"><RiskBadge level={s.riskLevel} score={s.riskScore} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
