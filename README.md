# Pliktro

An offline typewriter for Greek and English writing. A warm cone of light follows the moving guide as you type.

![Pliktro writing surface](preview.png)

Open `index.html` in a modern desktop browser and start writing. Move the pointer to the top edge to reveal sound, export, and fullscreen controls. The download arrow offers Word (.docx) and plain text (.txt).

One draft is saved locally in the current browser. Moving the HTML file, switching browsers, or clearing site data can make the draft unavailable. Export important work before making those changes. No manuscript is sent to a server.

## Browser tests

With Node.js, npm and Python 3 installed, run these commands from the project directory.

```sh
npm install --no-save --package-lock=false playwright@1.61.1
npx playwright install chromium
node tests/browser.cjs
```

The test uses a temporary browser profile. It checks carriage movement, editing, local draft recovery, both download formats, and fullscreen. Screenshots go in the ignored `screenshots/` directory.
