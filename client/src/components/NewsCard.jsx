import { Clock, ArrowUpRight } from 'lucide-react';

export default function NewsCard({ article, featured = false, onSelect }) {
  if (featured) {
    return (
      <article
        onClick={() => onSelect(article)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onSelect(article)}
        className="group relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#2B3038] to-[#383E49] text-white p-5 sm:p-6 shadow-md hover:shadow-xl transition-all cursor-pointer border border-white/10"
      >
        <div className="flex items-center justify-between gap-2 mb-3">
          <span
            className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider text-white"
            style={{ backgroundColor: article.accentColor || '#E1001A' }}
          >
            {article.tag || article.category}
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-white/70">
            <Clock className="w-3.5 h-3.5" />
            {article.publishedAt}
          </span>
        </div>

        <h3 className="text-lg sm:text-xl font-extrabold leading-snug group-hover:text-gray-200 transition-colors">
          {article.title}
        </h3>

        <p className="mt-2 text-sm text-white/75 line-clamp-2 leading-relaxed">
          {article.summary}
        </p>

        <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-white/70">
          <span>
            By <strong className="text-white">{article.author}</strong> • {article.readTime}
          </span>
          <span className="inline-flex items-center gap-1 font-bold text-white">
            Read Story <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </article>
    );
  }

  return (
    <article
      onClick={() => onSelect(article)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onSelect(article)}
      className="group bg-white rounded-2xl border border-gray-200/90 p-4 shadow-sm hover:shadow-md hover:border-gray-300 transition-all cursor-pointer flex flex-col justify-between"
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span
            className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider text-white"
            style={{ backgroundColor: article.accentColor || '#E1001A' }}
          >
            {article.category}
          </span>
          <span className="text-[11px] text-gray-500 font-medium">
            {article.publishedAt}
          </span>
        </div>

        <h3 className="text-base font-bold text-gray-900 leading-snug group-hover:text-[#E1001A] transition-colors">
          {article.title}
        </h3>

        <p className="mt-1.5 text-xs sm:text-sm text-gray-600 line-clamp-2 leading-relaxed">
          {article.summary}
        </p>
      </div>

      <div className="mt-3.5 pt-2.5 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
        <span>
          {article.author} • {article.readTime}
        </span>
        <span className="inline-flex items-center gap-0.5 font-bold text-[#E1001A]">
          Read <ArrowUpRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </article>
  );
}
