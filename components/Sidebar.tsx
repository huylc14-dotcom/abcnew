
import React from 'react';
import { Entry } from '../types';
import { Trash2, FileText, Calendar, BookOpen } from 'lucide-react';

interface SidebarProps {
  entries: Entry[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ entries, activeId, onSelect, onDelete }) => {
  const formatDate = (timestamp: number) => {
    return new Intl.DateTimeFormat('vi-VN', { 
      day: '2-digit', 
      month: 'short', 
      year: '2-digit' 
    }).format(new Date(timestamp));
  };

  return (
    <div className="flex flex-col gap-1 p-4">
      {entries.length === 0 ? (
        <div className="px-4 py-12 text-center">
          <p className="text-zinc-500 text-sm">Chưa có bản viết nào.</p>
        </div>
      ) : (
        entries.map((entry) => (
          <div 
            key={entry.id}
            onClick={() => onSelect(entry.id)}
            className={`
              group relative p-3 rounded-xl cursor-pointer transition-all duration-200 border flex gap-3
              ${activeId === entry.id 
                ? 'bg-indigo-600/15 border-indigo-500/40 shadow-lg shadow-black/20' 
                : 'bg-transparent border-transparent hover:bg-zinc-900 hover:border-zinc-800'}
            `}
          >
            {/* Cover Thumbnail */}
            <div className="w-12 h-16 rounded overflow-hidden flex-shrink-0 bg-zinc-800 border border-zinc-700 shadow-sm relative">
              {entry.coverImage ? (
                <img src={entry.coverImage} alt="Cover" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center opacity-20">
                  <BookOpen className="w-6 h-6" />
                </div>
              )}
              {/* Spine effect */}
              <div className="absolute inset-y-0 left-0 w-1 bg-black/30" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start mb-0.5">
                <h3 className={`text-sm font-semibold truncate pr-6 ${activeId === entry.id ? 'text-indigo-300' : 'text-zinc-200'}`}>
                  {entry.title || 'Không tiêu đề'}
                </h3>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(entry.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1 text-zinc-500 hover:text-red-400 transition-opacity absolute top-2 right-2"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              
              <p className="text-[11px] text-zinc-500 line-clamp-1 mb-2 opacity-70">
                {entry.content || 'Chưa có nội dung...'}
              </p>

              <div className="flex items-center gap-2 text-[9px] text-zinc-600 font-bold uppercase tracking-tighter">
                <span className="flex items-center gap-1">
                  <Calendar className="w-2.5 h-2.5" />
                  {formatDate(entry.createdAt)}
                </span>
                <span className="flex items-center gap-1">
                  <FileText className="w-2.5 h-2.5" />
                  {entry.content.split(/\s+/).filter(Boolean).length} từ
                </span>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
};
