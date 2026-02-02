import React from 'react';
import { User } from '../types';
import { RACES } from '../constants';
import { isRaceClosed } from '../services/storage';
import RaceCard from './RaceCard';
import PostRaceSummaryCard from './PostRaceSummaryCard';

interface RaceListProps {
  user: User;
}

export default function RaceList({ user }: RaceListProps) {
  // Show ALL official races sorted by date
  // This allows the list to contain both upcoming and closed races
  const officialRaces = [...RACES];
  officialRaces.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Determine which race is "next" for highlighting
  // The first race that is NOT closed is considered "Next"
  const nextRaceIndex = officialRaces.findIndex(r => !isRaceClosed(r.id));

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold mb-4 uppercase italic text-white">Rennkalender</h2>
      
      {officialRaces.map((race, index) => {
        const closed = isRaceClosed(race.id);
        if (closed) {
          return <PostRaceSummaryCard key={race.id} race={race} />;
        }
        return (
          <RaceCard 
            key={race.id} 
            race={race} 
            user={user} 
            isNext={index === nextRaceIndex} 
          />
        );
      })}
    </div>
  );
}