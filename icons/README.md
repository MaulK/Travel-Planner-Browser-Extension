# Travel Planner Extension Icons

This directory contains the icon files for the Travel Planner browser extension.

## Required Icons

The extension requires icons in the following sizes:
- **16x16** - icon16.png (for browser toolbar)
- **48x48** - icon48.png (for extension management page)
- **128x128** - icon128.png (for Chrome Web Store and installation)

## Icon Design

The icon should represent:
- Travel planning
- Southeast Asia focus
- Modern, clean design
- Recognizable at small sizes

## Creating the Icons

### Option 1: Using Online Tools

1. Go to [Favicon.io](https://favicon.io/) or [Canva](https://www.canva.com/)
2. Create a design with:
   - Primary color: #4F46E5 (Indigo)
   - Secondary color: #F59E0B (Amber)
   - Travel-related imagery (airplane, map, compass)
   - SEA elements (optional: palm tree, temple silhouette)

3. Export as PNG in the required sizes

### Option 2: Using Design Software

1. Open Figma, Sketch, or Adobe Illustrator
2. Create a new document
3. Design your icon
4. Export at:
   - 16x16px
   - 48x48px
   - 128x128px

### Option 3: Using the SVG Template

A basic SVG template is provided below. You can:
1. Copy the SVG code
2. Paste into an online SVG to PNG converter
3. Download in the required sizes

## SVG Template

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
  <!-- Background -->
  <rect width="128" height="128" rx="24" fill="#4F46E5"/>
  
  <!-- Airplane -->
  <path d="M64 32 L48 64 L64 56 L80 64 Z" fill="white"/>
  <path d="M64 32 L64 96 L56 88 L56 64 Z" fill="white"/>
  <path d="M64 32 L64 96 L72 88 L72 64 Z" fill="white"/>
  
  <!-- SEA Accent (Palm Tree Silhouette) -->
  <circle cx="96" cy="96" r="16" fill="#F59E0B" opacity="0.3"/>
</svg>
```

## Icon Specifications

### 16x16 (icon16.png)
- Minimum detail
- High contrast
- Clear at small size

### 48x48 (icon48.png)
- Medium detail
- Good contrast
- Recognizable shape

### 128x128 (icon128.png)
- Full detail
- Professional appearance
- Suitable for store listing

## Color Palette

| Color | Hex | Usage |
|-------|-----|-------|
| Primary | #4F46E5 | Main background/elements |
| Secondary | #F59E0B | Accents/highlights |
| White | #FFFFFF | Text/icons on dark backgrounds |
| Gray | #9CA3AF | Secondary elements |

## File Naming

- `icon16.png` - 16x16 pixels
- `icon48.png` - 48x48 pixels
- `icon128.png` - 128x128 pixels

## Testing Your Icons

After creating your icons:

1. Place them in this `icons/` directory
2. Load the extension in developer mode
3. Verify icons appear correctly:
   - In browser toolbar
   - In extensions page
   - In popup

## Alternative: Using Default Icons

If you don't want to create custom icons, you can use placeholder icons:

1. Download generic travel icons from free icon sites:
   - [Flaticon](https://www.flaticon.com/)
   - [IconFinder](https://www.iconfinder.com/)
   - [The Noun Project](https://thenounproject.com/)

2. Resize to required dimensions
3. Rename to the standard filenames

## License

Icons created for this extension should follow the same MIT license as the project.
