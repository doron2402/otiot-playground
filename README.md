# מסע האותיות — Letters & Colors

Hebrew learning and drawing game for children. Includes a missing-letter game with three difficulty levels and 10 random words from a 60-word bank, a 10-round Hebrew letter-name listening game with randomized choices and replay (bundled Hebrew letter audio; no device voice needed), separate initial/final-letter quizzes, 100 coloring pictures, freehand brush and eraser layers, adjustable brush preview, and PNG download.

## Run locally

```sh
python3 -m http.server 8080
```

Open http://localhost:8080. No build step, dependencies, backend, or API keys are required. Names and drawings remain in page memory; refresh clears them. Download drawings to keep them.

## Hosting

GitHub Pages serves the root of the main branch. All paths are relative, so project URLs work without a custom domain.

## Artwork attribution

Emoji artwork and 95 adapted coloring outlines are based on [Twemoji](https://github.com/twitter/twemoji), copyright Twitter, Inc. and other contributors, licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Adaptations replace colored fills with paintable line art. The five original SVG templates and application source were created for this game.

## Letter audio

The 22 short spoken-letter clips were generated with eSpeak NG’s Hebrew voice using explicitly specified phonemes and encoded as MP3. They play locally from the site without a speech service, API key, or data transmission.
