
import React, { useState, useEffect, useRef } from 'react';
import { Sidebar } from './components/Sidebar';
import { Editor } from './components/Editor';
import { ThemeSelector } from './components/ThemeSelector';
import { CoverDesigner } from './components/CoverDesigner';
import { LanguageAssistant } from './components/LanguageAssistant';
import { FONTS, BACKGROUNDS, INK_COLORS, SOUNDS } from './constants';
import { Entry } from './types';
import { Plus, Settings, Book, Sparkles, Menu, X, BookOpen, PenTool, Languages } from 'lucide-react';

type ViewMode = 'editor' | 'cover-designer';

const App: React.FC = () => {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [activeEntryId, setActiveEntryId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showThemes, setShowThemes] = useState(false);
  const [showAssistant, setShowAssistant] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('editor');
  
  // Web Audio API refs
  const audioContext = useRef<AudioContext | null>(null);
  const soundBuffers = useRef<Record<string, AudioBuffer>>({});

  // Initialize Audio Context and Load Sounds
  useEffect(() => {
    const initAudio = async () => {
      if (!audioContext.current) {
        audioContext.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }

      // Pre-load all sounds
      const loadPromises = SOUNDS.map(async (sound) => {
        try {
          const response = await fetch(sound.url);
          const arrayBuffer = await response.arrayBuffer();
          const audioBuffer = await audioContext.current!.decodeAudioData(arrayBuffer);
          soundBuffers.current[sound.id] = audioBuffer;
        } catch (err) {
          console.error(`Failed to load sound: ${sound.name}`, err);
        }
      });

      await Promise.all(loadPromises);
    };

    // Browsers require user interaction to start AudioContext
    const handleFirstInteraction = () => {
      initAudio();
      if (audioContext.current?.state === 'suspended') {
        audioContext.current.resume();
      }
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };

    window.addEventListener('click', handleFirstInteraction);
    window.addEventListener('keydown', handleFirstInteraction);

    return () => {
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
  }, []);

  const playTypingSound = (soundId: string, volume: number = 0.4) => {
    if (!audioContext.current || !soundBuffers.current[soundId]) return;

    if (audioContext.current.state === 'suspended') {
      audioContext.current.resume();
    }

    const source = audioContext.current.createBufferSource();
    source.buffer = soundBuffers.current[soundId];

    const gainNode = audioContext.current.createGain();
    gainNode.gain.value = volume;

    source.connect(gainNode);
    gainNode.connect(audioContext.current.destination);
    
    // Add a tiny bit of random pitch to make it sound more natural
    source.playbackRate.value = 0.95 + Math.random() * 0.1;
    
    source.start(0);
  };

  // Load entries from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('lumina-scribe-entries');
    if (saved) {
      const parsed = JSON.parse(saved).map((e: any) => ({
        ...e,
        fontSize: e.fontSize || 32,
        textColor: e.textColor || INK_COLORS[1].value,
        soundId: e.soundId || SOUNDS[0].id,
        isSoundEnabled: e.isSoundEnabled ?? true,
        soundVolume: e.soundVolume ?? 0.4,
      }));
      setEntries(parsed);
      if (parsed.length > 0) setActiveEntryId(parsed[0].id);
    }
  }, []);

  // Save entries to localStorage
  useEffect(() => {
    localStorage.setItem('lumina-scribe-entries', JSON.stringify(entries));
  }, [entries]);

  const activeEntry = entries.find(e => e.id === activeEntryId) || null;

  const createNewEntry = () => {
    const newEntry: Entry = {
      id: Date.now().toString(),
      title: 'Dự án mới...',
      content: '',
      font: FONTS[0].id,
      background: BACKGROUNDS[0].id,
      fontSize: 32,
      textColor: INK_COLORS[1].value,
      createdAt: Date.now(),
      soundId: SOUNDS[0].id,
      isSoundEnabled: true,
      soundVolume: 0.4,
    };
    setEntries([newEntry, ...entries]);
    setActiveEntryId(newEntry.id);
    setViewMode('cover-designer');
  };

  const updateEntry = (id: string, updates: Partial<Entry>) => {
    setEntries(prev => prev.map(e => e.id === id ? { ...e, ...updates } : e));
  };

  const deleteEntry = (id: string) => {
    setEntries(prev => prev.filter(e => e.id !== id));
    if (activeEntryId === id) {
      setActiveEntryId(entries.length > 1 ? entries[0].id : null);
    }
  };

  const currentBg = BACKGROUNDS.find(b => b.id === (activeEntry?.background || BACKGROUNDS[0].id)) || BACKGROUNDS[0];

  return (
    <div className="flex h-screen w-full overflow-hidden bg-zinc-900 text-zinc-100 font-sans">
      {!sidebarOpen && (
        <button 
          onClick={() => setSidebarOpen(true)}
          className="fixed bottom-6 left-6 z-50 p-4 bg-indigo-600 rounded-full shadow-lg hover:bg-indigo-500 transition-all md:hidden text-white"
        >
          <Menu className="w-6 h-6" />
        </button>
      )}

      <div className={`
        fixed inset-y-0 left-0 z-40 w-72 bg-zinc-950 border-r border-zinc-800 transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        md:relative md:translate-x-0
      `}>
        <div className="flex flex-col h-full">
          <div className="p-6 flex items-center justify-between border-b border-zinc-800">
            <div className="flex items-center gap-2">
              <Book className="w-6 h-6 text-indigo-400" />
              <h1 className="text-xl font-bold tracking-tight text-white">Lumina</h1>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="md:hidden p-2 hover:bg-zinc-800 rounded-lg"><X className="w-5 h-5" /></button>
          </div>

          <div className="flex-1 overflow-y-auto no-scrollbar">
            <Sidebar 
              entries={entries} 
              activeId={activeEntryId} 
              onSelect={(id) => { setActiveEntryId(id); setViewMode('editor'); }}
              onDelete={deleteEntry}
            />
          </div>

          <div className="p-4 border-t border-zinc-800 flex flex-col gap-2">
            <button onClick={createNewEntry} className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 rounded-xl flex items-center justify-center gap-2 font-medium transition-colors text-white">
              <Plus className="w-5 h-5" /> Viết mới
            </button>
            <div className="flex gap-2">
              <button onClick={() => setShowThemes(!showThemes)} className="flex-1 py-3 bg-zinc-800 hover:bg-zinc-700 rounded-xl transition-colors flex justify-center text-zinc-300">
                <Settings className="w-6 h-6" />
              </button>
              <button onClick={() => setShowAssistant(!showAssistant)} className={`flex-1 py-3 rounded-xl transition-colors flex justify-center ${showAssistant ? 'bg-indigo-600/20 text-indigo-400' : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300'}`}>
                <Languages className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <main className="flex-1 relative flex flex-col items-center justify-center p-0 overflow-hidden">
        <div className={`absolute inset-0 z-0 bg-transition ${currentBg.id === 'notebook' || currentBg.id.includes('ruled') ? 'paper-ruled' : ''} ${currentBg.id === 'grid' ? 'paper-grid' : ''}`}
          style={{
            backgroundColor: currentBg.type === 'color' ? currentBg.value : '#ffffff',
            backgroundImage: currentBg.type === 'image' ? `url(${currentBg.value})` : undefined,
            backgroundSize: currentBg.type === 'image' ? 'cover' : undefined,
          }}
        >
          <div className="absolute inset-0 opacity-20 pointer-events-none texture-overlay" />
        </div>

        {activeEntry ? (
          <div className="relative z-10 w-full max-w-4xl h-full flex flex-col p-4 md:p-8">
            <div className="flex justify-center mb-6 gap-2">
              <button onClick={() => setViewMode('editor')} className={`px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 transition-all ${viewMode === 'editor' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-zinc-800/40 backdrop-blur-md text-zinc-400 hover:bg-zinc-800/60'}`}><PenTool className="w-4 h-4" /> Nội dung</button>
              <button onClick={() => setViewMode('cover-designer')} className={`px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 transition-all ${viewMode === 'cover-designer' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-zinc-800/40 backdrop-blur-md text-zinc-400 hover:bg-zinc-800/60'}`}><BookOpen className="w-4 h-4" /> Ảnh bìa AI</button>
            </div>

            {viewMode === 'editor' ? (
              <div className="flex-1 overflow-hidden">
                <Editor 
                  entry={activeEntry} 
                  onUpdate={(updates) => updateEntry(activeEntry.id, updates)}
                  onKeyPress={() => {
                    if (activeEntry.isSoundEnabled) {
                      playTypingSound(activeEntry.soundId, activeEntry.soundVolume);
                    }
                  }}
                />
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center overflow-y-auto no-scrollbar">
                <CoverDesigner title={activeEntry.title} content={activeEntry.content} currentImage={activeEntry.coverImage} onSave={(img) => { updateEntry(activeEntry.id, { coverImage: img }); setViewMode('editor'); }} onCancel={() => setViewMode('editor')} />
              </div>
            )}
          </div>
        ) : (
          <div className="relative z-10 text-center space-y-4">
            <div className="w-20 h-20 bg-zinc-800/50 rounded-full flex items-center justify-center mx-auto backdrop-blur-sm border border-zinc-700"><Sparkles className="w-10 h-10 text-indigo-400" /></div>
            <h2 className="text-2xl font-light text-zinc-400">Bắt đầu câu chuyện của bạn</h2>
            <button onClick={createNewEntry} className="px-6 py-2 bg-indigo-600 rounded-full hover:bg-indigo-500 transition-all shadow-xl text-white font-medium">Tạo Dự Án Mới</button>
          </div>
        )}

        {showThemes && (
          <div className="absolute top-4 right-4 z-50">
            <ThemeSelector 
              onClose={() => setShowThemes(false)} 
              currentEntry={activeEntry} 
              onUpdate={(updates) => activeEntry && updateEntry(activeEntry.id, updates)} 
              onPreviewSound={(id) => playTypingSound(id, activeEntry?.soundVolume || 0.4)}
            />
          </div>
        )}

        {showAssistant && (
          <div className="absolute right-0 top-0 bottom-0 z-50">
            <LanguageAssistant onClose={() => setShowAssistant(false)} onUseWord={(word) => { if (activeEntry) updateEntry(activeEntry.id, { content: activeEntry.content + word }); }} />
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
