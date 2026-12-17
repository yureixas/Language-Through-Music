
const LRCLIB_URL = "https://lrclib.net/api";


// Search for a song and retrieve its lyrics
export async function searchSong(songTitle, artist) {
  const params = new URLSearchParams({track_name: songTitle,});

  if (artist.trim()) { params.append("artist_name", artist); }

  const response = await fetch( `${LRCLIB_URL}/search?${params.toString()}`);

  if (!response.ok) { throw new Error("Unable to search for song."); }

  const songs = await response.json();

  if (!songs.length) { throw new Error("No lyrics found. Try another song."); }

  // Find an exact title match
  const matchingSong = songs.find(
    (song) =>
      song.trackName.toLowerCase() === songTitle.trim().toLowerCase() &&
      (!artist.trim() ||
        song.artistName.toLowerCase() === artist.trim().toLowerCase())
  );

  if (!matchingSong) {
    throw new Error("Could not find an exact song match.");
  }

  if (!matchingSong.plainLyrics) {
    throw new Error("No plain lyrics available for this song.");
  }

  // Polished: Preserve additional LRCLIB fields (album, duration, and timestamped syncedLyrics)
  // so the Review page can display song metadata and synced timestamps alongside flashcards.
  // Note: LRCLIB API only provides lyrics/track metadata and does not include video links.
  return {
    id: matchingSong.id,
    title: matchingSong.trackName,
    artist: matchingSong.artistName,
    album: matchingSong.albumName || "",
    duration: matchingSong.duration || null,
    lyrics: matchingSong.plainLyrics,
    syncedLyrics: matchingSong.syncedLyrics || "",
  };
}


export async function getSong(songTitle, artist) {
  return await searchSong(songTitle, artist);
}



const WIKTIONARY_URL = "https://en.wiktionary.org/api/rest_v1/page/definition/";

// Look up a word in Wiktionary
export async function getDefinition(word, sourceLanguage) {
  try{
    const response = await fetch(
      `${WIKTIONARY_URL}${encodeURIComponent(word)}`
    );

     if (response.status === 404) {
      console.log("404: Skipping", word);
      return null;}
    if (!response.ok) { return null; }
    const data = await response.json();


  if (sourceLanguage === "en") {
    sourceLanguage = "English";
  }
  else if (sourceLanguage === "es") {
    sourceLanguage = "Spanish";
  }
  else if (sourceLanguage === "fr") {
    sourceLanguage = "French";
  }
  else if (sourceLanguage === "de") {
    sourceLanguage = "German";
  }
  else if (sourceLanguage === "it") {
    sourceLanguage = "Italian";
  }
  else if (sourceLanguage === "pt") {
    sourceLanguage = "Portuguese";
  }
  else if (sourceLanguage === "ru") {
    sourceLanguage = "Russian";
  }
  else {
    throw new Error(`Unsupported source language: "${sourceLanguage}".`);
  }

    // Get definitions for the selected language

  const entries = Object.values(data).flat().filter((entry) => entry.language === sourceLanguage);
  
  if (!entries || entries.length === 0) {
    return null;
  }

  // Extract definitions
  return entries.map((entry) => ({
    partOfSpeech: entry.partOfSpeech,
    definitions: entry.definitions.map((item) => {
      const parser = new DOMParser();
      const document = parser.parseFromString(
        item.definition,
        "text/html"
      );

      return document.body.textContent.trim();
    }).filter(Boolean),
  }));

  }catch (error){
    console.warn(`Error fetching definition for "${word}":`, error);
    return null;
  }

}



export function stripWordPunctuation(word) {
  return word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
}


const commonWords = {
  en: new Set([
    "a", "an", "the", "and", "or", "but", "if", "then", "than", "to",
    "of", "in", "on", "at", "for", "from", "with", "by", "is", "are",
    "was", "were", "be", "been", "being", "have", "has", "had", "do",
    "does", "did", "will", "i", "you", "he", "she", "it", "we", "they",
    "me", "him", "her", "us", "them", "my", "your", "his", "its",
    "our", "their", "what", "who", "when", "where", "why", "how",
    "not", "no", "yes", "as", "so", "just", "too"
  ]),

  es: new Set([
    "el", "la", "los", "las", "un", "una", "unos", "unas", "y", "o",
    "pero", "de", "del", "al", "en", "con", "por", "para", "es",
    "son", "era", "eran", "yo", "tú", "tu", "él", "ella", "nosotros",
    "vosotros", "ellos", "ellas", "me", "te", "se", "nos", "vos",
    "mi", "mis", "tus", "su", "sus", "este", "esta", "estos", "estas",
    "ese", "esa", "esos", "esas", "si", "sí", "no", "ya", "mucho",
    "mucha", "muchos", "muchas", "que", "muy", "lo"
  ]),

  fr: new Set([
    "le", "la", "les", "un", "une", "des", "et", "ou", "mais",
    "de", "du", "à", "en", "dans", "pour", "par", "avec", "est",
    "sont", "était", "étaient", "je", "tu", "il", "elle", "nous",
    "vous", "ils", "elles", "me", "te", "se", "mon", "ma", "mes",
    "ton", "ta", "tes", "son", "sa", "ses", "ce", "cette", "ces",
    "qui", "que", "quoi", "où", "quand", "comment", "oui", "non",
    "si", "très", "plus"
  ]),

  de: new Set([
    "der", "die", "das", "den", "dem", "des", "ein", "eine", "einen",
    "einem", "einer", "und", "oder", "aber", "von", "zu", "in", "an",
    "auf", "mit", "für", "bei", "ist", "sind", "war", "waren", "ich",
    "du", "er", "sie", "es", "wir", "ihr", "mich", "dich", "uns",
    "euch", "mein", "meine", "dein", "deine", "sein", "seine",
    "dies", "diese", "dieser", "wer", "was", "wann", "wo", "wie",
    "ja", "nein", "sehr", "mehr"
  ]),

  it: new Set([
    "il", "lo", "la", "i", "gli", "le", "un", "uno", "una", "e", "o",
    "ma", "di", "del", "della", "da", "in", "con", "per", "su", "è",
    "sono", "era", "erano", "io", "tu", "lui", "lei", "noi", "voi",
    "loro", "mi", "ti", "si", "ci", "vi", "mio", "mia", "miei", "mie",
    "tuo", "tua", "tuoi", "tue", "questo", "questa", "questi",
    "queste", "chi", "che", "quando", "dove", "come", "sì", "no",
    "molto", "più"
  ]),

  pt: new Set([
    "o", "a", "os", "as", "um", "uma", "uns", "umas", "e", "ou",
    "mas", "de", "do", "da", "dos", "das", "em", "com", "por", "para",
    "é", "são", "era", "eram", "me", "te", "se", "nos", "meu", "minha",
    "meus", "minhas", "seu", "sua", "seus", "suas", "este", "esta",
    "estes", "estas", "esse", "essa", "esses", "essas", "quem", "que",
    "quando", "onde", "como", "sim", "não", "muito", "mais"
  ]),

  ru: new Set([
    "и", "или", "но", "на", "в", "с", "к", "по", "за", "от", "до",
    "это", "этот", "эта", "эти", "я", "ты", "он", "она", "мы", "вы",
    "они", "меня", "тебя", "нас", "вас", "мой", "мне", "из", "ай",
    "моя", "моё", "мои", "твой", "твоя", "твои", "есть", "был",
    "была", "были", "кто", "что", "когда", "где", "как", "да",
    "нет", "не", "очень", "уже"
  ])
};

// Check whether a word is common
export function filterWord(word, sourceLanguage) {
  const words = commonWords[sourceLanguage];

  if (!words) {
    return true;
  }

  return !words.has(word);
}

export function highlightWord(lyric, word) {
  const normalWords = lyric.split(" ");

  return normalWords
    .map((normalWord) => {
      const cleanWord = stripWordPunctuation(normalWord.toLowerCase());

      if (cleanWord === word.toLowerCase()) {
        return `<b>${normalWord}</b>`;
      }

      return normalWord;
    })
    .join(" ");
}


export async function getLyricWords(lyrics, sourceLanguage) {
  const lyricsContext = {};
  const translateWordsList = new Set();

  for (const line of lyrics.split("\n")) {
    const sentence = line.trim();

    if (!sentence) continue;

    const words = sentence.toLowerCase().split(/\s+/);

    for (const rawWord of words) {
      const word = stripWordPunctuation(rawWord);

      if (!word) continue;
      if (!filterWord(word, sourceLanguage)) continue;

      translateWordsList.add(word);

      if (!lyricsContext[word]) {
        lyricsContext[word] = sentence;
      }
    }
  }

  const flashcardList = {};

  for (const word of translateWordsList) {

    try{
    
      const definitions = await getDefinition(word, sourceLanguage);

      if (!definitions  || definitions.length === 0 || definitions === null) {
        continue;
      }

      flashcardList[word] = {
        lyrics: lyricsContext[word],
        translation: definitions
      };
    } catch(error){
      console.warn(`Error fetching definition for "${word}":`, error);  
      continue; 
    }
    
    }
  

  return flashcardList;
}


const TRANSLATE_URL = "https://translation.googleapis.com/language/translate/v2";
const TRANSLATE_KEY = import.meta.env.VITE_GOOGLE_TRANSLATE_KEY;


export async function translateLyrics(lyrics, sourceLanguage, targetLanguage) {
  const lines = lyrics
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const uniqueLines = [...new Set(lines)]; // repeated chorus lines only get translated once
  const translations = {};
  const BATCH_SIZE = 100; 

  for (let i = 0; i < uniqueLines.length; i += BATCH_SIZE) {
    const batch = uniqueLines.slice(i, i + BATCH_SIZE);

    const response = await fetch(`${TRANSLATE_URL}?key=${TRANSLATE_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        q: batch,
        source: sourceLanguage,
        target: targetLanguage,
        format: "text",
      }),
    });

    if (!response.ok) {
      throw new Error("Unable to translate lyrics.");
    }

    const data = await response.json();

    data.data.translations.forEach((result, index) => {
      translations[batch[index]] = result.translatedText;
    });
  }

  return translations;
}

export async function createFlashcards(trackName, artistName, sourceLanguage, targetLanguage) {
  const song = await getSong(trackName, artistName);
  if (!song) return [];

  const lyrics = song.lyrics;

  const vocabulary = await getLyricWords(lyrics, sourceLanguage);
  if (Object.keys(vocabulary).length === 0) return [];


  let translatedLines = {};
  try {
    translatedLines = await translateLyrics(lyrics, sourceLanguage, targetLanguage);
  } catch (error) {
    console.warn("Lyric translation failed:", error);
  }

  const flashcards = [];

  for (const [word, wordDict] of Object.entries(vocabulary)) {
    flashcards.push({
      word: word,
      translation: wordDict.translation,
      lyric: highlightWord(wordDict.lyrics, word),
      lyricTranslation: translatedLines[wordDict.lyrics] ?? "",
    });
  }

  return {
    song: song,
    flashcards: flashcards,
    originalLyrics: lyrics,
    translatedLyrics: translatedLines,
  };
}

// ============================================================================
// Added: Automatic song media lookup & LRCLIB synced-lyrics helpers for Review.jsx
// Note: The LRCLIB API returns track metadata and lyrics (plain + synced LRC),
// not video URLs. `fetchSongMedia` automatically looks up a playable music video
// (or audio preview fallback) via the free iTunes Search API using the LRCLIB
// song title and artist—no extra API key or manual URL input required.
// ============================================================================

// Added: Automatically fetch a playable music video (or audio preview fallback)
// for a song using the free, no-key iTunes Search API.
export async function fetchSongMedia(title, artist) {
  const query = [title, artist].filter(Boolean).join(" ").trim();
  if (!query) return null;

  const titleLower = (title || "").trim().toLowerCase();
  const artistLower = (artist || "").trim().toLowerCase();

  // Helper to pick the best-matching result that has a playable previewUrl
  function pickBestMatch(results) {
    if (!Array.isArray(results) || results.length === 0) return null;
    const withPreview = results.filter((item) => item.previewUrl);
    if (withPreview.length === 0) return null;

    const exact = withPreview.find((item) => {
      const itemTrack = (item.trackName || "").toLowerCase();
      const itemArtist = (item.artistName || "").toLowerCase();
      return (
        itemTrack.includes(titleLower) &&
        (!artistLower || itemArtist.includes(artistLower))
      );
    });

    return exact || withPreview[0];
  }

  // Upgrade http:// URLs to https:// so media plays safely on HTTPS sites
  function toHttps(url) {
    return url ? url.replace(/^http:\/\//i, "https://") : "";
  }

  // 1. Try finding a music video preview first
  try {
    const videoRes = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=musicVideo&limit=5`
    );
    if (videoRes.ok) {
      const videoData = await videoRes.json();
      const match = pickBestMatch(videoData.results);
      if (match) {
        return {
          type: "video",
          previewUrl: toHttps(match.previewUrl),
          artworkUrl: toHttps(match.artworkUrl100).replace("100x100bb", "600x600bb"),
          trackViewUrl: toHttps(match.trackViewUrl),
          trackName: match.trackName || title,
          artistName: match.artistName || artist,
        };
      }
    }
  } catch (error) {
    console.warn("Unable to fetch music video preview from iTunes:", error);
  }

  // 2. Fallback: fetch an audio preview + album artwork if no music video is available
  try {
    const songRes = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&entity=song&limit=5`
    );
    if (songRes.ok) {
      const songData = await songRes.json();
      const match = pickBestMatch(songData.results);
      if (match) {
        return {
          type: "audio",
          previewUrl: toHttps(match.previewUrl),
          artworkUrl: toHttps(match.artworkUrl100).replace("100x100bb", "600x600bb"),
          trackViewUrl: toHttps(match.trackViewUrl),
          trackName: match.trackName || title,
          artistName: match.artistName || artist,
        };
      }
    }
  } catch (error) {
    console.warn("Unable to fetch audio preview from iTunes:", error);
  }

  return null;
}

// Added: Build a pre-filled YouTube search URL using the song title and artist
// returned by LRCLIB so users can open the full-length video on YouTube in one click.
export function buildYouTubeSearchUrl(title, artist) {
  const query = [title, artist, "official video"].filter(Boolean).join(" ").trim();
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

// Added: Fetch a track's LRCLIB record by ID to retrieve syncedLyrics for older
// saved flashcard sets that were created before syncedLyrics were stored.
export async function fetchSyncedLyricsById(lrclibId) {
  if (!lrclibId) return "";
  try {
    const response = await fetch(`${LRCLIB_URL}/get/${encodeURIComponent(lrclibId)}`);
    if (!response.ok) return "";
    const data = await response.json();
    return data.syncedLyrics || "";
  } catch (error) {
    console.warn("Unable to fetch LRCLIB synced lyrics:", error);
    return "";
  }
}

// Added: Parse LRCLIB LRC-formatted syncedLyrics ("[mm:ss.xx] lyric text")
// into structured objects with formatted timestamp labels and text lines.
export function parseSyncedLyrics(syncedLyrics) {
  if (!syncedLyrics || typeof syncedLyrics !== "string") return [];

  return syncedLyrics
    .split("\n")
    .map((rawLine) => {
      const match = rawLine.match(/^\[(\d{2}):(\d{2})(?:\.\d+)?\]\s*(.*)$/);
      if (!match) return null;

      const minutes = Number(match[1]);
      const seconds = Number(match[2]);
      const text = match[3].trim();
      if (!text) return null;

      return {
        timeLabel: `${match[1]}:${match[2]}`,
        seconds: minutes * 60 + seconds,
        text,
      };
    })
    .filter(Boolean);
}