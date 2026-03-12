# Travel Planner Browser Extension - SEA Edition 🌏

A comprehensive browser extension for travelers in Southeast Asia (SEA) that automatically extracts flight prices, hotel deals, and itinerary information from popular travel booking sites. Save, compare, and track prices across multiple platforms with special focus on Indonesia, Malaysia, Thailand, Singapore, Vietnam, and the Philippines.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Chrome](https://img.shields.io/badge/Chrome-88%2B-brightgreen.svg)
![Firefox](https://img.shields.io/badge/Firefox-78%2B-orange.svg)

## 🌟 Features

### Core Functionality
- **Automatic Travel Detection**: Detects when you're on supported travel booking websites
- **One-Click Save**: Save travel deals and itineraries with a single click
- **Price Comparison**: Compare prices across multiple booking sites for the same destination
- **Unified Dashboard**: Centralized view of all saved travel plans and deals
- **Price Tracking**: Monitor price changes and receive notifications of discounts
- **Itinerary Management**: Organize flights, hotels, and activities in a single itinerary
- **Export/Import**: Export travel plans as JSON and import from other sources
- **Smart Alerts**: Price drop notifications and deal alerts

### SEA-Specific Features
- **Regional Currency Support**: Display prices in IDR, MYR, THB, SGD, VND, PHP
- **Local Language Support**: English, Bahasa Indonesia, Bahasa Melayu, Thai, Vietnamese, Filipino
- **Local Payment Methods**: Support for popular regional payment options
- **SEA-Focused Sites**: Optimized for Traveloka, AirAsia Go, Tiket.com, and more

### Supported Travel Sites

#### International Platforms with SEA Focus
- **Traveloka** - Indonesia, Malaysia, Thailand, Vietnam, Philippines
- **AirAsia Go** - Malaysia, Singapore, Indonesia, Thailand
- **Booking.com** - Global with strong SEA presence
- **Agoda** - Strong SEA presence
- **Trip.com** - Formerly Ctrip, strong in Asia
- **Skyscanner** - Global with SEA coverage
- **Kayak** - Global with SEA coverage
- **Expedia** - Global with SEA focus

#### Regional Platforms
- **Tiket.com** - Indonesia
- **Pegipegi** - Indonesia
- **Nusatrip** - Indonesia
- **Wego** - Middle East and Asia
- **MakeMyTrip** - India with SEA presence

#### Local Airlines
- **Garuda Indonesia** - Indonesia's flag carrier
- **AirAsia** - Malaysia-based, operates across SEA
- **Thai Airways** - Thailand's flag carrier
- **Singapore Airlines** - Singapore's premium carrier
- **Malaysia Airlines** - Malaysia's flag carrier
- **Vietnam Airlines** - Vietnam's flag carrier

#### Accommodation
- **Airbnb** - Global vacation rentals with SEA inventory

## 📋 Requirements

- **Chrome**: 88+ or Chromium-based browsers (Edge, Brave, Opera)
- **Firefox**: 78+
- **Safari**: 14+ (with some limitations)
- **Storage**: ~10MB for local storage
- **Permissions**: Storage, active tabs, notifications, scripting

## 🚀 Installation

### Method 1: Load Unpacked (Development)

1. **Download or Clone** this repository
   ```bash
   git clone https://github.com/yourusername/travel-planner-extension.git
   cd travel-planner-extension
   ```

2. **Open Extensions Page**
   - **Chrome/Edge**: Go to `chrome://extensions/`
   - **Firefox**: Go to `about:addons`
   - **Brave**: Go to `brave://extensions/`
   - **Opera**: Go to `opera://extensions/`

3. **Enable Developer Mode**
   - Toggle the "Developer mode" switch in the top right corner

4. **Load the Extension**
   - Click "Load unpacked" (Chrome/Edge/Brave) or "Load Temporary Add-on" (Firefox)
   - Select the `travel-planner-extension` folder
   - The extension will now appear in your extensions list

### Method 2: Install from Web Store (Coming Soon)

The extension will be available on:
- Chrome Web Store
- Firefox Add-ons
- Microsoft Edge Add-ons

## 📖 First-Time Setup

1. **Grant Permissions**
   - When prompted, allow the extension to access:
     - Storage (for saving your trips)
     - Active tabs (for detecting travel sites)
     - Notifications (for price alerts)

2. **Configure Your Preferences**
   - Click the extension icon in your browser toolbar
   - Go to **Settings**
   - Set your preferred:
     - Currency (IDR, MYR, THB, SGD, VND, PHP, USD, EUR, GBP)
     - Language
     - Default region
     - Notification preferences
     - Price drop threshold

3. **Start Saving Deals**
   - Visit any supported travel site (e.g., Traveloka, Booking.com)
   - Browse for flights, hotels, or packages
   - Click the extension icon - it will automatically detect the page
   - Click "Save Deal" to add to your dashboard

## 🎯 How to Use

### Saving Travel Deals

1. **Visit a Travel Site**
   - Go to any supported booking website
   - Navigate to a flight, hotel, or package page

2. **Automatic Detection**
   - The extension icon will show a green checkmark when on a supported site
   - Click the extension icon to see detected information

3. **Save the Deal**
   - Click "Save Deal" in the popup
   - The deal will be added to your dashboard
   - Price tracking will be automatically enabled

### Viewing Your Dashboard

1. **Open Dashboard**
   - Click the extension icon
   - Click "Dashboard" in the footer navigation
   - Or use keyboard shortcut: `Ctrl+Shift+D` (Windows/Linux) or `Cmd+Shift+D` (Mac)

2. **Dashboard Features**
   - **Overview**: See stats, calendar view, and upcoming trips
   - **My Trips**: View all saved trips with filtering and sorting
   - **Itinerary**: Build and organize detailed travel plans
   - **Compare Prices**: Compare prices across multiple sites
   - **Alerts**: View and manage price drop notifications
   - **Settings**: Configure extension preferences

### Building an Itinerary

1. **Select a Trip**
   - Go to the Itinerary section
   - Select a saved trip from the dropdown

2. **Add Items**
   - Use quick-add buttons for flights, hotels, activities, transport, or notes
   - Fill in the details (name, date, time, location, price, etc.)
   - Click "Add Item"

3. **Organize with Drag & Drop**
   - Drag items to reorder them
   - Switch between dates using the date tabs
   - See a timeline view of your trip

4. **Export Your Itinerary**
   - Click "Export PDF" to download your itinerary
   - Share with travel companions

### Comparing Prices

1. **Open Compare Page**
   - Go to the Compare Prices section
   - Enter your destination and travel dates

2. **View Results**
   - See prices from multiple booking sites
   - Best price is highlighted
   - Click "View Deal" to visit the booking site

### Managing Price Alerts

1. **Automatic Alerts**
   - Alerts are automatically created when you save a deal
   - You'll be notified when prices drop by your threshold (default: 10%)

2. **Manual Alerts**
   - Go to the Alerts section
   - Click "Create Alert"
   - Set your target price and destination

3. **Managing Alerts**
   - View all active alerts
   - Dismiss alerts you're no longer interested in
   - Adjust your price drop threshold in settings

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+Shift+S` / `Cmd+Shift+S` | Save current page |
| `Ctrl+Shift+D` / `Cmd+Shift+D` | Open Dashboard |

## 🔧 Configuration

### Settings Options

| Setting | Description | Default |
|---------|-------------|---------|
| Currency | Display currency for prices | USD |
| Language | Interface language | English |
| Default Region | Your home region | Indonesia |
| Notifications | Enable browser notifications | Enabled |
| Auto Track | Automatically track prices for saved trips | Enabled |
| Price Drop Threshold | Percentage drop to trigger alert | 10% |
| Check Interval | How often to check prices (hours) | 6 |

### Data Management

#### Export Data
- Go to Settings → Data Management
- Click "Export All Data"
- Save the JSON file to your computer

#### Import Data
- Go to Settings → Data Management
- Click "Import Data"
- Select a previously exported JSON file

#### Clear Data
- Go to Settings → Data Management
- Click "Clear All Data"
- **Warning**: This cannot be undone!

## 🐛 Troubleshooting

### Extension Not Detecting Sites

**Problem**: The extension doesn't recognize travel sites

**Solutions**:
1. Make sure you're on a supported site (check the list above)
2. Refresh the page
3. Check that the extension is enabled in your browser
4. Try reloading the extension:
   - Go to `chrome://extensions/`
   - Click the reload button on the extension card

### Deals Not Saving

**Problem**: Clicking "Save Deal" doesn't work

**Solutions**:
1. Check browser permissions - the extension needs storage access
2. Clear browser cache and reload the page
3. Check browser console for errors (F12 → Console)
4. Try saving a different page

### Notifications Not Working

**Problem**: Not receiving price drop alerts

**Solutions**:
1. Check that notifications are enabled in:
   - Extension settings
   - Browser settings
   - System settings
2. Make sure "Auto Track" is enabled in settings
3. Verify your price drop threshold isn't too low

### Price Comparison Not Working

**Problem**: Compare prices shows no results

**Solutions**:
1. Make sure you have an active internet connection
2. Check that the destination is spelled correctly
3. Try different date combinations
4. Note: This is a simulated feature - real comparison requires API access

## 🔒 Privacy & Security

### Data Storage
- All data is stored locally in your browser using `chrome.storage.local`
- No data is sent to external servers
- Your travel plans remain private to you

### Permissions Explained
- **Storage**: Required to save your trips and settings locally
- **Active Tabs**: Required to detect which site you're visiting
- **Notifications**: Required to send price drop alerts
- **Scripting**: Required to extract data from travel sites

### Data Collection
- We do NOT collect any personal data
- We do NOT track your browsing history
- We do NOT share data with third parties

## 🛠️ Development

### Project Structure
```
travel-planner-extension/
├── manifest.json              # Extension manifest
├── popup.html                 # Popup interface
├── popup.js                   # Popup logic
├── content.js                 # Content script for data extraction
├── background.js              # Background service worker
├── dashboard.html             # Dashboard page
├── dashboard.js               # Dashboard logic
├── itinerary.html             # Itinerary builder page
├── itinerary.js               # Itinerary logic
├── styles.css                 # All styles
├── data/
│   └── supported-travel-sites.json  # Site configuration
├── icons/                     # Extension icons (16, 48, 128px)
└── README.md                  # This file
```

### Building for Production

1. **Minify JavaScript** (optional)
   ```bash
   # Using a tool like terser
   npx terser popup.js -o popup.min.js
   ```

2. **Optimize CSS** (optional)
   ```bash
   # Using a tool like cssnano
   npx cssnano styles.css styles.min.css
   ```

3. **Create Icons**
   - Use the icon templates in the `icons/` folder
   - Required sizes: 16x16, 48x48, 128x128 pixels
   - Formats: PNG (recommended), SVG

### Testing

1. **Manual Testing**
   - Test on each supported travel site
   - Test save, compare, and itinerary features
   - Test across different browsers

2. **Automated Testing** (future)
   ```bash
   npm test
   ```

## 📝 API Integration (Future)

The extension is designed to support API integration with travel booking sites. To enable real-time price comparison:

1. Obtain API keys from supported sites
2. Configure in `background.js`
3. Replace simulated price fetching with actual API calls

## 🤝 Contributing

We welcome contributions! Here's how you can help:

1. **Report Bugs**: Open an issue with details
2. **Suggest Features**: Share your ideas
3. **Add New Sites**: Contribute site detection patterns
4. **Improve Documentation**: Help make this README better
5. **Translate**: Add support for more languages

### Contribution Guidelines
- Follow the existing code style
- Add comments for complex logic
- Test your changes thoroughly
- Update documentation as needed

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Travel booking sites for their platforms
- The open-source community for browser extension tools
- SEA travel community for feedback and suggestions

## 📞 Support

- **Issues**: Report bugs on GitHub Issues
- **Email**: support@travelplanner-extension.com
- **Discord**: Join our community server

## 🗺️ Roadmap

### Version 1.1 (Planned)
- [ ] Real-time API integration for price comparison
- [ ] PDF export for itineraries
- [ ] Mobile app companion
- [ ] Collaborative trip planning

### Version 1.2 (Future)
- [ ] AI-powered travel recommendations
- [ ] Integration with travel insurance providers
- [ ] Expense tracking and budgeting
- [ ] Social sharing features

### Version 2.0 (Long-term)
- [ ] Multi-user accounts
- [ ] Cloud sync across devices
- [ ] Travel blog integration
- [ ] Virtual travel assistant

---

**Made with ❤️ for travelers in Southeast Asia**

Happy travels! ✈️🌴
