// =========================================
// DASHBOARD UI, VEHICLES, HISTORY & CHARTS
// =========================================

let expenseChartInstance = null;
let consumptionChartInstance = null;
let mileageChartInstance = null;

document.addEventListener('DOMContentLoaded', function () {
    initUserProfile();
    initTheme();
    initNavigation();
    refreshAllDashboardData();
});

// 1. Display Logged-In User Details & Logout
function initUserProfile() {
    document.getElementById('displayUsername').textContent = currentUser.username;
    document.getElementById('displayUserEmail').textContent = currentUser.email;
    document.getElementById('userAvatar').textContent = currentUser.username.charAt(0).toUpperCase();

    document.getElementById('logoutBtn').addEventListener('click', function () {
        localStorage.removeItem(CURRENT_USER_KEY);
        window.location.href = 'index.html';
    });
}

// 2. Dark Mode & Light Mode Toggle
function initTheme() {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    const themeIcon = document.getElementById('themeIcon');

    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        themeIcon.classList.replace('fa-moon', 'fa-sun');
    }

    document.getElementById('themeToggleBtn').addEventListener('click', function () {
        document.body.classList.toggle('dark-mode');
        const isDark = document.body.classList.contains('dark-mode');

        if (isDark) {
            themeIcon.classList.replace('fa-moon', 'fa-sun');
            localStorage.setItem(THEME_STORAGE_KEY, 'dark');
        } else {
            themeIcon.classList.replace('fa-sun', 'fa-moon');
            localStorage.setItem(THEME_STORAGE_KEY, 'light');
        }
        renderAnalyticsCharts();
    });
}

// 3. Sidebar Navigation & Mobile Menu
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const sidebar = document.getElementById('sidebar');

    navItems.forEach(item => {
        item.addEventListener('click', function () {
            const targetSection = this.getAttribute('data-section');
            switchSection(targetSection);
            sidebar.classList.remove('open');
        });
    });

    document.getElementById('menuToggle').addEventListener('click', () => {
        sidebar.classList.add('open');
    });

    document.getElementById('closeSidebarBtn').addEventListener('click', () => {
        sidebar.classList.remove('open');
    });
}

function switchSection(sectionId) {
    const titles = {
        dashboardSection: 'Dashboard Overview',
        calculatorsSection: 'Smart Fuel Calculators',
        vehiclesSection: 'Vehicle Management',
        historySection: 'Trip History & Records',
        analyticsSection: 'Fuel & Mileage Analytics'
    };

    document.querySelectorAll('.content-section').forEach(sec => sec.classList.remove('active'));
    document.getElementById(sectionId).classList.add('active');

    document.querySelectorAll('.nav-item').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-section') === sectionId);
    });

    document.getElementById('pageTitle').textContent = titles[sectionId] || 'Dashboard';

    if (sectionId === 'analyticsSection') {
        renderAnalyticsCharts();
    }
}

function navigateToCalculator(cardId) {
    switchSection('calculatorsSection');
    setTimeout(() => {
        const card = document.getElementById(cardId);
        if (card) {
            card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }, 100);
}

// 4. Refresh All Dashboard Stats, Tables, Vehicles & Charts
function refreshAllDashboardData() {
    updateDashboardKPIs();
    renderRecentTrips();
    renderTripHistoryTable();
    renderVehiclesList();
    populateVehicleDropdown();
    renderAnalyticsCharts();
}

// Update KPI Cards
function updateDashboardKPIs() {
    const trips = getUserTrips();
    const totalTrips = trips.length;

    let totalFuel = 0;
    let totalExpense = 0;
    let totalMileageSum = 0;

    trips.forEach(trip => {
        totalFuel += Number(trip.fuelUsed);
        totalExpense += Number(trip.cost);
        totalMileageSum += Number(trip.mileage);
    });

    const avgMileage = totalTrips > 0 ? (totalMileageSum / totalTrips) : 0;

    document.getElementById('statTotalTrips').textContent = totalTrips;
    document.getElementById('statAvgMileage').textContent = `${avgMileage.toFixed(2)} km/L`;
    document.getElementById('statTotalFuel').textContent = `${totalFuel.toFixed(2)} L`;
    document.getElementById('statTotalExpense').textContent = `₹${totalExpense.toFixed(2)}`;
}

// Render Recent Trips on Main Dashboard
function renderRecentTrips() {
    const trips = getUserTrips().slice(0, 5);
    const tbody = document.getElementById('recentTripsBody');

    if (trips.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="empty-state">No trips recorded yet. Use the Trip Cost Calculator to log a trip!</td></tr>`;
        return;
    }

    tbody.innerHTML = trips.map(trip => `
        <tr>
            <td>${trip.date}</td>
            <td><strong>${trip.start}</strong> → <strong>${trip.destination}</strong></td>
            <td>${trip.vehicle}</td>
            <td>${trip.distance} km</td>
            <td>${trip.fuelUsed} L</td>
            <td><strong>₹${trip.cost.toFixed(2)}</strong></td>
        </tr>
    `).join('');
}

// =========================================
// 5. VEHICLE MANAGEMENT
// =========================================
function addVehicle(event) {
    event.preventDefault();

    const name = document.getElementById('vehName').value.trim();
    const type = document.getElementById('vehType').value;
    const fuelType = document.getElementById('vehFuelType').value;
    const mileage = parseFloat(document.getElementById('vehMileage').value);

    if (!name) {
        showNotification('Please enter the vehicle name and model.', 'error');
        return;
    }

    if (!isValidPositiveNumber(mileage)) {
        showNotification('Vehicle mileage must be a positive number.', 'error');
        return;
    }

    const vehicles = getUserVehicles();
    vehicles.push({
        id: 'veh_' + Date.now(),
        name,
        type,
        fuelType,
        mileage: parseFloat(mileage.toFixed(2))
    });

    saveUserVehicles(vehicles);
    document.getElementById('vehicleForm').reset();
    showNotification(`${name} added to your garage!`);
    refreshAllDashboardData();
}

function deleteVehicle(vehicleId) {
    let vehicles = getUserVehicles();
    vehicles = vehicles.filter(v => v.id !== vehicleId);
    saveUserVehicles(vehicles);
    showNotification('Vehicle removed.');
    refreshAllDashboardData();
}

function renderVehiclesList() {
    const vehicles = getUserVehicles();
    const container = document.getElementById('vehiclesList');

    if (vehicles.length === 0) {
        container.innerHTML = `<p class="empty-state">No vehicles added yet. Add your bike or car on the left!</p>`;
        return;
    }

    container.innerHTML = vehicles.map(v => `
        <div class="vehicle-item">
            <div class="vehicle-item-info">
                <h4><i class="fas ${v.type === 'Bike' ? 'fa-motorcycle' : 'fa-car'}"></i> ${v.name}</h4>
                <div>
                    <span class="badge">${v.type}</span>
                    <span class="badge">${v.fuelType}</span>
                    <span class="badge badge-green">${v.mileage} km/L</span>
                </div>
            </div>
            <button class="btn btn-sm btn-danger" onclick="deleteVehicle('${v.id}')" title="Delete Vehicle">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `).join('');
}

function populateVehicleDropdown() {
    const vehicles = getUserVehicles();
    const select = document.getElementById('activeVehicleSelect');

    select.innerHTML = `<option value="">-- Select Saved Vehicle --</option>` +
        vehicles.map(v => `<option value="${v.mileage}" data-name="${v.name}">${v.name} (${v.mileage} km/L)</option>`).join('');
}

// Auto-fill mileage across calculators when vehicle is chosen
document.getElementById('activeVehicleSelect').addEventListener('change', function () {
    const selectedMileage = this.value;
    if (!selectedMileage) return;

    document.querySelectorAll('.vehicle-mileage-input').forEach(input => {
        input.value = selectedMileage;
    });

    const vehicleName = this.options[this.selectedIndex].dataset.name;
    showNotification(`Loaded ${vehicleName} (${selectedMileage} km/L) into calculators.`);
});

// =========================================
// 6. TRIP HISTORY, DELETE & CSV EXPORT
// =========================================
function renderTripHistoryTable() {
    const trips = getUserTrips();
    const tbody = document.getElementById('tripHistoryBody');

    if (trips.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9" class="empty-state">No trip records available.</td></tr>`;
        return;
    }

    tbody.innerHTML = trips.map(trip => `
        <tr>
            <td>${trip.date}</td>
            <td>${trip.start}</td>
            <td>${trip.destination}</td>
            <td>${trip.vehicle}</td>
            <td>${trip.distance}</td>
            <td>${trip.fuelUsed}</td>
            <td>${trip.mileage}</td>
            <td><strong>₹${trip.cost.toFixed(2)}</strong></td>
            <td>
                <button class="btn btn-sm btn-danger" onclick="deleteTrip('${trip.id}')" title="Delete Trip">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function deleteTrip(tripId) {
    let trips = getUserTrips();
    trips = trips.filter(t => t.id !== tripId);
    saveUserTrips(trips);
    showNotification('Trip record deleted.');
    refreshAllDashboardData();
}

document.getElementById('clearHistoryBtn').addEventListener('click', function () {
    const trips = getUserTrips();
    if (trips.length === 0) {
        showNotification('Trip history is already empty.', 'error');
        return;
    }

    if (confirm('Are you sure you want to delete all trip history? This cannot be undone.')) {
        saveUserTrips([]);
        showNotification('All trip history cleared.');
        refreshAllDashboardData();
    }
});

// CSV Export Feature
document.getElementById('exportCsvBtn').addEventListener('click', function () {
    const trips = getUserTrips();
    if (trips.length === 0) {
        showNotification('No trips available to export.', 'error');
        return;
    }

    const headers = ['Date', 'Starting Point', 'Destination', 'Vehicle', 'Distance (km)', 'Fuel Used (L)', 'Mileage (km/L)', 'Cost (INR)'];
    const rows = trips.map(t => [
        `"${t.date}"`,
        `"${t.start}"`,
        `"${t.destination}"`,
        `"${t.vehicle}"`,
        t.distance,
        t.fuelUsed,
        t.mileage,
        t.cost
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `FuelPulse_Trip_History_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();

    URL.revokeObjectURL(url);
    showNotification('Trip history exported as CSV!');
});

// =========================================
// 7. ANALYTICS CHARTS (CHART.JS)
// =========================================
function renderAnalyticsCharts() {
    if (typeof Chart === 'undefined') return;

    const trips = getUserTrips();
    const vehicles = getUserVehicles();
    const isDark = document.body.classList.contains('dark-mode');
    const textColor = isDark ? '#e2e8f0' : '#1e293b';
    const gridColor = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)';

    // Destroy existing charts before re-rendering
    if (expenseChartInstance) expenseChartInstance.destroy();
    if (consumptionChartInstance) consumptionChartInstance.destroy();
    if (mileageChartInstance) mileageChartInstance.destroy();

    // Chart 1: Monthly Fuel Expenses
    const monthlyTotals = {};
    trips.slice().reverse().forEach(t => {
        const key = t.monthYear || t.date;
        monthlyTotals[key] = (monthlyTotals[key] || 0) + t.cost;
    });

    const expenseLabels = Object.keys(monthlyTotals).length ? Object.keys(monthlyTotals) : ['No Trips Yet'];
    const expenseValues = Object.values(monthlyTotals).length ? Object.values(monthlyTotals) : [0];

    const ctx1 = document.getElementById('expenseChart').getContext('2d');
    expenseChartInstance = new Chart(ctx1, {
        type: 'bar',
        data: {
            labels: expenseLabels,
            datasets: [{
                label: 'Fuel Expenses (₹)',
                data: expenseValues,
                backgroundColor: '#10b981',
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: { ticks: { color: textColor }, grid: { color: gridColor } },
                y: { ticks: { color: textColor }, grid: { color: gridColor }, beginAtZero: true }
            },
            plugins: { legend: { labels: { color: textColor } } }
        }
    });

    // Chart 2: Fuel Consumption per Trip
    const recentTrips = trips.slice(0, 8).reverse();
    const tripLabels = recentTrips.length ? recentTrips.map(t => `${t.start}-${t.destination}`) : ['No Data'];
    const fuelValues = recentTrips.length ? recentTrips.map(t => t.fuelUsed) : [0];

    const ctx2 = document.getElementById('consumptionChart').getContext('2d');
    consumptionChartInstance = new Chart(ctx2, {
        type: 'line',
        data: {
            labels: tripLabels,
            datasets: [{
                label: 'Fuel Used (Litres)',
                data: fuelValues,
                borderColor: '#0d9488',
                backgroundColor: 'rgba(13, 148, 136, 0.2)',
                fill: true,
                tension: 0.3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: { ticks: { color: textColor }, grid: { color: gridColor } },
                y: { ticks: { color: textColor }, grid: { color: gridColor }, beginAtZero: true }
            },
            plugins: { legend: { labels: { color: textColor } } }
        }
    });

    // Chart 3: Mileage Comparison Across Saved Vehicles
    const vehLabels = vehicles.length ? vehicles.map(v => v.name) : ['Add Vehicles to Compare'];
    const vehMileages = vehicles.length ? vehicles.map(v => v.mileage) : [0];

    const ctx3 = document.getElementById('mileageChart').getContext('2d');
    mileageChartInstance = new Chart(ctx3, {
        type: 'bar',
        data: {
            labels: vehLabels,
            datasets: [{
                label: 'Mileage (km/L)',
                data: vehMileages,
                backgroundColor: ['#1d3557', '#10b981', '#0d9488', '#d97706', '#6366f1'],
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: { ticks: { color: textColor }, grid: { color: gridColor } },
                y: { ticks: { color: textColor }, grid: { color: gridColor }, beginAtZero: true }
            },
            plugins: { legend: { labels: { color: textColor } } }
        }
    });
}