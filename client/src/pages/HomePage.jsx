import { useEffect, useState } from 'react';
import { Flame, Newspaper, ChevronRight, ArrowLeft } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { fetchMatches, fetchNews } from '../services/api';
import LiveScoreCard from '../components/LiveScoreCard';
import NewsCard from '../components/NewsCard';
import ArticleModal from '../components/ArticleModal';

const NEWS_CATEGORIES = ['All', 'Cricket', 'Football', 'Kabaddi', 'Fantasy Tips'];
const SPORT_FILTERS = ['All', 'Cricket', 'Football', 'Kabaddi'];

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const isStackedLiveView = searchParams.get('view') === 'live';

  const [liveMatches, setLiveMatches] = useState([]);
  const [selectedSport, setSelectedSport] = useState('All');
  const [articles, setArticles] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeArticle, setActiveArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    async function loadInitial() {
      try {
        setLoading(true);
        const [matchesData, newsData] = await Promise.all([
          fetchMatches({ status: 'live' }),
          fetchNews('All'),
        ]);
        if (!mounted) return;
        setLiveMatches(matchesData);
        setArticles(newsData);
      } catch (err) {
        if (mounted) setError(err.message || 'Unable to load home feed');
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadInitial();
    return () => {
      mounted = false;
    };
  }, []);

  async function handleCategoryChange(cat) {
    setSelectedCategory(cat);
    try {
      const data = await fetchNews(cat);
      setArticles(data);
    } catch (err) {
      setError(err.message || 'Unable to filter news');
    }
  }

  const featuredArticle = articles[0];
  const restArticles = articles.slice(1);

  const filteredLiveMatches =
    selectedSport === 'All'
      ? liveMatches
      : liveMatches.filter((m) => m.sport === selectedSport);

  if (isStackedLiveView) {
    return (
      <div className="space-y-5">
        {/* Stacked Page Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setSelectedSport('All');
                setSearchParams({});
              }}
              aria-label="Back to Home"
              className="p-2 rounded-xl bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-extrabold text-gray-900">
                  All Live Matches
                </h1>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E1001A]/10 text-[#E1001A] text-[10px] font-extrabold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E1001A] animate-live-dot" />
                  {filteredLiveMatches.length} LIVE
                </span>
              </div>
              <p className="text-xs text-gray-500">
                Live scores across all sports
              </p>
            </div>
          </div>
        </div>

        {/* Sport Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {SPORT_FILTERS.map((sport) => {
            const active = selectedSport === sport;
            return (
              <button
                key={sport}
                type="button"
                onClick={() => setSelectedSport(sport)}
                className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#E1001A] text-white shadow-sm'
                    : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-300'
                }`}
              >
                {sport}
              </button>
            );
          })}
        </div>

        {/* Stacked Live Matches List / Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-36 rounded-2xl bg-gray-200 animate-pulse" />
            ))}
          </div>
        ) : filteredLiveMatches.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center text-sm text-gray-500">
            No live {selectedSport === 'All' ? '' : `${selectedSport} `}matches right now.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredLiveMatches.map((match) => (
              <LiveScoreCard key={match._id} match={match} fullWidth />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 font-medium">
          {error}
        </div>
      )}

      {/* TOP SECTION: Horizontal Scrollable List of Live Match Scores */}
      <section aria-labelledby="live-scores-heading">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-[#E1001A]/10 text-[#E1001A]">
              <Flame className="w-4 h-4" />
            </span>
            <h1 id="live-scores-heading" className="text-base sm:text-lg font-extrabold text-gray-900">
              Live Match Scores
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setSearchParams({ view: 'live' })}
            className="inline-flex items-center gap-0.5 text-xs font-bold text-[#E1001A] hover:underline cursor-pointer"
          >
            More Matches <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {loading ? (
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2 -mx-3 px-3 sm:mx-0 sm:px-0">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="shrink-0 w-[82vw] max-w-[310px] sm:w-[320px] h-36 rounded-2xl bg-gray-200 animate-pulse"
              />
            ))}
          </div>
        ) : liveMatches.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-6 text-center text-sm text-gray-500">
            No live matches right now. Check upcoming fixtures in Matches.
          </div>
        ) : (
          <div className="flex gap-3 sm:gap-3.5 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2 -mx-3 px-3 sm:mx-0 sm:px-0">
            {liveMatches.map((match) => (
              <LiveScoreCard key={match._id} match={match} />
            ))}
          </div>
        )}
      </section>

      {/* BOTTOM SECTION: Recent Sports Updates & News / Blogs */}
      <section aria-labelledby="sports-news-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-[#2F343D] text-white">
              <Newspaper className="w-4 h-4" />
            </span>
            <h2 id="sports-news-heading" className="text-base sm:text-lg font-extrabold text-gray-900">
              Sports Updates & Blogs
            </h2>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
            {NEWS_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryChange(cat)}
                  className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#E1001A] text-white shadow-sm'
                      : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div className="space-y-3">
            <div className="h-44 rounded-2xl bg-gray-200 animate-pulse" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div className="h-36 rounded-2xl bg-gray-200 animate-pulse" />
              <div className="h-36 rounded-2xl bg-gray-200 animate-pulse" />
            </div>
          </div>
        ) : articles.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-6 text-center text-sm text-gray-500">
            No articles found in this category.
          </div>
        ) : (
          <div className="space-y-4">
            {featuredArticle && (
              <NewsCard
                article={featuredArticle}
                featured
                onSelect={setActiveArticle}
              />
            )}

            {restArticles.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {restArticles.map((article) => (
                  <NewsCard
                    key={article._id}
                    article={article}
                    onSelect={setActiveArticle}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      <ArticleModal
        article={activeArticle}
        onClose={() => setActiveArticle(null)}
      />
    </div>
  );
}
