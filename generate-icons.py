#!/usr/bin/env python3
from PIL import Image, ImageDraw
import os

def create_icon(size):
    # Create image with transparency
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Draw rounded rectangle background with gradient (simplified to solid color)
    radius = int(size * 0.22)
    # Using purple color
    draw.rounded_rectangle([(0, 0), (size, size)], radius=radius, fill='#7c3aed')
    
    # Draw document (white rectangle)
    doc_width = int(size * 0.5)
    doc_height = int(size * 0.56)
    doc_x = int(size * 0.25)
    doc_y = int(size * 0.22)
    doc_radius = int(size * 0.03)
    
    draw.rounded_rectangle(
        [(doc_x, doc_y), (doc_x + doc_width, doc_y + doc_height)],
        radius=doc_radius,
        fill=(255, 255, 255, 242)
    )
    
    # Draw lines on document
    line_width = max(2, int(size * 0.023))
    line_spacing = int(size * 0.094)
    line_start_x = doc_x + int(size * 0.078)
    line_end_x = doc_x + doc_width - int(size * 0.078)
    line_y = doc_y + int(size * 0.109)
    
    # Draw 4 lines
    for i in range(4):
        end_x = line_end_x if i != 2 else line_end_x - int(size * 0.094)
        draw.line(
            [(line_start_x, line_y), (end_x, line_y)],
            fill='#6366f1',
            width=line_width
        )
        line_y += line_spacing
    
    # Draw edit badge (yellow circle)
    badge_size = int(size * 0.31)
    badge_x = int(size * 0.75)
    badge_y = int(size * 0.75)
    badge_radius = badge_size // 2
    
    draw.ellipse(
        [(badge_x - badge_radius, badge_y - badge_radius),
         (badge_x + badge_radius, badge_y + badge_radius)],
        fill='#fbbf24'
    )
    
    # Draw pen icon (simplified)
    pen_size = int(badge_size * 0.25)
    draw.line(
        [(badge_x, badge_y - pen_size), (badge_x, badge_y)],
        fill='white',
        width=max(2, line_width)
    )
    draw.line(
        [(badge_x, badge_y), (badge_x + int(pen_size * 0.7), badge_y + int(pen_size * 0.7))],
        fill='white',
        width=max(2, line_width)
    )
    
    return img

# Create icons directory if it doesn't exist
os.makedirs('icons', exist_ok=True)

# Generate icons
sizes = [16, 48, 128]
for size in sizes:
    img = create_icon(size)
    img.save(f'icons/icon{size}.png')
    print(f'Created icon{size}.png')

print('All icons created successfully!')
