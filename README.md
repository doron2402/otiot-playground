# מסע האותיות — Letters & Colors

Hebrew learning and drawing game for children. Includes a missing-letter game with three difficulty levels and 10 random words from a 60-word bank, a 10-round Hebrew letter-name listening game with randomized choices and replay (bundled Hebrew letter audio; no device voice needed), a visual print-to-handwriting and handwriting-to-print matching game with 10 rounds and an all-27-letter reference chart (22 letters plus five final forms), separate initial/final-letter quizzes, 100 coloring pictures, freehand brush and eraser layers, adjustable brush preview, and PNG download.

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

The 22 Hebrew clips were synthesized locally using the female Hebrew voice from [thewh1teagle/piper-he-noa](https://huggingface.co/thewh1teagle/piper-he-noa) (CC BY 4.0: https://creativecommons.org/licenses/by/4.0/), with explicitly supplied modern Hebrew IPA letter names. The clips speak each letter name once, with no introductory phrase and slightly slower pacing, normalized volume, and MP3 encoding. Only the generated clips are bundled, not the model. They play locally from the site without a speech service, API key, or data transmission.

Answer feedback uses two short original sound effects (0.32 s success chime and 0.20 s error buzz), bundled locally. All letter and word quizzes play feedback on submitted answers, without delaying the UI.

## Hebrew handwriting font

The handwriting game uses the original unmodified [Gveret Levin](https://github.com/AlefAlefAlef/gveret-levin) TTF from [Google Fonts](https://github.com/google/fonts/tree/main/ofl/gveretlevin), embedded locally in `handwriting.css`. Copyright 2024 The Gveret Levin Project Authors. The full SIL Open Font License 1.1 is at `assets/handwriting-font-OFL.txt`. The font covers all 27 Hebrew forms and is distinct from the printed font. No network font service is contacted.

### מטר מילים (Falling words)
Ten gentle waves, target letters א–ת with real initial-letter matching, three familiar words per wave, selectable print/handwriting, stationary mode, pause, letter-only audio and optional original quiet WebAudio music. No points deducted for missed words.
