
import React, { useState } from 'react';
import { Race, Prediction } from '../types';
import { DRIVERS } from '../constants';
import { getAllUsers, getRaceResult, getPointsForRace, getPredictions } from '../services/storage';
import { Trophy, Flag, ChevronDown, ChevronUp, AlertTriangle, MapPin, Calendar, User as UserIcon } from 'lucide-react';

interface PostRaceSummaryCardProps {
  race: Race;
  // Fix: Added optional key to props interface to resolve TypeScript error during map() iterations
  key?: React.Key;
}

export default function PostRaceSummaryCard({ race }: PostRaceSummaryCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [openUser, setOpenUser] = useState<string | null>(null);

  const result = getRaceResult(race.id);
  const racePoints = getPointsForRace(race.id);
  const allUsers = getAllUsers();
  const allPredictions = getPredictions(race.id);

  // Sort racePoints to determine winner and ranks
  const sortedPoints = [...racePoints].sort((a, b) => b.points - a.points);
  
  const winner = sortedPoints.length > 0 ? sortedPoints[0] : null;

  const getDriverName = (id: string) => {
    const d = DRIVERS.find(drv => drv.id === id);
    return d ? `${d.name}` : id;
  };

  const getFullDriverName = (id: string) => {
    const d = DRIVERS.find(drv => drv.id === id);
    return d ? `${d.name} (${d.team})` : id;
  };

  const getAvatar = (username: string) => {
      return allUsers.find(u => u.username === username)?.avatar;
  }

  // Helper to count correct picks for a specific slot
  const getPickStat = (
    session: 'sprintShootout' | 'sprintRace' | 'qualifying' | 'race' | 'dotd',
    index: number,
    driverId: string
  ) => {
    if (!driverId) return 0;
    const count = allPredictions.filter(p => {
        if (session === 'dotd') return p.driverOfTheDay === driverId;
        
        let arr: string[] | undefined;
        if (session === 'sprintShootout') arr = p.sprintShootoutTop3;
        else if (session === 'sprintRace') arr = p.sprintRaceTop3;
        else if (session === 'qualifying') arr = p.qualifyingTop3;
        else if (session === 'race') arr = p.raceTop5;

        return arr && arr[index] === driverId;
    }).length;
    return count;
  };

  // Compile full user list with status
  const userResults = allUsers.map(u => {
    const pointsEntry = sortedPoints.find(p => p.username === u.username);
    const prediction = allPredictions.find(p => p.username === u.username);
    
    // Status Logic
    let status: 'OK' | 'DNS' | 'DNP' = 'OK';
    if (!prediction) {
      status = 'DNS'; // No prediction at all
    } else {
        // Simple check for DNP: if any required field is empty.
        // RaceTop5 is always required.
        const hasRace = prediction.raceTop5 && prediction.raceTop5.every(x => x !== '');
        if (!hasRace) status = 'DNP';
    }

    return {
      username: u.username,
      points: pointsEntry ? pointsEntry.points : 0,
      status: status,
      rank: pointsEntry ? sortedPoints.indexOf(pointsEntry) + 1 : 999,
      prediction: prediction,
      avatar: u.avatar
    };
  }).sort((a, b) => {
     if (a.status !== b.status) return a.status === 'OK' ? -1 : 1;
     return b.points - a.points; // Descending
  });

  const toggleUser = (username: string) => {
    if (openUser === username) setOpenUser(null);
    else setOpenUser(username);
  };

  if (!expanded) {
      // Collapsed State
      const winnerAvatar = winner ? getAvatar(winner.username) : undefined;
      
      return (
        <div className="bg-[#161a22] rounded-xl shadow-md overflow-hidden border border-[#2a3142] relative mb-6">
             <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                      <div className="flex gap-2 items-center">
                         <span className="bg-[#2a3142] text-[#b3b8c4] text-[10px] font-bold uppercase px-2 py-1 rounded flex items-center border border-[#374151]">
                            <Flag size={10} className="mr-1.5" /> Beendet
                        </span>
                      </div>
                      <span className="text-[#8a90a2] text-xs font-bold border border-[#2a3142] px-2 py-1 rounded bg-[#1c2230]">
                          #{race.raceNumber}
                      </span>
                  </div>

                  <div className="mb-6">
                      <h3 className="text-2xl font-black text-[#8a90a2] uppercase italic tracking-tighter mb-1">{race.name}</h3>
                      <div className="flex flex-col md:flex-row md:items-center text-[#8a90a2] text-sm font-medium gap-2 md:gap-4">
                          <span className="flex items-center"><MapPin size={14} className="mr-1.5"/> {race.location}</span>
                          <span className="flex items-center"><Calendar size={14} className="mr-1.5"/> {race.raceDateDisplay}</span>
                      </div>
                  </div>

                   {winner && (
                        <div className="mb-6 bg-[#1c2230] p-3 rounded border border-[#2a3142] flex items-center justify-between">
                            <span className="text-[#facc15] text-xs font-bold uppercase flex items-center">
                                <Trophy size={14} className="mr-2" /> Sieger
                            </span>
                            <div className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded-full bg-[#2a3142] overflow-hidden flex items-center justify-center border border-[#2a3142]">
                                    {winnerAvatar ? (
                                        <img src={winnerAvatar} alt={winner.username} className="w-full h-full object-cover" />
                                    ) : (
                                        <UserIcon size={14} className="text-[#8a90a2]" />
                                    )}
                                </div>
                                <span className="font-bold text-white text-sm">{winner.username} ({winner.points} Pkt)</span>
                            </div>
                        </div>
                   )}

                  <button
                    onClick={() => setExpanded(true)}
                    className="w-full py-4 rounded-lg bg-[#2a3142] hover:bg-[#374151] text-white border border-[#374151] font-bold uppercase tracking-wider text-sm transition-all shadow-lg"
                  >
                      Rennauswertung ansehen
                  </button>
             </div>
        </div>
      );
  }

  const winnerAvatar = winner ? getAvatar(winner.username) : undefined;

  // Expanded State
  return (
    <div className="bg-[#12141a] rounded-xl shadow-lg overflow-hidden border border-[#2a3142] mb-6 animate-in fade-in zoom-in-95 duration-200">
      
      {/* Header */}
      <div 
        onClick={() => setExpanded(false)}
        className="bg-[#1c2230] p-4 border-b border-[#2a3142] flex justify-between items-center cursor-pointer hover:bg-[#222938]"
      >
        <div>
           <div className="flex items-center space-x-2">
              <span className="text-[#8a90a2] font-bold text-xs border border-[#2a3142] px-1.5 py-0.5 rounded">#{race.raceNumber}</span>
              <h3 className="font-bold text-white text-lg">{race.name}</h3>
           </div>
           <p className="text-[#8a90a2] text-xs mt-1">Rennübersicht (Archiv)</p>
        </div>
        <div className="text-right flex items-center">
             <span className="bg-[#2a3142] text-[#b3b8c4] text-xs font-bold px-2 py-1 rounded flex items-center mr-3">
                <Flag size={12} className="mr-1" /> Beendet
            </span>
            <ChevronUp size={20} className="text-[#b3b8c4]" />
        </div>
      </div>

      <div className="p-5 space-y-8">
        
        {/* 1) WEEKEND WINNER */}
        {winner && (
            <div className="bg-gradient-to-r from-[#facc15]/10 to-transparent border-l-4 border-[#facc15] p-4 rounded-r flex justify-between items-center">
                <div className="flex items-center gap-4">
                     <div className="w-14 h-14 rounded-full bg-[#1c2230] border-2 border-[#facc15] flex items-center justify-center overflow-hidden flex-shrink-0">
                         {winnerAvatar ? (
                             <img src={winnerAvatar} alt={winner.username} className="w-full h-full object-cover" />
                         ) : (
                             <UserIcon size={28} className="text-[#8a90a2]" />
                         )}
                     </div>
                    <div>
                        <h4 className="text-[#facc15] text-xs uppercase font-bold tracking-widest mb-1 flex items-center">
                            <Trophy size={14} className="mr-1.5" /> Sieger des Wochenendes
                        </h4>
                        <span className="text-2xl font-bold text-white">{winner.username}</span>
                    </div>
                </div>
                <div className="text-right">
                    <span className="text-3xl font-bold text-[#facc15]">{winner.points}</span>
                    <span className="text-xs text-[#facc15]/70 block font-bold uppercase">Punkte</span>
                </div>
            </div>
        )}

        {/* 2) USER RESULTS */}
        <div>
            <h4 className="font-bold text-white mb-3 text-sm uppercase tracking-wide">Ergebnisse der Tipper</h4>
            <div className="space-y-2">
                {userResults.map((u, i) => (
                    <div key={u.username} className="bg-[#1c2230] rounded border border-[#2a3142] overflow-hidden">
                        {/* Summary Header */}
                        <div 
                          onClick={() => toggleUser(u.username)}
                          className={`flex justify-between items-center p-3 cursor-pointer hover:bg-[#222938] transition-colors ${openUser === u.username ? 'bg-[#222938]' : ''}`}
                        >
                            <div className="flex items-center space-x-3">
                                 <span className={`font-mono text-sm font-bold w-6 text-center ${u.status !== 'OK' ? 'text-[#8a90a2]' : (u.rank === 1 ? 'text-[#facc15]' : u.rank === 2 ? 'text-[#9ca3af]' : u.rank === 3 ? 'text-[#c2410c]' : 'text-[#8a90a2]')}`}>
                                    {u.status !== 'OK' ? '-' : `${u.rank}.`}
                                 </span>
                                 <div className="w-6 h-6 rounded-full bg-[#2a3142] overflow-hidden flex items-center justify-center flex-shrink-0 border border-[#374151]">
                                    {u.avatar ? (
                                        <img src={u.avatar} alt={u.username} className="w-full h-full object-cover" />
                                    ) : (
                                        <UserIcon size={14} className="text-[#8a90a2]" />
                                    )}
                                 </div>
                                 <span className={`font-medium ${u.username === winner?.username ? 'text-[#facc15]' : 'text-white'}`}>
                                    {u.username}
                                 </span>
                            </div>
                            <div className="flex items-center space-x-3">
                                {u.status === 'DNS' ? (
                                    <span className="text-xs font-bold text-[#ef4444] bg-[#ef4444]/10 px-2 py-1 rounded flex items-center">
                                        <AlertTriangle size={10} className="mr-1"/> DNS
                                    </span>
                                ) : u.status === 'DNP' ? (
                                    <span className="text-xs font-bold text-[#f97316] bg-[#f97316]/10 px-2 py-1 rounded flex items-center">
                                        <AlertTriangle size={10} className="mr-1"/> DNP
                                    </span>
                                ) : (
                                    <span className="font-bold text-white">{u.points} Pkt</span>
                                )}
                                {openUser === u.username ? <ChevronUp size={16} className="text-[#8a90a2]" /> : <ChevronDown size={16} className="text-[#8a90a2]" />}
                            </div>
                        </div>

                        {/* Expanded Details */}
                        {openUser === u.username && u.prediction && (
                            <div className="p-3 bg-[#161a22] border-t border-[#2a3142] text-xs space-y-3">
                                
                                {u.prediction.sprintShootoutTop3 && (
                                    <div className="flex flex-col">
                                        <span className="text-[#8a90a2] uppercase font-bold text-[10px] mb-1">Sprint Shootout</span>
                                        <div className="flex gap-2">
                                            {u.prediction.sprintShootoutTop3.map((d, i) => (
                                                <span key={i} className="text-[#b3b8c4] bg-[#1c2230] px-1.5 py-0.5 rounded border border-[#2a3142]">
                                                    {i+1}. {getDriverName(d)}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                {u.prediction.sprintRaceTop3 && (
                                    <div className="flex flex-col">
                                        <span className="text-[#8a90a2] uppercase font-bold text-[10px] mb-1">Sprint Rennen</span>
                                        <div className="flex gap-2">
                                            {u.prediction.sprintRaceTop3.map((d, i) => (
                                                <span key={i} className="text-[#b3b8c4] bg-[#1c2230] px-1.5 py-0.5 rounded border border-[#2a3142]">
                                                    {i+1}. {getDriverName(d)}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div className="flex flex-col">
                                    <span className="text-[#8a90a2] uppercase font-bold text-[10px] mb-1">Qualifying</span>
                                    <div className="flex gap-2">
                                        {u.prediction.qualifyingTop3.map((d, i) => (
                                            <span key={i} className="text-[#b3b8c4] bg-[#1c2230] px-1.5 py-0.5 rounded border border-[#2a3142]">
                                                {i+1}. {getDriverName(d)}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div className="flex flex-col">
                                    <span className="text-[#8a90a2] uppercase font-bold text-[10px] mb-1">Rennen</span>
                                    <div className="flex flex-wrap gap-2">
                                        {u.prediction.raceTop5.map((d, i) => (
                                            <span key={i} className="text-[#b3b8c4] bg-[#1c2230] px-1.5 py-0.5 rounded border border-[#2a3142]">
                                                {i+1}. {getDriverName(d)}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                
                                <div className="flex flex-col">
                                    <span className="text-[#8a90a2] uppercase font-bold text-[10px] mb-1">Driver of the Day</span>
                                    <span className="text-[#b3b8c4] bg-[#1c2230] px-1.5 py-0.5 rounded border border-[#2a3142] w-fit">
                                        {getDriverName(u.prediction.driverOfTheDay)}
                                    </span>
                                </div>

                            </div>
                        )}
                        {openUser === u.username && !u.prediction && (
                            <div className="p-3 bg-[#161a22] border-t border-[#2a3142] text-xs text-[#ef4444] font-bold text-center">
                                Keine Tipps abgegeben.
                            </div>
                        )}

                    </div>
                ))}
            </div>
        </div>

        {/* 3) OFFICIAL RESULTS */}
        <div className="pt-4 border-t border-[#2a3142]">
            <h4 className="font-bold text-white mb-4 text-sm uppercase tracking-wide">Offizielles Ergebnis</h4>
            <div className="space-y-6 text-sm">
                
                {race.type === 'SPRINT' && (
                    <>
                        {result?.sprintShootoutTop3 && result.sprintShootoutTop3.some(x=>x) && (
                            <div>
                                <h5 className="text-[#8a90a2] text-xs font-bold uppercase mb-2 pl-1 border-l-2 border-[#8a90a2] ml-1">Sprint Shootout</h5>
                                <div className="grid grid-cols-3 gap-2">
                                    {result.sprintShootoutTop3.map((d, i) => (
                                        <div key={i} className="bg-[#1c2230] p-2 rounded border border-[#2a3142] text-center flex flex-col items-center justify-center">
                                            <span className="block text-[#facc15] text-[10px] font-bold">P{i+1}</span>
                                            <span className="text-white font-medium truncate text-xs w-full">{getDriverName(d)}</span>
                                            <span className="text-[10px] text-[#8a90a2] mt-1 bg-[#161a22] px-1 rounded">{getPickStat('sprintShootout', i, d)}× richtig getippt</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {result?.sprintRaceTop3 && result.sprintRaceTop3.some(x=>x) && (
                            <div>
                                <h5 className="text-[#8a90a2] text-xs font-bold uppercase mb-2 pl-1 border-l-2 border-[#8a90a2] ml-1">Sprint Rennen</h5>
                                <div className="grid grid-cols-3 gap-2">
                                    {result.sprintRaceTop3.map((d, i) => (
                                        <div key={i} className="bg-[#1c2230] p-2 rounded border border-[#2a3142] text-center flex flex-col items-center justify-center">
                                            <span className="block text-[#facc15] text-[10px] font-bold">P{i+1}</span>
                                            <span className="text-white font-medium truncate text-xs w-full">{getDriverName(d)}</span>
                                            <span className="text-[10px] text-[#8a90a2] mt-1 bg-[#161a22] px-1 rounded">{getPickStat('sprintRace', i, d)}× richtig getippt</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </>
                )}

                {result?.qualifyingTop3 && result.qualifyingTop3.some(x=>x) && (
                    <div>
                        <h5 className="text-[#8a90a2] text-xs font-bold uppercase mb-2 pl-1 border-l-2 border-[#8a90a2] ml-1">Qualifying</h5>
                        <div className="grid grid-cols-3 gap-2">
                            {result.qualifyingTop3.map((d, i) => (
                                <div key={i} className="bg-[#1c2230] p-2 rounded border border-[#2a3142] text-center flex flex-col items-center justify-center">
                                    <span className="block text-[#facc15] text-[10px] font-bold">P{i+1}</span>
                                    <span className="text-white font-medium truncate text-xs w-full">{getDriverName(d)}</span>
                                    <span className="text-[10px] text-[#8a90a2] mt-1 bg-[#161a22] px-1 rounded">{getPickStat('qualifying', i, d)}× richtig getippt</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* PODIUM VISUAL FOR RACE */}
                {result?.raceTop5 && result.raceTop5.some(x=>x) && (
                    <div className="mt-4">
                        <h5 className="text-[#8a90a2] text-xs font-bold uppercase mb-4 pl-1 border-l-2 border-[#facc15] ml-1">Rennen (Top 5)</h5>
                        
                        {/* Podium */}
                        <div className="flex justify-center items-end mb-4 h-40 space-x-2">
                            {/* P2 */}
                            <div className="w-1/3 flex flex-col items-center">
                                <span className="text-white text-xs text-center font-bold mb-1 truncate w-full">{getDriverName(result.raceTop5[1])}</span>
                                <span className="text-[9px] text-[#8a90a2] mb-1">{getPickStat('race', 1, result.raceTop5[1])}× richtig</span>
                                <div className="w-full bg-[#1c2230] border-t-4 border-[#9ca3af] h-24 rounded-t shadow-lg flex items-start justify-center pt-2">
                                     <span className="text-[#9ca3af] font-bold text-lg">P2</span>
                                </div>
                            </div>
                            {/* P1 */}
                            <div className="w-1/3 flex flex-col items-center z-10">
                                <span className="text-white text-xs text-center font-bold mb-1 truncate w-full text-[#facc15]">{getDriverName(result.raceTop5[0])}</span>
                                <span className="text-[9px] text-[#8a90a2] mb-1">{getPickStat('race', 0, result.raceTop5[0])}× richtig</span>
                                <div className="w-full bg-[#1c2230] border-t-4 border-[#facc15] h-32 rounded-t shadow-xl flex items-start justify-center pt-2 relative">
                                     <span className="text-[#facc15] font-bold text-xl">P1</span>
                                     <div className="absolute top-0 w-full h-full bg-[#facc15]/5"></div>
                                </div>
                            </div>
                            {/* P3 */}
                            <div className="w-1/3 flex flex-col items-center">
                                <span className="text-white text-xs text-center font-bold mb-1 truncate w-full">{getDriverName(result.raceTop5[2])}</span>
                                <span className="text-[9px] text-[#8a90a2] mb-1">{getPickStat('race', 2, result.raceTop5[2])}× richtig</span>
                                <div className="w-full bg-[#1c2230] border-t-4 border-[#c2410c] h-16 rounded-t shadow-lg flex items-start justify-center pt-2">
                                     <span className="text-[#c2410c] font-bold text-lg">P3</span>
                                </div>
                            </div>
                        </div>

                        {/* P4 & P5 */}
                        <div className="grid grid-cols-2 gap-3 mt-2">
                            <div className="flex items-center justify-between bg-[#1c2230] p-2 rounded border border-[#2a3142]">
                                <div className="flex flex-col">
                                    <span className="text-[#8a90a2] font-bold text-xs">P4</span>
                                    <span className="text-white text-sm font-medium">{getDriverName(result.raceTop5[3])}</span>
                                </div>
                                <span className="text-[10px] text-[#8a90a2] bg-[#161a22] px-1.5 py-0.5 rounded">{getPickStat('race', 3, result.raceTop5[3])}× richtig</span>
                            </div>
                            <div className="flex items-center justify-between bg-[#1c2230] p-2 rounded border border-[#2a3142]">
                                <div className="flex flex-col">
                                    <span className="text-[#8a90a2] font-bold text-xs">P5</span>
                                    <span className="text-white text-sm font-medium">{getDriverName(result.raceTop5[4])}</span>
                                </div>
                                <span className="text-[10px] text-[#8a90a2] bg-[#161a22] px-1.5 py-0.5 rounded">{getPickStat('race', 4, result.raceTop5[4])}× richtig</span>
                            </div>
                        </div>

                    </div>
                )}

                {result?.driverOfTheDay && (
                     <div className="flex justify-between items-center bg-[#1c2230] px-3 py-3 rounded border border-[#facc15]/30 mt-4">
                         <div className="flex flex-col">
                            <span className="text-[#facc15] font-bold text-xs uppercase tracking-wider">Fahrer des Tages</span>
                            <span className="text-white font-bold">{getFullDriverName(result.driverOfTheDay)}</span>
                         </div>
                         <span className="text-[10px] text-[#8a90a2] bg-[#161a22] px-1.5 py-0.5 rounded border border-[#2a3142]">{getPickStat('dotd', -1, result.driverOfTheDay)}× richtig getippt</span>
                    </div>
                )}

            </div>
        </div>

      </div>
      
      <div className="bg-[#1c2230] p-4 text-center cursor-pointer hover:bg-[#222938]" onClick={() => setExpanded(false)}>
         <span className="text-xs text-[#8a90a2] font-bold uppercase">Schließen</span>
      </div>
    </div>
  );
}
