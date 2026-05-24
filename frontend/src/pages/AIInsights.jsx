import { useEffect, useState } from 'react';
import RiskBadge from '../components/RiskBadge';
import { PageLoader } from '../components/LoadingSpinner';
import { analyticsAPI } from '../services/api';

export default function AIInsights() {
  const [insights, setInsights] = useState([]);
  const [riskOverview, setRiskOverview] = useState([]);
  const [loading, setLoading] = useState(true);
  const [predicting, setPredicting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [insRes, riskRes] = await Promise.all([
        analyticsAPI.aiInsights(),
        analyticsAPI.riskOverview(),
      ]);
      setInsights(insRes.data.data);
      setRiskOverview(riskRes.data.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const runBatchPredict = async () => {
    setPredicting(true);
    try {
      await analyticsAPI.batchPredict();
      await load();
    } finally {
      setPredicting(false);
    }
  };

  const severityColors = { high: 'border-red-500', medium: 'border-yellow-500', low: 'border-green-500' };

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">AI Insights</h1>
          <p className="text-slate-500">ML-powered early warning predictions and recommendations</p>
        </div>
        <button type="button" onClick={runBatchPredict} disabled={predicting} className="btn-primary">
          {predicting ? 'Running Predictions...' : 'Run Batch Prediction'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {insights.map((insight) => (
          <div key={insight.type} className={`card border-l-4 ${severityColors[insight.severity] || 'border-slate-300'}`}>
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-semibold">{insight.title}</h3>
              <span className="text-2xl font-bold text-primary-600">{insight.count}</span>
            </div>
            <p className="text-sm text-slate-500 mb-3">{insight.recommendation}</p>
            {insight.items?.slice(0, 3).map((item, i) => (
              <p key={i} className="text-sm py-1 border-t border-slate-100 dark:border-slate-700">
                {item.firstName ? `${item.firstName} ${item.lastName}` : `Student ${item._id?.slice(-4)}`}
                {item.riskScore !== undefined && ` — Risk: ${item.riskScore}`}
                {item.attendanceRate !== undefined && ` — Attendance: ${item.attendanceRate}%`}
              </p>
            ))}
          </div>
        ))}
      </div>

      <div className="card">
        <h3 className="font-semibold mb-4">Active Risk Predictions</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700">
                <th className="text-left py-3 px-2">Student</th>
                <th className="text-left py-3 px-2">GPA</th>
                <th className="text-left py-3 px-2">Attendance</th>
                <th className="text-left py-3 px-2">Risk</th>
                <th className="text-left py-3 px-2">Recommendations</th>
              </tr>
            </thead>
            <tbody>
              {riskOverview.map((p) => (
                <tr key={p._id} className="border-b border-slate-100 dark:border-slate-700/50">
                  <td className="py-3 px-2">{p.student?.firstName} {p.student?.lastName}</td>
                  <td className="py-3 px-2">{p.gpa}</td>
                  <td className="py-3 px-2">{p.attendanceRate}%</td>
                  <td className="py-3 px-2"><RiskBadge level={p.riskLevel} score={p.riskScore} /></td>
                  <td className="py-3 px-2 text-xs text-slate-500">{p.recommendations?.[0]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
