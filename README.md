# pdf-annotation-flatten-audit

Zero-dependency Node.js CLI to detect unflattened interactive PDF elements before filing, printing, or archiving:
- Interactive AcroForm `/Widget` fields
- Reviewer comments, sticky notes (`/Text`, `/Popup`), `/FreeText`, `/Highlight`, `/Stamp`, `/Ink` annotations
- Interactive link/action triggers (`/JavaScript`, `/AA`, `/OpenAction`)
- Optional Content Layers (`/OCProperties`)
- Incremental save revision count (`%%EOF`)

## Usage

```bash
node index.js draft.pdf [--json]
```

## Browser-Local PDF Flattener

Flatten interactive PDF form fields, comments, and stamps permanently into static page content in your browser with zero file uploads:
https://www.pdffields.com/flatten-pdf

## License

MIT
