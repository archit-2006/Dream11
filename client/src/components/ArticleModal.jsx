import { X, Clock, User } from 'lucide-react';

export default function ArticleModal({ article, onClose }) {
  if (!article) return null;

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="px-5 py-4 text-white flex items-center justify-between"
          style={{ backgroundColor: article.accentColor || '#E1001A' }}
        >
          <span className="text-xs font-extrabold uppercase tracking-wider">
            {article.tag || article.category}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close article"
            className="p-1 rounded-full bg-black/20 hover:bg-black/30 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
          <h2 className="text-xl font-extrabold text-gray-900 leading-snug">
            {article.title}
          </h2>

          <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 border-b border-gray-100 pb-3">
            <span className="inline-flex items-center gap-1 font-medium text-gray-700">
              <User className="w-3.5 h-3.5" />
              {article.author}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {article.publishedAt} • {article.readTime}
            </span>
          </div>

          <p className="text-sm font-semibold text-gray-800 leading-relaxed">
            {article.summary}
          </p>

          <p className="text-sm text-gray-600 leading-relaxed">
            {article.content}
          </p>
        </div>
      </div>
    </div>
  );
}
