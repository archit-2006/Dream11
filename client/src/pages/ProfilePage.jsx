import { useEffect, useState } from 'react';
import {
  Award,
  Check,
  Copy,
  Crown,
  Edit3,
  Flame,
  LogOut,
  Shield,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { fetchUserProfile, updateUserProfile } from '../services/api';
import { useAuth } from '../context/AuthContext';
import TierBadgeEmblem from '../components/TierBadgeEmblem';

const AVATAR_SWATCHES = ['#E1001A', '#7C3AED', '#0284C7', '#059669', '#D97706', '#EC4899', '#2563EB'];
const ALL_ACHIEVEMENTS = [
  { name: 'Hat-Trick Hero', desc: '3 consecutive Top-10 finishes' },
  { name: 'Consistency King', desc: 'Maintain 45%+ Top-25% finish rate' },
  { name: 'All-Rounder', desc: 'Reach Topaz+ across multiple sports' },
];

export default function ProfilePage() {
  const { logout, refreshUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editColor, setEditColor] = useState('#E1001A');
  const [editTitle, setEditTitle] = useState('Contender');
  const [saving, setSaving] = useState(false);
  const [copiedCode, setCopiedCode] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      const data = await fetchUserProfile();
      setProfile(data);
    } catch (err) {
      setError(err.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function openEditModal() {
    if (!profile?.user) return;
    setEditName(profile.user.displayName || '');
    setEditColor(profile.user.avatarColor || '#E1001A');
    setEditTitle(profile.user.cosmeticTitle || 'Contender');
    setEditOpen(true);
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await updateUserProfile({
        displayName: editName,
        avatarColor: editColor,
        cosmeticTitle: editTitle,
      });
      refreshUser(res.user);
      setEditOpen(false);
      await load();
    } catch (err) {
      setError(err.message || 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  }

  function handleCopyCode(code) {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(''), 2000);
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-48 rounded-3xl bg-gray-200 animate-pulse" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-20 rounded-2xl bg-gray-200 animate-pulse" />
          ))}
        </div>
        <div className="h-44 rounded-2xl bg-gray-200 animate-pulse" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="bg-white rounded-2xl border border-red-200 p-6 text-center text-sm text-red-600 font-semibold">
        {error || 'Profile unavailable'}
      </div>
    );
  }

  const { user, season, peakProfile, sportProfiles, stats, badges, friendLeagueCodes, specialTitles, availableTitles } =
    profile;
  const xpIntoLevel = stats.careerXp % 500;
  const xpPct = Math.min(100, Math.max(8, Math.round((xpIntoLevel / 500) * 100)));

  return (
    <div className="space-y-5">
      {/* 1. HERO RANK SHOWCASE CARD */}
      <section className="bg-gradient-to-br from-[#2A2E35] to-[#343A44] text-white rounded-3xl p-4 sm:p-6 shadow-lg border border-white/10 space-y-4 sm:space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Large Gaming Rank Emblem */}
            <TierBadgeEmblem
              tier={peakProfile?.tier || 'Bronze'}
              division={peakProfile?.division || 'III'}
              size="lg"
              showCrown={specialTitles.length > 0}
            />

            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-black text-white ring-2 ring-white/20 shrink-0"
                  style={{ backgroundColor: user.avatarColor }}
                >
                  {user.displayName.slice(0, 2).toUpperCase()}
                </span>
                <h1 className="text-lg sm:text-xl font-black truncate">{user.displayName}</h1>
              </div>

              <p className="text-xs text-white/65 truncate">{user.email}</p>

              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-white text-[11px] font-extrabold">
                  {peakProfile ? `${peakProfile.tierLabel} • ${peakProfile.sport}` : 'Bronze III'}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-gray-100 text-[11px] font-bold">
                  {user.cosmeticTitle}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={openEditModal}
            className="self-start sm:self-center inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-extrabold border border-white/15 transition-colors cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" /> Edit Profile
          </button>
        </div>

        {/* Special Crown Titles (Fantasy God / Weekly Fantasy God / God of Sport) */}
        {specialTitles.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {specialTitles.map((title) => (
              <span
                key={title}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFD600] text-gray-900 text-xs font-black uppercase shadow-xs"
              >
                <Crown className="w-3.5 h-3.5" /> {title}
              </span>
            ))}
          </div>
        )}

        {/* Career Level & XP Bar */}
        <div className="pt-3 border-t border-white/10 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-extrabold text-white">
              Career Level {stats.careerLevel}
            </span>
            <span className="text-white/70 font-semibold tabular-nums">
              {stats.careerXp.toLocaleString()} XP • {stats.xpToNextLevel} XP to Lv. {stats.careerLevel + 1}
            </span>
          </div>
          <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#E1001A] to-rose-400 rounded-full transition-all"
              style={{ width: `${xpPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* 2. 4-CARD QUICK STATS STRIP */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        <div className="bg-white rounded-2xl border border-gray-200 p-3 sm:p-3.5 shadow-xs">
          <div className="text-[11px] font-bold text-gray-500 uppercase">Peak Rank</div>
          <div className="mt-1 text-base sm:text-lg font-black text-gray-900 tabular-nums">
            #{peakProfile?.rank || '—'}
          </div>
          <div className="text-[11px] text-[#E1001A] font-bold">
            in {peakProfile?.sport || 'Cricket'}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-3 sm:p-3.5 shadow-xs">
          <div className="text-[11px] font-bold text-gray-500 uppercase">Top-25% Rate</div>
          <div className="mt-1 text-base sm:text-lg font-black text-gray-900 tabular-nums">
            {stats.avgTop25Rate}%
          </div>
          <div className="text-[11px] text-gray-500 font-semibold">Across all sports</div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-3 sm:p-3.5 shadow-xs">
          <div className="text-[11px] font-bold text-gray-500 uppercase">Best Streak</div>
          <div className="mt-1 text-base sm:text-lg font-black text-gray-900 inline-flex items-center gap-1 tabular-nums">
            <Flame className="w-4 h-4 text-[#E1001A]" /> {stats.maxStreak}d
          </div>
          <div className="text-[11px] text-gray-500 font-semibold">Active streak</div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-3 sm:p-3.5 shadow-xs">
          <div className="text-[11px] font-bold text-gray-500 uppercase">Fantasy Play</div>
          <div className="mt-1 text-base sm:text-lg font-black text-gray-900 tabular-nums">
            {stats.teamsCount} Teams
          </div>
          <div className="text-[11px] text-emerald-700 font-bold">
            {stats.contestsJoined} Contests joined
          </div>
        </div>
      </section>

      {/* 3. MULTI-SPORT RANK BADGES */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-[#2B3038] text-white">
              <Trophy className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-gray-900">Sport Rank Badges</h2>
              <p className="text-xs text-gray-500">
                {season?.name || 'Season 1'} • Bronze to Legend ladder per sport
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {sportProfiles.map((sp) => (
            <div
              key={sp.sport}
              className="bg-white rounded-2xl border border-gray-200/90 p-4 shadow-sm space-y-3"
            >
              <div className="flex items-center gap-3">
                <TierBadgeEmblem
                  tier={sp.tier}
                  division={sp.division}
                  size="md"
                  showCrown={sp.isGodOfSport}
                />

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-sm font-extrabold text-gray-900">{sp.sport}</span>
                    {sp.shieldRemaining > 0 && (
                      <span
                        title="Demotion Shield"
                        className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold"
                      >
                        <Shield className="w-3 h-3" /> {sp.shieldRemaining}
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-black text-[#E1001A]">{sp.tierLabel}</div>
                  <div className="text-[11px] text-gray-500 font-semibold tabular-nums">
                    {sp.rankPoints} RP • Rank #{sp.rank}/{sp.totalPlayers}
                  </div>
                </div>
              </div>

              {sp.isProvisional && (
                <div className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg">
                  Placement Matches: {sp.placementCount}/5
                </div>
              )}

              {sp.nudge && sp.nudge.rpNeeded > 0 && (
                <div>
                  <div className="flex items-center justify-between text-[11px] font-semibold text-gray-600 mb-1">
                    <span>{sp.nudge.rpNeeded} RP to {sp.nudge.nextLabel}</span>
                    <span>{sp.nudge.progressPct}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#E1001A] rounded-full"
                      style={{ width: `${sp.nudge.progressPct}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 4. ACHIEVEMENTS & FRIENDS LEAGUES */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Achievements */}
        <div className="bg-white rounded-2xl border border-gray-200/90 p-4 shadow-sm space-y-3">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-[#E1001A]" />
            <h2 className="text-sm font-extrabold text-gray-900">Achievements</h2>
          </div>

          <div className="space-y-2">
            {ALL_ACHIEVEMENTS.map((ach) => {
              const unlocked = badges.includes(ach.name);
              return (
                <div
                  key={ach.name}
                  className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 ${
                    unlocked
                      ? 'bg-amber-50/60 border-amber-200'
                      : 'bg-gray-50 border-gray-100 opacity-60'
                  }`}
                >
                  <div>
                    <div className="text-xs font-extrabold text-gray-900">{ach.name}</div>
                    <div className="text-[11px] text-gray-500">{ach.desc}</div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                      unlocked ? 'bg-[#FFD600] text-gray-900' : 'bg-gray-200 text-gray-600'
                    }`}
                  >
                    {unlocked ? 'Unlocked' : 'Locked'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Friends Leagues */}
        <div className="bg-white rounded-2xl border border-gray-200/90 p-4 shadow-sm space-y-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#2B3038]" />
            <h2 className="text-sm font-extrabold text-gray-900">Friends Leagues</h2>
          </div>

          {friendLeagueCodes.length === 0 ? (
            <p className="text-xs text-gray-500">
              No friends leagues joined yet. Join via invite code in the Fantasy Leaderboard tab.
            </p>
          ) : (
            <div className="space-y-2">
              {friendLeagueCodes.map((code) => (
                <div
                  key={code}
                  className="p-3 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-between"
                >
                  <div>
                    <div className="text-xs font-black tracking-wider text-gray-900">{code}</div>
                    <div className="text-[11px] text-gray-500">Share code to challenge friends</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(code)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#2B3038] text-white text-[11px] font-bold cursor-pointer"
                  >
                    {copiedCode === code ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-300" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Sign Out Footer */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-gray-200 hover:border-[#E1001A] text-xs font-extrabold text-[#E1001A] shadow-xs cursor-pointer"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>

      {/* Edit Profile Modal */}
      {editOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setEditOpen(false)}
        >
          <div
            className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden max-h-[90dvh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 sm:px-5 py-3.5 sm:py-4 bg-[#2A2E35] text-white flex items-center justify-between shrink-0">
              <span className="text-sm font-extrabold">Edit Profile</span>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="p-1.5 rounded-lg bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="p-4 sm:p-5 pb-6 space-y-4 overflow-y-auto">
              <div>
                <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
                  Display Name
                </label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-base sm:text-sm font-bold text-gray-900 focus:outline-none focus:border-[#E1001A]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1.5">
                  Avatar Color
                </label>
                <div className="flex flex-wrap gap-2">
                  {AVATAR_SWATCHES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setEditColor(c)}
                      className={`w-8 h-8 rounded-full border-2 transition-transform cursor-pointer ${
                        editColor === c ? 'border-gray-900 scale-110' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
                  Profile Title
                </label>
                <select
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-900 bg-white focus:outline-none focus:border-[#E1001A]"
                >
                  {availableTitles.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full py-2.5 rounded-xl bg-[#00A859] hover:bg-[#00934D] text-white text-sm font-extrabold cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
