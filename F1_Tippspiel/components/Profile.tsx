import React, { useEffect, useState, useRef } from 'react';
import { User, SeasonStats } from '../types';
import { getSeasonStatsForUser, updateUserAvatar } from '../services/storage';
import { User as UserIcon, LogOut, Upload, Camera } from 'lucide-react';

interface ProfileProps {
  user: User;
  onLogout: () => void;
}

export default function Profile({ user, onLogout }: ProfileProps) {
  const [stats, setStats] = useState<SeasonStats | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setStats(getSeasonStatsForUser(user.username));
  }, [user.username]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();

      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          // Resize image to max 200x200
          const canvas = document.createElement('canvas');
          const MAX_SIZE = 200;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_SIZE) {
              height *= MAX_SIZE / width;
              width = MAX_SIZE;
            }
          } else {
            if (height > MAX_SIZE) {
              width *= MAX_SIZE / height;
              height = MAX_SIZE;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          
          const base64 = canvas.toDataURL('image/jpeg', 0.8);
          updateUserAvatar(user.username, base64);
          window.location.reload(); // Refresh to show new avatar immediately
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  if (!stats) return null;

  return (
    <div className="space-y-6">
      <div className="bg-[#161a22] rounded-lg shadow-md border border-[#2a3142] p-6 text-center">
        <div className="relative w-24 h-24 mx-auto mb-4 group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
            <div className={`w-full h-full rounded-full border-2 border-[#2a3142] overflow-hidden flex items-center justify-center bg-[#1c2230] ${user.avatar ? 'bg-black' : ''}`}>
                {user.avatar ? (
                    <img src={user.avatar} alt={user.username} className="w-full h-full object-cover" />
                ) : (
                    <UserIcon size={48} className="text-[#8a90a2]" />
                )}
            </div>
            
            {/* Overlay for upload */}
            <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                 <Camera size={24} className="text-white" />
            </div>
        </div>
        <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/png, image/jpeg, image/webp" 
            className="hidden" 
        />

        <h2 className="text-2xl font-bold text-white">{user.username}</h2>
        <p className="text-sm text-[#8a90a2] mt-1">Mitglied seit 2026</p>
        <p className="text-xs text-[#3b82f6] mt-2 cursor-pointer hover:underline" onClick={() => fileInputRef.current?.click()}>
            Profilbild ändern
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-[#161a22] p-4 rounded-lg shadow border border-[#2a3142] text-center">
          <p className="text-[#8a90a2] text-xs uppercase font-bold">Gesamtpunkte</p>
          <p className="text-3xl font-bold text-[#3b82f6]">{stats.totalPoints}</p>
        </div>
        <div className="bg-[#161a22] p-4 rounded-lg shadow border border-[#2a3142] text-center">
          <p className="text-[#8a90a2] text-xs uppercase font-bold">Rennsiege</p>
          <p className="text-3xl font-bold text-white">{stats.wins}</p>
        </div>
        <div className="bg-[#161a22] p-4 rounded-lg shadow border border-[#2a3142] text-center">
          <p className="text-[#8a90a2] text-xs uppercase font-bold">Podestplätze</p>
          <p className="text-3xl font-bold text-white">{stats.podiums}</p>
        </div>
        <div className="bg-[#161a22] p-4 rounded-lg shadow border border-[#2a3142] text-center">
          <p className="text-[#8a90a2] text-xs uppercase font-bold">Gewertete Rennen</p>
          <p className="text-3xl font-bold text-white">{stats.raceCount}</p>
        </div>
      </div>

      <button
        onClick={onLogout}
        className="w-full bg-[#2a3142] hover:bg-[#374151] border border-[#374151] text-white font-bold py-3 px-4 rounded flex items-center justify-center transition-colors"
      >
        <LogOut size={18} className="mr-2" />
        Abmelden
      </button>
    </div>
  );
}