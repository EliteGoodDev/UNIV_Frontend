export interface Achievement {
  id: string;
  name: string;
  description: string;
  category: 'rank' | 'ownership' | 'upgrade' | 'time' | 'rewards' | 'market' | 'collection';
  points: number;
  icon: string;
  requirements: {
    type: string;
    value: number;
  };
}

export const ACHIEVEMENTS: Achievement[] = [
  // Rank Achievements
  {
    id: 'stellar_initiate',
    name: 'Stellar Initiate',
    description: 'Reach Level 15 and become a Stellar Cartographer',
    category: 'rank',
    points: 15,
    icon: 'star',
    requirements: { type: 'level', value: 15 }
  },
  {
    id: 'quantum_commander',
    name: 'Quantum Commander',
    description: 'Reach Level 30 and become an Interstellar Marshal',
    category: 'rank',
    points: 30,
    icon: 'star',
    requirements: { type: 'level', value: 30 }
  },
  {
    id: 'cosmic_oligarch',
    name: 'Cosmic Oligarch',
    description: 'Reach Level 40 and become a Galactic Sentinel',
    category: 'rank',
    points: 40,
    icon: 'star',
    requirements: { type: 'level', value: 40 }
  },
  {
    id: 'universal_overseer',
    name: 'Universal Overseer',
    description: 'Reach Level 50 and achieve the ultimate rank of Universe Creator',
    category: 'rank',
    points: 50,
    icon: 'star',
    requirements: { type: 'level', value: 50 }
  },

  // Ownership Achievements
  {
    id: 'primordial_awakening',
    name: 'Primordial Awakening',
    description: 'Create your first planet',
    category: 'ownership',
    points: 5,
    icon: 'planet',
    requirements: { type: 'planets', value: 1 }
  },
  {
    id: 'stellar_colonizer',
    name: 'Stellar Colonizer',
    description: 'Possess 3 planets',
    category: 'ownership',
    points: 10,
    icon: 'planet',
    requirements: { type: 'planets', value: 3 }
  },
  {
    id: 'galactic_architect',
    name: 'Galactic Architect',
    description: 'Possess all 10 possible celestial bodies',
    category: 'ownership',
    points: 20,
    icon: 'planet',
    requirements: { type: 'planets', value: 10 }
  },
  {
    id: 'cosmic_menagerie',
    name: 'Cosmic Menagerie',
    description: 'Possess at least one planet of each available type',
    category: 'ownership',
    points: 25,
    icon: 'planet',
    requirements: { type: 'unique_planets', value: 10 }
  },

  // Upgrade Achievements
  {
    id: 'celestial_evolution',
    name: 'Celestial Evolution',
    description: 'Perform your first compound',
    category: 'upgrade',
    points: 5,
    icon: 'upgrade',
    requirements: { type: 'compounds', value: 1 }
  },
  {
    id: 'astral_transmuter',
    name: 'Astral Transmuter',
    description: 'Reach Phase 5 with any celestial body',
    category: 'upgrade',
    points: 15,
    icon: 'upgrade',
    requirements: { type: 'planet_level', value: 5 }
  },
  {
    id: 'dimensional_ascension',
    name: 'Dimensional Ascension',
    description: 'Reach Phase 10 with any celestial body',
    category: 'upgrade',
    points: 30,
    icon: 'upgrade',
    requirements: { type: 'planet_level', value: 10 }
  },
  {
    id: 'universal_engineer',
    name: 'Universal Engineer',
    description: 'Bring all your celestial bodies to Phase 10',
    category: 'upgrade',
    points: 50,
    icon: 'upgrade',
    requirements: { type: 'all_max_level', value: 10 }
  },

  // Time Achievements
  {
    id: 'chronos_keeper',
    name: 'Chronos Keeper',
    description: 'Complete 10 8-hour cycles without losing rewards',
    category: 'time',
    points: 10,
    icon: 'time',
    requirements: { type: 'cycles', value: 10 }
  },
  {
    id: 'temporal_guardian',
    name: 'Temporal Guardian',
    description: 'Complete 50 8-hour cycles without losing rewards',
    category: 'time',
    points: 25,
    icon: 'time',
    requirements: { type: 'cycles', value: 50 }
  },
  {
    id: 'eternity_watcher',
    name: 'Eternity Watcher',
    description: 'Complete 100 8-hour cycles without losing rewards',
    category: 'time',
    points: 40,
    icon: 'time',
    requirements: { type: 'cycles', value: 100 }
  },

  // Rewards Achievements
  {
    id: 'void_harvester',
    name: 'Void Harvester',
    description: 'Claim your first rewards',
    category: 'rewards',
    points: 5,
    icon: 'rewards',
    requirements: { type: 'claims', value: 1 }
  },
  {
    id: 'stellar_financier',
    name: 'Stellar Financier',
    description: 'Earn 10,000 $UNIV in total rewards',
    category: 'rewards',
    points: 20,
    icon: 'rewards',
    requirements: { type: 'total_rewards', value: 10000 }
  },
  {
    id: 'nebula_strategist',
    name: 'Nebula Strategist',
    description: 'Perform 20 consecutive compounds without claiming',
    category: 'rewards',
    points: 30,
    icon: 'rewards',
    requirements: { type: 'consecutive_compounds', value: 20 }
  },

  // Compound Achievements
  {
    id: 'cosmic_ritualist',
    name: 'Cosmic Ritualist',
    description: 'Complete 20 total compounds',
    category: 'upgrade',
    points: 15,
    icon: 'upgrade',
    requirements: { type: 'total_compounds', value: 20 }
  },
  {
    id: 'astral_devotee',
    name: 'Astral Devotee',
    description: 'Complete 30 total compounds',
    category: 'upgrade',
    points: 25,
    icon: 'upgrade',
    requirements: { type: 'total_compounds', value: 30 }
  },
  {
    id: 'stellar_perseverance',
    name: 'Stellar Perseverance',
    description: 'Complete 40 total compounds',
    category: 'upgrade',
    points: 35,
    icon: 'upgrade',
    requirements: { type: 'total_compounds', value: 40 }
  },
  {
    id: 'universal_transcendence',
    name: 'Universal Transcendence',
    description: 'Complete all 46 compounds needed to obtain the Sun',
    category: 'upgrade',
    points: 50,
    icon: 'upgrade',
    requirements: { type: 'total_compounds', value: 46 }
  },

  // Market Achievements
  {
    id: 'stellar_merchant',
    name: 'Stellar Merchant',
    description: 'Complete your first planet sale',
    category: 'market',
    points: 10,
    icon: 'market',
    requirements: { type: 'sales', value: 1 }
  },
  {
    id: 'cosmic_bazaar_trader',
    name: 'Cosmic Bazaar Trader',
    description: 'Complete 5 planet transactions',
    category: 'market',
    points: 20,
    icon: 'market',
    requirements: { type: 'transactions', value: 5 }
  },
  {
    id: 'galactic_commerce_magnate',
    name: 'Galactic Commerce Magnate',
    description: 'Complete 15 planet transactions',
    category: 'market',
    points: 30,
    icon: 'market',
    requirements: { type: 'transactions', value: 15 }
  },
  {
    id: 'interstellar_exchange_tycoon',
    name: 'Interstellar Exchange Tycoon',
    description: 'Complete 30 planet transactions',
    category: 'market',
    points: 40,
    icon: 'market',
    requirements: { type: 'transactions', value: 30 }
  },
  {
    id: 'astral_opportunist',
    name: 'Astral Opportunist',
    description: 'Buy a planet that\'s already at Phase 5 or higher',
    category: 'market',
    points: 25,
    icon: 'market',
    requirements: { type: 'high_level_purchase', value: 5 }
  },

  // Collection Achievements
  {
    id: 'cosmic_cartographer',
    name: 'Cosmic Cartographer',
    description: 'Own planets of 3 different types',
    category: 'collection',
    points: 15,
    icon: 'collection',
    requirements: { type: 'unique_types', value: 3 }
  },
  {
    id: 'stellar_archivist',
    name: 'Stellar Archivist',
    description: 'Own planets of 6 different types',
    category: 'collection',
    points: 25,
    icon: 'collection',
    requirements: { type: 'unique_types', value: 6 }
  },
  {
    id: 'galactic_curator',
    name: 'Galactic Curator',
    description: 'Own at least one planet of each type at the same time',
    category: 'collection',
    points: 35,
    icon: 'collection',
    requirements: { type: 'all_types', value: 10 }
  },
  {
    id: 'celestial_harbinger',
    name: 'Celestial Harbinger',
    description: 'Own 3 planets at Phase 7 or higher',
    category: 'collection',
    points: 40,
    icon: 'collection',
    requirements: { type: 'high_level_planets', value: 3 }
  },

  // Special Achievements
  {
    id: 'orbital_guardian',
    name: 'Orbital Guardian',
    description: 'Hold a planet for more than 30 days',
    category: 'time',
    points: 20,
    icon: 'time',
    requirements: { type: 'hold_time', value: 30 }
  },
  {
    id: 'celestial_engineer',
    name: 'Celestial Engineer',
    description: 'Buy an Earth planet and upgrade it to Sun',
    category: 'upgrade',
    points: 50,
    icon: 'upgrade',
    requirements: { type: 'earth_to_sun', value: 1 }
  }
];