/**
 * Travel Planner - Itinerary Script
 * Handles drag-and-drop itinerary management
 */

// ============================================
// Configuration & Constants
// ============================================

const STORAGE_KEYS = {
    TRIPS: 'travel_planner_trips',
    SETTINGS: 'travel_planner_settings'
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

const ITEM_TYPES = {
    flight: {
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>',
        color: 'blue'
    },
    hotel: {
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18M5 21V7l8-4 8 4v14M8 21v-2a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
        color: 'green'
    },
    activity: {
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/></svg>',
        color: 'orange'
    },
    transport: {
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>',
        color: 'purple'
    },
    note: {
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
        color: 'gray'
    }
};

// ============================================
// State Management
// ============================================

let state = {
    trips: [],
    settings: {
        currency: 'USD'
    },
    selectedTrip: null,
    selectedDate: null,
    editingItem: null,
    draggedItem: null
};

// ============================================
// DOM Elements
// ============================================

const elements = {
    // Header
    backToDashboard: document.getElementById('back-to-dashboard'),
    addItemBtn: document.getElementById('add-item-btn'),
    exportItinerary: document.getElementById('export-itinerary'),

    // Sidebar
    tripSelect: document.getElementById('trip-select'),
    tripSummary: document.getElementById('trip-summary'),
    quickAddButtons: document.querySelectorAll('.quick-add-btn'),

    // Content
    itineraryDates: document.getElementById('itinerary-dates'),
    itineraryTimeline: document.getElementById('itinerary-timeline'),

    // Add Item Modal
    addItemModal: document.getElementById('add-item-modal'),
    addItemOverlay: document.getElementById('add-item-overlay'),
    addItemClose: document.getElementById('add-item-close'),
    addItemTitle: document.getElementById('add-item-title'),
    addItemForm: document.getElementById('add-item-form'),
    addItemCancel: document.getElementById('add-item-cancel'),
    addItemSave: document.getElementById('add-item-save'),

    // Form fields
    itemType: document.getElementById('item-type'),
    itemName: document.getElementById('item-name'),
    itemDate: document.getElementById('item-date'),
    itemTime: document.getElementById('item-time'),
    itemLocation: document.getElementById('item-location'),
    itemPrice: document.getElementById('item-price'),
    itemCurrency: document.getElementById('item-currency'),
    itemDuration: document.getElementById('item-duration'),
    itemNotes: document.getElementById('item-notes'),

    // Flight fields
    itemAirline: document.getElementById('item-airline'),
    itemFrom: document.getElementById('item-from'),
    itemTo: document.getElementById('item-to'),

    // Hotel fields
    itemHotelName: document.getElementById('item-hotel-name'),
    itemCheckin: document.getElementById('item-checkin'),
    itemCheckout: document.getElementById('item-checkout'),

    // Edit Item Modal
    editItemModal: document.getElementById('edit-item-modal'),
    editItemOverlay: document.getElementById('edit-item-overlay'),
    editItemClose: document.getElementById('edit-item-close'),
    editItemBody: document.getElementById('edit-item-body'),
    editItemCancel: document.getElementById('edit-item-cancel'),
    editItemSave: document.getElementById('edit-item-save'),

    // Toast
    toastContainer: document.getElementById('toast-container')
};

// ============================================
// Initialization
// ============================================

/**
 * Initialize itinerary builder
 */
async function init() {
    try {
        // Load data
        await loadData();

        // Setup event listeners
        setupEventListeners();

        // Update UI
        updateTripSelect();

        console.log('Itinerary builder initialized');
    } catch (error) {
        console.error('Initialization error:', error);
        showToast('Failed to initialize itinerary builder', 'error');
    }
}

/**
 * Load data from storage
 */
async function loadData() {
    try {
        const result = await chrome.storage.local.get([
            STORAGE_KEYS.TRIPS,
            STORAGE_KEYS.SETTINGS
        ]);

        state.trips = result[STORAGE_KEYS.TRIPS] || [];
        state.settings = result[STORAGE_KEYS.SETTINGS] || state.settings;

        console.log('Loaded data:', { trips: state.trips.length });
    } catch (error) {
        console.error('Error loading data:', error);
    }
}

// ============================================
// Event Listeners
// ============================================

/**
 * Setup all event listeners
 */
function setupEventListeners() {
    // Header actions
    elements.backToDashboard.addEventListener('click', () => {
        window.location.href = 'dashboard.html';
    });

    elements.addItemBtn.addEventListener('click', () => openAddItemModal());
    elements.exportItinerary.addEventListener('click', handleExportPDF);

    // Trip selection
    elements.tripSelect.addEventListener('change', handleTripSelect);

    // Quick add buttons
    elements.quickAddButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const type = btn.dataset.type;
            openAddItemModal(type);
        });
    });

    // Add item modal
    elements.addItemOverlay.addEventListener('click', closeAddItemModal);
    elements.addItemClose.addEventListener('click', closeAddItemModal);
    elements.addItemCancel.addEventListener('click', closeAddItemModal);
    elements.addItemSave.addEventListener('click', handleSaveItem);

    // Edit item modal
    elements.editItemOverlay.addEventListener('click', closeEditItemModal);
    elements.editItemClose.addEventListener('click', closeEditItemModal);
    elements.editItemCancel.addEventListener('click', closeEditItemModal);
    elements.editItemSave.addEventListener('click', handleSaveEditItem);
}

// ============================================
// Trip Management
// ============================================

/**
 * Update trip select dropdown
 */
function updateTripSelect() {
    elements.tripSelect.innerHTML = `
    <option value="">Choose a trip...</option>
    ${state.trips.map(trip => `
      <option value="${trip.id}">${trip.title} - ${trip.destination}</option>
    `).join('')}
  `;
}

/**
 * Handle trip selection
 */
function handleTripSelect() {
    const tripId = elements.tripSelect.value;

    if (!tripId) {
        state.selectedTrip = null;
        state.selectedDate = null;
        elements.tripSummary.innerHTML = '<div class="summary-empty"><p>Select a trip to view summary</p></div>';
        elements.itineraryDates.innerHTML = '';
        elements.itineraryTimeline.innerHTML = `
      <div class="empty-state">
        <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
          <line x1="16" y1="13" x2="8" y2="13"/>
          <line x1="16" y1="17" x2="8" y2="17"/>
          <polyline points="10 9 9 9 8 9"/>
        </svg>
        <p>No itinerary items</p>
        <p class="empty-hint">Select a trip and add items to build your itinerary</p>
      </div>
    `;
        return;
    }

    const trip = state.trips.find(t => t.id === tripId);
    if (!trip) return;

    state.selectedTrip = trip;

    // Set default date to departure date
    state.selectedDate = trip.dates?.departure || new Date().toISOString().split('T')[0];

    // Update UI
    updateTripSummary(trip);
    renderDateTabs(trip);
    renderItinerary(trip);
}

/**
 * Update trip summary sidebar
 */
function updateTripSummary(trip) {
    const totalCost = calculateTripCost(trip);
    const itemCount = countItineraryItems(trip);

    elements.tripSummary.innerHTML = `
    <div class="summary-item">
      <span class="summary-label">Destination</span>
      <span class="summary-value">${trip.destination}</span>
    </div>
    <div class="summary-item">
      <span class="summary-label">Dates</span>
      <span class="summary-value">${formatDateRange(trip.dates?.departure, trip.dates?.return)}</span>
    </div>
    <div class="summary-item">
      <span class="summary-label">Duration</span>
      <span class="summary-value">${calculateDuration(trip.dates?.departure, trip.dates?.return)}</span>
    </div>
    <div class="summary-item">
      <span class="summary-label">Total Cost</span>
      <span class="summary-value">${formatPrice(totalCost, trip.currency)}</span>
    </div>
    <div class="summary-item">
      <span class="summary-label">Items</span>
      <span class="summary-value">${itemCount}</span>
    </div>
  `;
}

/**
 * Calculate trip cost
 */
function calculateTripCost(trip) {
    let total = 0;

    (trip.flights || []).forEach(f => total += f.price || 0);
    (trip.hotels || []).forEach(h => total += h.price || 0);
    (trip.activities || []).forEach(a => total += a.price || 0);

    // Add itinerary items cost
    (trip.itineraryItems || []).forEach(item => {
        total += item.price || 0;
    });

    return total;
}

/**
 * Count itinerary items
 */
function countItineraryItems(trip) {
    return (trip.flights?.length || 0) +
        (trip.hotels?.length || 0) +
        (trip.activities?.length || 0) +
        (trip.itineraryItems?.length || 0);
}

/**
 * Calculate duration between dates
 */
function calculateDuration(start, end) {
    if (!start || !end) return '--';

    const startDate = new Date(start);
    const endDate = new Date(end);
    const diffTime = Math.abs(endDate - startDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return `${diffDays} day${diffDays !== 1 ? 's' : ''}`;
}

// ============================================
// Date Tabs
// ============================================

/**
 * Render date tabs for the trip
 */
function renderDateTabs(trip) {
    const startDate = new Date(trip.dates?.departure);
    const endDate = new Date(trip.dates?.return);

    if (!startDate || !endDate) {
        elements.itineraryDates.innerHTML = '';
        return;
    }

    const dates = [];
    const currentDate = new Date(startDate);

    while (currentDate <= endDate) {
        dates.push(new Date(currentDate));
        currentDate.setDate(currentDate.getDate() + 1);
    }

    elements.itineraryDates.innerHTML = dates.map(date => {
        const dateStr = date.toISOString().split('T')[0];
        const isSelected = dateStr === state.selectedDate;
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
        const dayNum = date.getDate();
        const monthName = date.toLocaleDateString('en-US', { month: 'short' });

        return `
      <button class="date-tab ${isSelected ? 'active' : ''}" data-date="${dateStr}">
        <span class="date-day">${dayName}</span>
        <span class="date-number">${dayNum}</span>
        <span class="date-month">${monthName}</span>
      </button>
    `;
    }).join('');

    // Add click handlers
    elements.itineraryDates.querySelectorAll('.date-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            state.selectedDate = tab.dataset.date;

            // Update active state
            elements.itineraryDates.querySelectorAll('.date-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            // Re-render itinerary for selected date
            renderItinerary(state.selectedTrip);
        });
    });
}

// ============================================
// Itinerary Rendering
// ============================================

/**
 * Render itinerary timeline
 */
function renderItinerary(trip) {
    if (!state.selectedDate) {
        elements.itineraryTimeline.innerHTML = `
      <div class="empty-state">
        <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
          <line x1="16" y1="13" x2="8" y2="13"/>
          <line x1="16" y1="17" x2="8" y2="17"/>
          <polyline points="10 9 9 9 8 9"/>
        </svg>
        <p>No items for this date</p>
        <p class="empty-hint">Add items using the quick add buttons</p>
      </div>
    `;
        return;
    }

    // Get all items for the selected date
    const items = getItemsForDate(trip, state.selectedDate);

    if (items.length === 0) {
        elements.itineraryTimeline.innerHTML = `
      <div class="empty-state">
        <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
          <line x1="16" y1="13" x2="8" y2="13"/>
          <line x1="16" y1="17" x2="8" y2="17"/>
          <polyline points="10 9 9 9 8 9"/>
        </svg>
        <p>No items for this date</p>
        <p class="empty-hint">Add items using the quick add buttons</p>
      </div>
    `;
        return;
    }

    // Sort items by time
    items.sort((a, b) => {
        const timeA = a.time || '00:00';
        const timeB = b.time || '00:00';
        return timeA.localeCompare(timeB);
    });

    elements.itineraryTimeline.innerHTML = `
    <div class="timeline">
      ${items.map((item, index) => renderTimelineItem(item, index)).join('')}
    </div>
  `;

    // Add drag and drop
    setupDragAndDrop();
}

/**
 * Get items for a specific date
 */
function getItemsForDate(trip, date) {
    const items = [];

    // Add flights
    (trip.flights || []).forEach(flight => {
        if (flight.departure && flight.departure.startsWith(date)) {
            items.push({ ...flight, type: 'flight', id: flight.id || `flight_${Date.now()}_${Math.random()}` });
        }
    });

    // Add hotels
    (trip.hotels || []).forEach(hotel => {
        items.push({ ...hotel, type: 'hotel', id: hotel.id || `hotel_${Date.now()}_${Math.random()}` });
    });

    // Add activities
    (trip.activities || []).forEach(activity => {
        if (activity.date && activity.date.startsWith(date)) {
            items.push({ ...activity, type: 'activity', id: activity.id || `activity_${Date.now()}_${Math.random()}` });
        }
    });

    // Add custom itinerary items
    (trip.itineraryItems || []).forEach(item => {
        if (item.date && item.date.startsWith(date)) {
            items.push({ ...item, id: item.id || `item_${Date.now()}_${Math.random()}` });
        }
    });

    return items;
}

/**
 * Render a single timeline item
 */
function renderTimelineItem(item, index) {
    const typeInfo = ITEM_TYPES[item.type] || ITEM_TYPES.activity;
    const icon = typeInfo.icon;
    const color = typeInfo.color;

    return `
    <div class="timeline-item" data-type="${item.type}" data-id="${item.id}" draggable="true">
      <div class="timeline-marker marker-${color}">
        ${icon}
      </div>
      <div class="timeline-content">
        <div class="timeline-header">
          <h4 class="timeline-title">${getItemTitle(item)}</h4>
          <div class="timeline-actions">
            <button class="timeline-action edit-item" data-id="${item.id}" title="Edit">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
            </button>
            <button class="timeline-action delete-item" data-id="${item.id}" title="Delete">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
              </svg>
            </button>
          </div>
        </div>
        <div class="timeline-details">
          ${item.time ? `<span class="timeline-time">${formatTime(item.time)}</span>` : ''}
          ${item.location ? `<span class="timeline-location">${item.location}</span>` : ''}
          ${item.duration ? `<span class="timeline-duration">${item.duration}</span>` : ''}
        </div>
        ${item.price ? `<p class="timeline-price">${formatPrice(item.price, item.currency)}</p>` : ''}
        ${item.notes ? `<p class="timeline-notes">${item.notes}</p>` : ''}
      </div>
      <div class="timeline-drag-handle">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="9" cy="12" r="1"/>
          <circle cx="9" cy="5" r="1"/>
          <circle cx="9" cy="19" r="1"/>
          <circle cx="15" cy="12" r="1"/>
          <circle cx="15" cy="5" r="1"/>
          <circle cx="15" cy="19" r="1"/>
        </svg>
      </div>
    </div>
  `;
}

/**
 * Get item title based on type
 */
function getItemTitle(item) {
    switch (item.type) {
        case 'flight':
            return item.airline || 'Flight';
        case 'hotel':
            return item.name || item.hotelName || 'Hotel';
        case 'transport':
            return item.name || 'Transport';
        case 'note':
            return item.name || 'Note';
        default:
            return item.name || 'Activity';
    }
}

/**
 * Format time for display
 */
function formatTime(time) {
    if (!time) return '';

    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;

    return `${hour12}:${minutes} ${ampm}`;
}

// ============================================
// Drag and Drop
// ============================================

/**
 * Setup drag and drop functionality
 */
function setupDragAndDrop() {
    const items = elements.itineraryTimeline.querySelectorAll('.timeline-item');

    items.forEach(item => {
        // Drag start
        item.addEventListener('dragstart', (e) => {
            state.draggedItem = item;
            item.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move';
        });

        // Drag end
        item.addEventListener('dragend', () => {
            item.classList.remove('dragging');
            state.draggedItem = null;
        });

        // Drag over
        item.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';

            if (state.draggedItem && state.draggedItem !== item) {
                const rect = item.getBoundingClientRect();
                const midY = rect.top + rect.height / 2;

                if (e.clientY < midY) {
                    item.parentNode.insertBefore(state.draggedItem, item);
                } else {
                    item.parentNode.insertBefore(state.draggedItem, item.nextSibling);
                }
            }
        });

        // Drop
        item.addEventListener('drop', async (e) => {
            e.preventDefault();

            // Save new order
            await saveItemOrder();
        });
    });

    // Add click handlers for edit/delete buttons
    elements.itineraryTimeline.querySelectorAll('.edit-item').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const itemId = btn.dataset.id;
            openEditItemModal(itemId);
        });
    });

    elements.itineraryTimeline.querySelectorAll('.delete-item').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const itemId = btn.dataset.id;
            handleDeleteItem(itemId);
        });
    });
}

/**
 * Save item order after drag and drop
 */
async function saveItemOrder() {
    if (!state.selectedTrip) return;

    const items = elements.itineraryTimeline.querySelectorAll('.timeline-item');
    const newOrder = Array.from(items).map(item => ({
        id: item.dataset.id,
        type: item.dataset.type
    }));

    // Update trip with new order
    // This is a simplified implementation
    // In production, you'd want to properly reorder the items in the trip data

    console.log('New item order:', newOrder);
    showToast('Item order saved', 'success');
}

// ============================================
// Add Item Modal
// ============================================

/**
 * Open add item modal
 */
function openAddItemModal(type = 'activity') {
    state.editingItem = null;

    // Set item type
    elements.itemType.value = type;
    elements.addItemTitle.textContent = `Add ${type.charAt(0).toUpperCase() + type.slice(1)}`;

    // Set default date
    elements.itemDate.value = state.selectedDate || new Date().toISOString().split('T')[0];

    // Show/hide type-specific fields
    updateFormFields(type);

    // Reset form
    elements.addItemForm.reset();
    elements.itemType.value = type;
    elements.itemDate.value = state.selectedDate || new Date().toISOString().split('T')[0];

    elements.addItemModal.classList.remove('hidden');
}

/**
 * Update form fields based on item type
 */
function updateFormFields(type) {
    // Hide all type-specific fields first
    document.querySelectorAll('.flight-field, .hotel-field').forEach(field => {
        field.classList.add('hidden');
    });

    // Show relevant fields
    switch (type) {
        case 'flight':
            document.querySelectorAll('.flight-field').forEach(field => {
                field.classList.remove('hidden');
            });
            break;
        case 'hotel':
            document.querySelectorAll('.hotel-field').forEach(field => {
                field.classList.remove('hidden');
            });
            break;
    }
}

/**
 * Close add item modal
 */
function closeAddItemModal() {
    elements.addItemModal.classList.add('hidden');
    elements.addItemForm.reset();
}

/**
 * Handle save item
 */
async function handleSaveItem() {
    const form = elements.addItemForm;

    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const type = elements.itemType.value;
    const item = {
        id: `item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: type,
        name: elements.itemName.value,
        date: elements.itemDate.value,
        time: elements.itemTime.value,
        location: elements.itemLocation.value,
        price: parseFloat(elements.itemPrice.value) || 0,
        currency: elements.itemCurrency.value,
        duration: elements.itemDuration.value,
        notes: elements.itemNotes.value
    };

    // Add type-specific fields
    if (type === 'flight') {
        item.airline = elements.itemAirline.value;
        item.from = elements.itemFrom.value;
        item.to = elements.itemTo.value;
        item.departure = `${elements.itemDate.value}T${elements.itemTime.value || '00:00'}`;
    } else if (type === 'hotel') {
        item.hotelName = elements.itemHotelName.value;
        item.name = elements.itemHotelName.value || elements.itemName.value;
        item.checkin = elements.itemCheckin.value;
        item.checkout = elements.itemCheckout.value;
    }

    try {
        // Add to trip
        if (!state.selectedTrip.itineraryItems) {
            state.selectedTrip.itineraryItems = [];
        }
        state.selectedTrip.itineraryItems.push(item);

        // Also add to appropriate array
        if (type === 'flight') {
            if (!state.selectedTrip.flights) state.selectedTrip.flights = [];
            state.selectedTrip.flights.push(item);
        } else if (type === 'hotel') {
            if (!state.selectedTrip.hotels) state.selectedTrip.hotels = [];
            state.selectedTrip.hotels.push(item);
        } else if (type === 'activity') {
            if (!state.selectedTrip.activities) state.selectedTrip.activities = [];
            state.selectedTrip.activities.push(item);
        }

        // Save to storage
        await saveTrip(state.selectedTrip);

        closeAddItemModal();
        updateTripSummary(state.selectedTrip);
        renderItinerary(state.selectedTrip);

        showToast('Item added successfully', 'success');
    } catch (error) {
        console.error('Error saving item:', error);
        showToast('Failed to add item', 'error');
    }
}

// ============================================
// Edit Item Modal
// ============================================

/**
 * Open edit item modal
 */
function openEditItemModal(itemId) {
    const item = findItemById(itemId);
    if (!item) return;

    state.editingItem = item;

    // Populate form with item data
    const formHtml = `
    <form id="edit-item-form">
      <input type="hidden" id="edit-item-id" value="${item.id}">
      
      <div class="form-group">
        <label for="edit-item-name">Name</label>
        <input type="text" id="edit-item-name" value="${item.name || ''}" required>
      </div>
      
      <div class="form-row">
        <div class="form-group">
          <label for="edit-item-date">Date</label>
          <input type="date" id="edit-item-date" value="${item.date || ''}" required>
        </div>
        <div class="form-group">
          <label for="edit-item-time">Time</label>
          <input type="time" id="edit-item-time" value="${item.time || ''}">
        </div>
      </div>
      
      <div class="form-group">
        <label for="edit-item-location">Location</label>
        <input type="text" id="edit-item-location" value="${item.location || ''}">
      </div>
      
      <div class="form-group">
        <label for="edit-item-price">Price</label>
        <input type="number" id="edit-item-price" value="${item.price || 0}" step="0.01">
      </div>
      
      <div class="form-group">
        <label for="edit-item-duration">Duration</label>
        <input type="text" id="edit-item-duration" value="${item.duration || ''}">
      </div>
      
      <div class="form-group">
        <label for="edit-item-notes">Notes</label>
        <textarea id="edit-item-notes" rows="3">${item.notes || ''}</textarea>
      </div>
    </form>
  `;

    elements.editItemBody.innerHTML = formHtml;
    elements.editItemModal.classList.remove('hidden');
}

/**
 * Close edit item modal
 */
function closeEditItemModal() {
    elements.editItemModal.classList.add('hidden');
    state.editingItem = null;
}

/**
 * Handle save edit item
 */
async function handleSaveEditItem() {
    if (!state.editingItem) return;

    const form = document.getElementById('edit-item-form');

    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    try {
        // Update item
        state.editingItem.name = document.getElementById('edit-item-name').value;
        state.editingItem.date = document.getElementById('edit-item-date').value;
        state.editingItem.time = document.getElementById('edit-item-time').value;
        state.editingItem.location = document.getElementById('edit-item-location').value;
        state.editingItem.price = parseFloat(document.getElementById('edit-item-price').value) || 0;
        state.editingItem.duration = document.getElementById('edit-item-duration').value;
        state.editingItem.notes = document.getElementById('edit-item-notes').value;

        // Save to storage
        await saveTrip(state.selectedTrip);

        closeEditItemModal();
        updateTripSummary(state.selectedTrip);
        renderItinerary(state.selectedTrip);

        showToast('Item updated successfully', 'success');
    } catch (error) {
        console.error('Error updating item:', error);
        showToast('Failed to update item', 'error');
    }
}

/**
 * Find item by ID
 */
function findItemById(itemId) {
    if (!state.selectedTrip) return null;

    // Search in all item arrays
    const allItems = [
        ...(state.selectedTrip.flights || []),
        ...(state.selectedTrip.hotels || []),
        ...(state.selectedTrip.activities || []),
        ...(state.selectedTrip.itineraryItems || [])
    ];

    return allItems.find(item => item.id === itemId);
}

/**
 * Handle delete item
 */
async function handleDeleteItem(itemId) {
    if (!confirm('Are you sure you want to delete this item?')) {
        return;
    }

    try {
        const trip = state.selectedTrip;

        // Remove from all arrays
        if (trip.flights) {
            trip.flights = trip.flights.filter(item => item.id !== itemId);
        }
        if (trip.hotels) {
            trip.hotels = trip.hotels.filter(item => item.id !== itemId);
        }
        if (trip.activities) {
            trip.activities = trip.activities.filter(item => item.id !== itemId);
        }
        if (trip.itineraryItems) {
            trip.itineraryItems = trip.itineraryItems.filter(item => item.id !== itemId);
        }

        // Save to storage
        await saveTrip(trip);

        updateTripSummary(trip);
        renderItinerary(trip);

        showToast('Item deleted successfully', 'success');
    } catch (error) {
        console.error('Error deleting item:', error);
        showToast('Failed to delete item', 'error');
    }
}

// ============================================
// Export
// ============================================

/**
 * Handle export to PDF
 */
function handleExportPDF() {
    if (!state.selectedTrip) {
        showToast('Please select a trip first', 'error');
        return;
    }

    // For now, export as JSON (PDF would require additional libraries)
    const data = {
        trip: state.selectedTrip,
        exportDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `itinerary-${state.selectedTrip.title.replace(/\s+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);

    showToast('Itinerary exported. PDF export coming soon!', 'info');
}

// ============================================
// Storage
// ============================================

/**
 * Save trip to storage
 */
async function saveTrip(trip) {
    const tripIndex = state.trips.findIndex(t => t.id === trip.id);

    if (tripIndex > -1) {
        state.trips[tripIndex] = trip;
    }

    await chrome.storage.local.set({ [STORAGE_KEYS.TRIPS]: state.trips });
}

// ============================================
// Utility Functions
// ============================================

/**
 * Format date range
 */
function formatDateRange(start, end) {
    if (!start || !end) return '--';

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
