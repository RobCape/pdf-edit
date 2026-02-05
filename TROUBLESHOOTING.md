# Troubleshooting Guide

## Issue: PDF Not Loading (Blank White Rectangle)

If you see a blank white rectangle instead of your PDF, follow these steps:

### Step 1: Check Browser Console

1. Open the PDF Editor tab
2. Press `F12` or `Cmd+Option+I` (Mac) / `Ctrl+Shift+I` (Windows)
3. Click the "Console" tab
4. Look for error messages

### Step 2: Common Issues and Solutions

#### Error: "No PDF data found in storage!"
**Cause:** The PDF wasn't uploaded properly  
**Solution:**
- Go back to the extension popup
- Try uploading the PDF again
- Make sure you selected a valid PDF file

#### Error: "PDF file is too large"
**Cause:** File exceeds 10MB limit  
**Solution:**
- Use a smaller PDF file
- Or compress your PDF using online tools
- Chrome storage has a 10MB limit per item

#### Error: "Failed to load PDF.js worker"
**Cause:** Internet connection issue or CDN blocked  
**Solution:**
- Check your internet connection
- Try reloading the page
- Check if your network blocks cdnjs.cloudflare.com

#### Error: "Invalid PDF structure"
**Cause:** Corrupted or invalid PDF file  
**Solution:**
- Try a different PDF file
- Open the PDF in another program to verify it's valid
- Re-save the PDF and try again

### Step 3: Reload the Extension

1. Go to `chrome://extensions/`
2. Find "PDF Editor - Thai & English"
3. Click the refresh/reload icon
4. Try uploading the PDF again

### Step 4: Clear Storage

1. Open browser console (F12)
2. Go to "Application" tab
3. Click "Storage" → "Local Storage"
4. Find the extension's storage
5. Click "Clear All"
6. Try uploading again

### Step 5: Test with a Simple PDF

1. Create a simple test PDF:
   - Open any document
   - Print to PDF
   - Save it
2. Try uploading this simple PDF
3. If it works, the original PDF may be corrupted

## Debugging Checklist

When reporting issues, please provide:

- [ ] Browser console logs (copy all red errors)
- [ ] PDF file size
- [ ] PDF source (where did you get it?)
- [ ] Chrome version
- [ ] Operating system
- [ ] Steps to reproduce

## Console Commands for Debugging

Open the console and run these commands:

### Check if PDF data is stored:
```javascript
chrome.storage.local.get(['pdfData', 'fileName'], (result) => {
  console.log('Stored data:', {
    hasData: !!result.pdfData,
    fileName: result.fileName,
    dataSize: result.pdfData ? result.pdfData.length : 0
  });
});
```

### Clear stored data:
```javascript
chrome.storage.local.clear(() => {
  console.log('Storage cleared');
});
```

### Check storage usage:
```javascript
chrome.storage.local.getBytesInUse(null, (bytes) => {
  console.log('Storage used:', bytes, 'bytes', '(' + (bytes/1024/1024).toFixed(2) + ' MB)');
});
```

## Known Limitations

1. **Maximum file size:** 10MB
2. **Internet required:** First load needs internet for PDF.js and fonts
3. **Browser support:** Chrome 88+ or Edge 88+

## Still Having Issues?

1. Check README.md for full documentation
2. Try the demo.html page to see if the extension is working
3. Contact your IT administrator
4. Check if you have the latest version of Chrome

## Quick Fixes

### Fix 1: Reload Everything
1. Close all extension tabs
2. Reload extension in chrome://extensions/
3. Try again

### Fix 2: Use Incognito Mode
1. Enable extension in Incognito (chrome://extensions/)
2. Open incognito window
3. Test the extension there

### Fix 3: Check Permissions
1. Go to chrome://extensions/
2. Click "Details" on PDF Editor
3. Ensure "Site access" and "File access" are enabled

---

**Need more help?** Check the browser console for specific error messages and search for that error in this guide.
