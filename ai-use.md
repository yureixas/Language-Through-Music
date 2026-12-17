# AI statement: 

## 12/03/26

No AI use, I set up signin and login page to Firebase.

## 12/06/26

I used AI to create help with creating API access to LRCLIB API and Wikitionary API. 
Then I had it help with creating the bookmark page for each individual flashcard.

Here is the link to the transcript:
https://chatgpt.com/share/6b165060-6e48-83e8-a4df-347d623049e0 

I modified it by changing the variables to fit correctly with the LRCLIB array variables and 
also adjusted the css.


## 12/07/26

I used AI to rewrite songBackend.js to match previous code that I had written in my HCDE310 project and convert it from Flask (Python)
to JavaScript

Here is the transcript:
https://chatgpt.com/share/6b17086a-ee4c-83e8-ba25-f94b5a0b4823

I modified it by adjusting the code to be able to work with Search.jsx and Bookmark.jsx

## 12/16/26

I used AI to help with debugging and figuring out how to make the flashcards can be stored into Firebase storage.

Here is the transcript:

https://claude.ai/share/14d63595-cc90-4635-995d-a605fb12c3bb

I modified variables and also adjusted the code to work closer to how w were taught to access Firebase and functions. 
There were outputs I chose to ignore since it did not properly work with what I wanted my app to do.

I also used AI to help with writing the backend code to accessing the Google Translate API so that it could properly work with my project.

https://claude.ai/share/a184c054-d5f5-4485-8cbe-b3619104db11 

I troubleshooted the code and adjusted it to align with the Search.jsx function so that it could pass into my project without any bugs.


## Agentic AI Use: 

The newest commit uses agentic AI use

I used Antigravity from Google

Conversation ID: 82d25ec1-472b-4828-aea8-92acf4a42864

Original Prompt:

```
Make my project's UI able to be accessible on different devices and make the css more polished. I also wanted to try implementing a review page (Review.jsx) to allow users to review flashcard sets through the links that are associated with the LRCLIB's API video , so that they can learn along to the flashcards while watching the video. Please make sure to make comments on the sections that you wrote or polished```

Antigravity Output:
```
Ran list project files
Analyzed package.json:L1-33
Analyzed App.jsx:L1-36
Analyzed Home.jsx:L1-11
Analyzed Profile.jsx:L1-56
Analyzed Search.jsx:L1-185
Analyzed songBackend.js:L1-354
Analyzed NavBar.jsx:L1-43
Analyzed Review.jsx:L1-8
Analyzed FlashcardSet.jsx:L1-128
Analyzed Flashcard.jsx:L1-160
Analyzed Bookmark.jsx:L1-132
Analyzed App.css:L1-461
Analyzed index.css:L1-100
Analyzed Login.jsx:L1-45
Analyzed Signup.jsx:L1-44
Analyzed NotFound.jsx:L1-13
Analyzed index.html:L1-12
Analyzed main.jsx:L1-10
Analyzed README.md:L1-19
Analyzed ai-use.md:L1-44
Analyzed .env.example:L1-18
Searched lrclib api search response fields video youtube link
Searched lrclib.net for lrclib API docs response fields
Analyzed firebase.js:L1-13
Analyzed firebaseConfig.js:L1-28
Ran check baseline Vite build
Analyzed songBackend.js:L1-50
Analyzed songBackend.js:L315-354
Edited songBackend.js
Edited songBackend.js
Edited App.jsx
Edited NavBar.jsx
Edited Review.jsx
Edited FlashcardSet.jsx
Edited Bookmark.jsx
Edited Flashcard.jsx
Edited Login.jsx
Edited Signup.jsx
Edited Profile.jsx
Edited Search.jsx
Edited NotFound.jsx
Edited index.css
Edited App.css
Ran build project to verify changes
Edited Review.jsx
Ran final build and git status check

I have polished the CSS for cross-device responsiveness and accessibility, implemented the new video-assisted [Review.jsx](file:///Users/linalo/Documents/UW/HCDE%20438/Language-Through-Music/src/pages/Review.jsx) page, and added clear `// Added:` / `// Polished:` (and CSS block) comments throughout every modified file.

### Important Note About LRCLIB & Video Links
The **LRCLIB API** (`/api/search` and `/api/get/{id}`) only returns song metadata and lyrics (`trackName`, `artistName`, `albumName`, `duration`, `plainLyrics`, and timestamped `syncedLyrics`) — it **does not include video/YouTube links**.

To make learning along with the video seamless without requiring an extra paid API key:
- [Review.jsx](file:///Users/linalo/Documents/UW/HCDE%20438/Language-Through-Music/src/pages/Review.jsx) gives users a pre-filled **"Search on YouTube"** button using the LRCLIB track title and artist, plus an input to paste any YouTube URL (`youtube.com/watch?v=...`, `youtu.be/...`, `youtube.com/shorts/...`, etc.).
- Once pasted, the YouTube link is saved to that flashcard set in Firestore (`videoUrl`) and embedded directly in a responsive 16:9 player right alongside the interactive flashcards.
- [songBackend.js](file:///Users/linalo/Documents/UW/HCDE%20438/Language-Through-Music/src/backend/songBackend.js) now also preserves LRCLIB's `syncedLyrics`, `album`, and `duration` (and can fetch `syncedLyrics` by LRCLIB ID for older saved sets) so users can follow timestamped lyrics while watching.

---

### Summary of Changes

1. **Video + Flashcard Review Workspace**
   - [Review.jsx](file:///Users/linalo/Documents/UW/HCDE%20438/Language-Through-Music/src/pages/Review.jsx):
     - Supports both `/review` (a picker listing the user's saved sets with word-count and video-status badges) and `/review/:setId` (the full split-screen review mode).
     - Side-by-side desktop layout (stacked on tablets/phones) with an embedded YouTube player, interactive flip flashcards, mastery progress bar (`All` vs `Need Practice` filter, `Shuffle`, `Mark as Learned`), keyboard shortcuts (`←` / `→` to navigate, `Space` to flip), and a **Follow-Along Lyrics** panel where tapping any highlighted vocabulary word jumps straight to its flashcard.
   - [songBackend.js](file:///Users/linalo/Documents/UW/HCDE%20438/Language-Through-Music/src/backend/songBackend.js): Added `extractYouTubeVideoId`, `buildYouTubeSearchUrl`, `fetchSyncedLyricsById`, and `parseSyncedLyrics`, and updated `searchSong` to retain `syncedLyrics`, `album`, and `duration`.
   - [App.jsx](file:///Users/linalo/Documents/UW/HCDE%20438/Language-Through-Music/src/App.jsx): Added `/review` and `/review/:setId` routes and wrapped routes in a semantic `<main id="main-content">` landmark.

2. **Responsive & Accessible Navigation + Page Updates**
   - [NavBar.jsx](file:///Users/linalo/Documents/UW/HCDE%20438/Language-Through-Music/src/components/NavBar.jsx): Added a **Review** link, active-route highlighting with `NavLink`, a collapsible mobile hamburger menu (`<= 720px`), and a keyboard skip-to-content link.
   - [FlashcardSet.jsx](file:///Users/linalo/Documents/UW/HCDE%20438/Language-Through-Music/src/pages/FlashcardSet.jsx) & [Bookmark.jsx](file:///Users/linalo/Documents/UW/HCDE%20438/Language-Through-Music/src/pages/Bookmark.jsx): Added **Review with Video** buttons, keyboard-accessible card controls, word-count/video badges, and fixed the loading-state flash in `Bookmark.jsx`.
   - [Flashcard.jsx](file:///Users/linalo/Documents/UW/HCDE%20438/Language-Through-Music/src/pages/Flashcard.jsx): Added Firestore fallback loading (so refreshing or opening direct card links works on any device), keyboard activation on the card, and **Back to Set** / **Review with Video** actions.
   - [Login.jsx](file:///Users/linalo/Documents/UW/HCDE%20438/Language-Through-Music/src/pages/Login.jsx), [Signup.jsx](file:///Users/linalo/Documents/UW/HCDE%20438/Language-Through-Music/src/pages/Signup.jsx), [Search.jsx](file:///Users/linalo/Documents/UW/HCDE%20438/Language-Through-Music/src/pages/Search.jsx), [Profile.jsx](file:///Users/linalo/Documents/UW/HCDE%20438/Language-Through-Music/src/pages/Profile.jsx), & [NotFound.jsx](file:///Users/linalo/Documents/UW/HCDE%20438/Language-Through-Music/src/pages/NotFound.jsx): Polished semantic form submission (`onSubmit`), mobile autofill/validation attributes, ARIA `role="alert"` messages, and consistent card layouts.

3. **Polished Cross-Device CSS**
   - [index.css](file:///Users/linalo/Documents/UW/HCDE%20438/Language-Through-Music/src/index.css) & [App.css](file:///Users/linalo/Documents/UW/HCDE%20438/Language-Through-Music/src/App.css):
     - Preserved your warm cream/paper/charcoal/rose-taupe palette using `:root` CSS variables.
     - Added global `box-sizing: border-box`, accessible `:focus-visible` outlines, `44px` minimum touch targets, `prefers-reduced-motion` support, and removed the conflicting `form { max-width: 300px }` rule.
     - Replaced rigid `vw` card widths and large fixed paddings with responsive CSS Grids (`repeat(auto-fill, minmax(...))`), fluid `clamp()` spacing/typography, and breakpoints for tablets (`<= 960px`) and phones (`<= 600px`, `<= 380px`).

### Verification
- Ran `npm run build` (`vite build`) after all changes — compiled cleanly with zero errors.

```

Revised Prompt after first pass:
```
There is an error with fetchsyncredlyrics by id and build youtube search url and extract youtube id, also its confusing why there is a search bar in the review page that you can type random things in 

```


AI Reponse:
```
Analyzed songBackend.js:L330-470
Ran check modified files status
Analyzed songBackend.js:L460-569
Searched itunes search api musicVideo previewUrl cors browser html5 video
Searched youtube embed video without api key by song name search query 2025 2026
Edited songBackend.js
Edited Review.jsx
Edited Bookmark.jsx
Edited Bookmark.jsx
Analyzed App.css:L425-520
Ran check line counts of modified files
Analyzed Review.jsx:L515-812
Analyzed App.css:L900-1199
Analyzed App.css:L540-650
Analyzed Review.jsx:L1-100
Analyzed Review.jsx:L240-350
Analyzed App.css:L650-760
Edited App.css
Edited App.css
Ran verify exports and run build
Analyzed Review.jsx:L350-520
Analyzed App.css:L1-60
Ran check for duplicate CSS rules

Fixed both issues:

1. **Fixed the export error in [songBackend.js](file:///Users/linalo/Documents/UW/HCDE%20438/Language-Through-Music/src/backend/songBackend.js)**
   - The helper functions (`extractYouTubeVideoId`, `buildYouTubeSearchUrl`, `fetchSyncedLyricsById`, `parseSyncedLyrics`) had been accidentally duplicated at the bottom of the file, causing a duplicate-export error.
   - Removed the duplicate block and cleaned up the exports so each helper is defined once.

2. **Removed the confusing text input / search bar from [Review.jsx](file:///Users/linalo/Documents/UW/HCDE%20438/Language-Through-Music/src/pages/Review.jsx)**
   - Replaced the manual URL input box with automatic media lookup (`fetchSongMedia` in [songBackend.js](file:///Users/linalo/Documents/UW/HCDE%20438/Language-Through-Music/src/backend/songBackend.js)) using the free, no-key **iTunes Search API**.
   - When you open a flashcard set in Review mode, it now automatically embeds a playable **music video preview** (HTML5 `<video>`) — or an **audio preview + album cover** fallback if no video is available — paired with a one-click **"Full video on YouTube ↗"** link pre-filled with the song title and artist.
   - Updated [Bookmark.jsx](file:///Users/linalo/Documents/UW/HCDE%20438/Language-Through-Music/src/pages/Bookmark.jsx) and [App.css](file:///Users/linalo/Documents/UW/HCDE%20438/Language-Through-Music/src/App.css) to remove the unused manual link styles/imports and style the responsive video and audio players cleanly across mobile, tablet, and desktop.

Verified with `npm run build` — all exports are unique and the build passes cleanly.
```
