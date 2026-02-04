// Ordra Economic Calendar
// Fetches and displays economic events

const PROXY_URL = 'https://api.allorigins.win/raw?url=';
const TRADING_ECONOMICS_URL = 'https://tradingeconomics.com/calendar';

// Sample data for today (fallback)
const sampleEvents = [
    { time: '08:30', impact: 'high', currency: 'USD', name: 'Initial Jobless Claims', forecast: '215K', previous: '207K', actual: '' },
    { time: '08:30', impact: 'medium', currency: 'USD', name: 'Continuing Jobless Claims', forecast: '1.87M', previous: '1.858M', actual: '' },
    { time: '08:30', impact: 'medium', currency: 'USD', name: 'Unit Labor Costs QoQ Prel', forecast: '3.2%', previous: '0.8%', actual: '' },
    { time: '08:30', impact: 'medium', currency: 'USD', name: 'Nonfarm Productivity QoQ Prel', forecast: '1.4%', previous: '2.2%', actual: '' },
    { time: '09:45', impact: 'medium', currency: 'USD', name: 'S&P Global Services PMI Final', forecast: '52.8', previous: '56.8', actual: '' },
    { time: '10:00', impact: 'high', currency: 'USD', name: 'ISM Services PMI', forecast: '54.0', previous: '54.1', actual: '' },
    { time: '10:00', impact: 'medium', currency: 'USD', name: 'Factory Orders MoM', forecast: '-0.5%', previous: '-0.4%', actual: '' },
    { time: '10:30', impact: 'medium', currency: 'USD', name: 'EIA Natural Gas Storage', forecast: '-174B', previous: '-321B', actual: '' },
    { time: '11:00', impact: 'low', currency: 'USD', name: 'Crude Oil Inventories', forecast: '+2.0M', previous: '-0.25M', actual: '' },
    { time: '13:00', impact: 'low', currency: 'USD', name: '8-Week Bill Auction', forecast: '', previous: '4.245%', actual: '' },
    { time: '16:30', impact: 'medium', currency: 'USD', name: 'Fed Balance Sheet', forecast: '', previous: '$6.81T', actual: '' },
];

// State
let events = [];
let currentFilter = 'all';

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    updateDateDisplay();
    loadEvents();
    setupFilters();
    
    // Update countdown every second
    setInterval(updateNextEvent, 1000);
    
    // Refresh events every 5 minutes
    setInterval(loadEvents, 5 * 60 * 1000);
});

function updateDateDisplay() {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('current-date').textContent = now.toLocaleDateString('en-US', options);
}

async function loadEvents() {
    try {
        // Try to fetch from API
        const data = await fetchCalendarData();
        events = data.length > 0 ? data : sampleEvents;
    } catch (error) {
        console.log('Using sample data:', error);
        events = sampleEvents;
    }
    
    renderEvents();
    updateNextEvent();
}

async function fetchCalendarData() {
    // For now, use sample data
    // In production, would fetch from TradingEconomics API or scrape
    return sampleEvents;
}

function setupFilters() {
    const buttons = document.querySelectorAll('.filter-btn');
    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            buttons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.impact;
            renderEvents();
        });
    });
}

function renderEvents() {
    const container = document.getElementById('events-body');
    
    let filtered = events;
    if (currentFilter !== 'all') {
        filtered = events.filter(e => e.impact === currentFilter);
    }
    
    if (filtered.length === 0) {
        container.innerHTML = '<div class="loading">No events for this filter</div>';
        return;
    }
    
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    container.innerHTML = filtered.map(event => {
        const [hours, minutes] = event.time.split(':').map(Number);
        const eventMinutes = hours * 60 + minutes;
        const isPast = eventMinutes < currentTime;
        
        return `
            <div class="event-row ${isPast ? 'past' : ''}" data-impact="${event.impact}">
                <div class="event-time">${formatTime(event.time)}</div>
                <div><span class="impact-badge impact-${event.impact}"></span></div>
                <div class="event-name">
                    <span class="currency">${event.currency}</span>
                    ${event.name}
                </div>
                <div class="col-forecast">${event.forecast || '-'}</div>
                <div class="col-previous">${event.previous || '-'}</div>
                <div class="col-actual">
                    <span class="actual-value ${getActualClass(event)}">${event.actual || '-'}</span>
                </div>
            </div>
        `;
    }).join('');
}

function formatTime(time) {
    const [hours, minutes] = time.split(':').map(Number);
    const suffix = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
    return `${displayHours}:${minutes.toString().padStart(2, '0')} ${suffix}`;
}

function getActualClass(event) {
    if (!event.actual || !event.forecast) return '';
    
    const actual = parseFloat(event.actual.replace(/[^0-9.-]/g, ''));
    const forecast = parseFloat(event.forecast.replace(/[^0-9.-]/g, ''));
    
    if (isNaN(actual) || isNaN(forecast)) return '';
    
    // For most indicators, higher is better (bullish)
    // This is simplified - would need indicator-specific logic
    if (actual > forecast) return 'positive';
    if (actual < forecast) return 'negative';
    return '';
}

function updateNextEvent() {
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    
    // Find next upcoming event
    const upcoming = events.filter(event => {
        const [hours, minutes] = event.time.split(':').map(Number);
        return hours * 60 + minutes > currentMinutes;
    });
    
    const nextTimeEl = document.getElementById('next-time');
    const nextCountdownEl = document.getElementById('next-countdown');
    const nextNameEl = document.getElementById('next-name');
    
    if (upcoming.length === 0) {
        nextTimeEl.textContent = '--:--';
        nextCountdownEl.textContent = 'No more events today';
        nextNameEl.textContent = 'Check back tomorrow';
        return;
    }
    
    const next = upcoming[0];
    const [hours, minutes] = next.time.split(':').map(Number);
    const eventMinutes = hours * 60 + minutes;
    const diffMinutes = eventMinutes - currentMinutes;
    
    nextTimeEl.textContent = formatTime(next.time);
    nextNameEl.textContent = `${next.currency} ${next.name}`;
    
    if (diffMinutes <= 0) {
        nextCountdownEl.textContent = 'NOW';
        nextCountdownEl.style.background = '#ef4444';
    } else if (diffMinutes < 60) {
        nextCountdownEl.textContent = `in ${diffMinutes}m`;
        nextCountdownEl.style.background = diffMinutes <= 5 ? '#ef4444' : '#8b5cf6';
    } else {
        const hrs = Math.floor(diffMinutes / 60);
        const mins = diffMinutes % 60;
        nextCountdownEl.textContent = `in ${hrs}h ${mins}m`;
        nextCountdownEl.style.background = '#8b5cf6';
    }
}

// Future: API integration
async function fetchFromTradingEconomics() {
    // Would need backend proxy for CORS
    // Or use their official API with key
    const response = await fetch(`${PROXY_URL}${encodeURIComponent(TRADING_ECONOMICS_URL)}`);
    const html = await response.text();
    // Parse HTML and extract events
    return [];
}
