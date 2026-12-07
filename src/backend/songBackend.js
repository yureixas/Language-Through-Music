
const LRCLIB_URL = "https://lrclib.net/api";

// Search for a song and retrieve its lyrics
export async function getSong(songTitle, artist) {
  const params = new URLSearchParams({
    track_name: songTitle,
  });

  if (artist.trim()) {
    params.append("artist_name", artist);
  }

  const response = await fetch(
    `${LRCLIB_URL}/search?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error("Unable to search for song.");
  }

  const songs = await response.json();

  if (!songs.length) {
    throw new Error("No lyrics found. Try another song.");
  }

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

  return {
    id: matchingSong.id,
    title: matchingSong.trackName,
    artist: matchingSong.artistName,
    lyrics: matchingSong.plainLyrics,
  };
}
