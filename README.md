# DocuSign Tracker - Chrome Extension

A Chrome extension to help you track and manage DocuSign documents with ease.

## Features

### 📄 Document Capture (Content Script)
- **Floating capture button** appears on any DocuSign page (docusign.net/docusign.com)
- **Auto-detection** of document information:
  - Document name (from page title/headers)
  - Envelope ID (from URL parameters)
  - Recipients (from page elements)
  - Current status
- **Manual entry/editing** via popup form for any fields that couldn't be auto-detected

### 📊 Dashboard (Extension Popup)
- View all tracked documents at a glance
- **Status tracking**: Draft, Sent, Viewed, Signed, Completed, Voided
- **Days waiting** counter for each document
- **Overdue highlighting** (configurable threshold)
- **Search** by document name or recipient
- **Filters**: All, Pending, Completed
- **Notes** - add notes to any document
- **Delete** documents you no longer need to track

### 💾 Data Management
- All data stored locally in `chrome.storage.local`
- **Export to JSON** - full data backup
- **Export to CSV** - spreadsheet-compatible format
- Data persists across browser sessions

## Installation

### Quick Setup

1. **Download/Clone** this repository to your computer

2. **Create PNG Icons** (required for Chrome):
   - Convert the SVG files in the `icons/` folder to PNG format
   - Required sizes: 16x16, 48x48, 128x128
   - You can use any image converter or online tool like [CloudConvert](https://cloudconvert.com/svg-to-png)
   - Or use an icon generator tool

3. **Load the extension in Chrome**:
   - Open Chrome and go to `chrome://extensions/`
   - Enable **Developer mode** (toggle in top-right corner)
   - Click **Load unpacked**
   - Select the extension folder (the folder containing `manifest.json`)

4. **Pin the extension** (optional but recommended):
   - Click the puzzle piece icon in Chrome toolbar
   - Click the pin icon next to "DocuSign Tracker"

## Usage

### Capturing Documents

1. Navigate to any DocuSign page (sign, send, manage envelopes, etc.)
2. Click the blue **"Track"** button in the bottom-right corner
3. Review the auto-detected information
4. Edit or fill in any missing fields
5. Click **"Save to Tracker"**

### Managing Documents

1. Click the DocuSign Tracker icon in your Chrome toolbar
2. View your tracked documents
3. Use the **search bar** to find specific documents
4. Use **filter tabs** to show All, Pending, or Completed
5. Click the **status dropdown** to update a document's status
6. Click the **pencil icon** to add/edit notes
7. Click the **trash icon** to delete a document

### Settings

Click the **gear icon** in the popup to configure:
- **Overdue threshold** - number of days after which a document is marked overdue (default: 7 days)

### Exporting Data

Click the **download icon** in the popup to:
- **Export as JSON** - complete backup of all data
- **Export as CSV** - import into Excel, Google Sheets, etc.

## File Structure

```
Docusign Helper/
├── manifest.json       # Extension configuration (Manifest V3)
├── popup.html          # Dashboard UI
├── popup.css           # Dashboard styles
├── popup.js            # Dashboard logic
├── content.js          # DocuSign page integration
├── content.css         # Floating button styles
├── icons/              # Extension icons
│   ├── icon16.svg
│   ├── icon48.svg
│   └── icon128.svg
└── README.md           # This file
```

## Creating Icons

The included SVG icons need to be converted to PNG format for Chrome. Here are several options:

### Option 1: Online Converter
1. Go to [CloudConvert](https://cloudconvert.com/svg-to-png) or [Convertio](https://convertio.co/svg-png/)
2. Upload each SVG file
3. Set the output size (16x16, 48x48, 128x128)
4. Download and save as `icon16.png`, `icon48.png`, `icon128.png`

### Option 2: Using ImageMagick (Command Line)
```bash
convert -background none icons/icon16.svg icons/icon16.png
convert -background none icons/icon48.svg icons/icon48.png
convert -background none icons/icon128.svg icons/icon128.png
```

### Option 3: Use a Design Tool
Open the SVGs in Figma, Photoshop, or GIMP and export as PNG at the required sizes.

## Troubleshooting

### Extension not showing on DocuSign pages
- Make sure you're on a `*.docusign.net` or `*.docusign.com` domain
- Try refreshing the page
- Check that the extension is enabled in `chrome://extensions/`

### Auto-detection not working
- DocuSign frequently updates their UI, which may affect detection
- You can always manually enter the information in the capture form
- The extension will still capture the page URL for reference

### Data not persisting
- Make sure you have sufficient storage space
- Check Chrome's storage settings for extensions

## Privacy

This extension:
- ✅ Stores all data **locally** on your computer
- ✅ Does **not** send data to any external servers
- ✅ Does **not** require any account or login
- ✅ Only activates on DocuSign domains

## License

MIT License - Feel free to modify and use as needed.

