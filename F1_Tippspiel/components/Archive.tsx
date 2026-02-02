import React from 'react';
import { User } from '../types';
import { RACES } from '../constants';
import { getClosedRaces } from '../services/storage';
import PostRaceSummaryCard from './PostRaceSummaryCard';

interface ArchiveProps {
  user: User;
}

export default function Archive({ user }: ArchiveProps) {
  const closedIds = getClosedRaces();
  // Sort newest first
  // Now includes Test Races as valid entries
  const closedRaces = RACES
    .filter(r => closedIds.includes(r.id))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()); 

  if (closedRaces.length === 0) {
    return (
      <div className="text-center py-12">
        <h3 className="text-xl font-bold text-[#b3b8c4]">Keine Ergebnisse im Archiv.</h3>
        <p className="text-[#8a90a2] mt-2">Beendete Rennen erscheinen hier automatisch.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold mb-4 uppercase italic text-white">Archiv</h2>
      {closedRaces.map(race => (
        <PostRaceSummaryCard key={race.id} race={race} />
      ))}
    </div>
  );
}