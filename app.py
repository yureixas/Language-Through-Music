from flask import Flask, render_template, request
app = Flask(__name__)

from languagethroughmusicfunctions import create_flashcards

TESTING_MODE=True

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/flashcards", methods=["GET", "POST"])
def flashcards():
    if request.method == "POST":
        song_title = request.form["song_title"]
        artist = request.form["artist"]
        source_language = request.form["source_language"]
        target_language = request.form["target_language"]
       

        if source_language == target_language:
             return render_template("flashcard.html", cards=[], error="Source and target language can't be the same." )
        
        else:

            # TEMP dummy data (replace later with API results)
            #cards = [{"word": "canción", "translation": "song", "context": "Escucho esta canción"}, {"word": "amor", "translation": "love", "context": "Habla del amor eterno"}, {"word": "corazón", "translation": "heart", "context": "Mi corazón late"}]

            cards = create_flashcards(song_title, artist, source_language, target_language)

            if cards == []:
                return render_template("flashcard.html", cards=cards, error="No lyrics or song found. Try checking spelling.")
            return render_template("flashcard.html", cards=cards, song_title=song_title, artist=artist)
            #song_title = song_title, artist = artist, native_language=native_language

    else:
        return "Wrong HTTP method", 400

