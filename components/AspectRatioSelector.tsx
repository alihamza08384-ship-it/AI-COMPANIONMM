import React from 'react';
import { LayoutTemplate, Info } from 'lucide-react';
import { ASPECT_RATIOS } from '../constants';
import { AspectRatio } from '../types';
import { Tooltip } from './Tooltip';

interface AspectRatioSelectorProps {
  selectedRatio: AspectRatio;
  onSelect: (ratio: AspectRatio) => void;
}

export const AspectRatioSelector: React.FC<AspectRatioSelectorProps> = ({
  selectedRatio,
  onSelect,
}) => {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 text-sm font-medium text-gray-300">
          <LayoutTemplate className="w-4 h-4 text-blue-400" />
          <span>Platform Size</span>
        </label>
        <Tooltip content="Select the dimensions that fit your target social media platform.">
            <Info className="w-4 h-4 text-gray-500 hover:text-gray-300 cursor-help" />
        </Tooltip>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {ASPECT_RATIOS.map((ratio) => (
          <button
            key={ratio.value}
            onClick={() => onSelect(ratio.value)}
            className={`p-3 rounded-xl text-left border transition-all flex items-center gap-3 group ${
              selectedRatio === ratio.value
                ? 'bg-white text-black border-white shadow-lg shadow-white/10'
                : 'bg-black/20 text-gray-400 border-white/5 hover:border-white/20 hover:bg-white/5'
            }`}
            type="button"
          >
            <span className="text-xl bg-white/5 p-1.5 rounded-md group-hover:scale-110 transition-transform">
                {ratio.icon}
            </span>
            <div className="flex flex-col">
                <span className={`text-xs font-bold ${selectedRatio === ratio.value ? 'text-black' : 'text-gray-200'}`}>
                    {ratio.label}
                </span>
                <span className={`text-[10px] ${selectedRatio === ratio.value ? 'text-gray-600' : 'text-gray-500'}`}>
                    {ratio.subLabel}
                </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};