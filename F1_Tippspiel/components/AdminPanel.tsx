import React, { useState } from 'react';
import { Race, RaceResult } from '../types';
import { DRIVERS, TEAMS } from '../constants';
import { saveRaceResult, closeRaceAndCalculate, getRaceResult, isRaceClosed, resetTestRace } from '../services/storage';

interface AdminPanelProps {
  race: Race;
}

export default function AdminPanel({ race }: AdminPanelProps) {
  const [result, setResult] = useState<RaceResult>(() => {
     const saved = getRaceResult(race.id);
     return saved || {
       raceId: race.id,
       qualifyingTop3: ['', '', ''],
       raceTop5: ['', '', '', '', ''],
       driverOfTheDay: '',
       sprintShootoutTop3: race.type === 'SPRINT' ? ['', '', ''] : undefined,
       sprintRaceTop3: race.type === 'SPRINT' ? ['', '', ''] : undefined,
     };
  });
  const [confirmClose, setConfirmClose] = useState(false);
  const closed = isRaceClosed(race.id);

  if (closed) {
    return (
        <div>
            <div className="text-[#22c55e] font-bold mb-2">Rennen abgeschlossen. Punkte verteilt.</div>
            {race.isTestRace && (
                <button onClick={() => { resetTestRace(); window.location.reload(); }} className="bg-[#ef4444] text-white px-3 py-1 rounded text-xs font-bold">
                    TEST NEUSTARTEN
                </button>
            )}
        </div>
    );
  }

  const handleChange = (section: keyof RaceResult, index: number | null, value: string) => {
    setResult(prev => {
      const newData = { ...prev };
      if (index !== null && Array.isArray(newData[section])) {
        // @ts-ignore
        const arr = [...newData[section]];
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

  const handleSave = () => {
    saveRaceResult(result);
    alert('Zwischenstand gespeichert.');
  };

  const handleClose = () => {
    saveRaceResult(result); // ensure latest is saved
    closeRaceAndCalculate(race.id);
    window.location.reload(); // Force refresh to update stats everywhere
  };

  const renderSelect = (label: string, section: keyof RaceResult, index: number | null, value: string) => (
    <div className="mb-2">
      <label className="block text-xs font-bold text-[#8a90a2] mb-1">{label}</label>
      <select
        value={value}
        onChange={(e) => handleChange(section, index, e.target.value)}
        className="w-full bg-[#0f1115] border border-[#2a3142] text-white text-sm rounded p-1 outline-none focus:border-[#ef4444]"
      >
        <option value="">Wählen...</option>
        {TEAMS.map(team => (
          <optgroup key={team} label={team} className="bg-[#1c2230] text-[#b3b8c4]">
            {DRIVERS.filter(d => d.team === team).map(d => (
              <option key={d.id} value={d.id} className="text-white">
                {d.name}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </div>
  );

  return (
    <div className="space-y-4">
       <h5 className="font-bold underline text-white">Offizielles Rennergebnis eintragen</h5>
       
       {race.type === 'SPRINT' && (
           <div className="grid grid-cols-2 gap-2">
               <div>
                   <h6 className="font-bold text-xs text-[#b3b8c4]">Shootout</h6>
                   {result.sprintShootoutTop3?.map((v, i) => renderSelect(`P${i+1}`, 'sprintShootoutTop3', i, v))}
               </div>
               <div>
                   <h6 className="font-bold text-xs text-[#b3b8c4]">Sprint</h6>
                   {result.sprintRaceTop3?.map((v, i) => renderSelect(`P${i+1}`, 'sprintRaceTop3', i, v))}
               </div>
           </div>
       )}

       <div className="grid grid-cols-2 gap-2">
           <div>
               <h6 className="font-bold text-xs text-[#b3b8c4]">Quali</h6>
               {result.qualifyingTop3.map((v, i) => renderSelect(`P${i+1}`, 'qualifyingTop3', i, v))}
           </div>
           <div>
               <h6 className="font-bold text-xs text-[#b3b8c4]">Rennen</h6>
               {result.raceTop5.map((v, i) => renderSelect(`P${i+1}`, 'raceTop5', i, v))}
               {renderSelect('DotD', 'driverOfTheDay', null, result.driverOfTheDay)}
           </div>
       </div>

       <div className="flex gap-2 mt-4">
           <button onClick={handleSave} className="flex-1 bg-[#2a3142] hover:bg-[#374151] text-white py-1 px-2 rounded text-sm">Speichern</button>
           
           {!confirmClose ? (
               <button onClick={() => setConfirmClose(true)} className="flex-1 bg-[#ef4444] hover:bg-red-700 text-white py-1 px-2 rounded text-sm font-bold">Wochenende abschließen</button>
           ) : (
               <button onClick={handleClose} className="flex-1 bg-red-900 text-white py-1 px-2 rounded text-sm font-bold animate-pulse border border-red-500">Bestätigen: PUNKTE BERECHNEN</button>
           )}
       </div>
    </div>
  );
}