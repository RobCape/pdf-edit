document.getElementById('uploadBtn').addEventListener('click', () => {
  document.getElementById('fileInput').click();
});

document.getElementById('fileInput').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) {
    console.log('No file selected');
    return;
  }

  console.log('File selected:', file.name, 'Size:', file.size, 'Type:', file.type);

  // Validate it's a PDF
  if (file.type !== 'application/pdf') {
    alert('Please select a PDF file');
    return;
  }

  // Check file size (Chrome storage has ~10MB limit for local storage)
  const maxSize = 10 * 1024 * 1024; // 10MB
  if (file.size > maxSize) {
    alert('PDF file is too large (max 10MB). Please use a smaller file.');
    return;
  }

  try {
    // Read the file as array buffer
    console.log('Reading file as array buffer...');
    const arrayBuffer = await file.arrayBuffer();
    console.log('Array buffer size:', arrayBuffer.byteLength);

    // Convert to array for storage
    const pdfArray = Array.from(new Uint8Array(arrayBuffer));
    console.log('Converted to array, length:', pdfArray.length);

    // Store the PDF data
    console.log('Storing PDF data in Chrome storage...');
    chrome.storage.local.set({
      pdfData: pdfArray,
      fileName: file.name
    }, () => {
      if (chrome.runtime.lastError) {
        console.error('Error storing PDF:', chrome.runtime.lastError);
        alert('Error storing PDF: ' + chrome.runtime.lastError.message);
        return;
      }

      console.log('PDF stored successfully! Opening editor...');

      // Open the editor in a new tab
      chrome.tabs.create({
        url: chrome.runtime.getURL('editor.html')
      }, (tab) => {
        console.log('Editor tab created:', tab.id);
      });
    });
  } catch (error) {
    console.error('Error processing PDF:', error);
    alert('Error processing PDF: ' + error.message);
  }
});
