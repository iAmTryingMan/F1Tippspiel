import React, { useState } from 'react';
import { User } from '../types';
import { loginUser, registerUser } from '../services/storage';

interface AuthProps {
  onLogin: (user: User) => void;
}

export default function Auth({ onLogin }: AuthProps) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password.trim()) {
      setError('Benutzername und Passwort erforderlich.');
      return;
    }

    if (isRegistering) {
      if (inviteCode !== 'F1') {
        setError('Ungültiger Einladungscode.');
        return;
      }
      const success = registerUser(username);
      if (!success) {
        setError('Benutzername bereits vergeben.');
        return;
      }
      // Auto login after register
      const user = loginUser(username);
      if (user) onLogin(user);
    } else {
      const user = loginUser(username);
      if (user) {
        onLogin(user);
      } else {
        setError('Benutzer nicht gefunden.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#0f1115] flex items-center justify-center p-4">
      <div className="bg-[#161a22] border border-[#2a3142] rounded-lg shadow-xl p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold text-center text-white mb-6 uppercase italic tracking-tighter">
          F1 <span className="text-[#3b82f6]">2026</span> {isRegistering ? 'Registrierung' : 'Login'}
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#b3b8c4]">Benutzername</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1 block w-full rounded border border-[#2a3142] bg-[#0f1115] text-white px-3 py-2 focus:border-[#3b82f6] focus:ring-1 focus:ring-[#3b82f6] outline-none"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-[#b3b8c4]">Passwort</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 block w-full rounded border border-[#2a3142] bg-[#0f1115] text-white px-3 py-2 focus:border-[#3b82f6] focus:ring-1 focus:ring-[#3b82f6] outline-none"
            />
          </div>

          {isRegistering && (
            <div>
              <label className="block text-sm font-medium text-[#b3b8c4]">Einladungscode</label>
              <input
                type="text"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                className="mt-1 block w-full rounded border border-[#2a3142] bg-[#0f1115] text-white px-3 py-2 focus:border-[#3b82f6] focus:ring-1 focus:ring-[#3b82f6] outline-none"
                placeholder="Code eingeben"
              />
            </div>
          )}

          {error && <p className="text-[#ef4444] text-sm font-medium">{error}</p>}

          <button
            type="submit"
            className="w-full bg-[#3b82f6] hover:bg-blue-600 text-white py-2 px-4 rounded font-bold transition-colors uppercase"
          >
            {isRegistering ? 'Registrieren' : 'Anmelden'}
          </button>
        </form>

        <div className="mt-4 text-center">
          <button
            onClick={() => { setIsRegistering(!isRegistering); setError(''); }}
            className="text-sm text-[#8a90a2] hover:text-white underline"
          >
            {isRegistering ? 'Bereits ein Konto? Anmelden' : 'Noch kein Konto? Registrieren'}
          </button>
        </div>
      </div>
    </div>
  );
}