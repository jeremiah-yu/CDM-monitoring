import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { PageLoader } from '../components/LoadingSpinner';
import { analyticsAPI } from '../services/api';

export default function Settings() {
  const { user } = useSelector((s) => s.auth);
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (user?.role === 'admin') {
      analyticsAPI.getSettings().then((res) => setSettings(res.data.data)).finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    await analyticsAPI.updateSettings({
      riskThresholdHigh: Number(settings.riskThresholdHigh),
      riskThresholdMedium: Number(settings.riskThresholdMedium),
      attendanceWarningThreshold: Number(settings.attendanceWarningThreshold),
      gpaWarningThreshold: Number(settings.gpaWarningThreshold),
      institutionName: settings.institutionName,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-slate-500">Configure system preferences</p>
      </div>

      <div className="card max-w-lg">
        <h3 className="font-semibold mb-4">Profile</h3>
        <div className="space-y-2 text-sm">
          <p><span className="text-slate-500">Name:</span> {user?.firstName} {user?.lastName}</p>
          <p><span className="text-slate-500">Email:</span> {user?.email}</p>
          <p><span className="text-slate-500">Role:</span> <span className="capitalize">{user?.role}</span></p>
          {user?.department && <p><span className="text-slate-500">Department:</span> {user.department}</p>}
        </div>
      </div>

      {user?.role === 'admin' && (
        <form onSubmit={handleSave} className="card max-w-lg space-y-4">
          <h3 className="font-semibold">Risk Thresholds</h3>
          {[
            { key: 'institutionName', label: 'Institution Name', type: 'text' },
            { key: 'riskThresholdHigh', label: 'High Risk Threshold', type: 'number' },
            { key: 'riskThresholdMedium', label: 'Medium Risk Threshold', type: 'number' },
            { key: 'attendanceWarningThreshold', label: 'Attendance Warning (%)', type: 'number' },
            { key: 'gpaWarningThreshold', label: 'GPA Warning Threshold', type: 'number' },
          ].map(({ key, label, type }) => (
            <div key={key}>
              <label className="block text-sm mb-1">{label}</label>
              <input
                type={type}
                value={settings[key] ?? ''}
                onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
                className="input-field"
              />
            </div>
          ))}
          <button type="submit" className="btn-primary">Save Settings</button>
          {saved && <p className="text-green-600 text-sm">Settings saved successfully!</p>}
        </form>
      )}
    </div>
  );
}
