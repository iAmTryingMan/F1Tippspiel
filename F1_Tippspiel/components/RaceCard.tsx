
import React, { useState, useEffect } from 'react';
import { Race, User } from '../types';
import { Timer, MapPin, Calendar, Star, RefreshCw } from 'lucide-react';
import PredictionForm from './PredictionForm';
import AdminPanel from './AdminPanel';
import { getTestRaceStartTime, resetTestRace } from '../services/storage';

interface RaceCardProps {
  race: Race;
  user: User;
  isNext?: boolean;
  // Fix: Added optional key to props interface to resolve TypeScript error during map() iterations
  key?: React.Key;
}

export default function RaceCard({ race, user, isNext = false }: RaceCardProps) {
  const [timeLeft, setTimeLeft] = useState<string>('');
  const [statusText, setStatusText] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [phase1Open, setPhase1Open] = useState(false);
  const [phase2Open, setPhase2Open] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
        if (race.isTestRace) {
            // --- TEST RACE LOGIC ---
            const start = getTestRaceStartTime();
            const elapsed = (Date.now() - start) / 1000; // seconds

            // Phase 0: 0-10s (Locked Init)
            // Phase 1: 10-40s (Sprint Open) -> 30s
            // Phase 2: 40-50s (Locked Pause) -> 10s
            // Phase 3: 50-80s (Main Open) -> 30s
            // Phase 4: 80s+ (Locked Final)

            if (elapsed < 10) {
                // Phase 0
                setPhase1Open(false);
                setPhase2Open(false);
                setTimeLeft(`${Math.ceil(10 - elapsed)}s bis Sprint-Phase`);
                setStatusText('Gesperrt (Startet gleich)');
            } else if (elapsed < 40) {
                // Phase 1
                setPhase1Open(true);
                setPhase2Open(false);
                setTimeLeft(`${Math.ceil(40 - elapsed)}s Sprint-Tipps offen`);
                setStatusText('Sprint-Tipps geöffnet');
            } else if (elapsed < 50) {
                // Phase 2
                setPhase1Open(false);
                setPhase2Open(false);
                setTimeLeft(`${Math.ceil(50 - elapsed)}s bis Haupt-Phase`);
                setStatusText('Gesperrt (Pause)');
            } else if (elapsed < 80) {
                // Phase 3
                setPhase1Open(false);
                setPhase2Open(true);
                setTimeLeft(`${Math.ceil(80 - elapsed)}s Haupt-Tipps offen`);
                setStatusText('Haupt-Tipps geöffnet');
            } else {
                // Phase 4
                setPhase1Open(false);
                setPhase2Open(false);
                setTimeLeft('Warte auf Ergebnis');
                setStatusText('Gesperrt (Auswertung)');
            }

        } else {
            // --- NORMAL RACE LOGIC ---
            const now = Date.now();
            const phase2Deadline = new Date(race.deadlinePhase2).getTime();
            const raceDate = new Date(race.date).getTime();
            
            let phase1Deadline = 0;
            if (race.type === 'SPRINT' && race.deadlinePhase1) {
              phase1Deadline = new Date(race.deadlinePhase1).getTime();
            }

            const OPEN_WINDOW = 24 * 60 * 60 * 1000;

            let nextEventTime = raceDate;
            let nextEventLabel = 'Rennstart';

            if (race.type === 'SPRINT') {
              if (now < phase1Deadline) {
                nextEventTime = phase1Deadline;
                nextEventLabel = 'Shootout (Phase 1)';
              } else if (now < phase2Deadline) {
                nextEventTime = phase2Deadline;
                nextEventLabel = 'Qualifying (Phase 2)';
              } else {
                nextEventTime = raceDate;
                nextEventLabel = 'Rennstart';
              }
            } else {
              if (now < phase2Deadline) {
                nextEventTime = phase2Deadline;
                nextEventLabel = 'Qualifying';
              } else {
                 nextEventTime = raceDate;
                 nextEventLabel = 'Rennstart';
              }
            }

            const diff = nextEventTime - now;
            if (diff <= 0) {
              if (now > raceDate) {
                setTimeLeft('Beendet');
              } else {
                setTimeLeft('Live / Geschlossen');
              }
            } else {
              const d = Math.floor(diff / (1000 * 60 * 60 * 24));
              const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
              const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
              setTimeLeft(`${d}d ${h}h ${m}m bis ${nextEventLabel}`);
            }

            // Phase Opening Logic
            if (race.type === 'SPRINT') {
              const p1Diff = phase1Deadline - now;
              setPhase1Open(p1Diff > 0 && p1Diff <= OPEN_WINDOW);
              
              const p2Diff = phase2Deadline - now;
              setPhase2Open(p2Diff > 0 && p2Diff <= OPEN_WINDOW);
            } else {
              const p2Diff = phase2Deadline - now;
              setPhase2Open(p2Diff > 0 && p2Diff <= OPEN_WINDOW);
            }

            if (now > raceDate) {
              setStatusText('Rennen beendet');
            } else if (race.type === 'SPRINT' && now > phase1Deadline && now < phase2Deadline) {
              setStatusText('Phase 1 geschlossen. Phase 2 offen.');
            } else if (now < nextEventTime && diff <= OPEN_WINDOW) {
              setStatusText('Tippabgabe geöffnet');
            } else {
              setStatusText('Demnächst');
            }
        }

    }, 1000);

    return () => clearInterval(timer);
  }, [race]);

  const predictionsOpen = phase1Open || phase2Open;
  const isLockedForUser = !predictionsOpen && user.role !== 'ADMIN';

  const containerClass = isNext 
    ? "bg-[#161a22] rounded-xl shadow-[0_0_20px_rgba(250,204,21,0.1)] overflow-hidden border border-[#facc15] relative transition-all"
    : "bg-[#161a22] rounded-xl shadow-md overflow-hidden border border-[#2a3142] relative hover:border-[#3b82f6]/50 transition-all";

  const handleResetTest = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Testrennen zurücksetzen? Alle Test-Tipps werden gelöscht.")) {
       resetTestRace();
       setIsOpen(false);
    }
  };

  return (
    <div className={containerClass}>
      <div className="p-6">
        
        {/* Header Badges */}
        <div className="flex justify-between items-start mb-4">
            <div className="flex gap-2">
              {race.isTestRace && (
                   <span className="bg-[#ef4444] text-white text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5 px-2 py-1 rounded shadow-lg shadow-red-900/50 animate-pulse">
                      TEST
                  </span>
              )}
              {isNext && (
                  <span className="text-[#facc15] text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5 border border-[#facc15]/30 px-2 py-1 rounded bg-[#facc15]/10">
                      <Star size={10} fill="currentColor" /> Nächstes Rennen
                  </span>
              )}
            </div>
            {race.isTestRace && user.role === 'ADMIN' && (
                <button onClick={handleResetTest} className="text-xs bg-[#2a3142] hover:bg-white hover:text-black transition-colors px-2 py-1 rounded font-bold border border-[#374151]">
                    RESET TEST
                </button>
            )}
            <span className="text-[#3b82f6] text-xs font-bold border border-[#3b82f6]/30 px-2 py-1 rounded bg-[#3b82f6]/10">
                #{race.raceNumber}
            </span>
        </div>

        {/* Title Block */}
        <div className="mb-6">
            <h3 className="text-2xl font-black text-white uppercase italic tracking-tighter mb-1">{race.name}</h3>
            <div className="flex flex-col md:flex-row md:items-center text-[#8a90a2] text-sm font-medium gap-2 md:gap-4">
                <span className="flex items-center"><MapPin size={14} className="mr-1.5 text-[#3b82f6]"/> {race.location}</span>
                <span className="flex items-center"><Calendar size={14} className="mr-1.5 text-[#3b82f6]"/> {race.raceDateDisplay}</span>
            </div>
        </div>

        {/* Sessions Info Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 p-4 bg-[#0f1115] rounded-lg border border-[#2a3142]">
            {race.type === 'SPRINT' && (
                <>
                  <div className="flex flex-col">
                      <span className="text-[10px] uppercase font-bold text-[#8a90a2] mb-1">Sprint Shootout</span>
                      <span className="text-white font-mono font-bold">{race.sprintShootoutStartDisplay}</span>
                  </div>
                   <div className="flex flex-col">
                      <span className="text-[10px] uppercase font-bold text-[#8a90a2] mb-1">Sprint</span>
                      <span className="text-white font-mono font-bold">{race.sprintRaceStartDisplay}</span>
                  </div>
                </>
            )}
            <div className="flex flex-col">
                <span className="text-[10px] uppercase font-bold text-[#8a90a2] mb-1">Qualifying</span>
                <span className="text-white font-mono font-bold">{race.qualifyingStartDisplay}</span>
            </div>
            <div className="flex flex-col">
                <span className="text-[10px] uppercase font-bold text-[#8a90a2] mb-1">Rennen</span>
                <span className="text-white font-mono font-bold">{race.raceStartDisplay}</span>
            </div>
        </div>

        {/* Countdown & Status */}
        <div className="flex items-center justify-between mb-6">
            <div className="flex items-center text-[#facc15] font-mono font-bold text-sm">
                <Timer size={16} className="mr-2" />
                {timeLeft}
            </div>
            <div className="text-xs font-bold uppercase tracking-wide text-[#8a90a2] text-right">
                {statusText}
            </div>
        </div>

        {/* Primary Action Button */}
        {!isOpen && (
            <button
              onClick={() => setIsOpen(true)}
              disabled={isLockedForUser}
              className={`w-full py-4 rounded-lg font-bold uppercase tracking-wider text-sm transition-all shadow-lg
                  ${isLockedForUser 
                      ? 'bg-[#2a3142] text-[#8a90a2] cursor-not-allowed border border-[#2a3142]' 
                      : 'bg-[#3b82f6] hover:bg-blue-600 text-white border border-blue-500 shadow-blue-900/20'
                  }`}
            >
                {isLockedForUser ? 'Tipps gesperrt' : 'Tipp abgeben'}
            </button>
        )}
      </div>

      {/* Expanded Content (Form) */}
      {isOpen && (
        <div className="border-t border-[#2a3142] bg-[#1c2230]/50 p-6 animate-in slide-in-from-top-2 duration-300">
            <div className="flex justify-between items-center mb-6">
                <h4 className="font-bold text-white uppercase italic">Deine Tipps</h4>
                <button onClick={() => setIsOpen(false)} className="text-xs text-[#8a90a2] hover:text-white underline">
                    Schließen
                </button>
            </div>

            {user.role === 'ADMIN' && (
                 <div className="mb-8 p-4 border border-[#ef4444]/30 bg-[#ef4444]/10 rounded-lg">
                    <div className="flex justify-between items-center mb-4">
                        <h4 className="font-bold text-[#ef4444] flex items-center"><RefreshCw size={14} className="mr-2"/> Admin Control</h4>
                        {race.isTestRace && (
                            <button onClick={handleResetTest} className="text-xs bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded font-bold uppercase">
                                Reset Test
                            </button>
                        )}
                    </div>
                    <AdminPanel race={race} />
                 </div>
            )}

            <PredictionForm 
                race={race} 
                user={user} 
                phase1Open={user.role === 'ADMIN' || phase1Open}
                phase2Open={user.role === 'ADMIN' || phase2Open}
            />

            <button
                onClick={() => setIsOpen(false)}
                className="w-full mt-6 py-3 rounded-lg border border-[#2a3142] text-[#8a90a2] hover:text-white hover:bg-[#2a3142] font-bold text-sm uppercase transition-colors"
            >
                Schließen
            </button>
        </div>
      )}
    </div>
  );
}
