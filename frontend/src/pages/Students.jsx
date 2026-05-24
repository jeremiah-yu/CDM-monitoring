import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import RiskBadge from '../components/RiskBadge';
import { PageLoader } from '../components/LoadingSpinner';
import { studentAPI } from '../services/api';

export default function Students() {
  const { user } = useSelector((s) => s.auth);
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    studentId: '', firstName: '', lastName: '', email: '', gradeLevel: '10', section: 'A', department: 'Science',
  });

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await studentAPI.getAll({ search: search || undefined });
      setStudents(data.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    load();
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    await studentAPI.create(form);
    setShowForm(false);
    setForm({ studentId: '', firstName: '', lastName: '', email: '', gradeLevel: '10', section: 'A', department: 'Science' });
    load();
  };

  const handlePredict = async (id) => {
    await studentAPI.predict(id);
    load();
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this student?')) {
      await studentAPI.delete(id);
      load();
    }
  };

  const canEdit = ['admin', 'teacher'].includes(user?.role);

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Students</h1>
          <p className="text-slate-500">{students.length} students found</p>
        </div>
        {canEdit && (
          <button type="button" onClick={() => setShowForm(!showForm)} className="btn-primary">
            {showForm ? 'Cancel' : '+ Add Student'}
          </button>
        )}
      </div>

      <form onSubmit={handleSearch} className="flex gap-2">
        <input value={search} onChange={(e) => setSearch(e.target.value)} className="input-field max-w-md" placeholder="Search by name or ID..." />
        <button type="submit" className="btn-secondary">Search</button>
      </form>

      {showForm && (
        <form onSubmit={handleCreate} className="card grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {['studentId', 'firstName', 'lastName', 'email', 'gradeLevel', 'section', 'department'].map((field) => (
            <div key={field}>
              <label className="block text-sm mb-1 capitalize">{field.replace(/([A-Z])/g, ' $1')}</label>
              <input name={field} value={form[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} className="input-field" required />
            </div>
          ))}
          <div className="sm:col-span-2 lg:col-span-3">
            <button type="submit" className="btn-primary">Save Student</button>
          </div>
        </form>
      )}

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-700">
              <th className="text-left py-3 px-2">ID</th>
              <th className="text-left py-3 px-2">Name</th>
              <th className="text-left py-3 px-2">Grade</th>
              <th className="text-left py-3 px-2">GPA</th>
              <th className="text-left py-3 px-2">Attendance</th>
              <th className="text-left py-3 px-2">Risk</th>
              {canEdit && <th className="text-left py-3 px-2">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s._id} className="border-b border-slate-100 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-700/30">
                <td className="py-3 px-2 font-mono text-xs">{s.studentId}</td>
                <td className="py-3 px-2 font-medium">{s.firstName} {s.lastName}</td>
                <td className="py-3 px-2">{s.gradeLevel}-{s.section}</td>
                <td className="py-3 px-2">{s.gpa}</td>
                <td className="py-3 px-2">{s.attendanceRate}%</td>
                <td className="py-3 px-2"><RiskBadge level={s.riskLevel} score={s.riskScore} /></td>
                {canEdit && (
                  <td className="py-3 px-2 space-x-2">
                    <button type="button" onClick={() => handlePredict(s._id)} className="text-primary-600 text-xs hover:underline">Predict</button>
                    {user?.role === 'admin' && (
                      <button type="button" onClick={() => handleDelete(s._id)} className="text-red-600 text-xs hover:underline">Delete</button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
