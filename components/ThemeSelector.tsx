
import React from 'react';
import { FONTS, BACKGROUNDS, INK_COLORS, SOUNDS } from '../constants';
import { Entry } from '../types';
import { X, Palette, Type, Maximize2, Droplets, Volume2, VolumeX, Keyboard, Headphones, Play } from 'lucide-react';

interface ThemeSelectorProps {
  onClose: () => void;
  currentEntry: Entry | null;
  onUpdate: (updates: Partial<Entry>) => void;
  onPreviewSound: (soundId: string) => void;
}

export const ThemeSelector: React.FC<ThemeSelectorProps> = ({ 
  onClose, 
  currentEntry,
  onUpdate,
  onPreviewSound
}) => {
  if (!currentEntry) return null;

  const handleSoundSelect = (id: string) => {
    onUpdate({ soundId: id });
    onPreviewSound(id);
  };

  return (
    <div className="w-80 bg-zinc-950/95 backdrop-blur-2xl border border-zinc-800 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden animate-in slide-in-from-top-4 duration-300 font-sans border-white/5">
      <div className="flex items-center justify-between p-4 border-b border-zinc-800/50">
        <h3 className="font-bold text-zinc-100 flex items-center gap-2 text-sm tracking-tight">
          <Palette className="w-4 h-4 text-indigo-400" /> Thiết lập trải nghiệm
        </h3>
        <button onClick={onClose} className="p-1.5 hover:bg-zinc-800 rounded-full text-zinc-500 transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-5 space-y-8 max-h-[75vh] overflow-y-auto no-scrollbar">
        {/* Typing Sound Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">
              <Keyboard className="w-3 h-3" /> Âm thanh gõ phím
            </div>
            <button 
              onClick={() => onUpdate({ isSoundEnabled: !currentEntry.isSoundEnabled })}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full transition-all text-[10px] font-bold border ${currentEntry.isSoundEnabled ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30' : 'bg-zinc-900 text-zinc-600 border-zinc-800'}`}
            >
              {currentEntry.isSoundEnabled ? (
                <><Volume2 className="w-3 h-3" /> Đang bật</>
              ) : (
                <><VolumeX className="w-3 h-3" /> Tắt tiếng</>
              )}
            </button>
          </div>
          
          <div className="grid grid-cols-2 gap-2">
            {SOUNDS.map(sound => (
              <button
                key={sound.id}
                disabled={!currentEntry.isSoundEnabled}
                onClick={() => handleSoundSelect(sound.id)}
                className={`
                  relative px-4 py-3 rounded-xl text-[11px] font-bold text-left transition-all border group
                  ${currentEntry.soundId === sound.id && currentEntry.isSoundEnabled
                    ? 'bg-indigo-600 border-indigo-400 text-white shadow-lg shadow-indigo-900/20' 
                    : 'bg-zinc-900/50 border-zinc-800 text-zinc-500 hover:border-zinc-700 disabled:opacity-30'}
                `}
              >
                <span className="block truncate">{sound.name}</span>
                {currentEntry.soundId === sound.id && currentEntry.isSoundEnabled && (
                   <span className="absolute right-2 top-1/2 -translate-y-1/2">
                     <Play className="w-3 h-3 opacity-60 fill-current" />
                   </span>
                )}
              </button>
            ))}
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex justify-between text-[10px] font-black text-zinc-600 uppercase tracking-widest">
              <span>Độ lớn âm thanh</span>
              <span className="text-indigo-400">{Math.round((currentEntry.soundVolume || 0) * 100)}%</span>
            </div>
            <div className="flex items-center gap-3">
              <VolumeX className="w-3 h-3 text-zinc-700" />
              <input 
                type="range" 
                min="0" 
                max="1" 
                step="0.05"
                disabled={!currentEntry.isSoundEnabled}
                value={currentEntry.soundVolume || 0.4}
                onChange={(e) => onUpdate({ soundVolume: parseFloat(e.target.value) })}
                className="flex-1 h-1.5 bg-zinc-900 rounded-lg appearance-none cursor-pointer accent-indigo-500 disabled:opacity-20"
              />
              <Volume2 className="w-3 h-3 text-zinc-700" />
            </div>
          </div>
        </section>

        {/* Font & Style */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">
            <Type className="w-3 h-3" /> Kiểu chữ sáng tác
          </div>
          <div className="grid grid-cols-2 gap-2">
            {FONTS.map(font => (
              <button
                key={font.id}
                onClick={() => onUpdate({ font: font.id })}
                className={`
                  p-3 rounded-xl text-left transition-all border
                  ${currentEntry.font === font.id 
                    ? 'bg-indigo-600 border-indigo-400 text-white shadow-lg shadow-indigo-900/20' 
                    : 'bg-zinc-900/50 border-zinc-800 text-zinc-400 hover:border-zinc-700'}
                `}
              >
                <span className={`${font.class} text-lg block truncate leading-none mb-1`}>{font.name}</span>
                <span className="text-[9px] opacity-60 font-sans">Mẫu gõ thử</span>
              </button>
            ))}
          </div>
        </section>

        {/* Paper Background */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">
            <Palette className="w-3 h-3" /> Loại giấy nền
          </div>
          <div className="grid grid-cols-3 gap-3">
            {BACKGROUNDS.map(bg => (
              <button
                key={bg.id}
                onClick={() => onUpdate({ background: bg.id })}
                className={`
                  relative h-14 rounded-xl overflow-hidden transition-all border-2
                  ${currentEntry.background === bg.id ? 'border-indigo-500 scale-95 shadow-lg shadow-indigo-900/20' : 'border-transparent hover:scale-105'}
                `}
                title={bg.name}
              >
                {bg.type === 'color' && (
                  <div className="w-full h-full" style={{ backgroundColor: bg.value }} />
                )}
                <div className={`absolute inset-0 z-10 ${bg.value === 'paper-ruled' || bg.id.includes('ruled') ? 'paper-ruled' : ''} ${bg.value === 'paper-grid' ? 'paper-grid' : ''}`} style={{ backgroundSize: '8px 8px' }} />
                <div className="absolute inset-0 flex items-center justify-center p-1 bg-black/20 z-20">
                  <span className="text-[8px] font-bold text-white text-center leading-tight drop-shadow-md">{bg.name}</span>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
      
      <div className="p-4 bg-zinc-900/50 border-t border-zinc-800/50">
         <p className="text-[9px] text-zinc-600 text-center font-bold uppercase tracking-widest">Lumina Engine • Cảm hứng gõ phím</p>
      </div>
    </div>
  );
};
