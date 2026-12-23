# Pliktro

An offline typewriter for Greek and English writing. A warm cone of light follows the moving guide as you type.

![Pliktro writing surface](preview.png)

Open `index.html` in a modern desktop browser and start writing. Move the pointer to the top edge to reveal settings, sound, export, and fullscreen controls. The download arrow offers Word (.docx) and plain text (.txt).

Settings let you deepen the shadows around the lamp, resize text, enable spellcheck, and reduce motion. Preferences including mute are saved locally. Reset defaults restores the original settings and leaves your draft intact.

One draft is saved locally in the current browser. Moving the HTML file, switching browsers, or clearing site data can make the draft unavailable. Export important work before making those changes. No manuscript is sent to a server.

## Browser tests

With Node.js, npm and Python 3 installed, run these commands from the project directory.

```sh
npm install --no-save --package-lock=false playwright@1.61.1
npx playwright install chromium
node tests/browser.cjs
```

The test uses a temporary browser profile. It checks carriage movement, editing, local draft recovery, both download formats, and fullscreen. Screenshots go in the ignored `screenshots/` directory.

## Offline spelling review

Keep `proof.js` and the `dictionaries/` folder beside `index.html`. Use the A✓ button to review your manuscript in Greek, US English, or both. Choose a suggestion, press Tab in the editor to accept the first one, or press Escape to close. Skip leaves that occurrence unchanged. Add to dictionary remembers a word locally across sessions, including after resetting settings.

Review is manual by default. In Settings, enable live checking to underline missing Greek accents in amber and unknown spellings in red. Click an underlined word to see suggestions. Both languages mode can also suggest Greek readings of unknown English keyboard input such as `kalhmera`.

Optional accent restoration applies when you type a space or punctuation after an unrecognized Greek word with a single matching accent placement. Undo reverses a correction. The checker uses word lists and cannot decide between valid words like πως and πώς from context.

The local word lists are compressed derivatives of dictionary-el and dictionary-en 4.0.0. See [Greek notices](dictionaries/el-LICENSE), [English notices](dictionaries/en-LICENSE), and [build script](dictionaries/build.mjs). To regenerate, run `npm install --no-save --package-lock=false dictionary-el@4.0.0 dictionary-en@4.0.0 nspell@2` and `node build.mjs` inside dictionaries/. Run `node tests/proof.cjs` from the project directory for offline spelling tests.
