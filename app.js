
/* ==========================================
   ZERO BOSS
   India Database + City Swap + Bus Search
========================================== */

// FROM
const fromState = document.getElementById("fromState");
const fromDistrict = document.getElementById("fromDistrict");
const fromCity = document.getElementById("fromCity");

// TO
const toState = document.getElementById("toState");
const toDistrict = document.getElementById("toDistrict");
const toCity = document.getElementById("toCity");

// MAIN
const journeyDate = document.getElementById("journeyDate");
const searchBtn = document.getElementById("searchBtn");
const swapBtn = document.getElementById("swapBtn");
const result = document.getElementById("busResults");

let database = null;

// ---------- DROPDOWN HELPERS ----------

function addOption(select, value, text) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = text;
    select.appendChild(option);
}

function resetDropdown(select, text) {
    select.innerHTML = "";
    addOption(select, "", text);
}

// ---------- LOAD INDIA DATABASE ----------

async function loadDatabase() {
    try {
        const response = await fetch("./data/india.json");

        if (!response.ok) {
            throw new Error("india.json loading failed");
        }

        database = await response.json();

        const allStates = [
            ...(database.states || []),
            ...(database.unionTerritories || [])
        ];

        [fromState, toState].forEach(select => {
            resetDropdown(select, "Select State");

            allStates.forEach(state => {
                addOption(select, state, state);
            });

            select.disabled = false;
        });

        resetDropdown(fromDistrict, "Select District");
        resetDropdown(toDistrict, "Select District");
        resetDropdown(fromCity, "Select City");
        resetDropdown(toCity, "Select City");

        fromDistrict.disabled = true;
        toDistrict.disabled = true;
        fromCity.disabled = true;
        toCity.disabled = true;

        result.textContent = "India Database Connected Successfully!";

    } catch (error) {
        console.error("Database Error:", error);
        result.textContent = "Database Error: " + error.message;
    }
}

// ---------- LOAD DISTRICTS ----------

function loadDistricts(stateSelect, districtSelect, citySelect) {
    resetDropdown(districtSelect, "Select District");
    resetDropdown(citySelect, "Select City");

    districtSelect.disabled = true;
    citySelect.disabled = true;

    const state = stateSelect.value;

    if (!state || !database) return;

    const districts = database.districts?.[state] || [];

    districts.forEach(district => {
        addOption(districtSelect, district, district);
    });

    districtSelect.disabled = districts.length === 0;
}

// ---------- LOAD CITIES ----------

function loadCities(stateSelect, districtSelect, citySelect) {
    resetDropdown(citySelect, "Select City");
    citySelect.disabled = true;

    const state = stateSelect.value;
    const district = districtSelect.value;

    if (!state || !district || !database) return;

    const cities = database.cities?.[state]?.[district] || [];

    if (!Array.isArray(cities) || cities.length === 0) {
        resetDropdown(citySelect, "City list coming soon");
        return;
    }

    cities.forEach(city => {
        addOption(citySelect, city, city);
    });

    citySelect.disabled = false;
}

// ---------- FROM EVENTS ----------

fromState.addEventListener("change", () => {
    loadDistricts(fromState, fromDistrict, fromCity);
});

fromDistrict.addEventListener("change", () => {
    loadCities(fromState, fromDistrict, fromCity);
});

// ---------- TO EVENTS ----------

toState.addEventListener("change", () => {
    loadDistricts(toState, toDistrict, toCity);
});

toDistrict.addEventListener("change", () => {
    loadCities(toState, toDistrict, toCity);
});

// ---------- SWAP CITIES ----------

swapBtn.addEventListener("click", () => {

    const F = {
        state: fromState.value,
        district: fromDistrict.value,
        city: fromCity.value
    };

    const T = {
        state: toState.value,
        district: toDistrict.value,
        city: toCity.value
    };

    if (!F.state || !T.state) {
        result.textContent = "Please select From and To State.";
        return;
    }

    // Step 1: Swap states
    fromState.value = T.state;
    toState.value = F.state;

    // Step 2: Load new districts
    loadDistricts(fromState, fromDistrict, fromCity);
    loadDistricts(toState, toDistrict, toCity);

    // Step 3: Restore district selections
    if (T.district) fromDistrict.value = T.district;
    if (F.district) toDistrict.value = F.district;

    // Step 4: Load cities for new districts
    loadCities(fromState, fromDistrict, fromCity);
    loadCities(toState, toDistrict, toCity);

    // Step 5: Restore city selections
    if (T.city) fromCity.value = T.city;
    if (F.city) toCity.value = F.city;

    result.textContent = "From and To locations swapped!";
});

// ---------- SEARCH BUSES ----------

searchBtn.addEventListener("click", () => {

    const date = journeyDate.value;

    if (
        !fromState.value || !fromDistrict.value || !fromCity.value ||
        !toState.value || !toDistrict.value || !toCity.value || !date
    ) {
        result.textContent = "Please select From, To, City and Journey Date.";
        return;
    }

    if (
        fromState.value === toState.value &&
        fromDistrict.value === toDistrict.value &&
        fromCity.value === toCity.value
    ) {
        result.textContent = "From and To locations cannot be the same.";
        return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const selectedDate = new Date(date + "T00:00:00");

    if (selectedDate < today) {
        result.textContent = "Please select a future journey date.";
        return;
    }

    const route = fromCity.value + " → " + toCity.value;

    const demoBuses = [
        {
            name: "ZERO BOSS Express",
            type: "AC Sleeper",
            departure: "20:00",
            arrival: "06:00",
            fare: 1200,
            seats: 24
        },
        {
            name: "ZERO BOSS Travels",
            type: "AC Seater",
            departure: "21:30",
            arrival: "07:00",
            fare: 850,
            seats: 18
        },
        {
            name: "ZERO BOSS Premium",
            type: "Non-AC Sleeper",
            departure: "19:00",
            arrival: "05:30",
            fare: 650,
            seats: 12
        }
    ];

    result.innerHTML = `
        <h3>Bus Results</h3>
        <p><b>Route:</b> ${route}</p>
        <p><b>Journey Date:</b> ${date}</p>
        <p><b>Demo Buses:</b> ${demoBuses.length}</p>

        <p style="color:#b8860b;">
            Demo only — real bus data is not connected.
        </p>

        ${demoBuses.map(bus => `
            <div style="
                border:1px solid #555;
                padding:15px;
                margin:12px 0;
                border-radius:12px;
            ">
                <h3>${bus.name}</h3>
                <p>${bus.type}</p>
                <p>Departure: ${bus.departure}</p>
                <p>Arrival: ${bus.arrival}</p>
                <p>Fare: ₹${bus.fare}</p>
                <p>Available Seats: ${bus.seats}</p>
                <button
    onclick="selectBus('${bus.name}')"
    style="
        background:#0b5d3b;
        color:white;
        padding:12px 20px;
        border:none;
        border-radius:8px;
        width:100%;
        font-size:16px;
    "
>
    Select Bus
</button>
            </div>
        `).join("")}
    `;
});
// ---------- SEAT BOOKING SYSTEM ----------

let currentSelectedBus = null;
let selectedSeats = [];
let savedPassengers = [];
let savedMobile = "";
// SELECT BUS
function selectBus(busName) {

    const buses = {
        "ZERO BOSS Express": {
            name: "ZERO BOSS Express",
            type: "AC Sleeper",
            fare: 1200,
            seats: 24
        },

        "ZERO BOSS Travels": {
            name: "ZERO BOSS Travels",
            type: "AC Seater",
            fare: 850,
            seats: 18
        },

        "ZERO BOSS Premium": {
            name: "ZERO BOSS Premium",
            type: "Non-AC Sleeper",
            fare: 650,
            seats: 12
        }
    };

    currentSelectedBus = buses[busName];

    if (!currentSelectedBus) return;

    selectedSeats = [];

    showSeatLayout();
}

// SHOW SEAT LAYOUT
function showSeatLayout() {

    const bus = currentSelectedBus;

    const isSleeper = bus.type.includes("Sleeper");

    let seatsHTML = "";

    for (let i = 1; i <= bus.seats; i++) {

        let seatName;

        if (isSleeper) {
            const number = Math.ceil(i / 2);
            seatName = (i % 2 === 0 ? "Upper " : "Lower ") + number;
        } else {
            seatName = "S" + i;
        }

        const selected = selectedSeats.includes(seatName);

        seatsHTML += `
            <button
                onclick="toggleSeat('${seatName}')"
                style="
                    background:${selected ? '#0b8f55' : '#263238'};
                    color:white;
                    padding:12px 5px;
                    margin:5px;
                    border:1px solid #777;
                    border-radius:8px;
                    min-width:75px;
                "
            >
                ${seatName}
                <br>
                ${selected ? 'Selected' : 'Available'}
            </button>
        `;
    }

    result.innerHTML = `
        <h2>ZERO BOSS Seat Booking</h2>

        <h3>${bus.name}</h3>

        <p>${bus.type}</p>

        <p>Seat Layout: ${isSleeper ? 'Sleeper Berths' : '2×2 Seater'}</p>

        <div style="
            border:1px solid #555;
            padding:15px;
            border-radius:12px;
            margin-top:15px;
        ">

            <h3>${isSleeper ? 'Sleeper Berths' : 'Bus Seats'}</h3>

            <div style="
                display:flex;
                flex-wrap:wrap;
                justify-content:center;
                gap:5px;
            ">
                ${seatsHTML}
            </div>

        </div>

        <h3>Selected Seats</h3>

        <p>${selectedSeats.join(", ") || "No seat selected"}</p>

        <h2>Total Fare: ₹${selectedSeats.length * bus.fare}</h2>

        <button
            onclick="showSeatLayout()"
            style="
                background:#0b5d3b;
                color:white;
                padding:12px;
                border:0;
                border-radius:8px;
                width:100%;
            "
        >
            Refresh Seats
        </button>
                <button
            onclick="showPassengerDetails()"
            style="
                background:#0b5d3b;
                color:white;
                padding:14px;
                border:none;
                border-radius:8px;
                width:100%;
                margin-top:12px;
                font-size:16px;
            "
        >
            Continue to Passenger Details
        </button>
    `;
}

// SELECT / DESELECT SEAT
function toggleSeat(seatName) {

    if (selectedSeats.includes(seatName)) {

        selectedSeats = selectedSeats.filter(
            seat => seat !== seatName
        );

    } else {

        selectedSeats.push(seatName);

    }

    showSeatLayout();
}
// ---------- PASSENGER DETAILS ----------

function showPassengerDetails() {

    if (!currentSelectedBus) {
        result.textContent = "Please select a bus first.";
        return;
    }

    if (selectedSeats.length === 0) {
        result.textContent = "Please select at least one seat.";
        return;
    }

    const totalFare = selectedSeats.length * currentSelectedBus.fare;

    result.innerHTML = `
        <h2>Passenger Details</h2>

        <p>Bus: ${currentSelectedBus.name}</p>
        <p>Selected Seats: ${selectedSeats.join(", ")}</p>
        <p>Total Fare: ₹${totalFare}</p>

        ${selectedSeats.map((seat, index) => `
            <div style="border:1px solid #555;padding:15px;margin:10px 0;border-radius:10px;">
                <h3>Passenger ${index + 1}</h3>
                <p>Seat: ${seat}</p>

                <input
                    type="text"
                    id="passName${index}"
                    placeholder="Passenger Name"
                    style="width:100%;padding:12px;margin:8px 0;"
                >

                <input
                    type="number"
                    id="passAge${index}"
                    placeholder="Age"
                    min="1"
                    max="120"
                    style="width:100%;padding:12px;margin:8px 0;"
                >

                <select
                    id="passGender${index}"
                    style="width:100%;padding:12px;margin:8px 0;"
                >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                </select>
            </div>
        `).join("")}

        <h3>Contact Details</h3>

        <input
            type="tel"
            id="passMobile"
            placeholder="10-digit Mobile Number"
            maxlength="10"
            style="width:100%;padding:12px;margin:8px 0;"
        >

        <button
            onclick="confirmPassengerDetails()"
            style="background:#0b5d3b;color:white;padding:14px;border:none;border-radius:8px;width:100%;margin-top:15px;"
        >
            Continue
        </button>
    `;
}


// ---------- CONFIRM PASSENGERS ----------

function confirmPassengerDetails() {

    const mobile = document.getElementById("passMobile").value.trim();

    if (!/^[6-9]\d{9}$/.test(mobile)) {
        alert("Please enter a valid 10-digit mobile number.");
        return;
    }

    const passengers = [];

    for (let i = 0; i < selectedSeats.length; i++) {

        const name = document.getElementById("passName" + i).value.trim();
        const age = document.getElementById("passAge" + i).value;
        const gender = document.getElementById("passGender" + i).value;

        if (!name || !age || !gender) {
            alert("Please fill all passenger details.");
            return;
        }

        if (Number(age) < 1 || Number(age) > 120) {
            alert("Please enter a valid age.");
            return;
        }

        passengers.push({
            name: name,
            age: Number(age),
            gender: gender,
            seat: selectedSeats[i]
        });
    }

    const totalFare = selectedSeats.length * currentSelectedBus.fare;
savedPassengers = passengers;
savedMobile = mobile;
    result.innerHTML = `
        <h2>Passenger Details Completed!</h2>

        <p>Bus: ${currentSelectedBus.name}</p>
        <p>Mobile: ${mobile}</p>

        <h3>Passengers</h3>

        ${passengers.map(p => `
            <div style="border:1px solid #555;padding:12px;margin:10px 0;border-radius:10px;">
                <p>Name: ${p.name}</p>
                <p>Age: ${p.age}</p>
                <p>Gender: ${p.gender}</p>
                <p>Seat: ${p.seat}</p>
            </div>
        `).join("")}

        <h2>Total Fare: ₹${totalFare}</h2>

        <p style="color:#b8860b;">
            Demo booking — payment is not connected.
        </p>
    <button
    onclick="showTicketPreview()"
    style="
        background:#0b5d3b;
        color:white;
        padding:14px;
        border:none;
        border-radius:8px;
        width:100%;
        margin-top:15px;
        font-size:16px;
    "
>
    View My Ticket
</button>    
    `;
}
// ---------- TICKET PREVIEW ----------

function showTicketPreview() {

const mobile = savedMobile;

const bookingID = generatePNR();

    const totalFare = selectedSeats.length * currentSelectedBus.fare;

    const route = fromCity.value + " → " + toCity.value;

    const journey = journeyDate.value;

    const passengers = savedPassengers;

    result.innerHTML = `
        <div id="ticketBox" style="
            background:#10251d;
            color:white;
            border:2px solid #0b8f55;
            border-radius:16px;
            padding:20px;
            margin-top:15px;
        ">

            <h2 style="text-align:center;color:#20c77a;">
                ZERO BOSS
            </h2>

            <h3 style="text-align:center;">
                BUS E-TICKET
            </h3>

            <hr>

            <h3>Booking ID</h3>
            <p style="font-size:20px;font-weight:bold;">
                ${bookingID}
            </p>

            <h3>Journey</h3>
            <div style="text-align:center; margin:20px 0;">
    <h3>Ticket QR Code</h3>
    <div id="ticketQR" style="
        display:flex;
        justify-content:center;
        background:white;
        padding:12px;
        border-radius:10px;
    "></div>
    <p>Scan to view Booking ID</p>
</div>
            <p>${route}</p>

            <p><b>Journey Date:</b> ${journey}</p>

            <hr>

            <h3>Bus Details</h3>
            <p><b>Bus:</b> ${currentSelectedBus.name}</p>
            <p><b>Type:</b> ${currentSelectedBus.type}</p>

            <hr>

            <h3>Passenger Details</h3>

            ${passengers.map(p => `
                <div style="
                    border:1px solid #547263;
                    border-radius:10px;
                    padding:12px;
                    margin:10px 0;
                ">
                    <p><b>Name:</b> ${p.name}</p>
                    <p><b>Age:</b> ${p.age}</p>
                    <p><b>Gender:</b> ${p.gender}</p>
                    <p><b>Seat:</b> ${p.seat}</p>
                </div>
            `).join("")}

            <hr>

            <p><b>Mobile:</b> ${mobile}</p>

            <h2 style="text-align:center;color:#20c77a;">
                Total Fare: ₹${totalFare}
            </h2>

            <p style="text-align:center;color:#ffc857;">
                Demo Ticket — Not Valid for Travel
            </p>

        </div>

        <button onclick="window.print()" style="
            background:#0b5d3b;
            color:white;
            padding:14px;
            border:none;
            border-radius:8px;
            width:100%;
            margin-top:15px;
        ">
            Print Ticket
        </button>
  <button onclick="downloadTicketPDF()" style="
    background:#0b8f55;
    color:white;
    padding:14px;
    border:none;
    border-radius:8px;
    width:100%;
    margin-top:12px;
    font-size:16px;
">
    Download Ticket PDF
</button>      
    `;
      const qrBox = document.getElementById("ticketQR");

    if (qrBox && typeof QRCode !== "undefined") {
        qrBox.innerHTML = "";
        new QRCode(qrBox, {
            text: "ZERO BOSS PNR: " + bookingID,
            width: 150,
            height: 150
        });
    }
}
// ZERO BOSS PNR Generator
function generatePNR() {
    return "ZB" + Date.now().toString().slice(-8);
}
// ---------- DOWNLOAD TICKET PDF ----------

function downloadTicketPDF() {
    const ticket = document.getElementById("ticketBox");

    if (!ticket) {
        alert("Please open your ticket first.");
        return;
    }

    window.print();
}
// ---------- START APP ----------

loadDatabase();
