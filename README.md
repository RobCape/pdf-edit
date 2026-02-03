# PDF Editor - Thai & English Chrome Extension

A professional PDF editor Chrome extension with full support for both Thai (ภาษาไทย) and English text. Built specifically to address the needs of Thai staff who require reliable PDF editing tools that work with Thai characters.

## Features

✨ **Full Thai Language Support**
- Complete Unicode support for Thai characters
- Uses Noto Sans Thai font for proper rendering
- Seamless editing of both Thai and English text

🎨 **Comprehensive Editing Tools**
- **Text Tool**: Add text in Thai or English anywhere on the PDF
- **Highlight Tool**: Highlight important sections with custom colors
- **Draw Tool**: Freehand drawing for annotations and notes
- **Select Tool**: Navigate and interact with your PDF

💾 **Save & Export**
- Download edited PDFs with all annotations embedded
- Preserves original PDF quality
- Exports with proper Thai character encoding

⌨️ **Keyboard Shortcuts**
- `Cmd/Ctrl + Z`: Undo
- `Cmd/Ctrl + Shift + Z`: Redo
- `Cmd/Ctrl + S`: Download PDF
- `Esc`: Close text input modal

## Installation

### Method 1: Load Unpacked Extension (Development)

1. **Prepare Icons** (one-time setup):
   - Open `icon-converter.html` in your browser
   - The page will automatically download three PNG files: `icon16.png`, `icon48.png`, and `icon128.png`
   - Move these files to the `icons/` folder

2. **Load Extension in Chrome**:
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top-right corner)
   - Click "Load unpacked"
   - Select the `pdf-edit` folder
   - The extension should now appear in your extensions list

3. **Pin the Extension** (optional):
   - Click the puzzle piece icon in Chrome's toolbar
   - Find "PDF Editor - Thai & English"
   - Click the pin icon to keep it visible

### Method 2: Package for Distribution

1. Complete the icon setup from Method 1
2. In Chrome, go to `chrome://extensions/`
3. Click "Pack extension"
4. Select the `pdf-edit` folder
5. Share the generated `.crx` file with your team

## Usage

### Opening a PDF

1. Click the PDF Editor extension icon in Chrome
2. Click "Upload PDF"
3. Select a PDF file from your computer
4. The editor will open in a new tab

### Editing Tools

**Select Tool** (Default)
- Navigate through pages
- Pan around the document

**Text Tool**
- Click anywhere on the PDF
- Type your text in Thai (ภาษาไทย) or English
- Adjust font size and color before adding
- Click "Add Text" to place it

**Highlight Tool**
- Click and drag to create a highlight box
- Choose your highlight color from the color picker
- Release to apply the highlight

**Draw Tool**
- Click and drag to draw freehand
- Perfect for signatures, notes, or diagrams
- Choose your pen color

### Customization

- **Color Picker**: Change text, highlight, or drawing color
- **Font Size**: Adjust text size (8-72px)
- **Undo/Redo**: Use the toolbar buttons or keyboard shortcuts

### Saving Your Work

1. Click the "Download" button in the top-right
2. Your edited PDF will download with all annotations
3. The filename will be `[original-name]_edited.pdf`

## Technical Details

### Technologies Used

- **PDF.js**: Mozilla's PDF rendering library
- **PDF-lib**: PDF manipulation and export
- **Chrome Extension Manifest V3**: Latest extension standard
- **Noto Sans Thai & Inter**: Fonts for Thai and English support

### Browser Compatibility

- Chrome 88+
- Edge 88+
- Any Chromium-based browser

### File Structure

```
pdf-edit/
├── manifest.json          # Extension configuration
├── popup.html            # Extension popup interface
├── popup.css             # Popup styling
├── popup.js              # Popup logic
├── editor.html           # Main PDF editor interface
├── editor.css            # Editor styling
├── editor.js             # Editor logic and PDF handling
├── icons/                # Extension icons
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md             # This file
```

## Troubleshooting

### Thai characters not displaying correctly
- Make sure you're using the latest version of Chrome
- The extension automatically loads Noto Sans Thai font from Google Fonts
- Check your internet connection if fonts aren't loading

### PDF won't load
- Ensure the PDF isn't password-protected
- Try a different PDF file
- Check the browser console for errors (F12)

### Annotations not saving
- Make sure you click "Download" to export the edited PDF
- Annotations are only saved when you download the file
- The original PDF is never modified

### Extension not appearing
- Make sure Developer Mode is enabled in `chrome://extensions/`
- Try reloading the extension
- Check that all required files are present

## Privacy & Security

- **All processing happens locally** - PDFs never leave your computer
- No data is sent to external servers
- No tracking or analytics
- Chrome's storage API is only used temporarily while editing

## Support

For issues or feature requests, please contact your IT administrator.

## License

This extension is created for internal use. All rights reserved.

---

**Made with ❤️ for Thai staff who need reliable PDF editing tools**

สร้างด้วยความรักสำหรับพนักงานไทยที่ต้องการเครื่องมือแก้ไข PDF ที่เชื่อถือได้
