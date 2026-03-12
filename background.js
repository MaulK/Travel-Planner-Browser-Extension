/**
 * Travel Planner - Background Service Worker
 * Handles background tasks, price monitoring, and notifications
 */

// ============================================
// Configuration & Constants
// ============================================

const STORAGE_KEYS = {
    TRIPS: 'travel_planner_trips',
    ALERTS: 'travel_planner_alerts',
    SETTINGS: 'travel_planner_settings',
    PRICE_HISTORY: 'travel_planner_price_history'
};

const CHECK_INTERVAL = 6 * 60 * 60 * 1000; // Check every 6 hours
const NOTIFICATION_TYPES = {
    PRICE_DROP: 'price-drop',
    DEAL_EXPIRED: 'deal-expired',
    PRICE_INCREASE: 'price-increase'
};

// ============================================
// State
// ============================================

let checkIntervalId = null;

// ============================================
// Installation & Setup
// ============================================

/**
 * Handle extension installation
 */
chrome.runtime.onInstalled.addListener(async (details) => {
    console.log('Travel Planner installed:', details.reason);

    if (details.reason === 'install') {
        // Initialize default settings
        await initializeDefaultSettings();

        // Create welcome notification
        await showWelcomeNotification();

        // Open onboarding page
        chrome.tabs.create({
            url: chrome.runtime.getURL('dashboard.html#onboarding')
        });
    } else if (details.reason === 'update') {
        // Handle update
        console.log('Extension updated to version:', chrome.runtime.getManifest().version);
    }

    // Setup alarms for price checking
    setupPriceCheckAlarm();
});

/**
 * Initialize default settings
 */
async function initializeDefaultSettings() {
    const defaultSettings = {
        currency: 'USD',
        language: 'en',
        notifications: true,
        autoTrack: true,
        defaultRegion: 'ID',
        checkInterval: 6, // hours
        priceDropThreshold: 10, // percentage
        enableEmailAlerts: false,
        email: ''
    };

    await chrome.storage.local.set({
        [STORAGE_KEYS.SETTINGS]: defaultSettings
    });

    console.log('Default settings initialized');
}

/**
 * Show welcome notification
 */
async function showWelcomeNotification() {
    try {
        await chrome.notifications.create('welcome', {
            type: 'basic',
            iconUrl: 'icons/icon128.png',
            title: 'Welcome to Travel Planner!',
            message: 'Start saving travel deals from your favorite booking sites.',
            priority: 2
        });
    } catch (error) {
        console.error('Error showing welcome notification:', error);
    }
}

// ============================================
// Alarm Management
// ============================================

/**
 * Setup alarm for periodic price checking
 */
function setupPriceCheckAlarm() {
    chrome.alarms.create('priceCheck', {
        periodInMinutes: 360 // 6 hours
    });

    console.log('Price check alarm set up');
}

/**
 * Handle alarm events
 */
chrome.alarms.onAlarm.addListener(async (alarm) => {
    console.log('Alarm triggered:', alarm.name);

    if (alarm.name === 'priceCheck') {
        await checkPriceUpdates();
    }
});

// ============================================
// Price Monitoring
// ============================================

/**
 * Check for price updates on all tracked trips
 */
async function checkPriceUpdates() {
    try {
        const result = await chrome.storage.local.get([
            STORAGE_KEYS.TRIPS,
            STORAGE_KEYS.ALERTS,
            STORAGE_KEYS.SETTINGS
        ]);

        const trips = result[STORAGE_KEYS.TRIPS] || [];
        const alerts = result[STORAGE_KEYS.ALERTS] || [];
        const settings = result[STORAGE_KEYS.SETTINGS] || {};

        if (trips.length === 0) {
            console.log('No trips to check');
            return;
        }

        console.log(`Checking prices for ${trips.length} trips`);

        for (const trip of trips) {
            await checkTripPrice(trip, settings, alerts);
        }

        // Save updated alerts
        await chrome.storage.local.set({ [STORAGE_KEYS.ALERTS]: alerts });

        console.log('Price check completed');
    } catch (error) {
        console.error('Error checking price updates:', error);
    }
}

/**
 * Check price for a specific trip
 */
async function checkTripPrice(trip, settings, alerts) {
    try {
        // In a real implementation, this would make API calls to booking sites
        // For now, we'll simulate price changes

        const currentPrice = await fetchCurrentPrice(trip);

        if (!currentPrice) {
            return; // Couldn't fetch price
        }

        const priceChange = ((currentPrice - trip.totalCost) / trip.totalCost) * 100;
        const threshold = settings.priceDropThreshold || 10;

        // Check for price drop
        if (priceChange < -threshold) {
            await handlePriceDrop(trip, currentPrice, priceChange, alerts, settings);
        }
        // Check for price increase
        else if (priceChange > threshold) {
            await handlePriceIncrease(trip, currentPrice, priceChange, alerts, settings);
        }

        // Update price history
        await updatePriceHistory(trip, currentPrice);

    } catch (error) {
        console.error(`Error checking price for trip ${trip.id}:`, error);
    }
}

/**
 * Fetch current price for a trip
 * In production, this would use actual APIs
 */
async function fetchCurrentPrice(trip) {
    // Simulate price checking - in production, this would:
    // 1. Make API calls to booking sites
    // 2. Use web scraping for sites without APIs
    // 3. Cache results to avoid rate limiting

    // Simulate small random price changes
    const variation = (Math.random() - 0.5) * 0.1; // ±5% variation
    const simulatedPrice = trip.totalCost * (1 + variation);

    return Math.round(simulatedPrice * 100) / 100;
}

/**
 * Handle price drop
 */
async function handlePriceDrop(trip, newPrice, priceChange, alerts, settings) {
    const alert = {
        id: 'alert_' + Date.now() + '_' + trip.id,
        tripId: trip.id,
        destination: trip.destination,
        type: NOTIFICATION_TYPES.PRICE_DROP,
        message: `Price dropped ${Math.abs(priceChange).toFixed(1)}% for ${trip.destination}!`,
        previousPrice: trip.totalCost,
        currentPrice: newPrice,
        currency: trip.currency,
        active: true,
        createdAt: new Date().toISOString()
    };

    alerts.push(alert);

    // Send notification if enabled
    if (settings.notifications) {
        await sendPriceDropNotification(trip, newPrice, priceChange);
    }

    console.log(`Price drop alert created for ${trip.destination}`);
}

/**
 * Handle price increase
 */
async function handlePriceIncrease(trip, newPrice, priceChange, alerts, settings) {
    const alert = {
        id: 'alert_' + Date.now() + '_' + trip.id,
        tripId: trip.id,
        destination: trip.destination,
        type: NOTIFICATION_TYPES.PRICE_INCREASE,
        message: `Price increased ${priceChange.toFixed(1)}% for ${trip.destination}`,
        previousPrice: trip.totalCost,
        currentPrice: newPrice,
        currency: trip.currency,
        active: true,
        createdAt: new Date().toISOString()
    };

    alerts.push(alert);

    console.log(`Price increase alert created for ${trip.destination}`);
}

/**
 * Update price history for a trip
 */
async function updatePriceHistory(trip, newPrice) {
    const result = await chrome.storage.local.get([STORAGE_KEYS.PRICE_HISTORY]);
    const priceHistory = result[STORAGE_KEYS.PRICE_HISTORY] || {};

    const tripHistory = priceHistory[trip.id] || [];
    tripHistory.push({
        date: new Date().toISOString(),
        price: newPrice,
        currency: trip.currency
    });

    // Keep only last 30 entries
    if (tripHistory.length > 30) {
        tripHistory.shift();
    }

    priceHistory[trip.id] = tripHistory;

    await chrome.storage.local.set({ [STORAGE_KEYS.PRICE_HISTORY]: priceHistory });
}

/**
 * Send price drop notification
 */
async function sendPriceDropNotification(trip, newPrice, priceChange) {
    const currencySymbols = {
        IDR: 'Rp',
        MYR: 'RM',
        THB: '฿',
        SGD: 'S$',
        USD: '$',
        EUR: '€',
        GBP: '£',
        VND: '₫',
        PHP: '₱'
    };

    const symbol = currencySymbols[trip.currency] || '$';

    try {
        await chrome.notifications.create('price-drop-' + trip.id, {
            type: 'basic',
            iconUrl: 'icons/icon128.png',
            title: '🎉 Price Drop Alert!',
            message: `${trip.destination}: ${symbol}${trip.totalCost} → ${symbol}${newPrice} (${Math.abs(priceChange).toFixed(1)}% off)`,
            priority: 2,
            buttons: [
                { title: 'View Deal' },
                { title: 'Dismiss' }
            ]
        });
    } catch (error) {
        console.error('Error sending notification:', error);
    }
}

// ============================================
// Notification Handling
// ============================================

/**
 * Handle notification button clicks
 */
chrome.notifications.onButtonClicked.addListener(async (notificationId, buttonIndex) => {
    if (notificationId.startsWith('price-drop-')) {
        const tripId = notificationId.replace('price-drop-', '');

        if (buttonIndex === 0) {
            // View Deal - open dashboard
            chrome.tabs.create({
                url: chrome.runtime.getURL(`dashboard.html#trip-${tripId}`)
            });
        }

        // Clear the notification
        chrome.notifications.clear(notificationId);
    }
});

/**
 * Handle notification clicks
 */
chrome.notifications.onClicked.addListener(async (notificationId) => {
    if (notificationId.startsWith('price-drop-')) {
        const tripId = notificationId.replace('price-drop-', '');
        chrome.tabs.create({
            url: chrome.runtime.getURL(`dashboard.html#trip-${tripId}`)
        });
        chrome.notifications.clear(notificationId);
    } else if (notificationId === 'welcome') {
        chrome.tabs.create({
            url: chrome.runtime.getURL('dashboard.html')
        });
        chrome.notifications.clear(notificationId);
    }
});

// ============================================
// Context Menu
// ============================================

/**
 * Create context menu items
 */
chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
        id: 'save-travel-deal',
        title: 'Save Travel Deal',
        contexts: ['page', 'selection'],
        documentUrlPatterns: [
            'https://*.traveloka.com/*',
            'https://*.airasia.com/*',
            'https://*.booking.com/*',
            'https://*.agoda.com/*',
            'https://*.trip.com/*',
            'https://*.skyscanner.com/*',
            'https://*.skyscanner.net/*',
            'https://*.kayak.com/*',
            'https://*.tiket.com/*',
            'https://*.wego.com/*',
            'https://*.makemytrip.com/*',
            'https://*.expedia.com/*'
        ]
    });

    chrome.contextMenus.create({
        id: 'compare-prices',
        title: 'Compare Prices',
        contexts: ['selection'],
        documentUrlPatterns: [
            'https://*.traveloka.com/*',
            'https://*.airasia.com/*',
            'https://*.booking.com/*',
            'https://*.agoda.com/*',
            'https://*.trip.com/*',
            'https://*.skyscanner.com/*',
            'https://*.skyscanner.net/*',
            'https://*.kayak.com/*',
            'https://*.tiket.com/*',
            'https://*.wego.com/*',
            'https://*.makemytrip.com/*',
            'https://*.expedia.com/*'
        ]
    });
});

/**
 * Handle context menu clicks
 */
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
    if (info.menuItemId === 'save-travel-deal') {
        // Open popup to save deal
        chrome.action.openPopup();
    } else if (info.menuItemId === 'compare-prices') {
        // Store selection for comparison
        await chrome.storage.local.set({
            'travel_planner_comparison_selection': info.selectionText
        });
        chrome.tabs.create({
            url: chrome.runtime.getURL('dashboard.html#compare')
        });
    }
});

// ============================================
// Keyboard Shortcuts
// ============================================

/**
 * Handle keyboard shortcut commands
 */
chrome.commands.onCommand.addListener(async (command) => {
    switch (command) {
        case 'save-current-page':
            // Open popup to save current page
            chrome.action.openPopup();
            break;

        case 'open-dashboard':
            // Open dashboard in new tab
            chrome.tabs.create({
                url: chrome.runtime.getURL('dashboard.html')
            });
            break;
    }
});

// ============================================
// Tab Management
// ============================================

/**
 * Handle tab updates
 */
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
    // Only process when page is fully loaded
    if (changeInfo.status === 'complete' && tab.url) {
        // Check if it's a supported travel site
        const isTravelSite = await checkIfTravelSite(tab.url);

        if (isTravelSite) {
            // Set badge to indicate extension is active
            chrome.action.setBadgeText({
                tabId: tabId,
                text: '✓'
            });
            chrome.action.setBadgeBackgroundColor({
                tabId: tabId,
                color: '#4CAF50'
            });
        } else {
            // Clear badge
            chrome.action.setBadgeText({
                tabId: tabId,
                text: ''
            });
        }
    }
});

/**
 * Check if URL is a supported travel site
 */
async function checkIfTravelSite(url) {
    const travelDomains = [
        'traveloka.com',
        'airasia.com',
        'booking.com',
        'agoda.com',
        'trip.com',
        'skyscanner.com',
        'skyscanner.net',
        'kayak.com',
        'tiket.com',
        'wego.com',
        'makemytrip.com',
        'expedia.com',
        'garuda-indonesia.com',
        'thaiairways.com',
        'singaporeair.com',
        'malaysiaairlines.com',
        'vietnamairlines.com',
        'pegipegi.com',
        'airbnb.com',
        'nusatrip.com'
    ];

    const hostname = new URL(url).hostname.replace('www.', '');

    return travelDomains.some(domain => hostname.includes(domain));
}

// ============================================
// Message Handling
// ============================================

/**
 * Handle messages from content scripts and popup
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log('Background received message:', message);

    switch (message.action) {
        case 'checkPrices':
            checkPriceUpdates().then(() => {
                sendResponse({ success: true });
            });
            return true; // Async response

        case 'getPriceHistory':
            getPriceHistory(message.tripId).then(history => {
                sendResponse({ history });
            });
            return true;

        case 'createAlert':
            createAlert(message.alert).then(() => {
                sendResponse({ success: true });
            });
            return true;

        case 'dismissAlert':
            dismissAlert(message.alertId).then(() => {
                sendResponse({ success: true });
            });
            return true;

        default:
            sendResponse({ error: 'Unknown action' });
    }
});

/**
 * Get price history for a trip
 */
async function getPriceHistory(tripId) {
    const result = await chrome.storage.local.get([STORAGE_KEYS.PRICE_HISTORY]);
    const priceHistory = result[STORAGE_KEYS.PRICE_HISTORY] || {};
    return priceHistory[tripId] || [];
}

/**
 * Create a new alert
 */
async function createAlert(alert) {
    const result = await chrome.storage.local.get([STORAGE_KEYS.ALERTS]);
    const alerts = result[STORAGE_KEYS.ALERTS] || [];

    alert.id = 'alert_' + Date.now();
    alert.createdAt = new Date().toISOString();
    alert.active = true;

    alerts.push(alert);

    await chrome.storage.local.set({ [STORAGE_KEYS.ALERTS]: alerts });
}

/**
 * Dismiss an alert
 */
async function dismissAlert(alertId) {
    const result = await chrome.storage.local.get([STORAGE_KEYS.ALERTS]);
    const alerts = result[STORAGE_KEYS.ALERTS] || [];

    const alertIndex = alerts.findIndex(a => a.id === alertId);
    if (alertIndex > -1) {
        alerts[alertIndex].active = false;
        await chrome.storage.local.set({ [STORAGE_KEYS.ALERTS]: alerts });
    }
}

// ============================================
// Startup
// ============================================

console.log('Travel Planner background service worker started');
