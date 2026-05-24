import { useEffect, useState } from 'react';
import { PageLoader } from '../components/LoadingSpinner';
import { reportAPI, studentAPI } from '../services/api';

export default function Reports() {
  const [reports, setReports] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([reportAPI.getAll(), studentAPI.getAll()])
      .then(([r, s]) => {
        setReports(r.data.data);
        setStudents(s.data.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const downloadCSV = async (type) => {
    const { data } = await reportAPI.exportCSV(type);
    const url = window.URL.createObjectURL(new Blob([data]));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${type}-export.csv`;
    a.click();
  };

  const generatePDF = async () => {
    if (!selectedStudent) return;
    const { data } = await reportAPI.studentReport(selectedStudent, 'pdf');
    const url = window.URL.createObjectURL(data);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'student-report.pdf';
    a.click();
  };

  const viewReport = async () => {
    if (!selectedStudent) return;
    const { data } = await reportAPI.studentReport(selectedStudent);
    alert(JSON.stringify(data.data, null, 2));
  };

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Reports</h1>
        <p className="text-slate-500">Generate and export performance reports</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold mb-4">Export Data (CSV)</h3>
          <div className="space-y-2">
            {['students', 'grades', 'attendance'].map((type) => (
              <button key={type} type="button" onClick={() => downloadCSV(type)} className="btn-secondary w-full capitalize">
                Export {type}
              </button>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 className="font-semibold mb-4">Student Performance Report</h3>
          <select value={selectedStudent} onChange={(e) => setSelectedStudent(e.target.value)} className="input-field mb-4">
            <option value="">Select student</option>
            {students.map((s) => <option key={s._id} value={s._id}>{s.firstName} {s.lastName}</option>)}
          </select>
          <div className="flex gap-2">
            <button type="button" onClick={viewReport} disabled={!selectedStudent} className="btn-secondary flex-1">View JSON</button>
            <button type="button" onClick={generatePDF} disabled={!selectedStudent} className="btn-primary flex-1">Download PDF</button>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="font-semibold mb-4">Report History</h3>
        {reports.length === 0 ? (
          <p className="text-slate-500 text-sm">No reports generated yet.</p>
        ) : (
          <div className="space-y-2">
            {reports.map((r) => (
              <div key={r._id} className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-700/50">
                <span className="text-sm font-medium">{r.title}</span>
                <span className="text-xs text-slate-500">{new Date(r.createdAt).toLocaleDateString()} · {r.format}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
