import React from 'react';
import { Sparkles } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="w-full py-6 px-4 md:px-8 flex items-center justify-between bg-black/20 backdrop-blur-sm border-b border-white/10 sticky top-0 z-50">
      <div className="flex items-center gap-3">
        <div className="bg-gradient-to-br from-purple-500 to-pink-600 p-2 rounded-lg shadow-lg shadow-purple-500/20">
          <Sparkles className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
            Lumina
          </h1>
          <p className="text-xs text-gray-400 font-medium tracking-wider uppercase">Imagination Engine</p>
        </div>
      </div>
      <div className="hidden md:block">
        <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-gray-300">
          Powered by Gemini Imagen 3
        </span>
      </div>
    </header>
  );
};
