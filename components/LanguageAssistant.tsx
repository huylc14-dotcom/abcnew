
import React, { useState, useRef } from 'react';
import { Search, Lightbulb, X, Book, MessageSquare, RefreshCw, ChevronRight, Image as ImageIcon, Trash2, Globe, ExternalLink, Box } from 'lucide-react';
import { lookupWord, suggestWordsByIdea, referenceLookup, generateObjectVisual, ReferenceResult } from '../services/geminiService';

interface LanguageAssistantProps {
  onClose: () => void;
  onUseWord: (word: string) => void;
}

type TabType = 'lookup' | 'suggest' | 'reference';

export const LanguageAssistant: React.FC<LanguageAssistantProps> = ({ onClose, onUseWord }) => {
  const [activeTab, setActiveTab] = useState<TabType>('lookup');
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<string | ReferenceResult>('');
  const [visualImage, setVisualImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAction = async () => {
    if (!query.trim() && !selectedImage) return;
    setIsLoading(true);
    setResult('');
    setVisualImage(null);
    
    if (activeTab === 'lookup') {
      const res = await lookupWord(query);
      setResult(res);
    } else if (activeTab === 'suggest') {
      const res = await suggestWordsByIdea(query, selectedImage || undefined);
      setResult(res);
    } else {
      const res = await referenceLookup(query);
      setResult(res);
      
      // If the query seems like an object, try to generate a visual
      if (query.length < 50) {
        const visual = await generateObjectVisual(query);
        if (visual) setVisualImage(visual);
      }
    }
    setIsLoading(false);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
        if (activeTab !== 'suggest') setActiveTab('suggest');
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="w-96 bg-zinc-950/95 backdrop-blur-2xl border-l border-zinc-800 h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-300">
      <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
        <h3 className="font-bold text-white flex items-center gap-2">
          <Book className="w-5 h-5 text-indigo-400" /> Trợ lý Ngôn ngữ
        </h3>
        <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-full text-zinc-400 transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex border-b border-zinc-800 overflow-x-auto no-scrollbar">
        <button 
          onClick={() => { setActiveTab('lookup'); setResult(''); setQuery(''); setSelectedImage(null); }}
          className={`flex-1 min-w-[100px] py-3 text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === 'lookup' ? 'text-indigo-400 border-b-2 border-indigo-400 bg-indigo-400/5' : 'text-zinc-500 hover:text-zinc-300'}`}
        >
          Từ điển
        </button>
        <button 
          onClick={() => { setActiveTab('suggest'); setResult(''); setQuery(''); }}
          className={`flex-1 min-w-[100px] py-3 text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === 'suggest' ? 'text-indigo-400 border-b-2 border-indigo-400 bg-indigo-400/5' : 'text-zinc-500 hover:text-zinc-300'}`}
        >
          Gợi ý từ
        </button>
        <button 
          onClick={() => { setActiveTab('reference'); setResult(''); setQuery(''); setSelectedImage(null); }}
          className={`flex-1 min-w-[100px] py-3 text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === 'reference' ? 'text-indigo-400 border-b-2 border-indigo-400 bg-indigo-400/5' : 'text-zinc-500 hover:text-zinc-300'}`}
        >
          Tham chiếu
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
        <div className="space-y-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
            {activeTab === 'lookup' ? 'Từ vựng cần tra cứu:' : activeTab === 'suggest' ? 'Mô tả hình ảnh hoặc ý tưởng:' : 'Hỏi về lịch sử, địa lý, đồ vật...'}
          </p>
          
          <div className="space-y-3">
            {activeTab === 'suggest' && (
              <div className="flex flex-col gap-2">
                {!selectedImage ? (
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full h-20 border-2 border-dashed border-zinc-800 rounded-xl flex flex-col items-center justify-center text-zinc-600 hover:border-indigo-500 hover:text-indigo-400 transition-all bg-zinc-900/50"
                  >
                    <ImageIcon className="w-6 h-6 mb-1" />
                    <span className="text-[10px] font-medium">Tải ảnh để tìm từ</span>
                  </button>
                ) : (
                  <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-zinc-800">
                    <img src={selectedImage} alt="Input" className="w-full h-full object-cover" />
                    <button 
                      onClick={() => setSelectedImage(null)}
                      className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-red-600 text-white rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
                <input type="file" ref={fileInputRef} onChange={handleImageChange} accept="image/*" className="hidden" />
              </div>
            )}

            <div className="relative">
              {activeTab === 'lookup' ? (
                <input 
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAction()}
                  placeholder="Ví dụ: Huyễn hoặc, Mong manh..."
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-3 pl-4 pr-12 text-zinc-200 outline-none focus:border-indigo-500 transition-all text-sm font-sans"
                />
              ) : (
                <textarea 
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={activeTab === 'suggest' ? "Ví dụ: Cảm giác cô đơn ngày mưa..." : "Ví dụ: Việt Nam năm 1890 ra sao? Cái bi đông là gì?"}
                  className="w-full h-24 bg-zinc-900 border border-zinc-800 rounded-xl p-4 text-zinc-200 outline-none focus:border-indigo-500 transition-all text-sm resize-none font-sans"
                />
              )}
              <button 
                onClick={handleAction}
                disabled={isLoading || (!query && !selectedImage)}
                className="absolute right-2 top-2 p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg disabled:opacity-30 transition-all shadow-lg"
              >
                {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ChevronRight className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {result && (
          <div className="bg-zinc-900/50 rounded-2xl p-5 border border-zinc-800 animate-in fade-in slide-in-from-bottom-2 space-y-4">
            <div className="flex items-center gap-2 mb-2">
              {activeTab === 'lookup' && <Search className="w-4 h-4 text-indigo-400" />}
              {activeTab === 'suggest' && <Lightbulb className="w-4 h-4 text-amber-400" />}
              {activeTab === 'reference' && <Globe className="w-4 h-4 text-emerald-400" />}
              <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">
                {activeTab === 'lookup' ? 'Định nghĩa từ điển' : activeTab === 'suggest' ? 'Gợi ý từ văn chương' : 'Tham chiếu bách khoa'}
              </span>
            </div>

            {visualImage && (
              <div className="relative group">
                <img src={visualImage} alt="Visual Illustration" className="w-full rounded-xl border border-zinc-800 shadow-xl" />
                <div className="absolute top-2 left-2 px-2 py-1 bg-black/60 backdrop-blur-md rounded text-[9px] text-white flex items-center gap-1">
                  <Box className="w-3 h-3" /> Minh họa đồ vật
                </div>
              </div>
            )}
            
            <div className="text-zinc-300 text-sm leading-relaxed whitespace-pre-wrap font-sans prose prose-invert prose-sm max-w-none">
              {typeof result === 'string' ? (
                <div className="dictionary-entry">
                  {result.split('\n').map((line, i) => {
                    if (line.match(/^\d+\./)) return <p key={i} className="font-bold text-indigo-300 mt-2 mb-1">{line}</p>;
                    if (line.includes('Ví dụ:')) return <p key={i} className="italic text-zinc-400 border-l-2 border-zinc-700 pl-3 my-2">{line}</p>;
                    return <p key={i} className="mb-1">{line}</p>;
                  })}
                </div>
              ) : (
                <div className="reference-entry space-y-4">
                  <p>{result.text}</p>
                  {result.sources.length > 0 && (
                    <div className="pt-4 border-t border-zinc-800">
                      <p className="text-[10px] font-bold text-zinc-500 uppercase mb-2">Nguồn trích dẫn:</p>
                      <div className="flex flex-col gap-2">
                        {result.sources.map((source, idx) => (
                          <a key={idx} href={source.uri} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-2 bg-zinc-800/50 rounded-lg hover:bg-zinc-800 transition-colors group">
                            <span className="text-[11px] text-zinc-400 truncate pr-2">{source.title}</span>
                            <ExternalLink className="w-3 h-3 text-zinc-600 group-hover:text-indigo-400" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {!result && !isLoading && (
          <div className="h-64 flex flex-col items-center justify-center text-center p-8">
            <div className="w-16 h-16 bg-zinc-900 rounded-full flex items-center justify-center mb-4 border border-zinc-800">
              <MessageSquare className="w-8 h-8 text-zinc-800" />
            </div>
            <p className="text-sm text-zinc-500 italic">
              {activeTab === 'lookup' 
                ? 'Hãy để AI giải nghĩa sâu sắc từng từ ngữ cho bạn.' 
                : activeTab === 'suggest' 
                ? 'Mô tả hình ảnh hoặc ý tưởng để tìm từ đắt giá.'
                : 'Tra cứu bối cảnh lịch sử hoặc hình dáng đồ vật.'}
            </p>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-zinc-800 text-center">
        <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-tighter">Hệ thống tham chiếu thông minh • Lumina Atlas</p>
      </div>
    </div>
  );
};
