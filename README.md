# Mr. Else's Class website

Live at https://mrelse3.github.io

- **settings.js** is the file to edit each week (This Week, math facts, dates).
- **Spelling words** come from the Spelling tab of the "Website Content" Google Sheet once its "Publish to web" link is pasted into `spellingSheet` in settings.js. The words in settings.js are the backup.
- **index.html** is the homepage. Each game is its own page in **games/**.
- **assets/** holds the shared look (theme.css, spell.css), helpers (kit.js, spell.js), and data setup (data.js).
- **assets/ladderwords.js** (Word Ladders clues) and **assets/morphclues.js** (Morphology Masters sentences) can be added to any time.
- **assets/words.js** is the word list the spelling games check against, built from SCOWL (wordlist.aspell.net) and filtered for school.
