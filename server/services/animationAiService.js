import crypto from 'node:crypto';
import mongoose from 'mongoose';
import AnimationCache from '../models/AnimationCache.js';

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL_FAST = 'openai/gpt-oss-20b';
const MODEL_COMPLEX = 'openai/gpt-oss-120b';

const memoryCache = new Map();
const pendingRequests = new Map();

let rateLimitCooldownUntil = 0;
let queueTail = Promise.resolve();
const MIN_REQUEST_GAP_MS = 1200;
let lastRequestAt = 0;

function getGroqKey() {
  return String(process.env.GROQ_API_KEY || '')
    .trim()
    .replace(/^["']|["']$/g, '');
}

export function isGroqConfigured() {
  const key = getGroqKey();
  return Boolean(key && key !== 'YOUR_GROQ_API_KEY');
}

function makeCacheKey(matchId = '', overOrTime = '', text = '') {
  const hash = crypto
    .createHash('sha1')
    .update(`${overOrTime}::${text}`)
    .digest('hex')
    .slice(0, 16);
  return `v4:${matchId || 'global'}:${overOrTime}:${hash}`;
}

function clamp01(val, fallback) {
  const n = Number(val);
  if (Number.isNaN(n)) return fallback;
  return Math.min(0.95, Math.max(0.05, n));
}

function forcedTypeFromHighlight(highlight = '') {
  const hl = String(highlight || '').trim().toUpperCase();
  if (hl === '6') return 'SIX';
  if (hl === '4') return 'FOUR';
  if (hl === 'W') return 'WICKET';
  if (hl === 'REVIEW') return 'REVIEW';
  return null;
}

const CATCH_ZONE_COORDS = {
  keeper: { pos: [0.5, 0.81], label: 'Wicketkeeper' },
  slip: { pos: [0.57, 0.80], label: 'First Slip' },
  gully: { pos: [0.64, 0.74], label: 'Gully' },
  bowler: { pos: [0.5, 0.34], label: 'Bowler (C&B)' },
  // Inner circle (30-yard radius ~0.267 around [0.5, 0.5])
  short_fine_leg: { pos: [0.34, 0.67], label: 'Short Fine Leg' },
  square_leg: { pos: [0.30, 0.56], label: 'Square Leg' },
  mid_wicket: { pos: [0.31, 0.45], label: 'Mid-Wicket' },
  mid_on: { pos: [0.41, 0.34], label: 'Mid-On' },
  mid_off: { pos: [0.59, 0.34], label: 'Mid-Off' },
  extra_cover: { pos: [0.68, 0.40], label: 'Extra Cover' },
  cover: { pos: [0.70, 0.49], label: 'Cover' },
  point: { pos: [0.71, 0.57], label: 'Point' },
  backward_point: { pos: [0.69, 0.65], label: 'Backward Point' },
  short_third: { pos: [0.64, 0.70], label: 'Short Third' },
  // Boundary rope (radius ~0.40-0.43 around [0.5, 0.5])
  fine_leg: { pos: [0.22, 0.80], label: 'Fine Leg' },
  deep_square_leg: { pos: [0.10, 0.59], label: 'Deep Square Leg' },
  deep_mid_wicket: { pos: [0.13, 0.36], label: 'Deep Mid-Wicket' },
  long_on: { pos: [0.32, 0.12], label: 'Long-On' },
  long_off: { pos: [0.68, 0.12], label: 'Long-Off' },
  deep_extra_cover: { pos: [0.83, 0.25], label: 'Deep Extra Cover' },
  deep_cover: { pos: [0.89, 0.45], label: 'Deep Cover' },
  deep_point: { pos: [0.89, 0.62], label: 'Deep Point' },
  third_man: { pos: [0.79, 0.80], label: 'Third Man' },
};

function inferCatchPlacement(lower) {
  if (/caught and bowled|c\s*&\s*b|return catch|back to the bowler/.test(lower)) {
    return { catchZone: 'bowler', ...CATCH_ZONE_COORDS.bowler };
  }
  if (/wicketkeeper|keeper|\bwk\b|caught behind|gloves|edged behind|behind the stumps/.test(lower)) {
    return { catchZone: 'keeper', ...CATCH_ZONE_COORDS.keeper };
  }
  if (/gully/.test(lower)) {
    return { catchZone: 'slip', ...CATCH_ZONE_COORDS.gully };
  }
  if (/\bslip\b|edge.*slip/.test(lower)) {
    return { catchZone: 'slip', ...CATCH_ZONE_COORDS.slip };
  }
  if (/deep square leg|deep backward square|square leg boundary/.test(lower)) {
    return { catchZone: 'boundary', ...CATCH_ZONE_COORDS.deep_square_leg };
  }
  if (/deep mid-?wicket|cow corner|mid-?wicket boundary/.test(lower)) {
    return { catchZone: 'boundary', ...CATCH_ZONE_COORDS.deep_mid_wicket };
  }
  if (/long-?on/.test(lower)) {
    return { catchZone: 'boundary', ...CATCH_ZONE_COORDS.long_on };
  }
  if (/long-?off/.test(lower)) {
    return { catchZone: 'boundary', ...CATCH_ZONE_COORDS.long_off };
  }
  if (/deep extra cover/.test(lower)) {
    return { catchZone: 'boundary', ...CATCH_ZONE_COORDS.deep_extra_cover };
  }
  if (/deep cover|sweeper cover|sweeper/.test(lower)) {
    return { catchZone: 'boundary', ...CATCH_ZONE_COORDS.deep_cover };
  }
  if (/deep point|deep backward point/.test(lower)) {
    return { catchZone: 'boundary', ...CATCH_ZONE_COORDS.deep_point };
  }
  if (/deep fine leg|fine leg/.test(lower) && !/short fine/.test(lower)) {
    return { catchZone: 'boundary', ...CATCH_ZONE_COORDS.fine_leg };
  }
  if (/third man/.test(lower) && !/short third/.test(lower)) {
    return { catchZone: 'boundary', ...CATCH_ZONE_COORDS.third_man };
  }
  if (/boundary|rope|fence|deep\b/.test(lower)) {
    if (/leg|pull|flick/.test(lower)) return { catchZone: 'boundary', ...CATCH_ZONE_COORDS.deep_mid_wicket };
    if (/straight|down the ground/.test(lower)) return { catchZone: 'boundary', ...CATCH_ZONE_COORDS.long_off };
    return { catchZone: 'boundary', ...CATCH_ZONE_COORDS.deep_cover };
  }
  if (/short fine/.test(lower)) {
    return { catchZone: 'inner_circle', ...CATCH_ZONE_COORDS.short_fine_leg };
  }
  if (/short third/.test(lower)) {
    return { catchZone: 'inner_circle', ...CATCH_ZONE_COORDS.short_third };
  }
  if (/square leg/.test(lower)) {
    return { catchZone: 'inner_circle', ...CATCH_ZONE_COORDS.square_leg };
  }
  if (/mid-?wicket/.test(lower)) {
    return { catchZone: 'inner_circle', ...CATCH_ZONE_COORDS.mid_wicket };
  }
  if (/mid-?on/.test(lower)) {
    return { catchZone: 'inner_circle', ...CATCH_ZONE_COORDS.mid_on };
  }
  if (/mid-?off/.test(lower)) {
    return { catchZone: 'inner_circle', ...CATCH_ZONE_COORDS.mid_off };
  }
  if (/extra cover/.test(lower)) {
    return { catchZone: 'inner_circle', ...CATCH_ZONE_COORDS.extra_cover };
  }
  if (/cover/.test(lower)) {
    return { catchZone: 'inner_circle', ...CATCH_ZONE_COORDS.cover };
  }
  if (/backward point/.test(lower)) {
    return { catchZone: 'inner_circle', ...CATCH_ZONE_COORDS.backward_point };
  }
  if (/point|cut|slash/.test(lower)) {
    return { catchZone: 'inner_circle', ...CATCH_ZONE_COORDS.point };
  }
  if (/30-?yard|inner circle|circle|short /.test(lower)) {
    return { catchZone: 'inner_circle', ...CATCH_ZONE_COORDS.cover };
  }
  return { catchZone: 'inner_circle', ...CATCH_ZONE_COORDS.mid_off };
}

function clampPointToRadius(point, minR, maxR) {
  const dx = point[0] - 0.5;
  const dy = point[1] - 0.5;
  const dist = Math.hypot(dx, dy);
  if (dist < 0.001) return [0.5 + minR, 0.5];
  if (dist >= minR && dist <= maxR) return [Number(point[0].toFixed(3)), Number(point[1].toFixed(3))];
  const targetR = dist < minR ? minR : maxR;
  const scale = targetR / dist;
  return [
    Number(Math.min(0.98, Math.max(0.02, 0.5 + dx * scale)).toFixed(3)),
    Number(Math.min(0.98, Math.max(0.02, 0.5 + dy * scale)).toFixed(3)),
  ];
}

function inferShotEndpoint(lower) {
  if (/deep square leg|backward square leg|square leg/.test(lower)) return [0.08, 0.62];
  if (/deep mid-?wicket|mid-?wicket|pull|cow corner/.test(lower)) return [0.12, 0.42];
  if (/fine leg|leg glance|flick/.test(lower)) return [0.20, 0.88];
  if (/long-?on/.test(lower)) return [0.34, 0.10];
  if (/long-?off/.test(lower)) return [0.66, 0.10];
  if (/mid-?on/.test(lower)) return [0.35, 0.11];
  if (/mid-?off/.test(lower)) return [0.65, 0.11];
  if (/extra cover|inside out|lofted drive/.test(lower)) return [0.84, 0.26];
  if (/deep cover|cover|sweeper/.test(lower)) return [0.90, 0.45];
  if (/backward point|point|cut|slash/.test(lower)) return [0.90, 0.62];
  if (/third man|upper cut|edge|ramp|scoop|behind/.test(lower)) return [0.80, 0.88];
  if (/straight|down the ground/.test(lower)) return [0.50, 0.08];
  return [0.88, 0.32];
}

function inferPitchLine(lower) {
  if (/outside off|wide outside off/.test(lower)) return 'outside_off';
  if (/off stump|off-stump/.test(lower)) return 'off';
  if (/outside leg|down leg/.test(lower)) return 'outside_leg';
  if (/leg stump|leg-stump|pads/.test(lower)) return 'leg';
  return 'middle';
}

function inferBounces(lower, eventType) {
  if (eventType === 'SIX' || eventType === 'WICKET' || eventType === 'REVIEW') return 0;
  if (/one bounce|1 bounce|single bounce/.test(lower)) return 1;
  if (/two bounce|2 bounce/.test(lower)) return 2;
  if (/three bounce|3 bounce/.test(lower)) return 3;
  if (/along the ground|skims|races away|bullet/.test(lower)) return 2;
  return 1;
}

function normalizeSpec(raw, fallback, highlight = '', text = '') {
  const validTypes = ['SIX', 'FOUR', 'WICKET', 'REVIEW'];
  const forced = forcedTypeFromHighlight(highlight);
  const eventType = forced || (validTypes.includes(raw?.eventType) ? raw.eventType : fallback.eventType);

  const validDismissals = ['caught', 'bowled', 'lbw', 'stumped', 'run_out'];
  const dismissalMode =
    eventType === 'WICKET'
      ? validDismissals.includes(raw?.dismissalMode)
        ? raw.dismissalMode
        : fallback.dismissalMode
      : eventType === 'REVIEW'
        ? 'lbw'
        : null;

  const isPitchScene =
    eventType === 'REVIEW' ||
    dismissalMode === 'bowled' ||
    dismissalMode === 'lbw' ||
    dismissalMode === 'stumped';

  const scene = isPitchScene ? 'PITCH_CLOSEUP' : 'GROUND';

  const bouncesRaw = Number(raw?.bounces);
  const bounces =
    eventType === 'FOUR'
      ? !Number.isNaN(bouncesRaw)
        ? Math.min(3, Math.max(0, Math.round(bouncesRaw)))
        : fallback.bounces
      : 0;

  let catchZone = null;
  let fielderPositionName = null;
  let fielderPos = null;
  let endPoint = [
    clamp01(raw?.ballPath?.end?.[0], fallback.ballPath.end[0]),
    clamp01(raw?.ballPath?.end?.[1], fallback.ballPath.end[1]),
  ];

  if (dismissalMode === 'caught') {
    const validZones = ['keeper', 'slip', 'bowler', 'inner_circle', 'boundary'];
    const inferred = inferCatchPlacement(text.toLowerCase());
    // Prefer deterministic fielding-zone inference when commentary explicitly names a zone
    catchZone =
      inferred.catchZone !== 'inner_circle' || !validZones.includes(raw?.catchZone)
        ? inferred.catchZone
        : raw.catchZone;
    fielderPositionName =
      String(raw?.fielderPositionName || '').trim() || inferred.label;

    const rawPos = [
      clamp01(raw?.fielderPos?.[0] ?? raw?.ballPath?.end?.[0], inferred.pos[0]),
      clamp01(raw?.fielderPos?.[1] ?? raw?.ballPath?.end?.[1], inferred.pos[1]),
    ];

    if (catchZone === 'keeper') {
      fielderPos = CATCH_ZONE_COORDS.keeper.pos;
      fielderPositionName = 'Wicketkeeper';
    } else if (catchZone === 'bowler') {
      fielderPos = CATCH_ZONE_COORDS.bowler.pos;
      fielderPositionName = 'Bowler (C&B)';
    } else if (catchZone === 'slip') {
      fielderPos = inferred.label === 'Gully' ? CATCH_ZONE_COORDS.gully.pos : CATCH_ZONE_COORDS.slip.pos;
    } else if (catchZone === 'boundary') {
      fielderPos = clampPointToRadius(rawPos, 0.37, 0.43);
    } else {
      fielderPos = clampPointToRadius(rawPos, 0.15, 0.23);
    }
    endPoint = fielderPos;
  } else if (eventType === 'SIX') {
    endPoint = clampPointToRadius(endPoint, 0.46, 0.485);
  } else if (eventType === 'FOUR') {
    endPoint = clampPointToRadius(endPoint, 0.44, 0.455);
  }

  return {
    scene,
    eventType,
    dismissalMode,
    catchZone,
    fielderPositionName,
    bowlerStyle: raw?.bowlerStyle === 'spin' ? 'spin' : fallback.bowlerStyle,
    pitchLength: ['yorker', 'good', 'short', 'full'].includes(raw?.pitchLength)
      ? raw.pitchLength
      : fallback.pitchLength,
    pitchLine: ['outside_off', 'off', 'middle', 'leg', 'outside_leg'].includes(raw?.pitchLine)
      ? raw.pitchLine
      : fallback.pitchLine,
    impactLine: ['in_line', 'outside_off', 'outside_leg'].includes(raw?.impactLine)
      ? raw.impactLine
      : fallback.impactLine,
    wicketsProjection: ['hitting', 'umpires_call', 'missing'].includes(raw?.wicketsProjection)
      ? raw.wicketsProjection
      : fallback.wicketsProjection,
    shotType: String(raw?.shotType || fallback.shotType),
    bounces,
    ballPath: {
      start: [
        clamp01(raw?.ballPath?.start?.[0], fallback.ballPath.start[0]),
        clamp01(raw?.ballPath?.start?.[1], fallback.ballPath.start[1]),
      ],
      bounce: [
        clamp01(raw?.ballPath?.bounce?.[0], fallback.ballPath.bounce[0]),
        clamp01(raw?.ballPath?.bounce?.[1], fallback.ballPath.bounce[1]),
      ],
      end: endPoint,
      lofted: eventType === 'SIX' ? true : Boolean(raw?.ballPath?.lofted ?? fallback.ballPath.lofted),
    },
    fielderPos,
    stumpHit:
      dismissalMode === 'bowled' || dismissalMode === 'stumped'
        ? true
        : eventType === 'REVIEW'
          ? Boolean(raw?.stumpHit ?? fallback.stumpHit)
          : false,
    drsDecision: ['OUT', 'NOT_OUT', 'UMPIRES_CALL'].includes(raw?.drsDecision)
      ? raw.drsDecision
      : fallback.drsDecision,
    bannerText: String(raw?.bannerText || fallback.bannerText).slice(0, 60),
    accentColor: eventType === 'FOUR' ? '#059669' : eventType === 'REVIEW' ? '#2563EB' : '#E1001A',
    durationMs: Number(raw?.durationMs) >= 1500 ? Math.min(5000, Number(raw.durationMs)) : 3000,
  };
}

export function buildFallbackAnimationSpec({ text = '', highlight = '' }) {
  const lower = text.toLowerCase();
  const forced = forcedTypeFromHighlight(highlight);
  const pitchLine = inferPitchLine(lower);
  const bowlerStyle = /spin|jadeja|kuldeep|rashid|ashwin|chahal|zampa/.test(lower) ? 'spin' : 'fast';
  const pitchLength = /yorker/.test(lower)
    ? 'yorker'
    : /short|bouncer/.test(lower)
      ? 'short'
      : /full|half volley/.test(lower)
        ? 'full'
        : 'good';

  if (forced === 'REVIEW' || (!forced && /\b(drs|review taken|taken a review|third umpire|gone upstairs)\b/.test(lower))) {
    const isOut = /\bgiven out\b|\bout!\b|three reds/.test(lower) && !/not out/.test(lower);
    const isUmpires = /umpire'?s call/.test(lower);
    return {
      scene: 'PITCH_CLOSEUP',
      eventType: 'REVIEW',
      dismissalMode: 'lbw',
      catchZone: null,
      fielderPositionName: null,
      bowlerStyle,
      pitchLength,
      pitchLine,
      impactLine: pitchLine === 'outside_off' ? 'outside_off' : 'in_line',
      wicketsProjection: isOut ? 'hitting' : isUmpires ? 'umpires_call' : 'missing',
      shotType: 'lbw_review',
      bounces: 0,
      ballPath: { start: [0.5, 0.22], bounce: [0.49, 0.62], end: [0.5, 0.82], lofted: false },
      fielderPos: null,
      stumpHit: isOut,
      drsDecision: isOut ? 'OUT' : isUmpires ? 'UMPIRES_CALL' : 'NOT_OUT',
      bannerText: isOut ? 'DRS REVIEW • OUT!' : isUmpires ? "DRS • UMPIRE'S CALL" : 'DRS REVIEW • NOT OUT',
      accentColor: '#2563EB',
      durationMs: 3400,
    };
  }

  if (
    forced === 'WICKET' ||
    (!forced && /\b(catch out|caught by|clean bowled|lbw out|stumped!|run out!|hit wicket)\b/.test(lower))
  ) {
    const isBowled = /\bbowled\b|\btimber\b|\bclean bowled\b/.test(lower) && !/caught and bowled/.test(lower);
    const isLbw = /\blbw\b/.test(lower);
    const isStumped = /\bstumped\b|\bstumping\b/.test(lower);

    if (isBowled || isLbw || isStumped) {
      const dismissalMode = isBowled ? 'bowled' : isLbw ? 'lbw' : 'stumped';
      return {
        scene: 'PITCH_CLOSEUP',
        eventType: 'WICKET',
        dismissalMode,
        catchZone: null,
        fielderPositionName: null,
        bowlerStyle,
        pitchLength: isBowled && pitchLength === 'good' ? 'yorker' : pitchLength,
        pitchLine,
        impactLine: 'in_line',
        wicketsProjection: 'hitting',
        shotType: dismissalMode,
        bounces: 0,
        ballPath: { start: [0.5, 0.22], bounce: [0.5, 0.65], end: [0.5, 0.82], lofted: false },
        fielderPos: null,
        stumpHit: isBowled || isStumped,
        drsDecision: isLbw ? 'OUT' : null,
        bannerText: isBowled ? 'WICKET! BOWLED!' : isLbw ? 'WICKET! LBW OUT!' : 'WICKET! STUMPED!',
        accentColor: '#E1001A',
        durationMs: 3000,
      };
    }

    const placement = inferCatchPlacement(lower);
    return {
      scene: 'GROUND',
      eventType: 'WICKET',
      dismissalMode: 'caught',
      catchZone: placement.catchZone,
      fielderPositionName: placement.label,
      bowlerStyle,
      pitchLength,
      pitchLine,
      impactLine: 'in_line',
      wicketsProjection: 'hitting',
      shotType: 'caught',
      bounces: 0,
      ballPath: {
        start: [0.5, 0.22],
        bounce: [0.5, 0.62],
        end: placement.pos,
        lofted: placement.catchZone === 'boundary' || placement.catchZone === 'inner_circle',
      },
      fielderPos: placement.pos,
      stumpHit: false,
      drsDecision: null,
      bannerText: `OUT! CAUGHT (${placement.label.toUpperCase()})`,
      accentColor: '#E1001A',
      durationMs: 2800,
    };
  }

  const isSix = forced === 'SIX' || (!forced && /\bsix\b/.test(lower));
  const rawEnd = inferShotEndpoint(lower);
  const end = isSix
    ? clampPointToRadius(rawEnd, 0.46, 0.485)
    : clampPointToRadius(rawEnd, 0.44, 0.455);
  const bounces = inferBounces(lower, isSix ? 'SIX' : 'FOUR');

  return {
    scene: 'GROUND',
    eventType: isSix ? 'SIX' : 'FOUR',
    dismissalMode: null,
    catchZone: null,
    fielderPositionName: null,
    bowlerStyle,
    pitchLength,
    pitchLine,
    impactLine: 'in_line',
    wicketsProjection: 'hitting',
    shotType: isSix ? 'loft' : 'drive',
    bounces,
    ballPath: {
      start: [0.5, 0.22],
      bounce: [0.5, 0.62],
      end,
      lofted: isSix,
    },
    fielderPos: null,
    stumpHit: false,
    drsDecision: null,
    bannerText: isSix ? 'MAXIMUM! SIX RUNS!' : 'CRACKING FOUR!',
    accentColor: isSix ? '#E1001A' : '#059669',
    durationMs: 2800,
  };
}

function enqueueGroqTask(taskFn) {
  const run = queueTail.then(async () => {
    const elapsed = Date.now() - lastRequestAt;
    if (elapsed < MIN_REQUEST_GAP_MS) {
      await new Promise((r) => setTimeout(r, MIN_REQUEST_GAP_MS - elapsed));
    }
    lastRequestAt = Date.now();
    return taskFn();
  });
  queueTail = run.catch(() => {});
  return run;
}

async function callGroq(model, overOrTime, highlight, text, retried = false) {
  const systemPrompt = `Cricket broadcast animator. Output ONLY valid JSON.
Coords 0..1: center=[0.5,0.5], bowler=[0.5,0.22], batter=[0.5,0.74], 30-yd circle radius=0.267, rope radius=0.45.
Catch zones:
- "keeper": [0.5,0.81]
- "slip": [0.57,0.80]
- "bowler": [0.5,0.34]
- "inner_circle": radius 0.16..0.23 from center (mid-off [0.59,0.34], mid-on [0.41,0.34], cover [0.70,0.49], point [0.71,0.57], mid-wicket [0.31,0.45], square leg [0.30,0.56])
- "boundary": radius 0.37..0.43 from center (long-off [0.68,0.12], long-on [0.32,0.12], deep cover [0.89,0.45], deep mid-wicket [0.13,0.36], deep square leg [0.10,0.59], fine leg [0.22,0.80], third man [0.79,0.80])
JSON:
{"eventType":"SIX|FOUR|WICKET|REVIEW","dismissalMode":"caught|bowled|lbw|stumped|run_out|null","catchZone":"keeper|slip|bowler|inner_circle|boundary|null","fielderPositionName":"string or null","bowlerStyle":"fast|spin","pitchLength":"yorker|good|short|full","pitchLine":"outside_off|off|middle|leg|outside_leg","impactLine":"in_line|outside_off|outside_leg","wicketsProjection":"hitting|umpires_call|missing","shotType":"string","bounces":0,"ballPath":{"start":[0.5,0.22],"bounce":[0.5,0.62],"end":[0.5,0.1],"lofted":false},"fielderPos":null,"stumpHit":false,"drsDecision":"OUT|NOT_OUT|UMPIRES_CALL|null","bannerText":"short banner"}`;

  const res = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getGroqKey()}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.15,
      max_tokens: 800,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content: `Over: ${overOrTime}\nHighlight: ${highlight}\nCommentary: ${text}`,
        },
      ],
    }),
  });

  const rawRemReq = res.headers.get('x-ratelimit-remaining-requests');
  if (rawRemReq !== null && rawRemReq !== '' && Number(rawRemReq) <= 1) {
    rateLimitCooldownUntil = Date.now() + 10000;
  }

  const rawRemTok = res.headers.get('x-ratelimit-remaining-tokens');
  if (rawRemTok !== null && rawRemTok !== '' && Number(rawRemTok) < 400) {
    rateLimitCooldownUntil = Date.now() + 10000;
  }

  if (res.status === 429) {
    const retryAfterSec = Math.max(1, Number(res.headers.get('retry-after')) || 15);
    if (!retried && retryAfterSec <= 4) {
      await new Promise((r) => setTimeout(r, retryAfterSec * 1000));
      return callGroq(model, overOrTime, highlight, text, true);
    }
    rateLimitCooldownUntil = Date.now() + Math.min(60, retryAfterSec) * 1000;
    throw new Error(`Groq rate limited (429), retry after ${retryAfterSec}s`);
  }

  if (!res.ok) {
    throw new Error(`Groq API ${res.status}`);
  }

  const data = await res.json();
  const rawContent = data?.choices?.[0]?.message?.content || '{}';
  const cleaned = rawContent.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  return JSON.parse(cleaned);
}

export async function generateCricketAnimationSpec({
  matchId = '',
  overOrTime = '',
  text = '',
  highlight = '',
}) {
  const cacheKey = makeCacheKey(matchId, overOrTime, text);

  if (memoryCache.has(cacheKey)) {
    return { animationSpec: memoryCache.get(cacheKey), source: 'memory-cache' };
  }

  if (pendingRequests.has(cacheKey)) {
    return pendingRequests.get(cacheKey);
  }

  const workPromise = (async () => {
    try {
      if (mongoose.connection.readyState === 1) {
        const existing = await AnimationCache.findOne({ cacheKey }).lean();
        if (existing?.animationSpec) {
          memoryCache.set(cacheKey, existing.animationSpec);
          return { animationSpec: existing.animationSpec, source: 'mongodb-cache' };
        }
      }

      const fallback = buildFallbackAnimationSpec({ text, highlight });

      if (!isGroqConfigured() || Date.now() < rateLimitCooldownUntil) {
        return { animationSpec: fallback, source: 'fallback' };
      }

      let parsed;
      try {
        parsed = await enqueueGroqTask(() =>
          callGroq(MODEL_FAST, overOrTime, highlight, text)
        );
      } catch (err) {
        if (Date.now() >= rateLimitCooldownUntil) {
          parsed = await enqueueGroqTask(() =>
            callGroq(MODEL_COMPLEX, overOrTime, highlight, text)
          ).catch(() => null);
        }
        if (!parsed) {
          console.warn('Groq animation generation failed, using fallback:', err.message);
          return { animationSpec: fallback, source: 'fallback' };
        }
      }

      const normalized = normalizeSpec(parsed, fallback, highlight, text);
      memoryCache.set(cacheKey, normalized);

      if (mongoose.connection.readyState === 1) {
        await AnimationCache.updateOne(
          { cacheKey },
          {
            $set: {
              cacheKey,
              matchId: String(matchId || 'global'),
              overOrTime,
              animationSpec: normalized,
              source: 'groq',
            },
          },
          { upsert: true }
        ).catch(() => {});
      }

      return { animationSpec: normalized, source: 'groq' };
    } finally {
      pendingRequests.delete(cacheKey);
    }
  })();

  pendingRequests.set(cacheKey, workPromise);
  return workPromise;
}

export function isMajorCricketCommentary(item) {
  const hl = String(item?.highlight || '').trim().toUpperCase();
  if (hl === '4' || hl === '6' || hl === 'W' || hl === 'REVIEW') return true;

  const text = item?.text || '';
  if (/^(0|1|2|3|•)$/.test(hl)) {
    return /\b(drs|review taken|taken a review|reviews? it|third umpire|gone upstairs)\b/i.test(text) &&
      !/\bno review\b/i.test(text);
  }

  return /\b(out!|catch out|caught by|clean bowled|lbw out|stumped!|run out!|hit wicket|drs|review taken|third umpire|four!|six!)\b/i.test(
    text
  );
}

export function prewarmMajorAnimations() {
  // Disabled automatic pre-warming so Groq quota is only spent on-demand when a user clicks Play
}
