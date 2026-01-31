
import React, { useState, useRef } from 'react';
import { Entry } from '../types';
import { FONTS } from '../constants';
import { Sparkles, Wand2, RefreshCw, PenTool, Type, Volume2, VolumeX } from 'lucide-react';
import { continueWriting, enhanceWriting } from '../services/geminiService';

interface EditorProps {
  entry: Entry;
  onUpdate: (updates: Partial<Entry>) => void;
  onKeyPress: () => void;
}

export const Editor: React.FC<EditorProps> = ({ entry, onUpdate, onKeyPress }) => {
  const [isAiLoading, setIsAiLoading] = useState(false);
  const editorRef = useRef<HTMLTextAreaElement>(null);
  
  const selectedFont = FONTS.find(f => f.id === entry.font) || FONTS[0];

  const handleContinue = async () => {
    if (!entry.content) return;
    setIsAiLoading(true);
    const result = await continueWriting(entry.content);
    onUpdate({ content: entry.content + "\n" + result });
    setIsAiLoading(false);
  };

  const handleEnhance = async () => {
    if (!entry.content) return;
    setIsAiLoading(true);
    const result = await enhanceWriting(entry.content);
    onUpdate({ content: result });
    setIsAiLoading(false);
  };

  const isDarkBg = ['midnight-ruled'].includes(entry.background);
  const placeholderColor = isDarkBg ? 'placeholder-slate-500' : 'placeholder-slate-400';

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Only trigger sound on character keys or space/enter/backspace
    if (e.key.length === 1 || ['Enter', 'Backspace', 'Space'].includes(e.key)) {
      onKeyPress();
    }
  };

  return (
    <div className="flex flex-col h-full w-full max-w-3xl mx-auto backdrop-blur-[1px] rounded-2xl">
      <div className="flex items-center justify-between mb-4 px-2">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 opacity-60 text-sm font-sans" style={{ color: entry.textColor }}>
            <Type className="w-4 h-4" />
            <span className="font-medium">{selectedFont.name} • {entry.fontSize}px</span>
          </div>
          
          {/* Sound Indicator */}
          <div 
            className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all border ${entry.isSoundEnabled ? 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20' : 'bg-zinc-500/10 text-zinc-500 border-zinc-500/20'}`}
            title={entry.isSoundEnabled ? "Âm thanh đang bật" : "Âm thanh đang tắt"}
          >
            {entry.isSoundEnabled ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
            <span className="hidden sm:inline">{entry.isSoundEnabled ? 'Sound On' : 'Muted'}</span>
          </div>
        </div>
        
        <div className="flex gap-2">
          <button 
            onClick={handleEnhance}
            disabled={isAiLoading || !entry.content}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all font-sans
              ${isAiLoading ? 'bg-zinc-200 opacity-50 cursor-not-allowed' : 'bg-white/90 hover:bg-white text-indigo-600 shadow-sm'}
            `}
          >
            {isAiLoading ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Wand2 className="w-3 h-3" />}
            Trau chuốt AI
          </button>
          <button 
            onClick={handleContinue}
            disabled={isAiLoading || !entry.content}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all font-sans
              ${isAiLoading ? 'bg-zinc-200 opacity-50 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-200'}
            `}
          >
            {isAiLoading ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
            Viết tiếp
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col bg-transparent">
        <input 
          type="text"
          value={entry.title}
          onChange={(e) => onUpdate({ title: e.target.value })}
          onKeyDown={handleKeyDown}
          className={`
            w-full bg-transparent border-none outline-none text-3xl font-bold mb-4
            ${placeholderColor} transition-colors duration-500 font-sans
          `}
          style={{ color: entry.textColor }}
          placeholder="Tiêu đề nhật ký..."
        />
        
        <div className={`h-[1px] w-full mb-2`} style={{ backgroundColor: entry.textColor, opacity: 0.1 }} />

        <textarea 
          ref={editorRef}
          value={entry.content}
          onChange={(e) => onUpdate({ content: e.target.value })}
          onKeyDown={handleKeyDown}
          className={`
            flex-1 w-full bg-transparent border-none outline-none resize-none
            ${selectedFont.class} ${placeholderColor}
            no-scrollbar transition-all duration-300
          `}
          style={{ 
            fontSize: `${entry.fontSize}px`, 
            color: entry.textColor,
            lineHeight: '3rem'
          }}
          placeholder="Hôm nay của bạn thế nào? Hãy viết ra những suy nghĩ của mình..."
          spellCheck={false}
        />
      </div>

      <div className="mt-4 py-4 border-t border-current border-opacity-5 flex justify-between items-center text-[10px] uppercase tracking-wider opacity-40 font-sans" style={{ color: entry.textColor }}>
        <div className="flex items-center gap-4">
          <span>{entry.content.length} ký tự</span>
          <span>{entry.content.split(/\s+/).filter(Boolean).length} từ</span>
        </div>
        <div className="flex items-center gap-1">
          <PenTool className="w-3 h-3" />
          <span>Sáng tác bởi bạn • Lưu cục bộ</span>
        </div>
      </div>
    </div>
  );
};
