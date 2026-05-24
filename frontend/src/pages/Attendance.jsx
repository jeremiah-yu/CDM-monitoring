import { useEffect, useState } from 'react';
import { StatusBadge } from '../components/RiskBadge';
import { PageLoader } from '../components/LoadingSpinner';
import { attendanceAPI, studentAPI } from '../services/api';

export default function Attendance() {
  const [records, setRecords] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ student: '', date: new Date().toISOString().split('T')[0], status: 'present' });

  useEffect(() => {
    const load = async () => {
      try {
        const [attRes, stuRes] = await Promise.all([attendanceAPI.getAll(), studentAPI.getAll()]);
        setRecords(attRes.data.data.slice(0, 50));
        setStudents(stuRes.data.data);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await attendanceAPI.create({ ...form, date: new Date(form.date) });
    const { data } = await attendanceAPI.getAll();
    setRecords(data.data.slice(0, 50));
    setForm({ ...form, status: 'present' });
  };

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Attendance</h1>
        <p className="text-slate-500">Daily attendance logging and statistics</p>
      </div>

      <form onSubmit={handleSubmit} className="card grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div>
          <label className="block text-sm mb-1">Student</label>
          <select value={form.student} onChange={(e) => setForm({ ...form, student: e.target.value })} className="input-field" required>
            <option value="">Select student</option>
            {students.map((s) => <option key={s._id} value={s._id}>{s.firstName} {s.lastName}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm mb-1">Date</label>
          <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="input-field" required />
        </div>
        <div>
          <label className="block text-sm mb-1">Status</label>
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="input-field">
            <option value="present">Present</option>
            <option value="absent">Absent</option>
            <option value="late">Late</option>
            <option value="excused">Excused</option>
          </select>
        </div>
        <div className="flex items-end">
          <button type="submit" className="btn-primary w-full">Log Attendance</button>
        </div>
      </form>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-700">
              <th className="text-left py-3 px-2">Student</th>
              <th className="text-left py-3 px-2">Date</th>
              <th className="text-left py-3 px-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r._id} className="border-b border-slate-100 dark:border-slate-700/50">
                <td className="py-3 px-2">{r.student?.firstName} {r.student?.lastName}</td>
                <td className="py-3 px-2">{new Date(r.date).toLocaleDateString()}</td>
                <td className="py-3 px-2"><StatusBadge status={r.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
