import React, { useEffect, useState } from 'react';
import { SeasonStats, User } from '../types';
import { getSeasonStats, getAllUsers } from '../services/storage';
import { Trophy, Medal, User as UserIcon } from 'lucide-react';

export default function Ranking() {
  const [stats, setStats] = useState<SeasonStats[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    const data = getSeasonStats();
    // Sort by Total Points DESC, then Wins DESC
    const sorted = [...data].sort((a, b) => {
      if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
      return b.wins - a.wins;
    });
    setStats(sorted);
    setUsers(getAllUsers());
  }, []);

  const getRankIcon = (index: number) => {
    if (index === 0) return <Trophy className="text-[#facc15]" size={20} fill="currentColor" />;
    if (index === 1) return <Medal className="text-[#9ca3af]" size={20} fill="currentColor" />;
    if (index === 2) return <Medal className="text-[#c2410c]" size={20} fill="currentColor" />;
    return <span className="font-bold text-[#8a90a2] w-5 text-center">{index + 1}</span>;
  };

  const getAvatar = (username: string) => {
    const u = users.find(user => user.username === username);
    return u?.avatar;
  };

  return (
    <div className="bg-[#161a22] rounded-lg shadow border border-[#2a3142] overflow-hidden">
      <div className="bg-[#1c2230] border-b border-[#2a3142] p-4">
        <h2 className="text-xl font-bold uppercase italic tracking-tighter text-white">Saison 2026 Ranking</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-[#b3b8c4]">
          <thead className="text-xs text-[#8a90a2] uppercase bg-[#1c2230] border-b border-[#2a3142]">
            <tr>
              <th className="px-4 py-3 text-center">#</th>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3 text-center">Siege</th>
              <th className="px-4 py-3 text-center">Podien</th>
              <th className="px-4 py-3 text-right">Punkte</th>
            </tr>
          </thead>
          <tbody>
            {stats.map((stat, index) => {
              const avatar = getAvatar(stat.username);
              return (
                <tr key={stat.username} className="border-b border-[#2a3142] hover:bg-[#1c2230] transition-colors">
                  <td className="px-4 py-3 flex justify-center items-center">
                    {getRankIcon(index)}
                  </td>
                  <td className="px-4 py-3 font-medium text-white">
                     <div className="flex items-center space-x-2">
                         <div className="w-6 h-6 rounded-full bg-[#2a3142] flex items-center justify-center overflow-hidden flex-shrink-0 border border-[#374151]">
                             {avatar ? (
                                 <img src={avatar} alt={stat.username} className="w-full h-full object-cover" />
                             ) : (
                                 <UserIcon size={14} className="text-[#8a90a2]" />
                             )}
                         </div>
                         <span>{stat.username}</span>
                     </div>
                  </td>
                  <td className="px-4 py-3 text-center text-[#8a90a2]">
                    {stat.wins}
                  </td>
                   <td className="px-4 py-3 text-center text-[#8a90a2]">
                    {stat.podiums}
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-lg text-[#3b82f6]">
                    {stat.totalPoints}
                  </td>
                </tr>
              );
            })}
            {stats.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-[#8a90a2]">
                  Noch keine Daten verfügbar.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}