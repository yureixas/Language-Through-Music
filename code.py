import urllib.parse, urllib.request, urllib.error, json
import pprint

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

    if song_results is None or len(song_results) == 0 :
        print("No song was found. Try double-checking spelling")
        return None
    
    song = song_results[0]

    song_id= { 'id': song['id'], 'track_name':song['name'], 'artist_name': song['artistName'], 'lyrics':song['plainLyrics']}

    return song_id

print("--- get_lyrics() ---")

def get_lyrics(track_name, artist_name=None):
    song_id = get_song(track_name, artist_name)

    if song_id is None:
        return None

    lyrics = song_id['lyrics']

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
def strip_word_punctuation(word):
    return word.strip("`.,()<>\"\\'~?!;*:[]-+/&—")

def lyric_words(lyrics):
    
    lyric_word_list = {}

    lyric_line = lyrics.split("\n")

    for line in lyric_line:

        sentence = line.lower()

        words = sentence.split()

        for word in words:

                word = strip_word_punctuation(word)


                if word not in lyric_word_list:
                    lyric_word_list[word] = {"lyrics": [line] }
                
    return lyric_word_list


lyrics = get_lyrics("Amar y querer")

freq = lyric_words(lyrics)

print(freq)