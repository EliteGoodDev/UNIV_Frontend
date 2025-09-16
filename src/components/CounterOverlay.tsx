import React from 'react';

interface CounterOverlayProps {
  univBalance: number;
  planetsCreated: number;
  systemName?: string;
}

const CounterOverlay: React.FC<CounterOverlayProps> = ({ univBalance, planetsCreated, systemName }) => {
  return (
    <div className="absolute top-4 right-4 font-mono">
      <div className="bg-black/30 backdrop-blur-sm border border-orange-900/30 rounded-lg p-2 sm:p-3 space-y-1.5 sm:space-y-2 min-w-[140px] sm:min-w-[200px]">
        <div className="flex flex-col">
          <div className="text-[10px] sm:text-sm text-orange-300 uppercase tracking-wider">$UNIV Balance</div>
          <div className="text-sm sm:text-xl text-orange-200 font-bold">
            {univBalance.toLocaleString()} <span className="text-[8px] sm:text-sm">UNIV</span>
          </div>
        </div>
        {systemName && (
          <>
            <div className="h-px bg-gradient-to-r from-transparent via-orange-900/30 to-transparent" />
            <div className="flex flex-col">
              <div className="text-[10px] sm:text-sm text-orange-300 uppercase tracking-wider">System</div>
              <div className="text-sm sm:text-xl text-orange-200 font-bold font-display truncate">
                {systemName}
              </div>
              <div className="flex items-baseline gap-1">
                <div className="text-[8px] sm:text-xs text-orange-300/70 uppercase tracking-wider">Planets</div>
                <div className="text-[10px] sm:text-base text-orange-200 font-bold">{planetsCreated}</div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CounterOverlay;