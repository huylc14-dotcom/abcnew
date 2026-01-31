
import React, { useState } from 'react';
import { generateCoverImage, analyzeContentForVisual } from '../services/geminiService';
import { Sparkles, Image as ImageIcon, RefreshCw, Check, X, Palette, Wand2 } from 'lucide-react';

interface CoverDesignerProps {
  title: string;
  content: string;
  currentImage?: string;
  onSave: (imageData: string) => void;
  onCancel: () => void;
}

const STYLES = [
  { id: 'watercolor', name: 'Màu nước' },
  { id: 'minimalist', name: 'Tối giản' },
  { id: 'oil-painting', name: 'Sơn dầu' },
  { id: 'digital-art', name: 'Nghệ thuật số' },
  { id: 'cinematic', name: 'Điện ảnh' },
  { id: 'sketch', name: 'Phác thảo' },
  { id: 'anime', name: 'Anime' },
  { id: 'vintage', name: 'Cổ điển' }
];

export const CoverDesigner: React.FC<CoverDesignerProps> = ({ title, content, currentImage, onSave, onCancel }) => {
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState(STYLES[0].name);
  const [generatedImage, setGeneratedImage] = useState<string | undefined>(currentImage);
  const [isLoading, setIsLoading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleGenerate = async (customPrompt?: string) => {
    setIsLoading(true);
    const finalPrompt = customPrompt || prompt || title;
    const result = await generateCoverImage(finalPrompt, style);
    if (result) {
      setGeneratedImage(result);
    }
    setIsLoading(false);
  };

  const handleInspireFromContent = async () => {
    if (!content.trim()) return;
    setIsAnalyzing(true);
    const visualPrompt = await analyzeContentForVisual(content);
    setPrompt(visualPrompt);
    setIsAnalyzing(false);
    // Auto generate after analysis
    handleGenerate(visualPrompt);
  };

  return (
    <div className="flex flex-col md:flex-row gap-8 w-full max-w-5xl mx-auto p-4 md:p-8 bg-zinc-950/80 backdrop-blur-2xl rounded-3xl border border-zinc-800 shadow-2xl animate-in zoom-in-95 duration-300">
      {/* Left: Preview Area */}
      <div className="flex-1 flex flex-col items-center">
        <div className="relative w-full max-w-[320px] aspect-[3/4] rounded-lg overflow-hidden shadow-[20px_20px_60px_rgba(0,0,0,0.5)] border border-zinc-700 bg-zinc-900 group">
          {generatedImage ? (
            <img src={generatedImage} alt="Cover Preview" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-zinc-600 gap-4">
              <ImageIcon className="w-16 h-16 opacity-20" />
              <p className="text-sm font-medium">Chưa có ảnh bìa</p>
            </div>
          )}
          
          {/* Cover Overlay Info */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40 flex flex-col p-6 justify-between pointer-events-none">
            <h2 className="text-white text-2xl font-bold font-sans text-center drop-shadow-lg leading-tight">
              {title || "Tiêu đề chưa đặt"}
            </h2>
            <div className="flex justify-center italic text-white/60 text-sm font-light">
              Lumina Scribe Edition
            </div>
          </div>
          
          {/* Spine effect */}
          <div className="absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-black/40 to-transparent" />
        </div>
        
        {generatedImage && (
          <div className="mt-8 flex gap-4">
            <button 
              onClick={() => onSave(generatedImage)}
              className="px-6 py-2.5 bg-green-600 hover:bg-green-500 text-white rounded-full flex items-center gap-2 font-semibold transition-all shadow-lg shadow-green-900/20"
            >
              <Check className="w-4 h-4" /> Sử dụng bìa này
            </button>
          </div>
        )}
      </div>

      {/* Right: Controls Area */}
      <div className="flex-1 flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400" /> Thiết kế bìa AI
          </h3>
          <button onClick={onCancel} className="p-2 hover:bg-zinc-800 rounded-full text-zinc-400 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Ý tưởng minh họa</label>
              <button 
                onClick={handleInspireFromContent}
                disabled={isAnalyzing || isLoading || !content.trim()}
                className="flex items-center gap-1.5 text-[10px] font-bold text-indigo-400 hover:text-indigo-300 transition-colors bg-indigo-500/10 px-2 py-1 rounded-md"
              >
                {isAnalyzing ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Wand2 className="w-3 h-3" />}
                Lấy cảm hứng từ bài viết
              </button>
            </div>
            <textarea 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full h-24 bg-zinc-900 border border-zinc-800 rounded-2xl p-4 text-zinc-200 outline-none focus:border-indigo-500 transition-all resize-none text-sm"
              placeholder="Ví dụ: Một cô gái đi bộ trong rừng mưa, ánh sáng huyền ảo..."
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
              <Palette className="w-3 h-3" /> Phong cách nghệ thuật
            </label>
            <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto no-scrollbar p-1">
              {STYLES.map(s => (
                <button
                  key={s.id}
                  onClick={() => setStyle(s.name)}
                  className={`
                    px-4 py-2 rounded-xl text-xs font-medium border transition-all
                    ${style === s.name ? 'bg-indigo-600 border-indigo-400 text-white shadow-md shadow-indigo-900/40' : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'}
                  `}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>

          <button 
            onClick={() => handleGenerate()}
            disabled={isLoading || isAnalyzing}
            className={`
              w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all shadow-xl
              ${isLoading || isAnalyzing ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-900/20'}
            `}
          >
            {isLoading || isAnalyzing ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                {isAnalyzing ? 'Đang phân tích nội dung...' : 'Đang vẽ trang bìa...'}
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                {generatedImage ? 'Tạo lại bìa mới' : 'Tạo hình minh họa'}
              </>
            )}
          </button>
          
          <p className="text-[10px] text-zinc-500 text-center px-4 italic leading-relaxed">
            * AI sẽ dựa trên nội dung tác phẩm hoặc mô tả của bạn để tạo ra một hình ảnh bìa duy nhất đầy cảm hứng.
          </p>
        </div>
      </div>
    </div>
  );
};
