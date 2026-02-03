document.getElementById('uploadBtn').addEventListener('click', () => {
  document.getElementById('fileInput').click();
});

document.getElementById('fileInput').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  // Read the file as array buffer
  const arrayBuffer = await file.arrayBuffer();
  
  // Store the PDF data
  chrome.storage.local.set({
    pdfData: Array.from(new Uint8Array(arrayBuffer)),
    fileName: file.name
  }, () => {
    // Open the editor in a new tab
    chrome.tabs.create({
      url: chrome.runtime.getURL('editor.html')
    });
  });
});
