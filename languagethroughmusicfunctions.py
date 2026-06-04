import urllib.parse, urllib.request, urllib.error, json
import pprint

import os
from dotenv import load_dotenv

load_dotenv()
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")

TESTING_MODE = True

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



print("--- search_song_safe() ---")

#safe version

def search_song_safe(track_name, artist_name=None):

    try:
        return search_song(track_name, artist_name)
    except urllib.error.HTTPError as e:
        print("Error trying to receive data:", e)
        return None
    except urllib.error.URLError as e:
        print("Error trying to receive data:", e)
        return None
    except BaseException as e:
        print("Error trying to receive data:", e)
        return None


print("---get_song()---")

def get_song(track_name, artist_name=None):

    song_results = search_song_safe(track_name, artist_name)

    if not song_results:
        print("No song was found. Try double-checking spelling")
        return None
    
    song = song_results[0]

    song_id= { 'id': song['id'], 'track_name':song['name'], 'artist_name': song['artistName'], 'lyrics':song['plainLyrics']}

    return song_id

print("--- get_lyrics() ---")

def get_lyrics(track_name, artist_name=None):
    song = get_song(track_name, artist_name)

    if not song:
        return None

    lyrics = song['lyrics']

    return lyrics


#pprint.pprint(search_song_safe("Billie Jean", "Michael Jackson"))

#Misspelled on purpose 
#pprint.pprint(search_song_safe("Billie Jean", "Michel Jackson"))

#First result song formatted
#pprint.pprint(get_song("Billie Jean", "Michael Jackson"))

#track_name = input("Enter song name: ")
#artist_name = input("Enter artist name: ")

#print("Retrieving Lyrics for " + track_name)
#print(get_lyrics(track_name, artist_name))


def translate_word(word, target_language):
    if word == "":
        return ""
    
    baseurl = "https://translation.googleapis.com/language/translate/v2"

    translation_id = {"q": word, "target": target_language, "key": GOOGLE_API_KEY}

    translation_str = urllib.parse.urlencode(translation_id)
    
    translation_request = baseurl + "?" + translation_str
    


    req = urllib.request.Request(
    translation_request,
    headers={'User-Agent': 'Mozilla/5.0'}
    )
    response = urllib.request.urlopen(req)

    translation_response_str = response.read().decode()

    translation_data = json.loads(translation_response_str)

    return translation_data["data"]["translations"][0]["translatedText"]

def fake_translate_word(word, target_language="en"):
    return word + "_translation_placeholder"


def translate_word_safe(word, target_language):
    if TESTING_MODE == True:
        return fake_translate_word(word, target_language)
    
    try:
        return translate_word(word, target_language)
    except urllib.error.HTTPError as e:
        print("Error trying to receive data:", e)
        return word
    except urllib.error.URLError as e:
        print("Error trying to receive data:", e)
        return word
    except BaseException as e:
        print("Error trying to receive data:", e)
        return word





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
            "и", "или", "но",
            "в", "на", "с", "к", "по", "за", "от", "до",
            "это", "этот", "эта", "эти",
            "я", "ты", "он", "она", "мы", "вы", "они",
            "меня", "тебя", "нас", "вас",
            "мой", "моя", "моё", "мои",
            "твой", "твоя", "твои",
            "есть", "был", "была", "были",
            "кто", "что", "когда", "где", "как",
            "да", "нет", "не", "очень", "уже"
        }
    }


    if source_language  not in common_words:
        return True
    
    return word not in common_words[source_language]


def highlight_word(lyric, word):
    normal_words = lyric.split()
    sentence = []

    word = word.lower()

    for normal_word in normal_words:
        clean_word = strip_word_punctuation(normal_word.lower())
        
        if clean_word == word:
           
            sentence.append(f"<b>{normal_word}</b>")
        else:
            sentence.append(normal_word)

    return " ".join(sentence)

def lyric_words(lyrics, source_language, target_language):
    
    lyric_word_list = {}
    translation_cache = {}

    lyric_line = lyrics.split("\n")

    for line in lyric_line:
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

                if word in translation_cache:
                    translation = translation_cache[word]

                else:
                    translation = translate_word_safe(word, target_language)
                    translation_cache[word] = translation


                if word not in lyric_word_list:
                    lyric_word_list[word] = {"lyrics": sentence, "translation": translation}
                    
    return lyric_word_list

def create_flashcards(track_name, artist_name=None, source_language="en", target_language="en"):
    lyrics = get_lyrics(track_name, artist_name)

    if not lyrics:
        return []
    
    vocabulary = lyric_words(lyrics, source_language, target_language)

    if not vocabulary:
        return []

    flashcards = []

    for word, word_dict in vocabulary.items():

        highlighted = highlight_word(word_dict["lyrics"], word)
        flashcards.append({"word": word, "translation": word_dict["translation"], "lyric": highlighted})

    return flashcards

    
