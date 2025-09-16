interface PlanetPoints {
  level: number;
  investment: number;
}

const POINTS_PER_LEVEL = 26;
const MAX_LEVEL = 50;

const PLANET_PHASE_POINTS = {
  1: 1,   // Earth
  2: 3,   // Moon
  3: 6,   // Mercury
  4: 10,  // Venus
  5: 15,  // Mars
  6: 21,  // Jupiter
  7: 28,  // Saturn
  8: 36,  // Uranus
  9: 45,  // Neptune
  10: 55  // Sun
};

const RANKS = [
  { level: 0, name: 'Astronaut' },
  { level: 5, name: 'Void Explorer' },
  { level: 10, name: 'Cosmic Wayfarer' },
  { level: 15, name: 'Stellar Cartographer' },
  { level: 20, name: 'Nebula Captain' },
  { level: 25, name: 'Celestial Commodore' },
  { level: 30, name: 'Interstellar Marshal' },
  { level: 35, name: 'Quasar Admiral' },
  { level: 40, name: 'Galactic Sentinel' },
  { level: 45, name: 'Planetary Overlord' },
  { level: 50, name: 'Universe Creator' }
];

export const calculatePlanetPoints = (planets: PlanetPoints[]): number => {
  return planets.reduce((total, planet) => {
    // Points from planet level
    const levelPoints = PLANET_PHASE_POINTS[planet.level as keyof typeof PLANET_PHASE_POINTS] || 0;
    
    // Points from investment (1 point per 1000 UNIV)
    const investmentPoints = Math.floor(planet.investment / 1000);
    
    return total + levelPoints + investmentPoints;
  }, 0);
};

export const calculateLevel = (totalPoints: number): number => {
  const level = Math.floor(totalPoints / POINTS_PER_LEVEL);
  return Math.min(level, MAX_LEVEL);
};

export const getCurrentRank = (level: number): string => {
  for (let i = RANKS.length - 1; i >= 0; i--) {
    if (level >= RANKS[i].level) {
      return RANKS[i].name;
    }
  }
  return RANKS[0].name;
};

export const getNextLevelPoints = (currentPoints: number): number => {
  const currentLevel = calculateLevel(currentPoints);
  if (currentLevel >= MAX_LEVEL) return currentPoints;
  return (Math.floor(currentPoints / POINTS_PER_LEVEL) + 1) * POINTS_PER_LEVEL;
};