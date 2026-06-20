# Meme Generator

A simple web app to create memes. Upload an image, add top and bottom text (or add custom text blocks), drag text anywhere on the image, resize it, and download the result as a PNG.

## Features

- Upload an image template (click or drag-and-drop)
- Classic top and bottom text fields
- Draggable text — click and drag any text block to reposition it
- Resizable white text with black outline (classic meme style)
- Add extra custom text blocks
- Download your meme as `meme.png`

## Getting started

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (usually `http://localhost:5173`).

## Build for production

```bash
npm run build
npm run preview
```

## Tech stack

- [Vite](https://vite.dev/) + React + TypeScript
- [Konva](https://konvajs.org/) / [react-konva](https://github.com/konvajs/react-konva) for canvas rendering and draggable text
