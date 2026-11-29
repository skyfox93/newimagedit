# react-image-mask-editor

A React image editor where effects (brightness, details, lighting color, replace color)
are painted onto the image with a brush mask. Undo/redo, eraser, `[` / `]` to resize the brush.

## Install

Peer dependencies: `react` 17 or 18, `@mui/material` 5, `@mui/icons-material` 5,
`@emotion/react`, `@emotion/styled`.

```bash
npm install react-image-mask-editor @mui/material @mui/icons-material @emotion/react @emotion/styled
```

Styles are injected automatically. No CSS import needed.

## Usage

```jsx
import { ImageEditor } from 'react-image-mask-editor'

<ImageEditor
  image="/photo.jpg"
  onUpload={(dataUrl) => fetch('/api/photos', { method: 'POST', body: dataUrl })}
/>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `image` | `string \| File \| Blob \| HTMLImageElement` | none | Image to edit. Changing it reloads the editor. |
| `showFileControls` | `boolean` | `true` | Show the "Open" (local file) button. |
| `showDownloadButton` | `boolean` | `true` | Show the "Download" button. |
| `downloadFileName` | `string` | `'edited-image.png'` | File name used by Download. |
| `onUpload` | `(dataUrl: string) => void \| Promise` | none | When set, shows an Upload button. A returned promise disables the button until it settles. |
| `uploadLabel` | `string` | `'Upload'` | Upload button text. |
| `uploadingLabel` | `string` | `'Uploading…'` | Button text while the upload promise is pending. |
| `uploadType` | `string` | `'image/png'` | MIME type passed to `canvas.toDataURL`. |
| `uploadQuality` | `number` | none | Quality (0–1) for lossy types such as `image/jpeg`. |
| `onImageLoad` | `(img: HTMLImageElement) => void` | none | Called once an image is loaded into the editor. |
| `defaultColor` | `string` | `'#857A7A'` | Initial color for the color effects. |
| `className`, `style` | | none | Applied to the root element. |

A `ref` to the component exposes `getDataURL(type?, quality?)`.

## Development

From the repo root: `npm run build:lib` builds `dist/` (also run automatically before
`npm start` / `npm run build` / `npm test`).
