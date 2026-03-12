/**
 * Travel Planner - Content Script
 * Extracts travel data from supported booking websites
 * Focus on Southeast Asian travel platforms
 */

// ============================================
// Site Configuration & Patterns
// ============================================

const SITE_PATTERNS = {
    // Traveloka (Indonesia, Malaysia, Thailand, Vietnam, Philippines)
    traveloka: {
        name: 'Traveloka',
        domains: ['traveloka.com', 'traveloka.co.id', 'traveloka.co.th', 'traveloka.com.my', 'traveloka.vn', 'traveloka.com.ph'],
        type: 'multi',
        patterns: {
            flight: /\/flight\//i,
            hotel: /\/hotel\//i,
            package: /\/package\//i
        },
        selectors: {
            title: 'h1, [class*="title"], [data-testid*="title"]',
            price: '[class*="price"], [data-testid*="price"], .price-value',
            destination: '[class*="destination"], [class*="location"], [data-testid*="destination"]',
            departureDate: '[class*="departure"], [class*="date-depart"]',
            returnDate: '[class*="return"], [class*="date-return"]',
            airline: '[class*="airline"], [class*="carrier"]',
            hotelName: '[class*="hotel-name"], h1',
            rating: '[class*="rating"], [class*="score"]',
            roomType: '[class*="room"], [class*="type"]'
        }
    },

    // AirAsia Go
    airasia: {
        name: 'AirAsia Go',
        domains: ['airasia.com', 'airasiago.com'],
        type: 'flight',
        patterns: {
            flight: /\/flights\//i,
            hotel: /\/hotels\//i
        },
        selectors: {
            title: 'h1, .flight-title, [class*="title"]',
            price: '.fare-price, [class*="price"], .total-price',
            destination: '.destination, [class*="dest"]',
            departureDate: '.depart-date, [class*="departure"]',
            returnDate: '.return-date, [class*="return"]',
            airline: '.airline-name, [class*="carrier"]'
        }
    },

    // Booking.com
    booking: {
        name: 'Booking.com',
        domains: ['booking.com'],
        type: 'hotel',
        patterns: {
            hotel: /\/hotel\//i,
            search: /\/searchresults/i
        },
        selectors: {
            title: 'h2.hotel-name, h1',
            price: '.bui-price-display__value, .price, [class*="price"]',
            destination: '.hp_address_subtitle, [class*="address"]',
            rating: '[class*="review-score"], .review-score',
            roomType: '.room-type, [class*="room"]'
        }
    },

    // Agoda
    agoda: {
        name: 'Agoda',
        domains: ['agoda.com'],
        type: 'hotel',
        patterns: {
            hotel: /\/hotel\//i,
            search: /\/search/i
        },
        selectors: {
            title: 'h1.HeaderCerebrum__Title, h1',
            price: '.price-value, [class*="price"], .PriceDisplay',
            destination: '.AddressRow, [class*="address"]',
            rating: '.ReviewScore, [class*="rating"]',
            roomType: '.RoomType, [class*="room"]'
        }
    },

    // Trip.com
    trip: {
        name: 'Trip.com',
        domains: ['trip.com'],
        type: 'multi',
        patterns: {
            flight: /\/flights\//i,
            hotel: /\/hotels\//i
        },
        selectors: {
            title: 'h1, [class*="title"]',
            price: '[class*="price"], .price',
            destination: '[class*="destination"], [class*="location"]',
            departureDate: '[class*="departure"], [class*="date"]',
            rating: '[class*="rating"], [class*="score"]'
        }
    },

    // Skyscanner
    skyscanner: {
        name: 'Skyscanner',
        domains: ['skyscanner.com', 'skyscanner.net'],
        type: 'flight',
        patterns: {
            flight: /\/transport\/flights\//i
        },
        selectors: {
            title: 'h1, [class*="title"]',
            price: '[class*="price"], .price',
            destination: '[class*="destination"]',
            departureDate: '[class*="departure"], [class*="date"]',
            returnDate: '[class*="return"]'
        }
    },

    // Kayak
    kayak: {
        name: 'Kayak',
        domains: ['kayak.com'],
        type: 'multi',
        patterns: {
            flight: /\/flights\//i,
            hotel: /\/hotels\//i
        },
        selectors: {
            title: 'h1, [class*="title"]',
            price: '[class*="price"], .price',
            destination: '[class*="destination"]',
            departureDate: '[class*="departure"], [class*="date"]'
        }
    },

    // Tiket.com (Indonesia)
    tiket: {
        name: 'Tiket.com',
        domains: ['tiket.com'],
        type: 'multi',
        patterns: {
            flight: /\/pesawat\//i,
            hotel: /\/hotel\//i
        },
        selectors: {
            title: 'h1, [class*="title"]',
            price: '[class*="price"], .price',
            destination: '[class*="destination"], [class*="lokasi"]',
            departureDate: '[class*="departure"], [class*="tanggal"]',
            airline: '[class*="airline"], [class*="maskapai"]'
        }
    },

    // Wego
    wego: {
        name: 'Wego',
        domains: ['wego.com'],
        type: 'multi',
        patterns: {
            flight: /\/flights\//i,
            hotel: /\/hotels\//i
        },
        selectors: {
            title: 'h1, [class*="title"]',
            price: '[class*="price"], .price',
            destination: '[class*="destination"]',
            departureDate: '[class*="departure"], [class*="date"]'
        }
    },

    // MakeMyTrip
    makemytrip: {
        name: 'MakeMyTrip',
        domains: ['makemytrip.com'],
        type: 'multi',
        patterns: {
            flight: /\/flights\//i,
            hotel: /\/hotels\//i
        },
        selectors: {
            title: 'h1, [class*="title"]',
            price: '[class*="price"], .price',
            destination: '[class*="destination"]',
            departureDate: '[class*="departure"], [class*="date"]'
        }
    },

    // Expedia
    expedia: {
        name: 'Expedia',
        domains: ['expedia.com'],
        type: 'multi',
        patterns: {
            flight: /\/Flights\//i,
            hotel: /\/Hotel\//i
        },
        selectors: {
            title: 'h1, [class*="title"]',
            price: '[class*="price"], .price',
            destination: '[class*="destination"]',
            departureDate: '[class*="departure"], [class*="date"]'
        }
    },

    // Garuda Indonesia
    garuda: {
        name: 'Garuda Indonesia',
        domains: ['garuda-indonesia.com'],
        type: 'flight',
        patterns: {
            flight: /\/flight\//i
        },
        selectors: {
            title: 'h1, [class*="title"]',
            price: '[class*="price"], .price',
            destination: '[class*="destination"]',
            departureDate: '[class*="departure"], [class*="date"]',
            airline: '.airline-name'
        }
    },

    // Thai Airways
    thai: {
        name: 'Thai Airways',
        domains: ['thaiairways.com'],
        type: 'flight',
        patterns: {
            flight: /\/flight\//i
        },
        selectors: {
            title: 'h1, [class*="title"]',
            price: '[class*="price"], .price',
            destination: '[class*="destination"]',
            departureDate: '[class*="departure"], [class*="date"]'
        }
    },

    // Singapore Airlines
    singaporeair: {
        name: 'Singapore Airlines',
        domains: ['singaporeair.com'],
        type: 'flight',
        patterns: {
            flight: /\/flight\//i
        },
        selectors: {
            title: 'h1, [class*="title"]',
            price: '[class*="price"], .price',
            destination: '[class*="destination"]',
            departureDate: '[class*="departure"], [class*="date"]'
        }
    },

    // Malaysia Airlines
    malaysia: {
        name: 'Malaysia Airlines',
        domains: ['malaysiaairlines.com'],
        type: 'flight',
        patterns: {
            flight: /\/flight\//i
        },
        selectors: {
            title: 'h1, [class*="title"]',
            price: '[class*="price"], .price',
            destination: '[class*="destination"]',
            departureDate: '[class*="departure"], [class*="date"]'
        }
    },

    // Vietnam Airlines
    vietnam: {
        name: 'Vietnam Airlines',
        domains: ['vietnamairlines.com'],
        type: 'flight',
        patterns: {
            flight: /\/flight\//i
        },
        selectors: {
            title: 'h1, [class*="title"]',
            price: '[class*="price"], .price',
            destination: '[class*="destination"]',
            departureDate: '[class*="departure"], [class*="date"]'
        }
    },

    // Pegipegi (Indonesia)
    pegipegi: {
        name: 'Pegipegi',
        domains: ['pegipegi.com'],
        type: 'multi',
        patterns: {
            flight: /\/pesawat\//i,
            hotel: /\/hotel\//i
        },
        selectors: {
            title: 'h1, [class*="title"]',
            price: '[class*="price"], .price',
            destination: '[class*="destination"]',
            departureDate: '[class*="departure"], [class*="tanggal"]'
        }
    },

    // Nusatrip (Indonesia)
    nusatrip: {
        name: 'Nusatrip',
        domains: ['nusatrip.com'],
        type: 'multi',
        patterns: {
            flight: /\/flight\//i,
            hotel: /\/hotel\//i
        },
        selectors: {
            title: 'h1, [class*="title"]',
            price: '[class*="price"], .price',
            destination: '[class*="destination"]',
            departureDate: '[class*="departure"], [class*="date"]'
        }
    },

    // Airbnb
    airbnb: {
        name: 'Airbnb',
        domains: ['airbnb.com'],
        type: 'hotel',
        patterns: {
            hotel: /\/rooms\//i
        },
        selectors: {
            title: 'h1, [class*="title"]',
            price: '[class*="price"], .price',
            destination: '[class*="location"], [class*="address"]',
            rating: '[class*="rating"], [class*="review"]'
        }
    }
};

// ============================================
// State
// ============================================

let currentSite = null;
let pageType = null;

// ============================================
// Message Handlers
// ============================================

/**
 * Listen for messages from popup and background scripts
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log('Content script received message:', message);

    switch (message.action) {
        case 'detectSite':
            const detectionResult = detectCurrentSite();
            sendResponse(detectionResult);
            break;

        case 'extractData':
            const extractedData = extractTravelData();
            sendResponse(extractedData);
            break;

        case 'getPrice':
            const price = extractPrice();
            sendResponse({ price });
            break;

        default:
            sendResponse({ error: 'Unknown action' });
    }

    return true; // Keep message channel open for async response
});

// ============================================
// Site Detection
// ============================================

/**
 * Detect if current page is a supported travel site
 */
function detectCurrentSite() {
    const url = window.location.href;
    const hostname = window.location.hostname.replace('www.', '');

    for (const [siteKey, siteConfig] of Object.entries(SITE_PATTERNS)) {
        // Check if hostname matches any domain
        const domainMatch = siteConfig.domains.some(domain => {
            const cleanDomain = domain.replace('www.', '');
            return hostname.includes(cleanDomain) || cleanDomain.includes(hostname);
        });

        if (domainMatch) {
            // Determine page type
            pageType = determinePageType(url, siteConfig);
            currentSite = { key: siteKey, ...siteConfig, pageType };

            console.log('Site detected:', currentSite);

            return {
                detected: true,
                site: currentSite,
                url: url
            };
        }
    }

    currentSite = null;
    pageType = null;

    return {
        detected: false,
        site: null,
        url: url
    };
}

/**
 * Determine the type of page (flight, hotel, package)
 */
function determinePageType(url, siteConfig) {
    for (const [type, pattern] of Object.entries(siteConfig.patterns)) {
        if (pattern.test(url)) {
            return type;
        }
    }
    return 'unknown';
}

// ============================================
// Data Extraction
// ============================================

/**
 * Extract travel data from current page
 */
function extractTravelData() {
    if (!currentSite) {
        return { error: 'Not a supported travel site' };
    }

    try {
        const data = {
            title: extractTitle(),
            destination: extractDestination(),
            departureDate: extractDepartureDate(),
            returnDate: extractReturnDate(),
            totalCost: extractPrice(),
            currency: extractCurrency(),
            flights: extractFlights(),
            hotels: extractHotels(),
            activities: extractActivities(),
            notes: extractNotes(),
            url: window.location.href,
            source: currentSite.name,
            extractedAt: new Date().toISOString()
        };

        console.log('Extracted data:', data);
        return data;
    } catch (error) {
        console.error('Error extracting data:', error);
        return { error: error.message };
    }
}

/**
 * Extract title from page
 */
function extractTitle() {
    const selectors = currentSite.selectors.title;
    const element = querySelector(selectors);
    return element?.textContent?.trim() || document.title;
}

/**
 * Extract destination
 */
function extractDestination() {
    const selectors = currentSite.selectors.destination;
    const element = querySelector(selectors);

    if (element) {
        return element.textContent.trim();
    }

    // Try to extract from URL
    const urlMatch = window.location.href.match(/(?:to|destination|hotel|location)[\/-]([^\/\?]+)/i);
    return urlMatch ? urlMatch[1].replace(/-/g, ' ') : 'Unknown';
}

/**
 * Extract departure date
 */
function extractDepartureDate() {
    const selectors = currentSite.selectors.departureDate;
    const element = querySelector(selectors);

    if (element) {
        return parseDate(element.textContent);
    }

    // Try to extract from URL
    const urlMatch = window.location.href.match(/(?:depart|departure|from|start)[\/-](\d{4}-\d{2}-\d{2})/i);
    return urlMatch ? urlMatch[1] : null;
}

/**
 * Extract return date
 */
function extractReturnDate() {
    const selectors = currentSite.selectors.returnDate;
    const element = querySelector(selectors);

    if (element) {
        return parseDate(element.textContent);
    }

    // Try to extract from URL
    const urlMatch = window.location.href.match(/(?:return|to|end)[\/-](\d{4}-\d{2}-\d{2})/i);
    return urlMatch ? urlMatch[1] : null;
}

/**
 * Extract price from page
 */
function extractPrice() {
    const selectors = currentSite.selectors.price;
    const elements = document.querySelectorAll(selectors);

    for (const element of elements) {
        const priceText = element.textContent.trim();
        const price = parsePrice(priceText);
        if (price > 0) {
            return price;
        }
    }

    return 0;
}

/**
 * Extract currency
 */
function extractCurrency() {
    const priceSelectors = currentSite.selectors.price;
    const elements = document.querySelectorAll(priceSelectors);

    for (const element of elements) {
        const text = element.textContent;

        // Check for currency symbols
        if (text.includes('Rp')) return 'IDR';
        if (text.includes('RM')) return 'MYR';
        if (text.includes('฿')) return 'THB';
        if (text.includes('S$') || text.includes('SGD')) return 'SGD';
        if (text.includes('₫') || text.includes('VND')) return 'VND';
        if (text.includes('₱') || text.includes('PHP')) return 'PHP';
        if (text.includes('€')) return 'EUR';
        if (text.includes('£')) return 'GBP';
    }

    // Default to USD if no currency found
    return 'USD';
}

/**
 * Extract flight information
 */
function extractFlights() {
    if (pageType !== 'flight' && currentSite.type !== 'multi') {
        return [];
    }

    const flights = [];
    const airlineSelector = currentSite.selectors.airline;

    // Try to extract flight details from page
    const airlineElement = querySelector(airlineSelector);
    const airline = airlineElement?.textContent?.trim() || 'Unknown Airline';

    if (extractPrice() > 0) {
        flights.push({
            airline: airline,
            price: extractPrice(),
            departure: extractDepartureDate() || '',
            arrival: extractReturnDate() || '',
            from: extractOrigin(),
            to: extractDestination(),
            currency: extractCurrency()
        });
    }

    return flights;
}

/**
 * Extract hotel information
 */
function extractHotels() {
    if (pageType !== 'hotel' && currentSite.type !== 'multi') {
        return [];
    }

    const hotelName = extractTitle();
    const price = extractPrice();
    const rating = extractRating();
    const roomType = extractRoomType();

    if (hotelName || price > 0) {
        return [{
            name: hotelName,
            price: price,
            rating: rating,
            location: extractDestination(),
            roomType: roomType,
            currency: extractCurrency()
        }];
    }

    return [];
}

/**
 * Extract activities
 */
function extractActivities() {
    // Most booking sites don't have activities on the same page
    // This can be expanded for specific sites
    return [];
}

/**
 * Extract notes
 */
function extractNotes() {
    // Try to find any additional information
    const notes = [];

    // Check for special offers or promotions
    const promoElements = document.querySelectorAll('[class*="promo"], [class*="offer"], [class*="deal"]');
    promoElements.forEach(el => {
        const text = el.textContent.trim();
        if (text.length > 10 && text.length < 200) {
            notes.push(text);
        }
    });

    return notes.join('; ') || '';
}

/**
 * Extract origin location
 */
function extractOrigin() {
    // Try to extract from URL
    const urlMatch = window.location.href.match(/(?:from|origin)[\/-]([A-Z]{3}|[^\/\?]+)/i);
    if (urlMatch) {
        return urlMatch[1].toUpperCase();
    }

    // Try to find in page content
    const fromElements = document.querySelectorAll('[class*="from"], [class*="origin"]');
    for (const el of fromElements) {
        const text = el.textContent.trim();
        if (text.length >= 3 && text.length <= 50) {
            return text;
        }
    }

    return 'Unknown';
}

/**
 * Extract rating
 */
function extractRating() {
    const selectors = currentSite.selectors.rating;
    const element = querySelector(selectors);

    if (element) {
        const ratingText = element.textContent.trim();
        const ratingMatch = ratingText.match(/(\d+\.?\d*)/);
        return ratingMatch ? parseFloat(ratingMatch[1]) : 0;
    }

    return 0;
}

/**
 * Extract room type
 */
function extractRoomType() {
    const selectors = currentSite.selectors.roomType;
    const element = querySelector(selectors);

    return element?.textContent?.trim() || 'Standard Room';
}

// ============================================
// Utility Functions
// ============================================

/**
 * Query selector with multiple fallback selectors
 */
function querySelector(selectors) {
    if (Array.isArray(selectors)) {
        for (const selector of selectors) {
            const element = document.querySelector(selector);
            if (element) return element;
        }
        return null;
    }
    return document.querySelector(selectors);
}

/**
 * Parse price from text
 */
function parsePrice(text) {
    // Remove all non-numeric characters except decimal point
    const cleanText = text.replace(/[^\d.,]/g, '');

    // Handle different decimal separators
    let price = cleanText.replace(/,/g, '');

    // Check if the last comma is a decimal separator (European format)
    const lastComma = text.lastIndexOf(',');
    const lastDot = text.lastIndexOf('.');
    if (lastComma > lastDot && lastComma !== -1) {
        price = cleanText.replace(/\./g, '').replace(',', '.');
    }

    const parsed = parseFloat(price);
    return isNaN(parsed) ? 0 : parsed;
}

/**
 * Parse date from text
 */
function parseDate(text) {
    // Try ISO format first
    const isoMatch = text.match(/(\d{4}-\d{2}-\d{2})/);
    if (isoMatch) return isoMatch[1];

    // Try various date formats
    const date = new Date(text);
    if (!isNaN(date.getTime())) {
        return date.toISOString().split('T')[0];
    }

    return null;
}

// ============================================
// Initialize
// ============================================

// Detect site on page load
window.addEventListener('load', () => {
    detectCurrentSite();
    console.log('Travel Planner content script loaded');
});

// Also detect on URL changes (SPA navigation)
let lastUrl = location.href;
new MutationObserver(() => {
    const url = location.href;
    if (url !== lastUrl) {
        lastUrl = url;
        detectCurrentSite();
    }
}).observe(document, { subtree: true, childList: true });
