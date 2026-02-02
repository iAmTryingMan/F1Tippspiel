import React, { useState, useEffect } from 'react';
import { Race, User, Prediction } from '../types';
import { DRIVERS, TEAMS } from '../constants';
import { getMyPrediction, savePrediction } from '../services/storage';

interface PredictionFormProps {
  race: Race;
  user: User;
  phase1Open: boolean; // Shootout + Sprint
  phase2Open: boolean; // Quali + Race
}

export default function PredictionForm({ race, user, phase1Open, phase2Open }: PredictionFormProps) {
  const [formData, setFormData] = useState<Prediction>({
    username: user.username,
    raceId: race.id,
    timestamp: Date.now(),
    qualifyingTop3: ['', '', ''],
    raceTop5: ['', '', '', '', ''],
    driverOfTheDay: '',
    sprintShootoutTop3: race.type === 'SPRINT' ? ['', '', ''] : undefined,
    sprintRaceTop3: race.type === 'SPRINT' ? ['', '', ''] : undefined,
  });

  const [message, setMessage] = useState('');

  useEffect(() => {
    const existing = getMyPrediction(race.id, user.username);
    if (existing) {
      setFormData(existing);
    }
  }, [race.id, user.username]);

  const handleChange = (section: keyof Prediction, index: number | null, value: string) => {
    setFormData(prev => {
      const newData = { ...prev };
      if (index !== null && Array.isArray(newData[section])) {
        const arr = [...(newData[section] as string[])];
        arr[index] = value;
        // @ts-ignore
        newData[section] = arr;
      } else {
        // @ts-ignore
        newData[section] = value;
      }
      return newData;
    });
  };

  const validate = (): string | null => {
    const checkDupes = (arr: string[]) => {
      const filled = arr.filter(x => x !== '');
      return new Set(filled).size !== filled.length;
    };

    if (phase2Open) {
       if (checkDupes(formData.qualifyingTop3)) return 'Doppelte Fahrer im Qualifying!';
       if (checkDupes(formData.raceTop5)) return 'Doppelte Fahrer im Rennen!';
    }
    
    if (race.type === 'SPRINT' && phase1Open) {
        if (formData.sprintShootoutTop3 && checkDupes(formData.sprintShootoutTop3)) return 'Doppelte Fahrer im Sprint Shootout!';
        if (formData.sprintRaceTop3 && checkDupes(formData.sprintRaceTop3)) return 'Doppelte Fahrer im Sprint Rennen!';
    }
    
    return null;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const error = validate();
    if (error) {
      setMessage(error);
      return;
    }
    
    savePrediction({ ...formData, timestamp: Date.now() });
    setMessage('Tipp gespeichert!');
    setTimeout(() => setMessage(''), 3000);
  };

  const renderSelect = (label: string, section: keyof Prediction, index: number | null, value: string, disabled: boolean) => (
    <div className="mb-2">
      <label className="block text-xs font-bold text-[#8a90a2] mb-1">{label}</label>
      <select
        value={value}
        onChange={(e) => handleChange(section, index, e.target.value)}
        disabled={disabled}
        className={`w-full rounded border px-2 py-2 text-sm outline-none transition-colors
          ${disabled 
            ? 'bg-[#161a22] border-[#2a3142] text-[#8a90a2] cursor-not-allowed' 
            : 'bg-[#0f1115] border-[#2a3142] text-white focus:border-[#3b82f6]'}`}
      >
        <option value="">{disabled ? (value ? 'Gespeichert' : 'Geschlossen') : 'Wählen...'}</option>
        {TEAMS.map(team => (
          <optgroup key={team} label={team} className="bg-[#1c2230] text-[#b3b8c4] font-bold">
            {DRIVERS.filter(d => d.team === team).map(d => (
              <option key={d.id} value={d.id} className="text-white font-normal pl-2">
                {d.name}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      
      {race.type === 'SPRINT' && (
        <>
          <div className={`p-4 rounded border ${phase1Open ? 'bg-yellow-900/10 border-yellow-800/30' : 'bg-[#1c2230] border-[#2a3142]'}`}>
            <div className={`flex justify-between items-center mb-3 border-b pb-1 ${phase1Open ? 'border-yellow-800/30' : 'border-[#2a3142]'}`}>
               <h4 className={`font-bold ${phase1Open ? 'text-[#facc15]' : 'text-[#8a90a2]'}`}>1. Sprint Shootout</h4>
               {!phase1Open && <span className="text-xs font-bold text-[#ef4444] uppercase">Geschlossen</span>}
            </div>
            {formData.sprintShootoutTop3?.map((val, i) => (
              renderSelect(`Platz ${i + 1}`, 'sprintShootoutTop3', i, val, !phase1Open)
            ))}
          </div>

          <div className={`p-4 rounded border ${phase1Open ? 'bg-yellow-900/10 border-yellow-800/30' : 'bg-[#1c2230] border-[#2a3142]'}`}>
             <div className={`flex justify-between items-center mb-3 border-b pb-1 ${phase1Open ? 'border-yellow-800/30' : 'border-[#2a3142]'}`}>
               <h4 className={`font-bold ${phase1Open ? 'text-[#facc15]' : 'text-[#8a90a2]'}`}>2. Sprint Rennen</h4>
               {!phase1Open && <span className="text-xs font-bold text-[#ef4444] uppercase">Geschlossen</span>}
            </div>
            {formData.sprintRaceTop3?.map((val, i) => (
              renderSelect(`Platz ${i + 1}`, 'sprintRaceTop3', i, val, !phase1Open)
            ))}
          </div>
        </>
      )}

      <div className={`p-4 rounded border ${phase2Open ? 'bg-[#1c2230] border-[#2a3142]' : 'bg-[#161a22] border-[#2a3142]'}`}>
        <div className="flex justify-between items-center mb-3 border-b border-[#2a3142] pb-1">
             <h4 className={`font-bold ${phase2Open ? 'text-white' : 'text-[#8a90a2]'}`}>{race.type === 'SPRINT' ? '3. Qualifying' : 'Qualifying (Top 3)'}</h4>
             {!phase2Open && <span className="text-xs font-bold text-[#ef4444] uppercase">Geschlossen</span>}
        </div>
        {formData.qualifyingTop3.map((val, i) => (
          renderSelect(`Platz ${i + 1}`, 'qualifyingTop3', i, val, !phase2Open)
        ))}
      </div>

      <div className={`p-4 rounded border ${phase2Open ? 'bg-[#1c2230] border-[#2a3142]' : 'bg-[#161a22] border-[#2a3142]'}`}>
        <div className="flex justify-between items-center mb-3 border-b border-[#2a3142] pb-1">
            <h4 className={`font-bold ${phase2Open ? 'text-white' : 'text-[#8a90a2]'}`}>{race.type === 'SPRINT' ? '4. Rennen' : 'Rennen (Top 5)'}</h4>
            {!phase2Open && <span className="text-xs font-bold text-[#ef4444] uppercase">Geschlossen</span>}
        </div>
        {formData.raceTop5.map((val, i) => (
           renderSelect(`Platz ${i + 1}`, 'raceTop5', i, val, !phase2Open)
        ))}
      </div>

      <div className={`p-4 rounded border ${phase2Open ? 'bg-[#1c2230] border-[#2a3142]' : 'bg-[#161a22] border-[#2a3142]'}`}>
        <div className="flex justify-between items-center mb-3 border-b border-[#2a3142] pb-1">
            <h4 className={`font-bold ${phase2Open ? 'text-white' : 'text-[#8a90a2]'}`}>{race.type === 'SPRINT' ? '5. Driver of the Day' : 'Driver of the Day'}</h4>
            {!phase2Open && <span className="text-xs font-bold text-[#ef4444] uppercase">Geschlossen</span>}
        </div>
        {renderSelect('Fahrer', 'driverOfTheDay', null, formData.driverOfTheDay, !phase2Open)}
      </div>

      {message && (
        <div className={`p-3 rounded text-sm font-bold text-center ${message.includes('gespeichert') ? 'bg-green-900/30 text-[#22c55e] border border-green-900' : 'bg-red-900/30 text-[#ef4444] border border-red-900'}`}>
          {message}
        </div>
      )}

      {(phase1Open || phase2Open) ? (
        <button
          type="submit"
          className="w-full bg-[#3b82f6] hover:bg-blue-600 text-white font-bold py-3 px-4 rounded transition-colors uppercase shadow-lg shadow-blue-900/20"
        >
          Tipp speichern
        </button>
      ) : (
        <div className="text-center text-[#8a90a2] font-medium p-3 bg-[#161a22] rounded border border-[#2a3142]">
           Tippabgabe geschlossen.
        </div>
      )}
    </form>
  );
}