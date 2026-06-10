from flask import Flask, render_template, request
from flask_sqlalchemy import SQLAlchemy

from languagethroughmusicfunctions import create_flashcards, get_song


app = Flask(__name__)

app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///flashcards.db"
db = SQLAlchemy() 
db.init_app(app) 

class Flashcard(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    song_title = db.Column(db.String, nullable = False)
    artist = db.Column(db.String)
    source_language = db.Column(db.String, nullable = False)
    target_language = db.Column(db.String, nullable = False)
    word = db.Column(db.String, nullable = False)
    translation = db.Column(db.String, nullable = False)
    lyric = db.Column(db.Text)
   

with app.app_context():
   db.create_all()

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/flashcards", methods=["GET", "POST"])
def flashcards():
    if request.method == "POST":
        song_title = request.form["song_title"].strip()
        artist = request.form["artist"].strip()
        source_language = request.form["source_language"]
        target_language = request.form["target_language"]
       

        if source_language == target_language:
             return render_template("flashcard.html", cards=[], error="Source and target language can't be the same." )

        song = get_song(song_title, artist)

        if not song:
                return render_template("flashcard.html", cards=[], error="No lyrics or song found. Try checking spelling.")
        
        LRCLIB_track = song["track_name"]
        LRCLIB_artist = song["artist_name"]

        database_cards = Flashcard.query.filter_by(song_title = LRCLIB_track, artist=LRCLIB_artist, source_language=source_language, target_language = target_language).all()

        if database_cards:
            print("Loading from database")
            cards = [{'word': card.word, "translation": card.translation, "lyric": card.lyric } for card in database_cards]
            return render_template("flashcard.html", cards=cards, song_title=LRCLIB_track, artist=LRCLIB_artist)

        try:
            print("Generating new flashcards")
            cards = create_flashcards(LRCLIB_track, LRCLIB_artist, source_language, target_language)

        except RuntimeError as e:
            return render_template("flashcard.html", cards=[],error=str(e))

        if cards == []:
            return render_template("flashcard.html", cards=cards, error="No lyrics or song found. Try checking spelling.")
        
        for card in cards:
            db.session.add(Flashcard(
                song_title=LRCLIB_track,
                artist=LRCLIB_artist,
                source_language = source_language,
                target_language = target_language,
                word=card["word"],
                translation=card["translation"],
                lyric=card["lyric"]
            ))

        db.session.commit()
        
        return render_template("flashcard.html", cards=cards, song_title=LRCLIB_track, artist=LRCLIB_artist)
          

    else:
        return "Wrong HTTP method", 400

