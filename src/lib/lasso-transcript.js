const cueTime = /^\s*(?:\d{1,2}:)?\d{1,2}:\d{2}[.,]\d{3}\s+-->\s+(?:\d{1,2}:)?\d{1,2}:\d{2}[.,]\d{3}/;
const episodePattern = /(?:s(?:eason)?\s*0?(\d{1,2})\s*e(?:pisode)?\s*0?(\d{1,2}))|(?:0?(\d{1,2})x0?(\d{1,2}))/i;
const highSignalWords = /\b(always|believe|better|care|choose|curious|deserve|fear|feel|good|hope|kind|learn|love|mistake|people|remember|right|sorry|team|truth|try|understand|want|welcome|worth)\b/i;
const anecdoteMarkers = [
  /\bwhen (?:i|we|he|she|they) (?:was|were|first|started|lived|worked|met|found)\b/i,
  /\b(?:back then|back when|one time|years ago|growing up|as a kid|as a child)\b/i,
  /\b(?:i remember|i used to|in my experience|there was|there were)\b/i,
  /\bmy (?:dad|mum|mom|father|mother|friend|family|son|daughter|brother|sister)\b/i,
  /\b(?:the first time|the last time)\b/i,
];
const reflectionMarkers = [
  /\b(?:that's|that is|which is) why\b/i,
  /\b(?:i|we) (?:learned|realized|found|understood)\b/i,
  /\b(?:it|that) (?:taught|showed) me\b/i,
  /\bthe thing is\b/i,
  /\b(?:so|but|until|then|now)\b/i,
];

export function parseEpisodeMetadata(sourceName) {
  const match = sourceName.match(episodePattern);
  if (!match) return { season: undefined, episode: undefined, episodeTitle: sourceName.replace(/\.[^.]+$/, '') };
  const season = Number(match[1] || match[3]);
  const episode = Number(match[2] || match[4]);
  const title = sourceName
    .replace(match[0], '')
    .replace(/\.[^.]+$/, '')
    .replace(/[_.-]+/g, ' ')
    .replace(/\b(transcript|subtitles?|captions?)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  return { season, episode, episodeTitle: title || undefined };
}

export function cleanTranscript(raw) {
  return raw
    .replace(/^WEBVTT.*$/gim, '')
    .replace(/^NOTE[\s\S]*?(?=\n\s*\n|$)/gim, '')
    .replace(/<[^>]+>/g, ' ')
    .split(/\r?\n/)
    .filter((line) => {
      const value = line.trim();
      return value && !/^\d+$/.test(value) && !cueTime.test(value) && !/^\[[^\]]+\]$/.test(value);
    })
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function sentenceList(raw) {
  const cleaned = cleanTranscript(raw);
  const parts = cleaned.match(/[^.!?]+(?:[.!?]+|$)/g) || [];
  const seen = new Set();
  return parts
    .map((part) => part.replace(/\s+/g, ' ').trim())
    .filter((part) => {
      const normalized = part.toLowerCase();
      if (normalized.length < 28 || normalized.length > 240 || seen.has(normalized)) return false;
      seen.add(normalized);
      return part.split(/\s+/).length >= 5;
    });
}

export function storySentenceList(raw) {
  const cleaned = cleanTranscript(raw)
    .replace(/\[[^\]]+\]/g, ' ')
    .replace(/\{\\an\d+\}/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const parts = cleaned.match(/[^.!?]+(?:[.!?]+|$)/g) || [];
  return parts
    .map((part) => part.replace(/\s+/g, ' ').trim())
    .filter((part) => {
      const words = part.split(/\s+/).length;
      return words >= 4 && words <= 72;
    });
}

export function scoreSentence(text) {
  const words = text.split(/\s+/).length;
  const signals = [];
  if (words >= 7 && words <= 28) signals.push('short enough to share');
  if (highSignalWords.test(text)) signals.push('wisdom language');
  if (/\b(you|we|I|it|this|that)\b/i.test(text)) signals.push('direct voice');
  if (/\b(always|never|sometimes|need|deserve|remember|believe|choose)\b/i.test(text)) signals.push('point of view');
  if (/[!?]$/.test(text)) signals.push('spoken emphasis');
  const score = signals.length + (words >= 8 && words <= 22 ? 1 : 0);
  return { score, signals };
}

export function extractCandidates(raw, sourceName, sourcePath = sourceName) {
  const sentences = sentenceList(raw);
  const metadata = parseEpisodeMetadata(sourceName);
  return sentences
    .map((text, index) => {
      const previous = sentences[index - 1];
      const next = sentences[index + 1];
      const { score, signals } = scoreSentence(text);
      return {
        id: `${slugify(sourcePath)}-${index + 1}`,
        sourceName,
        sourcePath,
        ...metadata,
        text,
        context: [previous, text, next].filter(Boolean).join(' '),
        score,
        signals,
        status: 'pending',
        kind: 'line',
      };
    })
    .filter((candidate) => candidate.score >= 2)
    .sort((a, b) => b.score - a.score);
}

export function scoreAnecdote(text) {
  const words = text.split(/\s+/).length;
  const setupScore = Math.min(anecdoteMarkers.filter((marker) => marker.test(text)).length * 2, 3);
  const sequenceScore = /\b(after that|later|eventually|then|until|finally)\b/i.test(text) ? 2 : 0;
  const turnScore = Math.min(reflectionMarkers.filter((marker) => marker.test(text)).length * 2, 3);
  const detailScore = /\b\d{1,3}\b|\b(?:my|our|the)\s+[A-Z][a-z]+\b/i.test(text) ? 2 : 0;
  const emotionScore = /\b(afraid|angry|ashamed|brave|cry|fear|grief|happy|hope|hurt|love|relief|sad|scared|sorry|terrified|worry)\b/i.test(text) ? 2 : 0;
  const comicScore = /\b(bloody|damn|fuck|hilarious|joke|laugh|ridiculous|sexy|shit|silly)\b/i.test(text) ? 1 : 0;
  const penalties = [];
  if ((text.match(/\?/g) || []).length >= 2) penalties.push('mostly questions');
  if (/\b(match|pitch|score|season|team|game|training|win|lose)\b/i.test(text) && turnScore === 0) penalties.push('plot or sports context');
  if (words < 35 || words > 110) penalties.push('outside conversation length');
  if (/^(and|but|so|then|well|because)\b/i.test(text)) penalties.push('dependent opening');

  const penaltyScore = penalties.reduce((total, penalty) => total + (penalty === 'plot or sports context' ? 2 : 1), 0);
  const shape = classifyAnecdoteShape(text);
  const signals = [
    setupScore ? 'narrative setup' : '',
    sequenceScore ? 'sequence' : '',
    turnScore ? 'reflective turn' : '',
    detailScore ? 'concrete detail' : '',
    emotionScore ? 'emotional consequence' : '',
    comicScore ? 'comic or surprising turn' : '',
  ].filter(Boolean);

  return {
    score: setupScore + sequenceScore + turnScore + detailScore + emotionScore + comicScore - penaltyScore,
    signals,
    story: {
      shape,
      setupScore,
      sequenceScore,
      turnScore,
      detailScore,
      emotionScore,
      comicScore,
      penalties,
    },
  };
}

export function extractAnecdoteCandidates(raw, sourceName, sourcePath = sourceName) {
  const sentences = storySentenceList(raw);
  const metadata = parseEpisodeMetadata(sourceName);
  const candidates = [];

  for (let start = 0; start < sentences.length; start += 1) {
    for (let size = 2; size <= 4; size += 1) {
      const passage = sentences.slice(start, start + size);
      if (passage.length !== size) continue;
      const text = passage.join(' ');
      const words = text.split(/\s+/).length;
      if (words < 24 || words > 140) continue;
      const { score, signals, story } = scoreAnecdote(text);
      if (score < 7) continue;

      candidates.push({
        id: `${slugify(sourcePath)}-story-${start + 1}-${size}`,
        sourceName,
        sourcePath,
        ...metadata,
        text,
        context: text,
        score,
        signals,
        story,
        window: {
          startSentence: start + 1,
          endSentence: start + size,
          sentenceCount: size,
          wordCount: words,
        },
        status: 'pending',
        kind: 'anecdote',
      });
    }
  }

  return suppressOverlappingAnecdotes(candidates);
}

export function rankAnecdoteCandidates(candidates) {
  return dedupeCandidates(candidates)
    .filter((candidate) => candidate.kind === 'anecdote' || !candidate.kind)
    .sort((a, b) => (
      b.score - a.score
      || b.signals.length - a.signals.length
      || a.text.length - b.text.length
      || a.sourcePath.localeCompare(b.sourcePath)
      || a.id.localeCompare(b.id)
    ))
    .map((candidate, index) => ({ ...candidate, rank: index + 1, kind: 'anecdote' }));
}

function classifyAnecdoteShape(text) {
  if (/\b(?:when i was|growing up|as a kid|years ago|i remember|i used to)\b/i.test(text)) return 'memory';
  if (/\b(?:i was|i have|i don't|my father|my mother|afraid|terrified|sorry|angry)\b/i.test(text)) return 'confession';
  if (/\b(?:one time|there was|there were|imagine|story|like when)\b/i.test(text)) return 'parable';
  if (/\b(?:joke|laugh|ridiculous|silly|sexy|bloody|fuck|shit)\b/i.test(text)) return 'comic-turn';
  return 'observation';
}

function suppressOverlappingAnecdotes(candidates) {
  const selected = [];
  const ordered = [...candidates].sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));

  for (const candidate of ordered) {
    const overlap = selected.some((other) => {
      if (other.sourcePath !== candidate.sourcePath) return false;
      const start = Math.max(other.window.startSentence, candidate.window.startSentence);
      const end = Math.min(other.window.endSentence, candidate.window.endSentence);
      const shared = Math.max(0, end - start + 1);
      const shorter = Math.min(other.window.sentenceCount, candidate.window.sentenceCount);
      return shared >= Math.min(2, shorter);
    });
    if (!overlap) selected.push(candidate);
  }

  return selected;
}

export function dedupeCandidates(candidates) {
  const unique = new Map();

  for (const candidate of candidates) {
    const key = normalizeCandidateText(candidate.text);
    const provenance = {
      sourceName: candidate.sourceName,
      sourcePath: candidate.sourcePath,
      season: candidate.season,
      episode: candidate.episode,
      episodeTitle: candidate.episodeTitle,
      context: candidate.context,
    };
    const candidateProvenance = candidate.provenance?.length ? candidate.provenance : [provenance];
    const existing = unique.get(key);

    if (!existing) {
      unique.set(key, {
        ...candidate,
        provenance: candidateProvenance,
        duplicateCount: Math.max(candidateProvenance.length - 1, 0),
      });
      continue;
    }

    const isBetter = candidate.score > existing.score;
    const sources = [...existing.provenance, ...candidateProvenance].filter((item, index, list) => (
      list.findIndex((entry) => entry.sourcePath === item.sourcePath) === index
    ));
    unique.set(key, {
      ...(isBetter ? candidate : existing),
      provenance: sources,
      duplicateCount: sources.length - 1,
      status: existing.status !== 'pending' ? existing.status : candidate.status,
    });
  }

  return [...unique.values()];
}

export function rankCandidates(candidates) {
  return dedupeCandidates(candidates)
    .sort((a, b) => (
      b.score - a.score
      || b.signals.length - a.signals.length
      || a.text.length - b.text.length
      || a.sourcePath.localeCompare(b.sourcePath)
      || a.id.localeCompare(b.id)
    ))
    .map((candidate, index) => ({ ...candidate, rank: index + 1 }));
}

export function normalizeCandidateText(text) {
  return text
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^a-z0-9']+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function slugify(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80) || 'transcript';
}

export function isTranscriptFile(fileName) {
  return /\.(?:txt|srt|vtt)$/i.test(fileName);
}

export function formatSource(candidate) {
  if (candidate.season && candidate.episode) {
    return `S${candidate.season} · E${candidate.episode}${candidate.episodeTitle ? ` · ${candidate.episodeTitle}` : ''}`;
  }
  return candidate.sourceName || candidate.sourcePath || 'Transcript';
}
