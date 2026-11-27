// =========================================
// CORE CALCULATORS, STORAGE & VALIDATION
// =========================================

const CURRENT_USER_KEY = 'fuelpulse_current_user';

// Protect Dashboard Route
const currentUser = JSON.parse(localStorage.getItem(CURRENT_USER_KEY));
if (!currentUser) {
    window.location.href = 'index.html';
}

// Account-specific LocalStorage keys
const TRIPS_STORAGE_KEY = `fuelpulse_trips_${currentUser.id}`;
const VEHICLES_STORAGE_KEY = `fuelpulse_vehicles_${currentUser.id}`;
const THEME_STORAGE_KEY = `fuelpulse_theme_${currentUser.id}`;

// Helper: Get user trips
function getUserTrips() {
    return JSON.parse(localStorage.getItem(TRIPS_STORAGE_KEY)) || [];
}

// Helper: Save user trips
function saveUserTrips(trips) {
    localStorage.setItem(TRIPS_STORAGE_KEY, JSON.stringify(trips));
}

// Helper: Get user vehicles
function getUserVehicles() {
    return JSON.parse(localStorage.getItem(VEHICLES_STORAGE_KEY)) || [];
}

// Helper: Save user vehicles
function saveUserVehicles(vehicles) {
    localStorage.setItem(VEHICLES_STORAGE_KEY, JSON.stringify(vehicles));
}

// Toast Notification Helper
function showNotification(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type === 'error' ? 'error' : ''}`;
    const icon = type === 'error' ? 'fa-exclamation-circle' : 'fa-check-circle';

    toast.innerHTML = `<i class="fas ${icon}"></i> <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3500);
}

// Validate positive numeric input
function isValidPositiveNumber(val) {
    return !isNaN(val) && isFinite(val) && val > 0;
}

// Reset Calculator Form & Hide Result
function resetCalc(formId, resultId) {
    document.getElementById(formId).reset();
    const resultBox = document.getElementById(resultId);
    resultBox.classList.add('hidden');
    resultBox.innerHTML = '';
    showNotification('Calculator fields cleared.');
}

// =========================================
// 1. MILEAGE CALCULATOR
// Formula: Mileage = Distance / Fuel Consumed
// =========================================
function calculateMileage(event) {
    event.preventDefault();

    const distance = parseFloat(document.getElementById('milDistance').value);
    const fuel = parseFloat(document.getElementById('milFuel').value);

    if (!isValidPositiveNumber(distance) || !isValidPositiveNumber(fuel)) {
        showNotification('Please enter positive values greater than zero for distance and fuel.', 'error');
        return;
    }

    const mileage = distance / fuel;
    const resultBox = document.getElementById('mileageResult');

    resultBox.innerHTML = `
        <h4><i class="fas fa-check-circle"></i> Calculated Vehicle Mileage</h4>
        <p class="result-highlight">${mileage.toFixed(2)} km/litre</p>
        <small>Based on ${distance} km travelled using ${fuel} litres of fuel.</small>
    `;
    resultBox.classList.remove('hidden');
    showNotification(`Mileage calculated: ${mileage.toFixed(2)} km/L`);
}

// =========================================
// 2. FUEL CONSUMPTION CALCULATOR
// Formula: Required Fuel = Distance / Mileage
// =========================================
function calculateFuelConsumption(event) {
    event.preventDefault();

    const distance = parseFloat(document.getElementById('conDistance').value);
    const mileage = parseFloat(document.getElementById('conMileage').value);

    if (!isValidPositiveNumber(distance) || !isValidPositiveNumber(mileage)) {
        showNotification('Please enter valid positive numbers for distance and mileage.', 'error');
        return;
    }

    const requiredFuel = distance / mileage;
    const resultBox = document.getElementById('consumptionResult');

    resultBox.innerHTML = `
        <h4><i class="fas fa-gas-pump"></i> Estimated Fuel Required</h4>
        <p class="result-highlight">${requiredFuel.toFixed(2)} Litres</p>
        <small>To cover ${distance} km at ${mileage} km/L mileage.</small>
    `;
    resultBox.classList.remove('hidden');
    showNotification(`Required fuel: ${requiredFuel.toFixed(2)} Litres`);
}

// =========================================
// 3. TRIP COST CALCULATOR & SAVE TO HISTORY
// Formula:
// Fuel Required = Distance / Mileage
// Trip Cost = Fuel Required × Fuel Price
// =========================================
function calculateTripCost(event) {
    event.preventDefault();

    const startLoc = document.getElementById('tripStart').value.trim();
    const endLoc = document.getElementById('tripEnd').value.trim();
    const distance = parseFloat(document.getElementById('tripDistance').value);
    const mileage = parseFloat(document.getElementById('tripMileage').value);
    const fuelPrice = parseFloat(document.getElementById('tripFuelPrice').value);

    if (!startLoc || !endLoc) {
        showNotification('Please enter both starting location and destination.', 'error');
        return;
    }

    if (!isValidPositiveNumber(distance) || !isValidPositiveNumber(mileage) || !isValidPositiveNumber(fuelPrice)) {
        showNotification('Distance, mileage, and fuel price must be greater than zero.', 'error');
        return;
    }

    const fuelRequired = distance / mileage;
    const totalCost = fuelRequired * fuelPrice;

    // Get selected vehicle name if any
    const vehicleSelect = document.getElementById('activeVehicleSelect');
    const selectedVehicleName = vehicleSelect.value
        ? vehicleSelect.options[vehicleSelect.selectedIndex].dataset.name
        : 'Custom Vehicle';

    // Save trip record to LocalStorage
    const newTrip = {
        id: 'trip_' + Date.now(),
        date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
        monthYear: new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }),
        start: startLoc,
        destination: endLoc,
        vehicle: selectedVehicleName,
        distance: parseFloat(distance.toFixed(2)),
        fuelUsed: parseFloat(fuelRequired.toFixed(2)),
        mileage: parseFloat(mileage.toFixed(2)),
        cost: parseFloat(totalCost.toFixed(2))
    };

    const trips = getUserTrips();
    trips.unshift(newTrip);
    saveUserTrips(trips);

    // Display Result
    const resultBox = document.getElementById('tripCostResult');
    resultBox.innerHTML = `
        <h4><i class="fas fa-route"></i> Trip Summary (${startLoc} → ${endLoc})</h4>
        <p>Fuel Required: <strong>${fuelRequired.toFixed(2)} Litres</strong></p>
        <p class="result-highlight">Total Trip Cost: ₹${totalCost.toFixed(2)}</p>
        <small><i class="fas fa-save"></i> Trip automatically saved to Trip History!</small>
    `;
    resultBox.classList.remove('hidden');

    showNotification(`Trip saved! Total Cost: ₹${totalCost.toFixed(2)}`);

    // Refresh dashboard stats, tables, and charts
    if (typeof refreshAllDashboardData === 'function') {
        refreshAllDashboardData();
    }
}

// =========================================
// 4. DISTANCE CALCULATOR
// Formula: Maximum Distance = Available Fuel × Mileage
// =========================================
function calculateMaxDistance(event) {
    event.preventDefault();

    const availableFuel = parseFloat(document.getElementById('distFuel').value);
    const mileage = parseFloat(document.getElementById('distMileage').value);

    if (!isValidPositiveNumber(availableFuel) || !isValidPositiveNumber(mileage)) {
        showNotification('Please enter valid positive numbers for available fuel and mileage.', 'error');
        return;
    }

    const maxDistance = availableFuel * mileage;
    const resultBox = document.getElementById('distanceResult');

    resultBox.innerHTML = `
        <h4><i class="fas fa-road"></i> Maximum Travel Range</h4>
        <p class="result-highlight">${maxDistance.toFixed(2)} km</p>
        <small>With ${availableFuel} litres of fuel at ${mileage} km/L.</small>
    `;
    resultBox.classList.remove('hidden');
    showNotification(`Maximum range: ${maxDistance.toFixed(2)} km`);
}