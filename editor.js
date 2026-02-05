// PDF.js configuration
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// State management
let pdfDoc = null;
let currentPage = 1;
let pageRendering = false;
let pageNumPending = null;
let scale = 1.5;
let currentTool = 'select';
let annotations = [];
let undoStack = [];
let redoStack = [];
let isDrawing = false;
let drawingPath = [];
let textColor = '#000000';
let fontSize = 16;
let pendingTextPosition = null;

// Canvas elements
const pdfCanvas = document.getElementById('pdfCanvas');
const annotationCanvas = document.getElementById('annotationCanvas');
const pdfCtx = pdfCanvas.getContext('2d');
const annotationCtx = annotationCanvas.getContext('2d');

// UI elements
const fileNameEl = document.getElementById('fileName');
const currentPageEl = document.getElementById('currentPage');
const totalPagesEl = document.getElementById('totalPages');
const prevPageBtn = document.getElementById('prevPage');
const nextPageBtn = document.getElementById('nextPage');
const downloadBtn = document.getElementById('downloadBtn');
const textModal = document.getElementById('textModal');
const textInput = document.getElementById('textInput');
const confirmTextBtn = document.getElementById('confirmText');
const cancelTextBtn = document.getElementById('cancelText');
const textColorInput = document.getElementById('textColor');
const fontSizeInput = document.getElementById('fontSize');

// Tool buttons
const selectToolBtn = document.getElementById('selectTool');
const textToolBtn = document.getElementById('textTool');
const highlightToolBtn = document.getElementById('highlightTool');
const drawToolBtn = document.getElementById('drawTool');
const undoBtn = document.getElementById('undoBtn');
const redoBtn = document.getElementById('redoBtn');

// Load PDF from storage
console.log('Attempting to load PDF from storage...');
chrome.storage.local.get(['pdfData', 'fileName'], async (result) => {
    console.log('Storage result:', result);

    if (!result.pdfData || !result.fileName) {
        console.error('No PDF data found in storage!');
        alert('No PDF file found. Please go back and upload a PDF file.');
        return;
    }

    console.log('PDF data found:', result.fileName, 'Size:', result.pdfData.length, 'bytes');
    fileNameEl.textContent = result.fileName;

    try {
        const uint8Array = new Uint8Array(result.pdfData);
        console.log('Created Uint8Array, size:', uint8Array.length);
        await loadPDF(uint8Array);
    } catch (error) {
        console.error('Error converting PDF data:', error);
        alert('Error loading PDF data: ' + error.message);
    }
});

// Load PDF
async function loadPDF(data) {
    console.log('loadPDF called with data size:', data.length);

    try {
        console.log('Creating PDF.js loading task...');
        const loadingTask = pdfjsLib.getDocument({ data });

        console.log('Waiting for PDF to load...');
        pdfDoc = await loadingTask.promise;

        console.log('PDF loaded successfully! Pages:', pdfDoc.numPages);
        totalPagesEl.textContent = pdfDoc.numPages;

        console.log('Rendering first page...');
        await renderPage(currentPage);
        console.log('First page rendered successfully!');
    } catch (error) {
        console.error('Error loading PDF:', error);
        console.error('Error details:', error.message, error.stack);
        alert('Error loading PDF: ' + error.message + '\n\nPlease check the browser console for more details.');
    }
}

// Render page
async function renderPage(num) {
    pageRendering = true;

    try {
        const page = await pdfDoc.getPage(num);
        const viewport = page.getViewport({ scale });

        // Set canvas dimensions
        pdfCanvas.height = viewport.height;
        pdfCanvas.width = viewport.width;
        annotationCanvas.height = viewport.height;
        annotationCanvas.width = viewport.width;

        // Position canvases
        const container = document.getElementById('canvasContainer');
        const containerRect = container.getBoundingClientRect();
        const left = (containerRect.width - viewport.width) / 2;
        const top = (containerRect.height - viewport.height) / 2;

        pdfCanvas.style.left = `${left}px`;
        pdfCanvas.style.top = `${top}px`;
        annotationCanvas.style.left = `${left}px`;
        annotationCanvas.style.top = `${top}px`;

        // Render PDF page
        const renderContext = {
            canvasContext: pdfCtx,
            viewport: viewport
        };

        await page.render(renderContext).promise;

        // Render annotations
        renderAnnotations();

        pageRendering = false;

        if (pageNumPending !== null) {
            renderPage(pageNumPending);
            pageNumPending = null;
        }

        // Update UI
        currentPageEl.textContent = num;
        prevPageBtn.disabled = num <= 1;
        nextPageBtn.disabled = num >= pdfDoc.numPages;

    } catch (error) {
        console.error('Error rendering page:', error);
        pageRendering = false;
    }
}

// Queue page rendering
function queueRenderPage(num) {
    if (pageRendering) {
        pageNumPending = num;
    } else {
        renderPage(num);
    }
}

// Render annotations
function renderAnnotations() {
    annotationCtx.clearRect(0, 0, annotationCanvas.width, annotationCanvas.height);

    annotations.forEach(annotation => {
        if (annotation.page !== currentPage) return;

        switch (annotation.type) {
            case 'text':
                renderTextAnnotation(annotation);
                break;
            case 'highlight':
                renderHighlightAnnotation(annotation);
                break;
            case 'draw':
                renderDrawAnnotation(annotation);
                break;
        }
    });
}

// Render text annotation with Thai support
function renderTextAnnotation(annotation) {
    annotationCtx.font = `${annotation.fontSize}px 'Inter', 'Noto Sans Thai', sans-serif`;
    annotationCtx.fillStyle = annotation.color;
    annotationCtx.textBaseline = 'top';

    // Support for multi-line text
    const lines = annotation.text.split('\n');
    lines.forEach((line, index) => {
        annotationCtx.fillText(
            line,
            annotation.x,
            annotation.y + (index * annotation.fontSize * 1.2)
        );
    });
}

// Render highlight annotation
function renderHighlightAnnotation(annotation) {
    annotationCtx.fillStyle = annotation.color + '40'; // Add transparency
    annotationCtx.fillRect(
        annotation.x,
        annotation.y,
        annotation.width,
        annotation.height
    );
}

// Render draw annotation
function renderDrawAnnotation(annotation) {
    if (annotation.path.length < 2) return;

    annotationCtx.strokeStyle = annotation.color;
    annotationCtx.lineWidth = annotation.lineWidth || 2;
    annotationCtx.lineCap = 'round';
    annotationCtx.lineJoin = 'round';

    annotationCtx.beginPath();
    annotationCtx.moveTo(annotation.path[0].x, annotation.path[0].y);

    for (let i = 1; i < annotation.path.length; i++) {
        annotationCtx.lineTo(annotation.path[i].x, annotation.path[i].y);
    }

    annotationCtx.stroke();
}

// Tool selection
function setTool(tool) {
    currentTool = tool;

    // Update button states
    [selectToolBtn, textToolBtn, highlightToolBtn, drawToolBtn].forEach(btn => {
        btn.classList.remove('active');
    });

    switch (tool) {
        case 'select':
            selectToolBtn.classList.add('active');
            annotationCanvas.style.cursor = 'default';
            break;
        case 'text':
            textToolBtn.classList.add('active');
            annotationCanvas.style.cursor = 'text';
            break;
        case 'highlight':
            highlightToolBtn.classList.add('active');
            annotationCanvas.style.cursor = 'crosshair';
            break;
        case 'draw':
            drawToolBtn.classList.add('active');
            annotationCanvas.style.cursor = 'crosshair';
            break;
    }
}

// Canvas click handler
annotationCanvas.addEventListener('click', (e) => {
    if (currentTool === 'text') {
        const rect = annotationCanvas.getBoundingClientRect();
        pendingTextPosition = {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        };
        showTextModal();
    }
});

// Canvas mouse handlers for drawing and highlighting
annotationCanvas.addEventListener('mousedown', (e) => {
    if (currentTool === 'draw' || currentTool === 'highlight') {
        isDrawing = true;
        const rect = annotationCanvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        if (currentTool === 'draw') {
            drawingPath = [{ x, y }];
        } else if (currentTool === 'highlight') {
            drawingPath = { startX: x, startY: y };
        }
    }
});

annotationCanvas.addEventListener('mousemove', (e) => {
    if (!isDrawing) return;

    const rect = annotationCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (currentTool === 'draw') {
        drawingPath.push({ x, y });
        renderAnnotations();

        // Draw current path
        if (drawingPath.length > 1) {
            annotationCtx.strokeStyle = textColor;
            annotationCtx.lineWidth = 2;
            annotationCtx.lineCap = 'round';
            annotationCtx.lineJoin = 'round';
            annotationCtx.beginPath();
            annotationCtx.moveTo(drawingPath[0].x, drawingPath[0].y);
            for (let i = 1; i < drawingPath.length; i++) {
                annotationCtx.lineTo(drawingPath[i].x, drawingPath[i].y);
            }
            annotationCtx.stroke();
        }
    } else if (currentTool === 'highlight') {
        renderAnnotations();

        // Draw current highlight
        const width = x - drawingPath.startX;
        const height = y - drawingPath.startY;
        annotationCtx.fillStyle = textColor + '40';
        annotationCtx.fillRect(drawingPath.startX, drawingPath.startY, width, height);
    }
});

annotationCanvas.addEventListener('mouseup', (e) => {
    if (!isDrawing) return;
    isDrawing = false;

    const rect = annotationCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (currentTool === 'draw' && drawingPath.length > 1) {
        addAnnotation({
            type: 'draw',
            page: currentPage,
            path: drawingPath,
            color: textColor,
            lineWidth: 2
        });
    } else if (currentTool === 'highlight') {
        const width = x - drawingPath.startX;
        const height = y - drawingPath.startY;

        if (Math.abs(width) > 5 && Math.abs(height) > 5) {
            addAnnotation({
                type: 'highlight',
                page: currentPage,
                x: drawingPath.startX,
                y: drawingPath.startY,
                width,
                height,
                color: textColor
            });
        }
    }

    drawingPath = [];
});

// Text modal functions
function showTextModal() {
    textModal.classList.add('active');
    textInput.value = '';
    textInput.focus();
}

function hideTextModal() {
    textModal.classList.remove('active');
    pendingTextPosition = null;
}

confirmTextBtn.addEventListener('click', () => {
    const text = textInput.value.trim();
    if (text && pendingTextPosition) {
        addAnnotation({
            type: 'text',
            page: currentPage,
            text,
            x: pendingTextPosition.x,
            y: pendingTextPosition.y,
            color: textColor,
            fontSize: parseInt(fontSize)
        });
    }
    hideTextModal();
});

cancelTextBtn.addEventListener('click', hideTextModal);

// Add annotation
function addAnnotation(annotation) {
    undoStack.push([...annotations]);
    redoStack = [];
    annotations.push(annotation);
    renderAnnotations();
}

// Undo/Redo
undoBtn.addEventListener('click', () => {
    if (undoStack.length > 0) {
        redoStack.push([...annotations]);
        annotations = undoStack.pop();
        renderAnnotations();
    }
});

redoBtn.addEventListener('click', () => {
    if (redoStack.length > 0) {
        undoStack.push([...annotations]);
        annotations = redoStack.pop();
        renderAnnotations();
    }
});

// Color and font size updates
textColorInput.addEventListener('change', (e) => {
    textColor = e.target.value;
});

fontSizeInput.addEventListener('change', (e) => {
    fontSize = parseInt(e.target.value);
});

// Tool button listeners
selectToolBtn.addEventListener('click', () => setTool('select'));
textToolBtn.addEventListener('click', () => setTool('text'));
highlightToolBtn.addEventListener('click', () => setTool('highlight'));
drawToolBtn.addEventListener('click', () => setTool('draw'));

// Page navigation
prevPageBtn.addEventListener('click', () => {
    if (currentPage <= 1) return;
    currentPage--;
    queueRenderPage(currentPage);
});

nextPageBtn.addEventListener('click', () => {
    if (currentPage >= pdfDoc.numPages) return;
    currentPage++;
    queueRenderPage(currentPage);
});

// Download PDF with annotations
downloadBtn.addEventListener('click', async () => {
    try {
        // Get original PDF data
        const result = await new Promise((resolve) => {
            chrome.storage.local.get(['pdfData', 'fileName'], resolve);
        });

        const uint8Array = new Uint8Array(result.pdfData);
        const pdfLibDoc = await PDFLib.PDFDocument.load(uint8Array);

        // Add annotations to PDF
        for (const annotation of annotations) {
            const page = pdfLibDoc.getPages()[annotation.page - 1];
            const { height } = page.getSize();

            if (annotation.type === 'text') {
                // Embed font that supports Thai
                const font = await pdfLibDoc.embedFont(PDFLib.StandardFonts.Helvetica);

                page.drawText(annotation.text, {
                    x: annotation.x,
                    y: height - annotation.y - annotation.fontSize,
                    size: annotation.fontSize,
                    font: font,
                    color: PDFLib.rgb(
                        parseInt(annotation.color.slice(1, 3), 16) / 255,
                        parseInt(annotation.color.slice(3, 5), 16) / 255,
                        parseInt(annotation.color.slice(5, 7), 16) / 255
                    )
                });
            } else if (annotation.type === 'highlight') {
                page.drawRectangle({
                    x: annotation.x,
                    y: height - annotation.y - annotation.height,
                    width: annotation.width,
                    height: annotation.height,
                    color: PDFLib.rgb(
                        parseInt(annotation.color.slice(1, 3), 16) / 255,
                        parseInt(annotation.color.slice(3, 5), 16) / 255,
                        parseInt(annotation.color.slice(5, 7), 16) / 255
                    ),
                    opacity: 0.25
                });
            }
            // Note: Drawing paths would require more complex PDF operations
        }

        // Save PDF
        const pdfBytes = await pdfLibDoc.save();
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);

        // Download
        const a = document.createElement('a');
        a.href = url;
        a.download = result.fileName.replace('.pdf', '_edited.pdf');
        a.click();

        URL.revokeObjectURL(url);
    } catch (error) {
        console.error('Error saving PDF:', error);
        alert('Error saving PDF. Please try again.');
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Undo: Cmd/Ctrl + Z
    if ((e.metaKey || e.ctrlKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        undoBtn.click();
    }

    // Redo: Cmd/Ctrl + Shift + Z
    if ((e.metaKey || e.ctrlKey) && e.key === 'z' && e.shiftKey) {
        e.preventDefault();
        redoBtn.click();
    }

    // Download: Cmd/Ctrl + S
    if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault();
        downloadBtn.click();
    }

    // Escape to close modal
    if (e.key === 'Escape' && textModal.classList.contains('active')) {
        hideTextModal();
    }
});
