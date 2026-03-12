/**
 * Travel Planner - Popup Script
 * Handles popup UI interactions, data display, and user actions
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

const CURRENCY_SYMBOLS = {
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

const CURRENCY_RATES = {
    IDR: 15000,
    MYR: 4.5,
    THB: 35,
    SGD: 1.35,
    USD: 1,
    EUR: 0.92,
    GBP: 0.79,
    VND: 25000,
    PHP: 56
};

// ============================================
// State Management
// ============================================

let currentTab = null;
let currentSite = null;
let extractedData = null;
let trips = [];
let alerts = [];
let settings = {
    currency: 'USD',
    language: 'en',
    notifications: true,
    autoTrack: true,
    defaultRegion: 'ID'
};

// ============================================
// DOM Elements
// ============================================

const elements = {
    // Status section
    statusIcon: document.getElementById('status-icon'),
    statusTitle: document.getElementById('status-title'),
    statusDescription: document.getElementById('status-description'),

    // Action buttons
    btnSave: document.getElementById('btn-save'),
    btnCompare: document.getElementById('btn-compare'),
    btnViewAll: document.getElementById('btn-view-all'),

    // Trip summary
    tripSummary: document.getElementById('trip-summary'),
    tripCount: document.getElementById('trip-count'),
    currentTripCard: document.getElementById('current-trip-card'),
    tripDestination: document.getElementById('trip-destination'),
    tripDates: document.getElementById('trip-dates'),
    tripPrice: document.getElementById('trip-price'),

    // Recent deals
    dealsList: document.getElementById('deals-list'),

    // Price alerts
    priceAlerts: document.getElementById('price-alerts'),
    alertCount: document.getElementById('alert-count'),
    alertsList: document.getElementById('alerts-list'),

    // Navigation
    navDashboard: document.getElementById('nav-dashboard'),
    navItinerary: document.getElementById('nav-itinerary'),
    navSettings: document.getElementById('nav-settings'),

    // Loading and toast
    loadingOverlay: document.getElementById('loading-overlay'),
    toastContainer: document.getElementById('toast-container')
};

// ============================================
// Initialization
// ============================================

/**
 * Initialize the popup when opened
 */
async function init() {
    try {
        showLoading(true);

        // Load saved data
        await loadData();

        // Get current tab info
        await getCurrentTab();

        // Detect current site
        await detectSite();

        // Update UI
        updateStatusUI();
        updateDealsList();
        updateAlertsList();
        updateTripSummary();

        // Setup event listeners
        setupEventListeners();

        showLoading(false);
    } catch (error) {
        console.error('Initialization error:', error);
        showToast('Failed to initialize. Please try again.', 'error');
        showLoading(false);
    }
}

/**
 * Load data from storage
 */
async function loadData() {
    try {
        const result = await chrome.storage.local.get([
            STORAGE_KEYS.TRIPS,
            STORAGE_KEYS.ALERTS,
            STORAGE_KEYS.SETTINGS
        ]);

        trips = result[STORAGE_KEYS.TRIPS] || [];
        alerts = result[STORAGE_KEYS.ALERTS] || [];
        settings = result[STORAGE_KEYS.SETTINGS] || settings;

        console.log('Loaded data:', { trips: trips.length, alerts: alerts.length });
    } catch (error) {
        console.error('Error loading data:', error);
    }
}

/**
 * Get current active tab
 */
async function getCurrentTab() {
    try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        currentTab = tab;
        console.log('Current tab:', tab?.url);
    } catch (error) {
        console.error('Error getting current tab:', error);
    }
}

/**
 * Detect if current page is a supported travel site
 */
async function detectSite() {
    if (!currentTab?.url) {
        currentSite = null;
        return;
    }

    try {
        // Send message to content script to extract data
        const response = await chrome.tabs.sendMessage(currentTab.id, {
            action: 'detectSite',
            url: currentTab.url
        }).catch(() => null);

        if (response?.detected) {
            currentSite = response.site;
            extractedData = response.data;
        } else {
            currentSite = null;
            extractedData = null;
        }

        console.log('Site detection result:', currentSite);
    } catch (error) {
        console.error('Error detecting site:', error);
        currentSite = null;
    }
}

// ============================================
// UI Updates
// ============================================

/**
 * Update status UI based on site detection
 */
function updateStatusUI() {
    if (currentSite) {
        elements.statusIcon.classList.add('success');
        elements.statusIcon.classList.remove('neutral', 'error');
        elements.statusTitle.textContent = 'Travel Site Detected';
        elements.statusDescription.textContent = currentSite.name;
        elements.btnSave.disabled = false;
        elements.btnCompare.disabled = false;
    } else {
        elements.statusIcon.classList.add('neutral');
        elements.statusIcon.classList.remove('success', 'error');
        elements.statusTitle.textContent = 'Not a Travel Site';
        elements.statusDescription.textContent = 'Visit a supported travel booking site';
        elements.btnSave.disabled = true;
        elements.btnCompare.disabled = true;
    }
}

/**
 * Update the deals list in popup
 */
function updateDealsList() {
    const recentTrips = trips.slice(0, 3);

    if (recentTrips.length === 0) {
        elements.dealsList.innerHTML = `
      <div class="empty-state">
        <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
          <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
          <line x1="12" y1="22.08" x2="12" y2="12"/>
        </svg>
        <p>No deals saved yet</p>
        <p class="empty-hint">Browse travel sites and save deals</p>
      </div>
    `;
        return;
    }

    elements.dealsList.innerHTML = recentTrips.map(trip => `
    <div class="deal-card" data-id="${trip.id}">
      <div class="deal-header">
        <span class="deal-destination">${trip.destination}</span>
        <span class="deal-price">${formatPrice(trip.totalCost, trip.currency || 'USD')}</span>
      </div>
      <div class="deal-footer">
        <span class="deal-dates">${formatDateRange(trip.dates.departure, trip.dates.return)}</span>
        <button class="deal-action" data-action="view" data-id="${trip.id}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
        </button>
      </div>
    </div>
  `).join('');
}

/**
 * Update price alerts list
 */
function updateAlertsList() {
    const activeAlerts = alerts.filter(a => a.active);

    if (activeAlerts.length === 0) {
        elements.priceAlerts.classList.add('hidden');
        return;
    }

    elements.priceAlerts.classList.remove('hidden');
    elements.alertCount.textContent = activeAlerts.length;

    elements.alertsList.innerHTML = activeAlerts.slice(0, 2).map(alert => `
    <div class="alert-card ${alert.type}">
      <div class="alert-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
          <line x1="12" y1="9" x2="12" y2="13"/>
          <line x1="12" y1="17" x2="12.01" y2="17"/>
        </svg>
      </div>
      <div class="alert-content">
        <p class="alert-message">${alert.message}</p>
        <p class="alert-destination">${alert.destination}</p>
      </div>
      <button class="alert-dismiss" data-id="${alert.id}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="18" y1="6" x2="6" y2="18"/>
          <line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
    </div>
  `).join('');
}

/**
 * Update trip summary section
 */
function updateTripSummary() {
    elements.tripCount.textContent = trips.length;

    if (trips.length > 0) {
        const latestTrip = trips[0];
        elements.tripSummary.classList.remove('hidden');
        elements.tripDestination.textContent = latestTrip.destination;
        elements.tripDates.textContent = formatDateRange(
            latestTrip.dates.departure,
            latestTrip.dates.return
        );
        elements.tripPrice.textContent = formatPrice(
            latestTrip.totalCost,
            latestTrip.currency || 'USD'
        );
    } else {
        elements.tripSummary.classList.add('hidden');
    }
}

// ============================================
// Event Handlers
// ============================================

/**
 * Setup all event listeners
 */
function setupEventListeners() {
    // Save button
    elements.btnSave.addEventListener('click', handleSaveDeal);

    // Compare button
    elements.btnCompare.addEventListener('click', handleComparePrices);

    // View all button
    elements.btnViewAll.addEventListener('click', () => openDashboard());

    // Navigation
    elements.navDashboard.addEventListener('click', () => openDashboard());
    elements.navItinerary.addEventListener('click', () => openItinerary());
    elements.navSettings.addEventListener('click', () => openSettings());

    // Deal actions
    elements.dealsList.addEventListener('click', handleDealAction);

    // Alert dismiss
    elements.alertsList.addEventListener('click', handleAlertDismiss);
}

/**
 * Handle save deal button click
 */
async function handleSaveDeal() {
    if (!extractedData) {
        showToast('No data to save. Please refresh the page.', 'error');
        return;
    }

    showLoading(true);

    try {
        // Create new trip object
        const newTrip = {
            id: generateId(),
            title: extractedData.title || 'Untitled Trip',
            destination: extractedData.destination || 'Unknown',
            dates: {
                departure: extractedData.departureDate || new Date().toISOString().split('T')[0],
                return: extractedData.returnDate || new Date().toISOString().split('T')[0]
            },
            flights: extractedData.flights || [],
            hotels: extractedData.hotels || [],
            activities: extractedData.activities || [],
            totalCost: extractedData.totalCost || 0,
            currency: extractedData.currency || 'USD',
            localTotalCost: convertCurrency(
                extractedData.totalCost || 0,
                extractedData.currency || 'USD',
                settings.currency
            ),
            savedDate: new Date().toISOString().split('T')[0],
            priceHistory: [{
                date: new Date().toISOString().split('T')[0],
                totalCost: extractedData.totalCost || 0,
                localTotalCost: convertCurrency(
                    extractedData.totalCost || 0,
                    extractedData.currency || 'USD',
                    settings.currency
                )
            }],
            source: currentSite?.name || 'Unknown',
            notes: extractedData.notes || ''
        };

        // Add to trips array
        trips.unshift(newTrip);

        // Save to storage
        await chrome.storage.local.set({ [STORAGE_KEYS.TRIPS]: trips });

        // Update UI
        updateDealsList();
        updateTripSummary();

        showToast('Deal saved successfully!', 'success');

        // Create price alert if enabled
        if (settings.autoTrack) {
            await createPriceAlert(newTrip);
        }
    } catch (error) {
        console.error('Error saving deal:', error);
        showToast('Failed to save deal. Please try again.', 'error');
    }

    showLoading(false);
}

/**
 * Handle compare prices button click
 */
async function handleComparePrices() {
    if (!extractedData?.destination) {
        showToast('No destination data available.', 'error');
        return;
    }

    showLoading(true);

    try {
        // Store comparison data
        await chrome.storage.local.set({
            'travel_planner_comparison': {
                destination: extractedData.destination,
                departureDate: extractedData.departureDate,
                returnDate: extractedData.returnDate,
                currentPrice: extractedData.totalCost,
                currency: extractedData.currency
            }
        });

        // Open comparison page
        const comparisonUrl = chrome.runtime.getURL('dashboard.html#compare');
        await chrome.tabs.create({ url: comparisonUrl });

        showToast('Opening price comparison...', 'success');
    } catch (error) {
        console.error('Error comparing prices:', error);
        showToast('Failed to compare prices.', 'error');
    }

    showLoading(false);
}

/**
 * Handle deal card actions
 */
function handleDealAction(e) {
    const action = e.target.closest('.deal-action')?.dataset.action;
    const tripId = e.target.closest('.deal-card')?.dataset.id;

    if (action === 'view' && tripId) {
        openDashboard(tripId);
    }
}

/**
 * Handle alert dismiss
 */
async function handleAlertDismiss(e) {
    const alertId = e.target.closest('.alert-dismiss')?.dataset.id;

    if (alertId) {
        const alertIndex = alerts.findIndex(a => a.id === alertId);
        if (alertIndex > -1) {
            alerts[alertIndex].active = false;
            await chrome.storage.local.set({ [STORAGE_KEYS.ALERTS]: alerts });
            updateAlertsList();
            showToast('Alert dismissed', 'success');
        }
    }
}

// ============================================
// Navigation Functions
// ============================================

/**
 * Open dashboard page
 */
function openDashboard(tripId = null) {
    const url = tripId
        ? `dashboard.html#trip-${tripId}`
        : 'dashboard.html';
    chrome.tabs.create({ url: chrome.runtime.getURL(url) });
}

/**
 * Open itinerary page
 */
function openItinerary() {
    chrome.tabs.create({ url: chrome.runtime.getURL('itinerary.html') });
}

/**
 * Open settings page
 */
function openSettings() {
    chrome.tabs.create({ url: chrome.runtime.getURL('dashboard.html#settings') });
}

// ============================================
// Utility Functions
// ============================================

/**
 * Generate unique ID
 */
function generateId() {
    return 'trip_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

/**
 * Format price with currency symbol
 */
function formatPrice(amount, currency = 'USD') {
    const symbol = CURRENCY_SYMBOLS[currency] || '$';
    const formatted = amount.toLocaleString(undefined, {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    });
    return `${symbol}${formatted}`;
}

/**
 * Format date range
 */
function formatDateRange(start, end) {
    const startDate = new Date(start);
    const endDate = new Date(end);

    const options = { month: 'short', day: 'numeric' };
    const startStr = startDate.toLocaleDateString(undefined, options);

    if (startDate.getMonth() === endDate.getMonth() && startDate.getFullYear() === endDate.getFullYear()) {
        return `${startStr} - ${endDate.getDate()}`;
    }

    const endStr = endDate.toLocaleDateString(undefined, options);
    return `${startStr} - ${endStr}`;
}

/**
 * Convert currency
 */
function convertCurrency(amount, fromCurrency, toCurrency) {
    const fromRate = CURRENCY_RATES[fromCurrency] || 1;
    const toRate = CURRENCY_RATES[toCurrency] || 1;
    return (amount / fromRate) * toRate;
}

/**
 * Create price alert for trip
 */
async function createPriceAlert(trip) {
    const alert = {
        id: 'alert_' + Date.now(),
        tripId: trip.id,
        destination: trip.destination,
        targetPrice: trip.totalCost * 0.9, // Alert if price drops 10%
        currentPrice: trip.totalCost,
        currency: trip.currency,
        type: 'price-drop',
        message: `Price drop alert for ${trip.destination}`,
        active: true,
        createdAt: new Date().toISOString()
    };

    alerts.push(alert);
    await chrome.storage.local.set({ [STORAGE_KEYS.ALERTS]: alerts });
}

/**
 * Show loading overlay
 */
function showLoading(show) {
    if (show) {
        elements.loadingOverlay.classList.remove('hidden');
    } else {
        elements.loadingOverlay.classList.add('hidden');
    }
}

/**
 * Show toast notification
 */
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
    <span class="toast-message">${message}</span>
    <button class="toast-close">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="18" y1="6" x2="6" y2="18"/>
        <line x1="6" y1="6" x2="18" y2="18"/>
      </svg>
    </button>
  `;

    elements.toastContainer.appendChild(toast);

    // Auto remove after 3 seconds
    setTimeout(() => {
        toast.classList.add('removing');
        setTimeout(() => toast.remove(), 300);
    }, 3000);

    // Close button handler
    toast.querySelector('.toast-close').addEventListener('click', () => {
        toast.classList.add('removing');
        setTimeout(() => toast.remove(), 300);
    });
}

// ============================================
// Initialize on DOM ready
// ============================================

document.addEventListener('DOMContentLoaded', init);
