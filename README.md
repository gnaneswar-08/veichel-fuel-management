# FuelPulse — Smart Vehicle Fuel Management System

A browser-native **Fuel & Mileage Calculator** and trip cost management web application built with **HTML5**, **CSS3**, **Vanilla JavaScript**, **Chart.js**, and **`localStorage`**—without any backend server or frontend framework.

---

## Features

* **Authentication & Account Isolation (`index.html`, `register.html`, `auth.js`)**
  * User registration with username, email format validation, and password length/confirmation checks.
  * Login page featuring a split layout, live efficiency preview with a Chart.js chart, real-time field validation, password visibility toggle, "Remember me" option, and a one-click **Demo Account** login (`demo@fuelpulse.com` / `password123`).
  * Per-user `localStorage` keys so vehicles, trip history, and theme preferences stay isolated per account.
* **Dashboard Overview (`dashboard.html`, `dashboard.js`)**
  * Summary KPI cards for **Total Trips**, **Average Mileage (km/L)**, **Total Fuel Used (L)**, and **Total Fuel Expenses (₹)**.
  * Quick-access shortcuts to each calculator and a preview table of recent trips.
* **Four Dedicated Calculators (`script.js`)**
  1. **Mileage Calculator:** $\text{Mileage} = \frac{\text{Distance}}{\text{Fuel Consumed}}$ (`km/litre`)
  2. **Fuel Consumption Calculator:** $\text{Required Fuel} = \frac{\text{Distance}}{\text{Mileage}}$ (`Litres`)
  3. **Trip Cost Calculator:** $\text{Fuel Required} = \frac{\text{Distance}}{\text{Mileage}}$, $\text{Trip Cost} = \text{Fuel Required} \times \text{Fuel Price}$ (`₹`), with automatic logging to Trip History.
  4. **Max Distance Calculator:** $\text{Maximum Distance} = \text{Available Fuel} \times \text{Mileage}$ (`km`)
* **Vehicle Management**
  * Add and remove vehicles with name/model, type (`Car`, `Bike`, `Other`), fuel type (`Petrol`, `Diesel`, `CNG`), and average mileage.
  * Select a saved vehicle in the calculator view to auto-fill mileage inputs.
* **Trip History & CSV Export**
  * View full trip logs (date, start, destination, vehicle, distance, fuel used, mileage, and cost in `₹`).
  * Delete individual trips, clear history, or export all trips to a `.csv` file.
* **Analytics & UI Controls**
  * Interactive **Chart.js** charts for monthly fuel expenses (`₹`), fuel consumption per trip (`Litres`), and mileage comparison across saved vehicles (`km/L`).
  * Light mode and dark mode toggle, responsive layout for desktop and mobile, toast notifications, and calculator reset buttons.

---

## Tech Stack

* **Markup & Styling:** HTML5, CSS3 (CSS custom properties, responsive grid/flexbox layouts, `prefers-reduced-motion` support)
* **Scripting:** Vanilla JavaScript (ES6+)
* **Storage:** Browser `localStorage`
* **Visualization & Icons:** Chart.js (via CDN), inline SVGs, and Unicode symbols

---

## Project Structure

```text
fuel-mileage-calculator/
├── index.html      # Login page & live efficiency telemetry showcase
├── register.html   # Account registration page
├── dashboard.html  # Main application dashboard, calculators, vehicles, history & charts
├── style.css       # Theme tokens, split auth layout, dashboard styles & responsiveness
├── auth.js         # Demo user setup, registration, login & session handling
├── script.js       # Route guard, storage helpers, input validation & 4 calculators
└── dashboard.js    # KPI metrics, vehicle CRUD, trip history, CSV export & Chart.js charts
