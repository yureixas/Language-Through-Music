import urllib.parse, urllib.request, urllib.error, json
import pprint

import os
from dotenv import load_dotenv

load_dotenv()
GOOGLE_API_KEY = os.getenv("GOOGLE_TRANSLATE_API_KEY")
PROJECT_ID = os.getenv("PROJECT_ID")

TESTING_MODE = False

#For my API, I will be using LRCLIB API which is an API that can pull up lyrics 
# Here is the documentation: https://lrclib.net/docs 

print("--- search_song() ---")

def search_song(track_name, artist_name=None):

    baseurl = "https://lrclib.net/api/search"

    song_id = {"track_name": track_name}

    if artist_name is not None:
        song_id["artist_name"] = artist_name

    paramstr = urllib.parse.urlencode(song_id)

    song_request = baseurl + "?" + paramstr

    req = urllib.request.Request(
    song_request,
    headers={'User-Agent': 'Mozilla/5.0'}
    )
    response = urllib.request.urlopen(req)

    song_response_str = response.read().decode()

    song_data = json.loads(song_response_str)

    return song_data

#safe version

def search_song_safe(track_name, artist_name=None):

    try:
        return search_song(track_name, artist_name)
    except urllib.error.HTTPError as e:
        print("Error trying to receive data:", e)
        raise RuntimeError("LRCLIB API failed")
    except urllib.error.URLError as e:
        print("Error trying to receive data:", e)
        raise RuntimeError("LRCLIB API unreachable")
    except BaseException as e:
        print("Error trying to receive data:", e)
        raise RuntimeError("LRCLIB failed")

print("---get_song()---")

def get_song(track_name, artist_name=None):

    song_results = search_song_safe(track_name, artist_name)

    if not song_results:
        print("No song was found. Try double-checking spelling")
        return None
    
    song = song_results[0]

    song_id= { 'id': song['id'], 'track_name':song['name'], 'artist_name': song['artistName'], 'lyrics':song['plainLyrics']}

    return song_id

print("---Translating words ---")

def fake_translate_word(words):
    return {word: word + "_translation_placeholder" for word in words}

def translate_word(words, target_language):
   
    baseurl = "https://translation.googleapis.com/language/translate/v2"

    url = baseurl + "?key=" + GOOGLE_API_KEY

    body = {
        "q": words,
        "target": target_language,
        "format": "text"
    }

    data = json.dumps(body).encode("utf-8")

    req = urllib.request.Request(
        url,
        data=data, 
        headers={"Content-Type": "application/json"},
        method="POST"
    )

    try:
        response = urllib.request.urlopen(req)
        translation_data = json.loads(response.read().decode())

    except urllib.error.HTTPError as e:
        error_data = json.loads(e.read().decode())
        raise Exception(error_data["error"]["message"])

    translations = translation_data["data"]["translations"]

    return { words[i]: translations[i]["translatedText"] for i in range(len(words))}

def translate_word_safe(words, target_language):

    if not words:
        return {}

    if TESTING_MODE == True:
        return fake_translate_word(words)
    
    try:
        return translate_word(words, target_language)
    except urllib.error.HTTPError as e:
        print("Error trying to receive data:", e)
        raise RuntimeError("Translation API failed")
    except urllib.error.URLError as e:
        print("Error trying to receive data:", e)
        raise RuntimeError("Translation API unreachable")
    except Exception as e:
        print("Error trying to receive data:", e)
        raise RuntimeError("Translation failed")

print("---Filtering and creating flashcards---")

def strip_word_punctuation(word):
    return word.strip("`.,()<>\"\\'~?!;*:[]-+/&—")

def filter_word(word, source_language):
    common_words = {
        "en": {"a", "an", "the", "and", "or", "but", "if", "then", "than", "to", "of", "in", "on", "at", "for", "from", "with", "by", "is", "are", "was", "were", "be", "been", "being", "have", "has", "had", "do", "does", "did", "will", "i", "you", "he", "she", "it", "we", "they",
                "me", "him", "her", "us", "them", "my", "your", "his", "its", "our", "their", "what", "who", "when", "where", "why", "how", "not", "no", "yes", "as", "so", "just", "too"},
        "es": {"el", "la", "los", "las", "un", "una", "unos", "unas", "y", "o", "pero", "de", "del", "al",  "en", "con", "por", "para", "es", "son", "era", "eran", "yo", "tú", "tu", "él", "ella", "nosotros", "vosotros", "ellos", "ellas",
                "me", "te", "se", "nos", "vos", "mi", "mis", "tu", "tus", "su", "sus", "este", "esta", "estos", "estas", "ese", "esa", "esos", "esas", "si", "sí", "no",  "ya", "mucho", "mucha", "muchos", "muchas" },
        "fr": {
            "le", "la", "les", "un", "une", "des",
            "et", "ou", "mais",
            "de", "du", "des", "à", "en", "dans", "pour", "par", "avec",
            "est", "sont", "était", "étaient",
            "je", "tu", "il", "elle", "nous", "vous", "ils", "elles",
            "me", "te", "se", "nous", "vous",
            "mon", "ma", "mes", "ton", "ta", "tes", "son", "sa", "ses",
            "ce", "cette", "ces",
            "qui", "que", "quoi", "où", "quand", "comment",
            "oui", "non", "si", "très", "plus"
        },

        "de": {
            "der", "die", "das", "den", "dem", "des",
            "ein", "eine", "einen", "einem", "einer",
            "und", "oder", "aber",
            "von", "zu", "in", "an", "auf", "mit", "für", "bei",
            "ist", "sind", "war", "waren",
            "ich", "du", "er", "sie", "es", "wir", "ihr",
            "mich", "dich", "uns", "euch",
            "mein", "meine", "dein", "deine", "sein", "seine",
            "dies", "diese", "dieser",
            "wer", "was", "wann", "wo", "wie",
            "ja", "nein", "sehr", "mehr"
        },

        "it": {
            "il", "lo", "la", "i", "gli", "le",
            "un", "uno", "una",
            "e", "o", "ma",
            "di", "del", "della", "da", "in", "con", "per", "su",
            "è", "sono", "era", "erano",
            "io", "tu", "lui", "lei", "noi", "voi", "loro",
            "mi", "ti", "si", "ci", "vi",
            "mio", "mia", "miei", "mie",
            "tuo", "tua", "tuoi", "tue",
            "questo", "questa", "questi", "queste",
            "chi", "che", "quando", "dove", "come",
            "sì", "no", "molto", "più"
        },

        "pt": {
            "o", "a", "os", "as",
            "um", "uma", "uns", "umas",
            "e", "ou", "mas",
            "de", "do", "da", "dos", "das",
            "em", "com", "por", "para",
            "é", "são", "era", "eram",
            "eu", "tu", "ele", "ela", "nós", "vocês", "eles", "elas",
            "me", "te", "se", "nos",
            "meu", "minha", "meus", "minhas",
            "seu", "sua", "seus", "suas",
            "este", "esta", "estes", "estas",
            "esse", "essa", "esses", "essas",
            "quem", "que", "quando", "onde", "como",
            "sim", "não", "muito", "mais"
        },

        "ru": {
            "и", "или", "но", "на",
            "в", "в", "на", "с", "с", "к", "по", "за", "от", "до",
            "это", "этот", "эта", "эти",
            "я", "ты", "он", "она", "мы", "вы", "они",
            "меня", "тебя", "нас", "вас",
            "мой", 'мне', "из", "a", "ай", "моя", "моё", "мои",
            "твой", "твоя", "твои",
            "есть", "был", "была", "были",
            "кто", "что", "когда", "где", "как",
            "да", "нет", "не", "очень", "уже"
        }
    }


    if source_language not in common_words:
        return True
    
    return word not in common_words[source_language]

def highlight_word(lyric, word):

    word = word.lower()
    normal_words = lyric.split()
    sentence = []

    for normal_word in normal_words:
        clean_word = strip_word_punctuation(normal_word.lower())
        
        if clean_word == word:
           
            sentence.append(f"<b>{normal_word}</b>")
        else:
            sentence.append(normal_word)

    return " ".join(sentence)

def lyric_words(lyrics, source_language, target_language):

    lyrics_context = {}
    translate_words_list = set()

    for line in lyrics.split("\n"):
        sentence = line.strip()

        if not sentence:
            continue

        words = sentence.lower().split()

        for raw_word in words:
                word = strip_word_punctuation(raw_word)

                if not word:
                    continue
        
                if not filter_word(word, source_language):
                    continue

                translate_words_list.add(word)

                if word not in lyrics_context:
                    lyrics_context[word] = sentence

    print("FINAL WORD LIST:", translate_words_list)

    translations = translate_word_safe(list(translate_words_list), target_language)

    flashcard_list = {}

    for word in translate_words_list:
            flashcard_list[word] = {"lyrics": lyrics_context[word], "translation": translations.get(word)}
                    
    return flashcard_list

def create_flashcards(track_name, artist_name=None, source_language="en", target_language="en"):
    
    song = get_song(track_name, artist_name)

    if not song:
        return []

    lyrics = song["lyrics"]
    
    vocabulary = lyric_words(lyrics, source_language, target_language)

    if not vocabulary:
        return []

    flashcards = []

    for word, word_dict in vocabulary.items():
        highlighted = highlight_word(word_dict["lyrics"], word)
        flashcards.append({"word": word, "translation": word_dict["translation"], "lyric": highlighted})

    return flashcards



if __name__ == "__main__":

    track_name = input("Enter song name: ")
    artist_name = input("Enter artist name: ")

    print("Retrieving data for " + track_name)
    pprint.pprint(get_song(track_name, artist_name))