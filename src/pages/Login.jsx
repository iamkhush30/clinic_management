import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { ChevronRight } from 'lucide-react';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const userData = await login(username, password);
      navigate(`/${userData.role}`);
    } catch {
      setError('Invalid credentials. Please check your username and password.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-5">
      <div className="w-full max-w-[420px] bg-white border border-[#d7dde5] rounded-[8px] p-6 shadow-sm">
        <h1 className="text-2xl font-semibold mb-1">Clinic Login</h1>
        <p className="text-sm text-[#5d6775] mb-5">Use your account to continue.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm block mb-1">Email or username</label>
            <input
              type="text"
              required
              className="input"
              placeholder="Enter email or username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div>
            <label className="text-sm block mb-1">Password</label>
            <input
              type="password"
              required
              className="input"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && <p className="text-sm text-[#c24141]">{error}</p>}

          <button type="submit" className="btn btn-primary w-full py-[10px]">
            Sign in <ChevronRight size={16} />
          </button>
        </form>

      </div>
    </div>
  );
};

export default Login;
