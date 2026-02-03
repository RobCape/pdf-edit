const fs = require('fs');
const { createCanvas } = require('canvas');

function createIcon(size) {
    const canvas = createCanvas(size, size);
    const ctx = canvas.getContext('2d');

    // Create gradient background
    const gradient = ctx.createLinearGradient(0, 0, size, size);
    gradient.addColorStop(0, '#6366f1');
    gradient.addColorStop(1, '#8b5cf6');

    // Draw rounded rectangle background
    const radius = size * 0.22;
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(radius, 0);
    ctx.lineTo(size - radius, 0);
    ctx.quadraticCurveTo(size, 0, size, radius);
    ctx.lineTo(size, size - radius);
    ctx.quadraticCurveTo(size, size, size - radius, size);
    ctx.lineTo(radius, size);
    ctx.quadraticCurveTo(0, size, 0, size - radius);
    ctx.lineTo(0, radius);
    ctx.quadraticCurveTo(0, 0, radius, 0);
    ctx.closePath();
    ctx.fill();

    // Draw document
    const docWidth = size * 0.5;
    const docHeight = size * 0.56;
    const docX = size * 0.25;
    const docY = size * 0.22;
    const docRadius = size * 0.03;

    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.beginPath();
    ctx.moveTo(docX + docRadius, docY);
    ctx.lineTo(docX + docWidth - docRadius, docY);
    ctx.quadraticCurveTo(docX + docWidth, docY, docX + docWidth, docY + docRadius);
    ctx.lineTo(docX + docWidth, docY + docHeight - docRadius);
    ctx.quadraticCurveTo(docX + docWidth, docY + docHeight, docX + docWidth - docRadius, docY + docHeight);
    ctx.lineTo(docX + docRadius, docY + docHeight);
    ctx.quadraticCurveTo(docX, docY + docHeight, docX, docY + docHeight - docRadius);
    ctx.lineTo(docX, docY + docRadius);
    ctx.quadraticCurveTo(docX, docY, docX + docRadius, docY);
    ctx.closePath();
    ctx.fill();

    // Draw lines on document
    const lineWidth = size * 0.023;
    const lineSpacing = size * 0.094;
    const lineStartX = docX + size * 0.078;
    const lineEndX = docX + docWidth - size * 0.078;
    let lineY = docY + size * 0.109;

    ctx.strokeStyle = '#6366f1';
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';

    for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(lineStartX, lineY);
        ctx.lineTo(i === 2 ? lineEndX - size * 0.094 : lineEndX, lineY);
        ctx.stroke();
        lineY += lineSpacing;
    }

    // Last line in purple
    ctx.strokeStyle = '#8b5cf6';
    ctx.beginPath();
    ctx.moveTo(lineStartX, lineY);
    ctx.lineTo(lineEndX, lineY);
    ctx.stroke();

    // Draw edit badge
    const badgeSize = size * 0.31;
    const badgeX = size * 0.75;
    const badgeY = size * 0.75;

    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(badgeX, badgeY, badgeSize / 2, 0, Math.PI * 2);
    ctx.fill();

    // Draw pen icon
    ctx.strokeStyle = 'white';
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(badgeX, badgeY - badgeSize * 0.25);
    ctx.lineTo(badgeX, badgeY);
    ctx.lineTo(badgeX + badgeSize * 0.19, badgeY + badgeSize * 0.19);
    ctx.stroke();

    return canvas;
}

// Generate icons
const sizes = [16, 48, 128];
sizes.forEach(size => {
    const canvas = createIcon(size);
    const buffer = canvas.toBuffer('image/png');
    fs.writeFileSync(`icons/icon${size}.png`, buffer);
    console.log(`Created icon${size}.png`);
});

console.log('All icons created successfully!');
