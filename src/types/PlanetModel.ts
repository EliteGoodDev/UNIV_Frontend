export interface PlanetModel {
  name: string;
  level: number;
  compoundsRequired: number;
}

export const PLANET_EVOLUTION: PlanetModel[] = [
  { name: 'Earth', level: 1, compoundsRequired: 0 },
  { name: 'Moon', level: 2, compoundsRequired: 1 },
  { name: 'Mercury', level: 3, compoundsRequired: 3 },
  { name: 'Venus', level: 4, compoundsRequired: 6 },
  { name: 'Mars', level: 5, compoundsRequired: 10 },
  { name: 'Jupiter', level: 6, compoundsRequired: 15 },
  { name: 'Saturn', level: 7, compoundsRequired: 21 },
  { name: 'Uranus', level: 8, compoundsRequired: 28 },
  { name: 'Neptune', level: 9, compoundsRequired: 36 },
  { name: 'Sun', level: 10, compoundsRequired: 46 }
];

export const getNextEvolutionLevel = (currentLevel: number, totalCompounds: number): number => {
  // If we're at max level, stay there
  if (currentLevel >= 10) return currentLevel;
  
  // Find the next evolution level requirements
  const nextLevelIndex = currentLevel;
  if (nextLevelIndex >= PLANET_EVOLUTION.length) return currentLevel;
  
  // Check if we have enough compounds for the next level
  const nextLevel = PLANET_EVOLUTION[nextLevelIndex];
  if (totalCompounds >= nextLevel.compoundsRequired) {
    return currentLevel + 1;
  }
  
  return currentLevel;
};

export const getRequiredCompoundsForLevel = (targetLevel: number): number => {
  if (targetLevel <= 1) return 0;
  if (targetLevel > 10) return PLANET_EVOLUTION[9].compoundsRequired;
  
  return PLANET_EVOLUTION[targetLevel - 1].compoundsRequired;
};

export const getEvolutionProgress = (currentLevel: number, totalCompounds: number): number => {
  if (currentLevel >= 10) return 100;
  
  const currentLevelCompounds = PLANET_EVOLUTION[currentLevel - 1].compoundsRequired;
  const nextLevelCompounds = PLANET_EVOLUTION[currentLevel].compoundsRequired;
  const requiredCompounds = nextLevelCompounds - currentLevelCompounds;
  const currentCompounds = totalCompounds - currentLevelCompounds;
  
  return Math.min(100, (currentCompounds / requiredCompounds) * 100);
};