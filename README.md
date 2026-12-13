# newtab.eth

It's a new tab site for you browser. Not mobile friendly!! (yet?)

**Made with love. \<3**

## UX

There are no buttons. Drag and drop an image onto the page to set it as the background. To remove it, drag and drop the same exact image again. It's as if they cancel each other out.

The background is saved in your browser, and the page loads offline after the first visit.

## Usage

The whole site is the `site/` folder: one `index.html` with its CSS and JavaScript inline, a service worker (`sw.js`) for offline loading, and the manifest and icons. There is no build step.

Serve the folder with any static file server, for example:

```bash
npx serve site
```

Service workers need `localhost` or HTTPS, so offline loading won't work when opening `index.html` straight from disk.
