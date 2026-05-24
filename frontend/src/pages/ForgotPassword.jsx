import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authAPI } from '../services/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authAPI.forgotPassword(email);
      setMessage(data.message);
    } catch {
      setMessage('If an account exists, a reset link has been sent to your email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-600 to-primary-900 p-4">
      <div className="w-full max-w-md card">
        <h2 className="text-2xl font-bold mb-2">Forgot Password</h2>
        <p className="text-slate-500 mb-6 text-sm">Enter your email to receive a password reset link.</p>
        {message ? (
          <div className="p-4 bg-green-50 dark:bg-green-900/20 text-green-700 rounded-lg mb-4">{message}</div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" placeholder="Email address" required />
            <button type="submit" disabled={loading} className="btn-primary w-full">{loading ? 'Sending...' : 'Send Reset Link'}</button>
          </form>
        )}
        <Link to="/login" className="block mt-4 text-center text-sm text-primary-600 hover:underline">Back to login</Link>
      </div>
    </div>
  );
}
