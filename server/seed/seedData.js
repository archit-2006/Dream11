import Match from '../models/Match.js';
import NewsArticle from '../models/NewsArticle.js';
import Contest from '../models/Contest.js';
import Season from '../models/Season.js';
import LeaderboardProfile from '../models/LeaderboardProfile.js';
import User from '../models/User.js';
import { hashPassword } from '../services/authService.js';
import { computeTierFromRP } from '../services/rankingService.js';

const MATCH_SEED = [
  {
    sport: 'Cricket',
    league: 'T20 Premier League',
    status: 'live',
    isPopular: true,
    teamA: {
      name: 'Mumbai Indians',
      shortName: 'MI',
      color: '#004BA0',
      score: '186/4',
      overs: '17.3',
    },
    teamB: {
      name: 'Chennai Super Kings',
      shortName: 'CSK',
      color: '#F9CD05',
      score: '172/6',
      overs: '20.0',
    },
    statusText: 'MI need 12 runs in 15 balls • Live',
    venue: 'Wankhede Stadium, Mumbai',
    startTime: 'LIVE NOW',
    prizePool: '₹50 Crores',
    scoreboard: {
      runRate: 'CRR: 10.63 • RRR: 4.80',
      statColumns: { primaryTitle: 'MI Batting', secondaryTitle: 'CSK Bowling' },
      innings: [
        {
          name: 'Mumbai Indians Innings',
          shortName: 'MI',
          score: '186/4',
          overs: '17.3',
          battingStats: [
            { name: 'Suryakumar Yadav*', runs: '68', balls: '34', fours: '7', sixes: '4', sr: '200.0', dismissal: 'not out' },
            { name: 'Hardik Pandya*', runs: '29', balls: '14', fours: '2', sixes: '2', sr: '207.1', dismissal: 'not out' },
            { name: 'Rohit Sharma', runs: '44', balls: '27', fours: '5', sixes: '2', sr: '162.9', dismissal: 'c Jadeja b Pathirana' },
            { name: 'Tilak Varma', runs: '31', balls: '22', fours: '3', sixes: '1', sr: '140.9', dismissal: 'b Chahar' },
          ],
          bowlingStats: [
            { name: 'Matheesha Pathirana', overs: '3.3', maidens: '0', runs: '34', wickets: '2', econ: '9.71' },
            { name: 'Ravindra Jadeja', overs: '4.0', maidens: '0', runs: '28', wickets: '1', econ: '7.00' },
            { name: 'Deepak Chahar', overs: '4.0', maidens: '0', runs: '39', wickets: '1', econ: '9.75' },
          ],
        },
        {
          name: 'Chennai Super Kings Innings',
          shortName: 'CSK',
          score: '172/6',
          overs: '20.0',
          battingStats: [
            { name: 'Ruturaj Gaikwad', runs: '64', balls: '41', fours: '6', sixes: '3', sr: '156.1', dismissal: 'b Bumrah' },
            { name: 'Shivam Dube', runs: '48', balls: '28', fours: '3', sixes: '4', sr: '171.4', dismissal: 'c Kishan b Hardik' },
            { name: 'MS Dhoni*', runs: '24', balls: '11', fours: '2', sixes: '2', sr: '218.2', dismissal: 'not out' },
          ],
          bowlingStats: [
            { name: 'Jasprit Bumrah', overs: '4.0', maidens: '0', runs: '24', wickets: '3', econ: '6.00' },
            { name: 'Hardik Pandya', overs: '4.0', maidens: '0', runs: '36', wickets: '2', econ: '9.00' },
          ],
        },
      ],
      battingStats: [
        { name: 'Suryakumar Yadav*', runs: '68', balls: '34', fours: '7', sixes: '4', sr: '200.0', dismissal: 'not out' },
        { name: 'Hardik Pandya*', runs: '29', balls: '14', fours: '2', sixes: '2', sr: '207.1', dismissal: 'not out' },
        { name: 'Rohit Sharma', runs: '44', balls: '27', fours: '5', sixes: '2', sr: '162.9', dismissal: 'c Jadeja b Pathirana' },
        { name: 'Tilak Varma', runs: '31', balls: '22', fours: '3', sixes: '1', sr: '140.9', dismissal: 'b Chahar' },
      ],
      bowlingStats: [
        { name: 'Matheesha Pathirana', overs: '3.3', maidens: '0', runs: '34', wickets: '2', econ: '9.71' },
        { name: 'Ravindra Jadeja', overs: '4.0', maidens: '0', runs: '28', wickets: '1', econ: '7.00' },
        { name: 'Deepak Chahar', overs: '4.0', maidens: '0', runs: '39', wickets: '1', econ: '9.75' },
        { name: 'Tushar Deshpande', overs: '3.0', maidens: '0', runs: '41', wickets: '0', econ: '13.66' },
      ],
      commentary: [
        { overOrTime: '17.3', text: 'Pathirana to Suryakumar Yadav, SIX! Whipped off the pads over deep backward square leg! Wankhede erupts.', highlight: '6' },
        { overOrTime: '17.2', text: 'Pathirana to Hardik Pandya, 1 run, sharp yorker on off stump, squeezed out to long-on.', highlight: '1' },
        { overOrTime: '17.1', text: 'Pathirana to Suryakumar Yadav, 1 run, slower ball outside off, dabbed toward third man.', highlight: '1' },
        { overOrTime: '16.6', text: 'Jadeja to Hardik Pandya, FOUR! Slashed hard past backward point for a crucial boundary.', highlight: '4' },
        { overOrTime: '16.4', text: 'Jadeja to Tilak Varma, OUT! Tossed up wide, top-edge straight to short third man.', highlight: 'W' },
      ],
    },
  },
  {
    sport: 'Cricket',
    league: 'IND vs AUS T20I',
    status: 'live',
    isPopular: true,
    teamA: {
      name: 'India',
      shortName: 'IND',
      color: '#0078FF',
      score: '214/3',
      overs: '20.0',
    },
    teamB: {
      name: 'Australia',
      shortName: 'AUS',
      color: '#FFCD00',
      score: '148/5',
      overs: '14.2',
    },
    statusText: 'AUS need 67 runs in 34 balls',
    venue: 'M. Chinnaswamy Stadium, Bengaluru',
    startTime: 'LIVE NOW',
    prizePool: '₹25 Crores',
    scoreboard: {
      runRate: 'CRR: 10.33 • RRR: 11.82',
      statColumns: { primaryTitle: 'AUS Batting', secondaryTitle: 'IND Bowling' },
      battingStats: [
        { name: 'Glenn Maxwell*', runs: '54', balls: '26', fours: '4', sixes: '4', sr: '207.7', dismissal: 'not out' },
        { name: 'Marcus Stoinis*', runs: '18', balls: '11', fours: '2', sixes: '1', sr: '163.6', dismissal: 'not out' },
        { name: 'Travis Head', runs: '38', balls: '19', fours: '5', sixes: '2', sr: '200.0', dismissal: 'b Bumrah' },
      ],
      bowlingStats: [
        { name: 'Jasprit Bumrah', overs: '3.0', maidens: '0', runs: '21', wickets: '2', econ: '7.00' },
        { name: 'Kuldeep Yadav', overs: '3.2', maidens: '0', runs: '29', wickets: '2', econ: '8.70' },
        { name: 'Arshdeep Singh', overs: '3.0', maidens: '0', runs: '35', wickets: '1', econ: '11.67' },
      ],
      commentary: [
        { overOrTime: '14.2', text: 'Kuldeep Yadav to Maxwell, FOUR! Reverse-swept cleanly behind point.', highlight: '4' },
        { overOrTime: '14.1', text: 'Kuldeep Yadav to Stoinis, 1 run, punched down to long-off.', highlight: '1' },
        { overOrTime: '13.5', text: 'Bumrah to Tim David, OUT! Pinpoint yorker crashes into middle stump!', highlight: 'W' },
        { overOrTime: '13.2', text: 'Bumrah to Maxwell, SIX! Picked up off a length over deep mid-wicket.', highlight: '6' },
      ],
    },
  },
  {
    sport: 'Football',
    league: 'Indian Super League',
    status: 'live',
    isPopular: true,
    teamA: {
      name: 'Mohun Bagan SG',
      shortName: 'MBSG',
      color: '#0A6847',
      score: '2',
      overs: "68'",
    },
    teamB: {
      name: 'Bengaluru FC',
      shortName: 'BFC',
      color: '#1D4ED8',
      score: '1',
      overs: "68'",
    },
    statusText: "2nd Half • 68' • MBSG leading 2-1",
    venue: 'Salt Lake Stadium, Kolkata',
    startTime: 'LIVE NOW',
    prizePool: '₹2 Crores',
    scoreboard: {
      runRate: 'Possession: MBSG 57% • BFC 43%',
      statColumns: { primaryTitle: 'Key Attackers', secondaryTitle: 'Goalkeepers & Defense' },
      battingStats: [
        { name: 'Dimitri Petratos (MBSG)', runs: '1 G', balls: '4 Shots', fours: '3 KP', sixes: '88% Pass', sr: '8.7', dismissal: 'Active' },
        { name: 'Liston Colaco (MBSG)', runs: '1 G', balls: '3 Shots', fours: '2 KP', sixes: '82% Pass', sr: '8.2', dismissal: 'Active' },
        { name: 'Sunil Chhetri (BFC)', runs: '1 G', balls: '2 Shots', fours: '1 KP', sixes: '85% Pass', sr: '7.9', dismissal: 'Active' },
      ],
      bowlingStats: [
        { name: 'Vishal Kaith (MBSG)', overs: "68'", maidens: '4 Saves', runs: '1 GA', wickets: '0 CS', econ: '7.6' },
        { name: 'Gurpreet Singh (BFC)', overs: "68'", maidens: '5 Saves', runs: '2 GA', wickets: '0 CS', econ: '7.2' },
      ],
      commentary: [
        { overOrTime: "68'", text: 'Corner kick for Bengaluru FC! Chhetri heads it just over the crossbar.', highlight: 'CHANCE' },
        { overOrTime: "62'", text: 'GOAL! Liston Colaco curls a stunner into the top-right corner from 22 yards!', highlight: 'GOAL' },
        { overOrTime: "54'", text: 'Yellow Card shown to Rahul Bheke for a late challenge on the wing.', highlight: 'YC' },
        { overOrTime: "41'", text: 'GOAL! Sunil Chhetri converts from the spot to level it before half-time.', highlight: 'GOAL' },
      ],
    },
  },
  {
    sport: 'Kabaddi',
    league: 'Pro Kabaddi League',
    status: 'live',
    isPopular: true,
    teamA: {
      name: 'Jaipur Pink Panthers',
      shortName: 'JPP',
      color: '#EC4899',
      score: '34',
      overs: '32m',
    },
    teamB: {
      name: 'Puneri Paltan',
      shortName: 'PUN',
      color: '#F97316',
      score: '31',
      overs: '32m',
    },
    statusText: '2nd Half • 8 mins remaining',
    venue: 'Gachibowli Indoor Stadium',
    startTime: 'LIVE NOW',
    prizePool: '₹1.5 Crores',
    scoreboard: {
      runRate: 'Raid Pts: JPP 21 - 18 PUN • Tackle Pts: JPP 11 - 11 PUN',
      statColumns: { primaryTitle: 'Top Raiders', secondaryTitle: 'Top Defenders' },
      battingStats: [
        { name: 'Arjun Deshwal (JPP)', runs: '14 Pts', balls: '18 Raids', fours: '11 Touch', sixes: '3 Bonus', sr: '77%', dismissal: 'On Mat' },
        { name: 'Aslam Inamdar (PUN)', runs: '11 Pts', balls: '16 Raids', fours: '9 Touch', sixes: '2 Bonus', sr: '68%', dismissal: 'On Mat' },
      ],
      bowlingStats: [
        { name: 'Ankush (JPP)', overs: '6 Tackles', maidens: '5 Succ', runs: '1 Super', wickets: '5 Pts', econ: '83%' },
        { name: 'Mohammadreza Shadloui (PUN)', overs: '7 Tackles', maidens: '5 Succ', runs: '0 Super', wickets: '5 Pts', econ: '71%' },
      ],
      commentary: [
        { overOrTime: '32m', text: 'SUPER RAID! Arjun Deshwal escapes a double thigh-hold to pick up 3 points!', highlight: 'RAID' },
        { overOrTime: '30m', text: 'SUPER TACKLE! Ankush locks the ankle at the left corner to deny Puneri.', highlight: 'TACKLE' },
        { overOrTime: '27m', text: 'Aslam Inamdar gets a quick bonus point under the left-in defender.', highlight: '1 PT' },
      ],
    },
  },
  {
    sport: 'Cricket',
    league: 'T20 Premier League',
    status: 'upcoming',
    isPopular: false,
    teamA: {
      name: 'Royal Challengers',
      shortName: 'RCB',
      color: '#D5152C',
      score: 'Yet to bat',
      overs: '',
    },
    teamB: {
      name: 'Kolkata Knight Riders',
      shortName: 'KKR',
      color: '#3A225D',
      score: 'Yet to bat',
      overs: '',
    },
    statusText: 'Starts Today • 7:30 PM IST',
    venue: 'Eden Gardens, Kolkata',
    startTime: '02h 15m',
    prizePool: '₹45 Crores',
    scoreboard: {
      runRate: 'Toss at 7:00 PM IST',
      statColumns: { primaryTitle: 'Squad Watch', secondaryTitle: 'Pitch Report' },
      battingStats: [],
      bowlingStats: [],
      commentary: [
        { overOrTime: 'PRE', text: 'Eden Gardens pitch looks firm with an even grass covering. High-scoring clash expected.', highlight: 'INFO' },
      ],
    },
  },
  {
    sport: 'Cricket',
    league: 'T20 Premier League',
    status: 'upcoming',
    isPopular: false,
    teamA: {
      name: 'Rajasthan Royals',
      shortName: 'RR',
      color: '#EA1A85',
      score: 'Yet to bat',
      overs: '',
    },
    teamB: {
      name: 'Gujarat Titans',
      shortName: 'GT',
      color: '#1B2133',
      score: 'Yet to bat',
      overs: '',
    },
    statusText: 'Tomorrow • 3:30 PM IST',
    venue: 'Narendra Modi Stadium, Ahmedabad',
    startTime: '22h 15m',
    prizePool: '₹30 Crores',
    scoreboard: {
      runRate: 'Toss at 3:00 PM IST',
      statColumns: { primaryTitle: 'Squad Watch', secondaryTitle: 'Pitch Report' },
      battingStats: [],
      bowlingStats: [],
      commentary: [
        { overOrTime: 'PRE', text: 'Afternoon fixture in Ahmedabad; spinners could get grip in the second innings.', highlight: 'INFO' },
      ],
    },
  },
  {
    sport: 'Cricket',
    league: 'T20 Premier League',
    status: 'completed',
    isPopular: false,
    teamA: {
      name: 'Sunrisers Hyderabad',
      shortName: 'SRH',
      color: '#F26522',
      score: '201/5',
      overs: '20.0',
    },
    teamB: {
      name: 'Delhi Capitals',
      shortName: 'DC',
      color: '#004C93',
      score: '184/8',
      overs: '20.0',
    },
    statusText: 'SRH won by 17 runs',
    venue: 'Rajiv Gandhi Intl. Stadium',
    startTime: 'Yesterday',
    prizePool: '₹20 Crores',
    scoreboard: {
      runRate: 'SRH: 10.05 RPO • DC: 9.20 RPO',
      statColumns: { primaryTitle: 'SRH Batting', secondaryTitle: 'DC Bowling' },
      battingStats: [
        { name: 'Abhishek Sharma', runs: '72', balls: '36', fours: '6', sixes: '5', sr: '200.0', dismissal: 'c Pant b Kuldeep' },
        { name: 'Heinrich Klaasen', runs: '51', balls: '25', fours: '3', sixes: '4', sr: '204.0', dismissal: 'not out' },
      ],
      bowlingStats: [
        { name: 'Kuldeep Yadav', overs: '4.0', maidens: '0', runs: '31', wickets: '3', econ: '7.75' },
        { name: 'Pat Cummins (SRH)', overs: '4.0', maidens: '0', runs: '29', wickets: '3', econ: '7.25' },
      ],
      commentary: [
        { overOrTime: '20.0', text: 'Cummins closes out the final over! Sunrisers Hyderabad win by 17 runs.', highlight: 'RESULT' },
      ],
    },
  },
  {
    sport: 'Football',
    league: 'Indian Super League',
    status: 'upcoming',
    isPopular: false,
    teamA: {
      name: 'Kerala Blasters',
      shortName: 'KBFC',
      color: '#FACC15',
      score: '',
      overs: '',
    },
    teamB: {
      name: 'Mumbai City FC',
      shortName: 'MCFC',
      color: '#0284C7',
      score: '',
      overs: '',
    },
    statusText: 'Starts Today • 8:00 PM IST',
    venue: 'Jawaharlal Nehru Stadium, Kochi',
    startTime: '03h 10m',
    prizePool: '₹3 Crores',
    scoreboard: {
      runRate: 'Kickoff at 8:00 PM IST',
      statColumns: { primaryTitle: 'Squad Watch', secondaryTitle: 'Form Guide' },
      battingStats: [],
      bowlingStats: [],
      commentary: [],
    },
  },
  {
    sport: 'Football',
    league: 'Indian Super League',
    status: 'upcoming',
    isPopular: false,
    teamA: {
      name: 'FC Goa',
      shortName: 'FCG',
      color: '#EA580C',
      score: '',
      overs: '',
    },
    teamB: {
      name: 'Odisha FC',
      shortName: 'OFC',
      color: '#7C3AED',
      score: '',
      overs: '',
    },
    statusText: 'Tomorrow • 7:30 PM IST',
    venue: 'Fatorda Stadium, Goa',
    startTime: '26h 30m',
    prizePool: '₹2.5 Crores',
    scoreboard: {
      runRate: 'Kickoff Tomorrow 7:30 PM IST',
      statColumns: { primaryTitle: 'Squad Watch', secondaryTitle: 'Form Guide' },
      battingStats: [],
      bowlingStats: [],
      commentary: [],
    },
  },
  {
    sport: 'Kabaddi',
    league: 'Pro Kabaddi League',
    status: 'upcoming',
    isPopular: false,
    teamA: {
      name: 'Patna Pirates',
      shortName: 'PAT',
      color: '#15803D',
      score: '',
      overs: '',
    },
    teamB: {
      name: 'U Mumba',
      shortName: 'UMU',
      color: '#EA580C',
      score: '',
      overs: '',
    },
    statusText: 'Starts Today • 8:30 PM IST',
    venue: 'Noida Indoor Stadium',
    startTime: '03h 40m',
    prizePool: '₹1.5 Crores',
    scoreboard: {
      runRate: 'Raid Start at 8:30 PM IST',
      statColumns: { primaryTitle: 'Key Raiders', secondaryTitle: 'Key Defenders' },
      battingStats: [],
      bowlingStats: [],
      commentary: [],
    },
  },
  {
    sport: 'Kabaddi',
    league: 'Pro Kabaddi League',
    status: 'upcoming',
    isPopular: false,
    teamA: {
      name: 'Bengaluru Bulls',
      shortName: 'BLR',
      color: '#B91C1C',
      score: '',
      overs: '',
    },
    teamB: {
      name: 'Dabang Delhi KC',
      shortName: 'DEL',
      color: '#1D4ED8',
      score: '',
      overs: '',
    },
    statusText: 'Tomorrow • 9:00 PM IST',
    venue: 'Noida Indoor Stadium',
    startTime: '28h 00m',
    prizePool: '₹1.5 Crores',
    scoreboard: {
      runRate: 'Raid Start Tomorrow 9:00 PM IST',
      statColumns: { primaryTitle: 'Key Raiders', secondaryTitle: 'Key Defenders' },
      battingStats: [],
      bowlingStats: [],
      commentary: [],
    },
  },
];

const FIRST_NAMES = [
  'Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Reyansh', 'Ayaan', 'Krishna', 'Ishaan',
  'Priya', 'Ananya', 'Diya', 'Sneha', 'Meera', 'Kavya', 'Riya', 'Neha', 'Pooja', 'Aditi',
  'Rohan', 'Karan', 'Vikram', 'Nikhil', 'Siddharth',
];
const LAST_NAMES = [
  'Verma', 'Sharma', 'Nair', 'Patel', 'Mehta', 'Yadav', 'Roy', 'Das', 'Joshi', 'Kulkarni',
  'Reddy', 'Menon', 'Singh', 'Gupta', 'Kapoor', 'Iyer', 'Chauhan', 'Bansal', 'Malhotra', 'Desai',
];
const AVATAR_COLORS = [
  '#E1001A', '#7C3AED', '#0284C7', '#059669', '#D97706', '#EC4899', '#2563EB', '#4F46E5', '#0D9488', '#DC2626',
];
const TITLES_BY_TIER = {
  Legend: 'Grand Champion',
  Master: 'Mastermind',
  Diamond: 'Clutch Tactician',
  Topaz: 'Sharp Scout',
  Gold: 'Rising Star',
  Silver: 'Contender',
  Bronze: 'Rookie XI',
};

function build500PlayersForSport(sport, seasonId) {
  // 500 total players per sport:
  // 5 Legend, 15 Master, 35 Diamond, 70 Topaz, 125 Gold, 125 Silver, 125 Bronze
  const localSpec = {
    Cricket: { rp: 340, tierName: 'Gold', weekly: 195, top25: 38, streak: 4 },
    Football: { rp: 210, tierName: 'Silver', weekly: 140, top25: 32, streak: 3 },
    Kabaddi: { rp: 80, tierName: 'Bronze', weekly: 65, top25: 25, streak: 2 },
  }[sport];

  const tierQuotas = [
    { name: 'Legend', count: 5, min: 1180, max: 1480 },
    { name: 'Master', count: 15, min: 1005, max: 1175 },
    { name: 'Diamond', count: 35, min: 705, max: 995 },
    { name: 'Topaz', count: 70, min: 455, max: 695 },
    { name: 'Gold', count: localSpec.tierName === 'Gold' ? 124 : 125, min: 250, max: 448 },
    { name: 'Silver', count: localSpec.tierName === 'Silver' ? 124 : 125, min: 100, max: 248 },
    { name: 'Bronze', count: localSpec.tierName === 'Bronze' ? 124 : 125, min: 5, max: 98 },
  ];

  // Build unique deterministic display names for 499 dummy users (25 * 20 = 500 available)
  const dummyNames = [];
  for (const l of LAST_NAMES) {
    for (const f of FIRST_NAMES) {
      if (dummyNames.length < 499) dummyNames.push(`${f} ${l}`);
    }
  }

  const rawList = [];
  let userCursor = 0;

  for (const q of tierQuotas) {
    for (let i = 0; i < q.count; i++) {
      const idx = userCursor++;
      const frac = q.count === 1 ? 1 : (q.count - 1 - i) / (q.count - 1);
      const sportShift = sport === 'Football' ? 37 : sport === 'Kabaddi' ? 73 : 0;
      const rotatedIdx = (idx + sportShift) % 499;
      const rp = Math.round(q.min + frac * (q.max - q.min));

      const top25Rate = Math.min(84, Math.max(12, Math.round(14 + (rp / 1480) * 60 + (idx % 5))));
      const weeklyPoints =
        rotatedIdx === 10
          ? 560
          : Math.max(15, Math.round(rp * 0.28 + ((idx * 17) % 95)));
      const streak = Math.max(1, Math.round(rp / 120 + (idx % 3)));
      const badges = [];
      if (rp >= 700 || idx % 13 === 0) badges.push('Hat-Trick Hero');
      if (top25Rate >= 45) badges.push('Consistency King');
      if (rp >= 450 && idx % 3 === 0) badges.push('All-Rounder');

      // ~35 Bronze players still in 5-match Placement phase
      const placementCount = q.name === 'Bronze' && i >= q.count - 35 ? (i % 4) + 1 : 8 + (idx % 16);

      // ~20 varied players in DREAM26 friends league
      const friendLeagueCodes = [
        0, 3, 7, 10, 14, 22, 35, 48, 63, 85, 110, 145, 180, 220, 265, 310, 360, 410, 455,
      ].includes(rotatedIdx)
        ? ['DREAM26']
        : [];

      // Highest overall careerXp goes to u_005 (Arjun Verma)
      const baseXp = rp * 6 + (rotatedIdx === 4 ? 3800 : (499 - rotatedIdx) * 8);

      rawList.push({
        userId: `u_${String(rotatedIdx + 1).padStart(3, '0')}`,
        displayName: dummyNames[rotatedIdx],
        avatarColor: AVATAR_COLORS[rotatedIdx % AVATAR_COLORS.length],
        sport,
        seasonId,
        rankPoints: rp,
        placementCount,
        shieldRemaining: idx % 11 === 0 ? 2 : 0,
        weeklyPoints,
        top25Rate,
        careerXp: baseXp,
        currentStreak: streak,
        badges,
        cosmeticTitle: TITLES_BY_TIER[q.name],
        friendLeagueCodes,
      });
    }
  }

  // Add local_user ("You") as #500
  rawList.push({
    userId: 'local_user',
    displayName: 'You',
    avatarColor: '#E1001A',
    sport,
    seasonId,
    rankPoints: localSpec.rp,
    placementCount: 12,
    shieldRemaining: 2,
    weeklyPoints: localSpec.weekly,
    top25Rate: localSpec.top25,
    careerXp: 2650,
    currentStreak: localSpec.streak,
    badges: ['Hat-Trick Hero'],
    cosmeticTitle: TITLES_BY_TIER[localSpec.tierName],
    friendLeagueCodes: ['DREAM26'],
  });

  // Sort by RP descending and stamp computed tier/division (Top 5 of 500 with >=1000 RP = Legend)
  rawList.sort((a, b) => b.rankPoints - a.rankPoints);
  return rawList.map((p, idx) => {
    const tierInfo = computeTierFromRP(p.rankPoints, idx, 5);
    return {
      ...p,
      tier: tierInfo.tier,
      division: tierInfo.division,
    };
  });
}

export async function seedDatabase() {
  const matchCount = await Match.countDocuments();
  let matches;

  if (matchCount === 0) {
    matches = await Match.insertMany(MATCH_SEED);
  } else {
    // Ensure existing documents receive scoreboard, commentary, and isPopular updates
    for (const item of MATCH_SEED) {
      await Match.updateOne(
        { 'teamA.shortName': item.teamA.shortName, 'teamB.shortName': item.teamB.shortName },
        {
          $set: {
            isPopular: item.isPopular,
            scoreboard: item.scoreboard,
          },
        }
      );
    }
    // Ensure dummy live Cricket match (MI vs CSK) and upcoming Football/Kabaddi matches exist
    const hasLiveCricket = await Match.countDocuments({ sport: 'Cricket', status: 'live' });
    if (hasLiveCricket === 0) {
      await Match.create(MATCH_SEED[0]);
    }
    const hasUpcomingFootball = await Match.countDocuments({ sport: 'Football', status: 'upcoming' });
    if (hasUpcomingFootball === 0) {
      await Match.insertMany(MATCH_SEED.filter((m) => m.sport === 'Football' && m.status === 'upcoming'));
    }
    const hasUpcomingKabaddi = await Match.countDocuments({ sport: 'Kabaddi', status: 'upcoming' });
    if (hasUpcomingKabaddi === 0) {
      await Match.insertMany(MATCH_SEED.filter((m) => m.sport === 'Kabaddi' && m.status === 'upcoming'));
    }
    matches = await Match.find();
  }

  // Ensure every upcoming match has free Ranked & Unranked contests
  const hasFreeContests = await Contest.countDocuments({ contestType: { $exists: true } });
  if (hasFreeContests === 0) {
    await Contest.deleteMany({});
  }
  const upcomingMatches = matches.filter((m) => m.status === 'upcoming');
  for (let idx = 0; idx < upcomingMatches.length; idx++) {
    const m = upcomingMatches[idx];
    const existingForMatch = await Contest.countDocuments({ matchId: m._id });
    if (existingForMatch === 0) {
      await Contest.insertMany([
        {
          matchId: m._id,
          title: 'Global Ranked Arena',
          contestType: 'ranked',
          category: 'Ranked Ladder',
          badge: 'RANKED',
          rewardLabel: '+40 RP • Tier Progress',
          maxTeams: 3,
          totalSpots: 50000,
          spotsLeft: Math.max(1200, 12450 - idx * 1200),
          isFree: true,
        },
        {
          matchId: m._id,
          title: 'Pro Ranked Duel (1v1)',
          contestType: 'ranked',
          category: 'Ranked H2H',
          badge: 'RANKED H2H',
          rewardLabel: '+25 RP • Rival Boost',
          maxTeams: 1,
          totalSpots: 2,
          spotsLeft: 1,
          isFree: true,
        },
        {
          matchId: m._id,
          title: 'Practice Squad Lab',
          contestType: 'unranked',
          category: 'Unranked Casual',
          badge: 'UNRANKED',
          rewardLabel: 'Practice • 0 RP Risk',
          maxTeams: 5,
          totalSpots: 10000,
          spotsLeft: Math.max(800, 4320 - idx * 300),
          isFree: true,
        },
        {
          matchId: m._id,
          title: 'Friends Chill League',
          contestType: 'unranked',
          category: 'Unranked Friends',
          badge: 'CASUAL',
          rewardLabel: 'Streak XP • No RP Loss',
          maxTeams: 2,
          totalSpots: 20,
          spotsLeft: 7,
          isFree: true,
        },
      ]);
    }
  }

  let activeSeason = await Season.findOne({ isActive: true });
  if (!activeSeason) {
    const now = new Date();
    const end = new Date(now.getTime() + 56 * 86400000);
    activeSeason = await Season.create({
      name: 'Season 1 • Champions Kickoff',
      seasonNumber: 1,
      startDate: now,
      endDate: end,
      isActive: true,
    });
  }

  const cricketLbCount = await LeaderboardProfile.countDocuments({ sport: 'Cricket' });
  if (cricketLbCount < 450) {
    await LeaderboardProfile.deleteMany({});
    for (const sport of ['Cricket', 'Football', 'Kabaddi']) {
      await LeaderboardProfile.insertMany(build500PlayersForSport(sport, activeSeason._id));
    }
  }

  // Ensure 3 demo user accounts exist for login
  const demoUsers = [
    { userId: 'local_user', email: 'you@dream11.com', pass: 'Dream@123', displayName: 'You', avatarColor: '#E1001A' },
    { userId: 'u_005', email: 'arjun@dream11.com', pass: 'Arjun@123', displayName: 'Arjun Verma', avatarColor: '#7C3AED' },
    { userId: 'u_011', email: 'priya@dream11.com', pass: 'Priya@123', displayName: 'Priya Verma', avatarColor: '#0284C7' },
  ];
  for (const du of demoUsers) {
    const exists = await User.findOne({ email: du.email }).lean();
    if (!exists) {
      await User.create({
        userId: du.userId,
        email: du.email,
        passwordHash: hashPassword(du.pass),
        displayName: du.displayName,
        avatarColor: du.avatarColor,
      });
    }
  }

  const newsCount = await NewsArticle.countDocuments();
  if (newsCount === 0) {
    await NewsArticle.insertMany([
      {
        title: 'MI vs CSK Thriller: Death-Over Strategy & Fantasy Impact',
        summary:
          'Mumbai Indians pace attack turned the tide in the middle overs before Suryakumar Yadav accelerated in the chase.',
        content:
          'In a high-voltage clash at Wankhede Stadium, Mumbai Indians kept their nerve against Chennai Super Kings. Key death-over variations and aggressive powerplay intent produced massive fantasy points for all-rounders and top-order hitters. Keep an eye on pitch dew factors for upcoming evening fixtures.',
        category: 'Cricket',
        author: 'Rohan Kulkarni',
        publishedAt: '12 mins ago',
        readTime: '3 min read',
        featured: true,
        accentColor: '#E1001A',
        tag: 'MATCH REPORT',
      },
      {
        title: 'RCB vs KKR Fantasy Tips: Top Captain & Vice-Captain Picks',
        summary:
          'Eden Gardens offers true bounce and short boundaries—here are the 4 must-have batters and spin differentials.',
        content:
          'With Eden Gardens expected to favor stroke-makers, selecting top-order batters who bowl 1-2 overs can give your Dream11 XI a decisive edge. Consider pairing an explosive opener as Captain with a wrist-spinner as Vice-Captain for balanced upside.',
        category: 'Fantasy Tips',
        author: 'Ananya Sharma',
        publishedAt: '45 mins ago',
        readTime: '4 min read',
        featured: false,
        accentColor: '#F59E0B',
        tag: 'FANTASY GUIDE',
      },
      {
        title: 'India Posting 214/3 Sets Up Clinical Bowling Display vs Australia',
        summary:
          'Aggressive middle-order striking helped India cross 210 in Bengaluru while wrist-spinners choked the run rate.',
        content:
          'India showcased fearless T20 batting on a batting-friendly Chinnaswamy track. Early wickets in the powerplay put Australia on the back foot, making Indian pace and spin bowlers top fantasy performers of the evening.',
        category: 'Cricket',
        author: 'Vikram Menon',
        publishedAt: '1 hour ago',
        readTime: '3 min read',
        featured: false,
        accentColor: '#0078FF',
        tag: 'INTERNATIONAL',
      },
      {
        title: 'ISL Spotlight: Mohun Bagan SG Dominate Possession in Kolkata',
        summary:
          'Relentless wing play and set-piece precision give MBSG a crucial 2-1 lead over Bengaluru FC.',
        content:
          'Mohun Bagan Super Giant pressed high from the opening whistle, creating 6 clear chances inside the box. Fantasy managers who backed attacking full-backs reaped bonus points for key passes and assists.',
        category: 'Football',
        author: 'Siddharth Roy',
        publishedAt: '2 hours ago',
        readTime: '2 min read',
        featured: false,
        accentColor: '#0A6847',
        tag: 'ISL UPDATE',
      },
      {
        title: 'Pro Kabaddi: Raiders Shine as Jaipur Edge Puneri Paltan',
        summary:
          'Super raids in the final 10 minutes swing momentum back to the Pink Panthers in a nail-biting encounter.',
        content:
          'Defense dominated the opening half, but Jaipur’s lead raider broke the deadlock with a 4-point super raid. Look for high-tackle-point defenders in tomorrow’s double-header.',
        category: 'Kabaddi',
        author: 'Meera Nair',
        publishedAt: '3 hours ago',
        readTime: '3 min read',
        featured: false,
        accentColor: '#EC4899',
        tag: 'PKL BLOG',
      },
    ]);
  }
}
