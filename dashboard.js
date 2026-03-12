/**
 * Travel Planner - Dashboard Script
 * Handles dashboard UI, calendar, trip management, and settings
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

const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// ============================================
// State Management
// ============================================

let state = {
    trips: [],
    alerts: [],
    settings: {
        currency: 'USD',
        language: 'en',
        notifications: true,
        autoTrack: true,
        defaultRegion: 'ID',
        priceDropThreshold: 10,
        checkInterval: 6
    },
    currentView: 'overview',
    currentMonth: new Date().getMonth(),
    currentYear: new Date().getFullYear(),
    selectedTrip: null,
    currentFilter: 'all',
    currentSort: 'date-desc'
};

// ============================================
// DOM Elements
// ============================================

const elements = {
    // Navigation
    navItems: document.querySelectorAll('.nav-item'),

    // Views
    views: document.querySelectorAll('.view'),

    // Header
    pageTitle: document.getElementById('page-title'),
    pageSubtitle: document.getElementById('page-subtitle'),
    searchInput: document.getElementById('search-input'),
    currencySelect: document.getElementById('currency-select'),

    // Stats
    statTrips: document.getElementById('stat-trips'),
    statSaved: document.getElementById('stat-saved'),
    statAlerts: document.getElementById('stat-alerts'),
    statDestinations: document.getElementById('stat-destinations'),

    // Calendar
    calendarBody: document.getElementById('calendar-body'),
    calMonthYear: document.getElementById('cal-month-year'),
    calPrev: document.getElementById('cal-prev'),
    calNext: document.getElementById('cal-next'),

    // Upcoming trips
    upcomingTrips: document.getElementById('upcoming-trips'),
    viewAllTrips: document.getElementById('view-all-trips'),

    // Trips list
    tripsList: document.getElementById('trips-list'),
    filterTabs: document.querySelectorAll('.filter-tab'),
    sortSelect: document.getElementById('sort-select'),

    // Itinerary
    itineraryTripSelect: document.getElementById('itinerary-trip-select'),
    itineraryContent: document.getElementById('itinerary-content'),
    addItineraryItem: document.getElementById('add-itinerary-item'),

    // Compare
    compareDestination: document.getElementById('compare-destination'),
    compareDeparture: document.getElementById('compare-departure'),
    compareReturn: document.getElementById('compare-return'),
    compareSearchBtn: document.getElementById('compare-search-btn'),
    compareResults: document.getElementById('compare-results'),

    // Alerts
    alertsList: document.getElementById('alerts-list'),
    alertsBadge: document.getElementById('alerts-badge'),
    createAlertBtn: document.getElementById('create-alert-btn'),

    // Settings
    settingsCurrency: document.getElementById('settings-currency'),
    settingsLanguage: document.getElementById('settings-language'),
    settingsRegion: document.getElementById('settings-region'),
    settingsNotifications: document.getElementById('settings-notifications'),
    settingsAutoTrack: document.getElementById('settings-autotrack'),
    settingsThreshold: document.getElementById('settings-threshold'),
    settingsInterval: document.getElementById('settings-interval'),
    exportData: document.getElementById('export-data'),
    importData: document.getElementById('import-data'),
    clearData: document.getElementById('clear-data'),

    // Quick actions
    quickAddBtn: document.getElementById('quick-add-btn'),
    exportBtn: document.getElementById('export-btn'),
    importBtn: document.getElementById('import-btn'),

    // Modals
    tripModal: document.getElementById('trip-modal'),
    modalOverlay: document.getElementById('modal-overlay'),
    modalClose: document.getElementById('modal-close'),
    modalCloseBtn: document.getElementById('modal-close-btn'),
    modalTripTitle: document.getElementById('modal-trip-title'),
    modalBody: document.getElementById('modal-body'),
    modalEdit: document.getElementById('modal-edit'),
    modalDelete: document.getElementById('modal-delete'),

    addTripModal: document.getElementById('add-trip-modal'),
    addModalOverlay: document.getElementById('add-modal-overlay'),
    addModalClose: document.getElementById('add-modal-close'),
    addTripForm: document.getElementById('add-trip-form'),
    addTripCancel: document.getElementById('add-trip-cancel'),
    addTripSave: document.getElementById('add-trip-save'),

    // Toast
    toastContainer: document.getElementById('toast-container')
};

// ============================================
// Initialization
// ============================================

/**
 * Initialize dashboard
 */
async function init() {
    try {
        // Load data from storage
        await loadData();

        // Parse URL hash for initial view
        parseHash();

        // Setup event listeners
        setupEventListeners();

        // Update UI
        updateStats();
        renderCalendar();
        updateUpcomingTrips();
        updateTripsList();
        updateAlertsList();
        updateSettingsUI();

        console.log('Dashboard initialized');
    } catch (error) {
        console.error('Initialization error:', error);
        showToast('Failed to initialize dashboard', 'error');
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

        state.trips = result[STORAGE_KEYS.TRIPS] || [];
        state.alerts = result[STORAGE_KEYS.ALERTS] || [];
        state.settings = { ...state.settings, ...(result[STORAGE_KEYS.SETTINGS] || {}) };

        console.log('Loaded data:', { trips: state.trips.length, alerts: state.alerts.length });
    } catch (error) {
        console.error('Error loading data:', error);
    }
}

/**
 * Parse URL hash for navigation
 */
function parseHash() {
    const hash = window.location.hash;

    if (hash.startsWith('#trip-')) {
        const tripId = hash.replace('#trip-', '');
        showTripDetails(tripId);
    } else if (hash === '#compare') {
        switchView('compare');
        loadComparisonData();
    } else if (hash === '#settings') {
        switchView('settings');
    } else if (hash === '#onboarding') {
        switchView('settings');
        showToast('Welcome! Configure your settings to get started.', 'info');
    }
}

// ============================================
// Event Listeners
// ============================================

/**
 * Setup all event listeners
 */
function setupEventListeners() {
    // Navigation
    elements.navItems.forEach(item => {
        item.addEventListener('click', () => {
            const view = item.dataset.view;
            switchView(view);
        });
    });

    // Calendar navigation
    elements.calPrev.addEventListener('click', () => navigateCalendar(-1));
    elements.calNext.addEventListener('click', () => navigateCalendar(1));

    // Search
    elements.searchInput.addEventListener('input', debounce(handleSearch, 300));

    // Currency change
    elements.currencySelect.addEventListener('change', handleCurrencyChange);

    // View all trips
    elements.viewAllTrips.addEventListener('click', () => switchView('trips'));

    // Filter tabs
    elements.filterTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            elements.filterTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            state.currentFilter = tab.dataset.filter;
            updateTripsList();
        });
    });

    // Sort
    elements.sortSelect.addEventListener('change', (e) => {
        state.currentSort = e.target.value;
        updateTripsList();
    });

    // Itinerary
    elements.itineraryTripSelect.addEventListener('change', handleItineraryTripChange);
    elements.addItineraryItem.addEventListener('click', handleAddItineraryItem);

    // Compare
    elements.compareSearchBtn.addEventListener('click', handleCompareSearch);

    // Alerts
    elements.createAlertBtn.addEventListener('click', handleCreateAlert);

    // Settings
    elements.settingsCurrency.addEventListener('change', handleSettingChange);
    elements.settingsLanguage.addEventListener('change', handleSettingChange);
    elements.settingsRegion.addEventListener('change', handleSettingChange);
    elements.settingsNotifications.addEventListener('change', handleSettingChange);
    elements.settingsAutoTrack.addEventListener('change', handleSettingChange);
    elements.settingsThreshold.addEventListener('change', handleSettingChange);
    elements.settingsInterval.addEventListener('change', handleSettingChange);
    elements.exportData.addEventListener('click', handleExportData);
    elements.importData.addEventListener('click', handleImportData);
    elements.clearData.addEventListener('click', handleClearData);

    // Quick actions
    elements.quickAddBtn.addEventListener('click', () => openAddTripModal());
    elements.exportBtn.addEventListener('click', handleExportData);
    elements.importBtn.addEventListener('click', handleImportData);

    // Modal
    elements.modalOverlay.addEventListener('click', closeTripModal);
    elements.modalClose.addEventListener('click', closeTripModal);
    elements.modalCloseBtn.addEventListener('click', closeTripModal);
    elements.modalEdit.addEventListener('click', handleEditTrip);
    elements.modalDelete.addEventListener('click', handleDeleteTrip);

    // Add trip modal
    elements.addModalOverlay.addEventListener('click', closeAddTripModal);
    elements.addModalClose.addEventListener('click', closeAddTripModal);
    elements.addTripCancel.addEventListener('click', closeAddTripModal);
    elements.addTripSave.addEventListener('click', handleSaveNewTrip);

    // Hash change
    window.addEventListener('hashchange', parseHash);
}

// ============================================
// View Management
// ============================================

/**
 * Switch to a different view
 */
function switchView(viewName) {
    state.currentView = viewName;

    // Update navigation
    elements.navItems.forEach(item => {
        item.classList.toggle('active', item.dataset.view === viewName);
    });

    // Update views
    elements.views.forEach(view => {
        view.classList.toggle('active', view.id === `view-${viewName}`);
    });

    // Update page title
    const titles = {
        overview: 'Overview',
        trips: 'My Trips',
        itinerary: 'Itinerary',
        compare: 'Compare Prices',
        alerts: 'Price Alerts',
        settings: 'Settings'
    };

    elements.pageTitle.textContent = titles[viewName] || 'Dashboard';

    // Update URL hash
    history.replaceState(null, '', `#${viewName}`);

    // View-specific updates
    if (viewName === 'itinerary') {
        updateItineraryTripSelect();
    } else if (viewName === 'alerts') {
        updateAlertsList();
    }
}

// ============================================
// Stats & Overview
// ============================================

/**
 * Update statistics
 */
function updateStats() {
    // Total trips
    elements.statTrips.textContent = state.trips.length;

    // Total saved
    const totalSaved = state.trips.reduce((sum, trip) => sum + (trip.totalCost || 0), 0);
    elements.statSaved.textContent = formatPrice(totalSaved, state.settings.currency);

    // Active alerts
    const activeAlerts = state.alerts.filter(a => a.active).length;
    elements.statAlerts.textContent = activeAlerts;
    elements.alertsBadge.textContent = activeAlerts;
    elements.alertsBadge.classList.toggle('hidden', activeAlerts === 0);

    // Unique destinations
    const destinations = new Set(state.trips.map(t => t.destination));
    elements.statDestinations.textContent = destinations.size;
}

// ============================================
// Calendar
// ============================================

/**
 * Render calendar
 */
function renderCalendar() {
    const firstDay = new Date(state.currentYear, state.currentMonth, 1);
    const lastDay = new Date(state.currentYear, state.currentMonth + 1, 0);
    const startDay = firstDay.getDay();
    const totalDays = lastDay.getDate();

    // Update month/year display
    elements.calMonthYear.textContent = `${MONTHS[state.currentMonth]} ${state.currentYear}`;

    let html = '';

    // Empty cells for days before the first day
    for (let i = 0; i < startDay; i++) {
        html += '<div class="cal-day empty"></div>';
    }

    // Days of the month
    const today = new Date();
    for (let day = 1; day <= totalDays; day++) {
        const date = new Date(state.currentYear, state.currentMonth, day);
        const dateStr = formatDate(date);
        const isToday = date.toDateString() === today.toDateString();
        const tripsOnDay = getTripsOnDate(date);

        html += `
      <div class="cal-day ${isToday ? 'today' : ''} ${tripsOnDay.length > 0 ? 'has-trip' : ''}" data-date="${dateStr}">
        <span class="cal-day-number">${day}</span>
        ${tripsOnDay.length > 0 ? `<div class="cal-trip-indicator">${tripsOnDay.length}</div>` : ''}
      </div>
    `;
    }

    elements.calendarBody.innerHTML = html;

    // Add click handlers for days with trips
    elements.calendarBody.querySelectorAll('.cal-day.has-trip').forEach(day => {
        day.addEventListener('click', () => {
            const dateStr = day.dataset.date;
            const trips = getTripsOnDate(new Date(dateStr));
            if (trips.length > 0) {
                showTripDetails(trips[0].id);
            }
        });
    });
}

/**
 * Navigate calendar
 */
function navigateCalendar(direction) {
    state.currentMonth += direction;

    if (state.currentMonth > 11) {
        state.currentMonth = 0;
        state.currentYear++;
    } else if (state.currentMonth < 0) {
        state.currentMonth = 11;
        state.currentYear--;
    }

    renderCalendar();
}

/**
 * Get trips on a specific date
 */
function getTripsOnDate(date) {
    const dateStr = formatDate(date);
    return state.trips.filter(trip => {
        const departure = trip.dates?.departure;
        const returnDate = trip.dates?.return;
        return departure && returnDate && dateStr >= departure && dateStr <= returnDate;
    });
}

// ============================================
// Trips Management
// ============================================

/**
 * Update upcoming trips section
 */
function updateUpcomingTrips() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcomingTrips = state.trips
        .filter(trip => {
            const departure = new Date(trip.dates?.departure);
            return departure >= today;
        })
        .sort((a, b) => new Date(a.dates.departure) - new Date(b.dates.departure))
        .slice(0, 3);

    if (upcomingTrips.length === 0) {
        elements.upcomingTrips.innerHTML = `
      <div class="empty-state">
        <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
          <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
          <line x1="12" y1="22.08" x2="12" y2="12"/>
        </svg>
        <p>No upcoming trips</p>
        <p class="empty-hint">Save your first travel deal to get started</p>
      </div>
    `;
        return;
    }

    elements.upcomingTrips.innerHTML = upcomingTrips.map(trip => `
    <div class="trip-card" data-id="${trip.id}">
      <div class="trip-image">
        <div class="trip-placeholder">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
            <circle cx="12" cy="10" r="3"/>
          </svg>
        </div>
      </div>
      <div class="trip-info">
        <h3 class="trip-title">${trip.title}</h3>
        <p class="trip-destination">${trip.destination}</p>
        <p class="trip-dates">${formatDateRange(trip.dates.departure, trip.dates.return)}</p>
        <p class="trip-price">${formatPrice(trip.totalCost, trip.currency)}</p>
      </div>
      <div class="trip-actions">
        <button class="trip-action-btn" data-action="view" data-id="${trip.id}" title="View Details">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
        </button>
      </div>
    </div>
  `).join('');

    // Add click handlers
    elements.upcomingTrips.querySelectorAll('.trip-action-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const tripId = btn.dataset.id;
            showTripDetails(tripId);
        });
    });
}

/**
 * Update trips list
 */
function updateTripsList() {
    let filteredTrips = [...state.trips];

    // Apply filter
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    switch (state.currentFilter) {
        case 'upcoming':
            filteredTrips = filteredTrips.filter(trip => {
                const departure = new Date(trip.dates?.departure);
                return departure >= today;
            });
            break;
        case 'past':
            filteredTrips = filteredTrips.filter(trip => {
                const returnDate = new Date(trip.dates?.return);
                return returnDate < today;
            });
            break;
        case 'saved':
            filteredTrips = filteredTrips.filter(trip => trip.source);
            break;
    }

    // Apply sort
    switch (state.currentSort) {
        case 'date-asc':
            filteredTrips.sort((a, b) => new Date(a.dates.departure) - new Date(b.dates.departure));
            break;
        case 'price-asc':
            filteredTrips.sort((a, b) => (a.totalCost || 0) - (b.totalCost || 0));
            break;
        case 'price-desc':
            filteredTrips.sort((a, b) => (b.totalCost || 0) - (a.totalCost || 0));
            break;
        case 'name-asc':
            filteredTrips.sort((a, b) => a.title.localeCompare(b.title));
            break;
        default:
            filteredTrips.sort((a, b) => new Date(b.savedDate) - new Date(a.savedDate));
    }

    if (filteredTrips.length === 0) {
        elements.tripsList.innerHTML = `
      <div class="empty-state">
        <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
          <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
          <line x1="12" y1="22.08" x2="12" y2="12"/>
        </svg>
        <p>No trips found</p>
        <p class="empty-hint">Try changing your filter or add a new trip</p>
      </div>
    `;
        return;
    }

    elements.tripsList.innerHTML = filteredTrips.map(trip => `
    <div class="trip-list-item" data-id="${trip.id}">
      <div class="trip-list-info">
        <h3 class="trip-list-title">${trip.title}</h3>
        <p class="trip-list-destination">${trip.destination}</p>
        <p class="trip-list-dates">${formatDateRange(trip.dates.departure, trip.dates.return)}</p>
        ${trip.source ? `<span class="trip-source">${trip.source}</span>` : ''}
      </div>
      <div class="trip-list-price">
        <span class="price-value">${formatPrice(trip.totalCost, trip.currency)}</span>
      </div>
      <div class="trip-list-actions">
        <button class="action-btn" data-action="view" data-id="${trip.id}" title="View">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
        </button>
        <button class="action-btn" data-action="edit" data-id="${trip.id}" title="Edit">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
          </svg>
        </button>
        <button class="action-btn" data-action="delete" data-id="${trip.id}" title="Delete">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
          </svg>
        </button>
      </div>
    </div>
  `).join('');

    // Add click handlers
    elements.tripsList.querySelectorAll('.action-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const action = btn.dataset.action;
            const tripId = btn.dataset.id;

            switch (action) {
                case 'view':
                    showTripDetails(tripId);
                    break;
                case 'edit':
                    handleEditTrip(tripId);
                    break;
                case 'delete':
                    handleDeleteTrip(tripId);
                    break;
            }
        });
    });
}

/**
 * Show trip details modal
 */
function showTripDetails(tripId) {
    const trip = state.trips.find(t => t.id === tripId);

    if (!trip) {
        showToast('Trip not found', 'error');
        return;
    }

    state.selectedTrip = trip;

    elements.modalTripTitle.textContent = trip.title;
    elements.modalBody.innerHTML = `
    <div class="trip-detail-content">
      <div class="detail-section">
        <h4>Destination</h4>
        <p>${trip.destination}</p>
      </div>
      <div class="detail-section">
        <h4>Dates</h4>
        <p>${formatDateRange(trip.dates.departure, trip.dates.return)}</p>
      </div>
      <div class="detail-section">
        <h4>Total Cost</h4>
        <p class="trip-price">${formatPrice(trip.totalCost, trip.currency)}</p>
      </div>
      ${trip.source ? `
      <div class="detail-section">
        <h4>Source</h4>
        <p>${trip.source}</p>
      </div>
      ` : ''}
      ${trip.notes ? `
      <div class="detail-section">
        <h4>Notes</h4>
        <p>${trip.notes}</p>
      </div>
      ` : ''}
      ${trip.flights && trip.flights.length > 0 ? `
      <div class="detail-section">
        <h4>Flights</h4>
        ${trip.flights.map(flight => `
          <div class="flight-item">
            <p><strong>${flight.airline}</strong></p>
            <p>${flight.from} → ${flight.to}</p>
            <p>${flight.departure} - ${flight.arrival}</p>
            <p>${formatPrice(flight.price, flight.currency)}</p>
          </div>
        `).join('')}
      </div>
      ` : ''}
      ${trip.hotels && trip.hotels.length > 0 ? `
      <div class="detail-section">
        <h4>Hotels</h4>
        ${trip.hotels.map(hotel => `
          <div class="hotel-item">
            <p><strong>${hotel.name}</strong></p>
            <p>${hotel.location}</p>
            <p>Rating: ${hotel.rating}/5</p>
            <p>${formatPrice(hotel.price, hotel.currency)}</p>
          </div>
        `).join('')}
      </div>
      ` : ''}
    </div>
  `;

    elements.tripModal.classList.remove('hidden');
}

/**
 * Close trip modal
 */
function closeTripModal() {
    elements.tripModal.classList.add('hidden');
    state.selectedTrip = null;
}

/**
 * Handle edit trip
 */
function handleEditTrip(tripId) {
    const trip = state.trips.find(t => t.id === (tripId || state.selectedTrip?.id));
    if (!trip) return;

    // For now, just show the modal
    showTripDetails(trip.id);
    showToast('Edit functionality coming soon', 'info');
}

/**
 * Handle delete trip
 */
async function handleDeleteTrip(tripId) {
    const id = tripId || state.selectedTrip?.id;
    if (!id) return;

    if (!confirm('Are you sure you want to delete this trip?')) {
        return;
    }

    try {
        state.trips = state.trips.filter(t => t.id !== id);

        await chrome.storage.local.set({ [STORAGE_KEYS.TRIPS]: state.trips });

        closeTripModal();
        updateStats();
        renderCalendar();
        updateUpcomingTrips();
        updateTripsList();

        showToast('Trip deleted successfully', 'success');
    } catch (error) {
        console.error('Error deleting trip:', error);
        showToast('Failed to delete trip', 'error');
    }
}

// ============================================
// Add Trip Modal
// ============================================

/**
 * Open add trip modal
 */
function openAddTripModal() {
    elements.addTripModal.classList.remove('hidden');

    // Set default dates
    const today = new Date();
    const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);

    document.getElementById('trip-departure').value = formatDate(today);
    document.getElementById('trip-return').value = formatDate(nextWeek);
}

/**
 * Close add trip modal
 */
function closeAddTripModal() {
    elements.addTripModal.classList.add('hidden');
    elements.addTripForm.reset();
}

/**
 * Handle save new trip
 */
async function handleSaveNewTrip() {
    const form = elements.addTripForm;

    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const newTrip = {
        id: 'trip_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
        title: document.getElementById('trip-title').value,
        destination: document.getElementById('trip-destination').value,
        dates: {
            departure: document.getElementById('trip-departure').value,
            return: document.getElementById('trip-return').value
        },
        totalCost: parseFloat(document.getElementById('trip-budget').value) || 0,
        currency: state.settings.currency,
        savedDate: new Date().toISOString().split('T')[0],
        notes: document.getElementById('trip-notes').value,
        flights: [],
        hotels: [],
        activities: [],
        priceHistory: []
    };

    try {
        state.trips.unshift(newTrip);

        await chrome.storage.local.set({ [STORAGE_KEYS.TRIPS]: state.trips });

        closeAddTripModal();
        updateStats();
        renderCalendar();
        updateUpcomingTrips();
        updateTripsList();

        showToast('Trip added successfully', 'success');
    } catch (error) {
        console.error('Error saving trip:', error);
        showToast('Failed to save trip', 'error');
    }
}

// ============================================
// Itinerary
// ============================================

/**
 * Update itinerary trip select
 */
function updateItineraryTripSelect() {
    elements.itineraryTripSelect.innerHTML = `
    <option value="">Select a trip...</option>
    ${state.trips.map(trip => `
      <option value="${trip.id}">${trip.title} - ${trip.destination}</option>
    `).join('')}
  `;
}

/**
 * Handle itinerary trip change
 */
function handleItineraryTripChange() {
    const tripId = elements.itineraryTripSelect.value;

    if (!tripId) {
        elements.itineraryContent.innerHTML = `
      <div class="empty-state">
        <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
          <line x1="16" y1="13" x2="8" y2="13"/>
          <line x1="16" y1="17" x2="8" y2="17"/>
          <polyline points="10 9 9 9 8 9"/>
        </svg>
        <p>No itinerary selected</p>
        <p class="empty-hint">Select a trip to view or edit its itinerary</p>
      </div>
    `;
        return;
    }

    const trip = state.trips.find(t => t.id === tripId);
    if (!trip) return;

    renderItinerary(trip);
}

/**
 * Render itinerary
 */
function renderItinerary(trip) {
    const items = [
        ...(trip.flights || []).map(f => ({ ...f, type: 'flight', time: f.departure })),
        ...(trip.hotels || []).map(h => ({ ...h, type: 'hotel', time: trip.dates.departure })),
        ...(trip.activities || []).map(a => ({ ...a, type: 'activity', time: a.date }))
    ];

    items.sort((a, b) => new Date(a.time) - new Date(b.time));

    if (items.length === 0) {
        elements.itineraryContent.innerHTML = `
      <div class="empty-state">
        <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
          <line x1="16" y1="13" x2="8" y2="13"/>
          <line x1="16" y1="17" x2="8" y2="17"/>
          <polyline points="10 9 9 9 8 9"/>
        </svg>
        <p>No items in itinerary</p>
        <p class="empty-hint">Add flights, hotels, or activities to your trip</p>
      </div>
    `;
        return;
    }

    elements.itineraryContent.innerHTML = `
    <div class="itinerary-timeline">
      ${items.map(item => `
        <div class="itinerary-item ${item.type}">
          <div class="itinerary-marker">
            ${getItineraryIcon(item.type)}
          </div>
          <div class="itinerary-content">
            <h4 class="itinerary-title">${item.name || item.airline || item.hotelName}</h4>
            <p class="itinerary-details">${getItineraryDetails(item)}</p>
            <p class="itinerary-price">${formatPrice(item.price, item.currency)}</p>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

/**
 * Get itinerary icon
 */
function getItineraryIcon(type) {
    const icons = {
        flight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>',
        hotel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18M5 21V7l8-4 8 4v14M8 21v-2a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
        activity: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/></svg>'
    };
    return icons[type] || icons.activity;
}

/**
 * Get itinerary details
 */
function getItineraryDetails(item) {
    switch (item.type) {
        case 'flight':
            return `${item.from} → ${item.to} | ${item.departure}`;
        case 'hotel':
            return `${item.location} | Rating: ${item.rating}/5`;
        case 'activity':
            return item.date || '';
        default:
            return '';
    }
}

/**
 * Handle add itinerary item
 */
function handleAddItineraryItem() {
    const tripId = elements.itineraryTripSelect.value;
    if (!tripId) {
        showToast('Please select a trip first', 'error');
        return;
    }
    showToast('Add itinerary item functionality coming soon', 'info');
}

// ============================================
// Price Comparison
// ============================================

/**
 * Load comparison data from storage
 */
async function loadComparisonData() {
    try {
        const result = await chrome.storage.local.get('travel_planner_comparison');
        const comparison = result.travel_planner_comparison;

        if (comparison) {
            elements.compareDestination.value = comparison.destination || '';
            elements.compareDeparture.value = comparison.departureDate || '';
            elements.compareReturn.value = comparison.returnDate || '';
        }
    } catch (error) {
        console.error('Error loading comparison data:', error);
    }
}

/**
 * Handle compare search
 */
function handleCompareSearch() {
    const destination = elements.compareDestination.value;
    const departure = elements.compareDeparture.value;
    const returnDate = elements.compareReturn.value;

    if (!destination || !departure) {
        showToast('Please enter destination and departure date', 'error');
        return;
    }

    // Simulate comparison results
    elements.compareResults.innerHTML = `
    <div class="comparison-loading">
      <div class="loading-spinner"></div>
      <p>Searching across multiple booking sites...</p>
    </div>
  `;

    setTimeout(() => {
        const mockResults = [
            { site: 'Traveloka', price: 450, currency: 'USD', link: 'https://traveloka.com' },
            { site: 'Agoda', price: 435, currency: 'USD', link: 'https://agoda.com' },
            { site: 'Booking.com', price: 445, currency: 'USD', link: 'https://booking.com' },
            { site: 'Expedia', price: 460, currency: 'USD', link: 'https://expedia.com' }
        ];

        mockResults.sort((a, b) => a.price - b.price);

        elements.compareResults.innerHTML = `
      <div class="comparison-results">
        <h3>Results for ${destination}</h3>
        <p class="comparison-dates">${formatDateRange(departure, returnDate)}</p>
        ${mockResults.map((result, index) => `
          <div class="comparison-item ${index === 0 ? 'best-price' : ''}">
            <div class="comparison-site">
              <span class="site-name">${result.site}</span>
              ${index === 0 ? '<span class="best-badge">Best Price</span>' : ''}
            </div>
            <div class="comparison-price">
              <span class="price-value">${formatPrice(result.price, result.currency)}</span>
            </div>
            <a href="${result.link}" target="_blank" class="comparison-link">View Deal</a>
          </div>
        `).join('')}
        <p class="comparison-note">* Prices are estimates and may vary. Click to view actual prices on booking sites.</p>
      </div>
    `;
    }, 1500);
}

// ============================================
// Alerts
// ============================================

/**
 * Update alerts list
 */
function updateAlertsList() {
    const activeAlerts = state.alerts.filter(a => a.active);

    if (activeAlerts.length === 0) {
        elements.alertsList.innerHTML = `
      <div class="empty-state">
        <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
          <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
        </svg>
        <p>No price alerts set</p>
        <p class="empty-hint">Create alerts to get notified of price drops</p>
      </div>
    `;
        return;
    }

    elements.alertsList.innerHTML = activeAlerts.map(alert => `
    <div class="alert-item ${alert.type}">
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
        <p class="alert-price">
          ${formatPrice(alert.previousPrice, alert.currency)} → 
          ${formatPrice(alert.currentPrice, alert.currency)}
        </p>
      </div>
      <div class="alert-actions">
        <button class="alert-dismiss" data-id="${alert.id}" title="Dismiss">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
    </div>
  `).join('');

    // Add click handlers
    elements.alertsList.querySelectorAll('.alert-dismiss').forEach(btn => {
        btn.addEventListener('click', () => dismissAlert(btn.dataset.id));
    });
}

/**
 * Handle create alert
 */
function handleCreateAlert() {
    showToast('Create alert functionality coming soon', 'info');
}

/**
 * Dismiss alert
 */
async function dismissAlert(alertId) {
    try {
        const alertIndex = state.alerts.findIndex(a => a.id === alertId);
        if (alertIndex > -1) {
            state.alerts[alertIndex].active = false;

            await chrome.storage.local.set({ [STORAGE_KEYS.ALERTS]: state.alerts });

            updateAlertsList();
            updateStats();

            showToast('Alert dismissed', 'success');
        }
    } catch (error) {
        console.error('Error dismissing alert:', error);
        showToast('Failed to dismiss alert', 'error');
    }
}

// ============================================
// Settings
// ============================================

/**
 * Update settings UI
 */
function updateSettingsUI() {
    elements.settingsCurrency.value = state.settings.currency;
    elements.settingsLanguage.value = state.settings.language;
    elements.settingsRegion.value = state.settings.defaultRegion;
    elements.settingsNotifications.checked = state.settings.notifications;
    elements.settingsAutoTrack.checked = state.settings.autoTrack;
    elements.settingsThreshold.value = state.settings.priceDropThreshold;
    elements.settingsInterval.value = state.settings.checkInterval;
    elements.currencySelect.value = state.settings.currency;
}

/**
 * Handle setting change
 */
async function handleSettingChange() {
    state.settings = {
        currency: elements.settingsCurrency.value,
        language: elements.settingsLanguage.value,
        defaultRegion: elements.settingsRegion.value,
        notifications: elements.settingsNotifications.checked,
        autoTrack: elements.settingsAutoTrack.checked,
        priceDropThreshold: parseInt(elements.settingsThreshold.value),
        checkInterval: parseInt(elements.settingsInterval.value)
    };

    try {
        await chrome.storage.local.set({ [STORAGE_KEYS.SETTINGS]: state.settings });

        updateStats();
        updateUpcomingTrips();
        updateTripsList();

        showToast('Settings saved', 'success');
    } catch (error) {
        console.error('Error saving settings:', error);
        showToast('Failed to save settings', 'error');
    }
}

/**
 * Handle currency change
 */
function handleCurrencyChange() {
    state.settings.currency = elements.currencySelect.value;
    elements.settingsCurrency.value = elements.currencySelect.value;

    chrome.storage.local.set({ [STORAGE_KEYS.SETTINGS]: state.settings });

    updateStats();
    updateUpcomingTrips();
    updateTripsList();
}

/**
 * Handle export data
 */
function handleExportData() {
    const data = {
        trips: state.trips,
        alerts: state.alerts,
        settings: state.settings,
        exportDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `travel-planner-export-${formatDate(new Date())}.json`;
    a.click();
    URL.revokeObjectURL(url);

    showToast('Data exported successfully', 'success');
}

/**
 * Handle import data
 */
function handleImportData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';

    input.onchange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        try {
            const text = await file.text();
            const data = JSON.parse(text);

            if (data.trips) {
                state.trips = [...data.trips, ...state.trips];
                await chrome.storage.local.set({ [STORAGE_KEYS.TRIPS]: state.trips });
            }

            if (data.alerts) {
                state.alerts = [...data.alerts, ...state.alerts];
                await chrome.storage.local.set({ [STORAGE_KEYS.ALERTS]: state.alerts });
            }

            if (data.settings) {
                state.settings = { ...state.settings, ...data.settings };
                await chrome.storage.local.set({ [STORAGE_KEYS.SETTINGS]: state.settings });
            }

            updateStats();
            renderCalendar();
            updateUpcomingTrips();
            updateTripsList();
            updateAlertsList();
            updateSettingsUI();

            showToast('Data imported successfully', 'success');
        } catch (error) {
            console.error('Error importing data:', error);
            showToast('Failed to import data. Please check the file format.', 'error');
        }
    };

    input.click();
}

/**
 * Handle clear data
 */
async function handleClearData() {
    if (!confirm('Are you sure you want to clear all data? This cannot be undone.')) {
        return;
    }

    try {
        state.trips = [];
        state.alerts = [];

        await chrome.storage.local.set({
            [STORAGE_KEYS.TRIPS]: [],
            [STORAGE_KEYS.ALERTS]: []
        });

        updateStats();
        renderCalendar();
        updateUpcomingTrips();
        updateTripsList();
        updateAlertsList();

        showToast('All data cleared', 'success');
    } catch (error) {
        console.error('Error clearing data:', error);
        showToast('Failed to clear data', 'error');
    }
}

// ============================================
// Search
// ============================================

/**
 * Handle search
 */
function handleSearch() {
    const query = elements.searchInput.value.toLowerCase().trim();

    if (!query) {
        updateTripsList();
        return;
    }

    const filteredTrips = state.trips.filter(trip => {
        return (
            trip.title.toLowerCase().includes(query) ||
            trip.destination.toLowerCase().includes(query) ||
            (trip.notes && trip.notes.toLowerCase().includes(query))
        );
    });

    // Update trips list with filtered results
    const originalTrips = state.trips;
    state.trips = filteredTrips;
    updateTripsList();
    state.trips = originalTrips;
}

// ============================================
// Utility Functions
// ============================================

/**
 * Format date
 */
function formatDate(date) {
    return new Date(date).toISOString().split('T')[0];
}

/**
 * Format date range
 */
function formatDateRange(start, end) {
    const startDate = new Date(start);
    const endDate = new Date(end);

    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    const startStr = startDate.toLocaleDateString(undefined, options);
    const endStr = endDate.toLocaleDateString(undefined, options);

    return `${startStr} - ${endStr}`;
}

/**
 * Format price with currency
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
 * Debounce function
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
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

    setTimeout(() => {
        toast.classList.add('removing');
        setTimeout(() => toast.remove(), 300);
    }, 3000);

    toast.querySelector('.toast-close').addEventListener('click', () => {
        toast.classList.add('removing');
        setTimeout(() => toast.remove(), 300);
    });
}

// ============================================
// Initialize on DOM ready
// ============================================

document.addEventListener('DOMContentLoaded', init);
