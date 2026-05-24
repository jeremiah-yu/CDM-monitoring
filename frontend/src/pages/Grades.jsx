import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { PageLoader } from '../components/LoadingSpinner';
import { gradeAPI, studentAPI, subjectAPI } from '../services/api';

export default function Grades() {
  const [grades, setGrades] = useState([]);
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    student: '', subject: '', score: '', gradeType: 'quiz', semester: '1st Semester', academicYear: '2024-2025',
  });

  useEffect(() => {
    const load = async () => {
      try {
        const [g, s, sub] = await Promise.all([gradeAPI.getAll(), studentAPI.getAll(), subjectAPI.getAll()]);
        setGrades(g.data.data.slice(0, 30));
        setStudents(s.data.data);
        setSubjects(sub.data.data);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await gradeAPI.create({ ...form, score: Number(form.score) });
    const { data } = await gradeAPI.getAll();
    setGrades(data.data.slice(0, 30));
  };

  const trends = grades.slice(0, 10).map((g, i) => ({
    name: `#${i + 1}`,
    score: g.score,
  }));

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Grades</h1>
        <p className="text-slate-500">Grade management and GPA tracking</p>
      </div>

      <form onSubmit={handleSubmit} className="card grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <select value={form.student} onChange={(e) => setForm({ ...form, student: e.target.value })} className="input-field" required>
          <option value="">Student</option>
          {students.map((s) => <option key={s._id} value={s._id}>{s.firstName} {s.lastName}</option>)}
        </select>
        <select value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="input-field" required>
          <option value="">Subject</option>
          {subjects.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
        </select>
        <input type="number" min="0" max="100" placeholder="Score" value={form.score} onChange={(e) => setForm({ ...form, score: e.target.value })} className="input-field" required />
        <select value={form.gradeType} onChange={(e) => setForm({ ...form, gradeType: e.target.value })} className="input-field">
          <option value="quiz">Quiz</option>
          <option value="exam">Exam</option>
          <option value="assignment">Assignment</option>
          <option value="project">Project</option>
        </select>
        <input value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} className="input-field" />
        <button type="submit" className="btn-primary">Add Grade</button>
      </form>

      <div className="card">
        <h3 className="font-semibold mb-4">Recent Grade Trend</h3>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={trends}>
            <XAxis dataKey="name" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Line type="monotone" dataKey="score" stroke="#2563eb" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-700">
              <th className="text-left py-3 px-2">Student</th>
              <th className="text-left py-3 px-2">Subject</th>
              <th className="text-left py-3 px-2">Score</th>
              <th className="text-left py-3 px-2">Type</th>
              <th className="text-left py-3 px-2">Semester</th>
            </tr>
          </thead>
          <tbody>
            {grades.map((g) => (
              <tr key={g._id} className="border-b border-slate-100 dark:border-slate-700/50">
                <td className="py-3 px-2">{g.student?.firstName} {g.student?.lastName}</td>
                <td className="py-3 px-2">{g.subject?.name}</td>
                <td className="py-3 px-2 font-medium">{g.score}</td>
                <td className="py-3 px-2 capitalize">{g.gradeType}</td>
                <td className="py-3 px-2">{g.semester}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
