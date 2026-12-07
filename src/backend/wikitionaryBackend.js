
const WIKTIONARY_URL = "https://en.wiktionary.org/api/rest_v1/page/definition/";

// Look up a word in Wiktionary
export async function getDefinition(word, sourceLanguage) {
  const response = await fetch(
    `${WIKTIONARY_URL}${encodeURIComponent(word)}`
  );

  if (!response.ok) {
    throw new Error(`No definition found for "${word}".`);
  }

  const data = await response.json();

 
  // Get definitions for the selected language
  const entries = data[sourceLanguage];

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
}
