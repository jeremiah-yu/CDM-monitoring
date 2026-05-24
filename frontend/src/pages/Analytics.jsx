import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { PageLoader } from '../components/LoadingSpinner';
import { analyticsAPI } from '../services/api';

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsAPI.overview().then((res) => setData(res.data.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  const gradeData = data?.gradeDistribution
    ? Object.entries(data.gradeDistribution).map(([name, value]) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), value }))
    : [];

  const attendanceData = data?.attendanceDistribution
    ? Object.entries(data.attendanceDistribution).map(([name, value]) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), value }))
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-slate-500">Institution-wide performance analytics</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold mb-4">Grade Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={gradeData}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3 className="font-semibold mb-4">Attendance Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={attendanceData}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#22c55e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {data?.monthlyAttendance?.length > 0 && (
        <div className="card">
          <h3 className="font-semibold mb-4">Monthly Attendance Rate</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={data.monthlyAttendance}>
              <XAxis dataKey="month" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Bar dataKey="rate" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {data?.riskByDepartment?.length > 0 && (
        <div className="card">
          <h3 className="font-semibold mb-4">Risk by Department</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Department</th>
                  <th className="text-left py-2">Avg Risk Score</th>
                  <th className="text-left py-2">Students</th>
                </tr>
              </thead>
              <tbody>
                {data.riskByDepartment.map((d) => (
                  <tr key={d._id} className="border-b border-slate-100 dark:border-slate-700/50">
                    <td className="py-2">{d._id}</td>
                    <td className="py-2">{Math.round(d.avgRisk)}</td>
                    <td className="py-2">{d.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
