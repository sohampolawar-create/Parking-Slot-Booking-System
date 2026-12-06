if (window.location.port === "5500") {
    const phpServerUrl = new URL(window.location.href);
    phpServerUrl.port = "8000";
    window.location.replace(phpServerUrl.href);
}

async function readApiResponse(response) {
    const body = await response.text();
    let data;

    try {
        data = JSON.parse(body);
    } catch (error) {
        throw new Error("The PHP API is unavailable here. Open http://127.0.0.1:8000/login.html instead of Live Server.");
    }

    if (!response.ok || !data.success) {
        throw new Error(data.message || "The request failed.");
    }

    return data;
}

const localBookingsKey = "parkingBookings";

function getLocalBookings() {
    try {
        return JSON.parse(localStorage.getItem(localBookingsKey)) || [];
    } catch (error) {
        return [];
    }
}

function saveLocalBookings(bookings) {
    localStorage.setItem(localBookingsKey, JSON.stringify(bookings));
}

function renderBookings(bookings) {
    const table = document.getElementById("listTable");
    while (table.rows.length > 1) {
        table.deleteRow(1);
    }

    const permanentlyUnavailable = ["S3", "S7", "S11"];
    document.querySelectorAll('input[name="slot"]').forEach(function (slot) {
        slot.disabled = permanentlyUnavailable.includes(slot.value);
    });

    bookings.forEach(function (booking, index) {
        const row = table.insertRow();
        row.insertCell(0).textContent = index + 1;
        row.insertCell(1).textContent = booking.slot_name;
        row.insertCell(2).textContent = booking.customer_name;
        row.insertCell(3).textContent = booking.car_number;
        row.insertCell(4).textContent = booking.hours;
        row.insertCell(5).textContent = booking.amount;

        const actionCell = row.insertCell(6);
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "btn";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", function () {
            deleteBooking(booking.id);
        });
        actionCell.appendChild(deleteButton);

        const slot = document.querySelector(
            'input[name="slot"][value="' + booking.slot_name + '"]'
        );
        if (slot) {
            slot.disabled = true;
        }
    });
}

async function loadBookings() {
    try {
        const data = await readApiResponse(await fetch("api.php", {
            headers: { "Accept": "application/json" }
        }));
        renderBookings(data.bookings);
    } catch (error) {
        renderBookings(getLocalBookings());
    }
}

async function bookSlot() {
    const chosen = document.querySelector('input[name="slot"]:checked');
    if (!chosen) {
        alert("Please select a slot.");
        return;
    }

    const name = document.getElementById("name").value.trim();
    const car = document.getElementById("car").value.trim();
    const hours = document.getElementById("hours").value;

    try {
        await readApiResponse(await fetch("api.php", {
            method: "POST",
            headers: {
                "Accept": "application/json",
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                slot_name: chosen.value,
                customer_name: name,
                car_number: car,
                hours: Number(hours)
            })
        }));
    } catch (error) {
        const bookings = getLocalBookings();
        if (bookings.some(function (booking) {
            return booking.slot_name === chosen.value;
        })) {
            alert("This slot is already booked.");
            return;
        }
        bookings.push({
            id: Date.now(),
            slot_name: chosen.value,
            customer_name: name,
            car_number: car,
            hours: Number(hours),
            amount: Number(hours) * 20
        });
        saveLocalBookings(bookings);
    }

    document.getElementById("name").value = "";
    document.getElementById("car").value = "";
    await loadBookings();
    alert("Slot " + chosen.value + " booked successfully");
}

async function deleteBooking(id) {
    if (!confirm("Delete this booking?")) {
        return;
    }

    let deleted = false;
    try {
        await readApiResponse(await fetch("api.php", {
            method: "DELETE",
            headers: {
                "Accept": "application/json",
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ id: id })
        }));
        deleted = true;
    } catch (error) {
        const bookings = getLocalBookings().filter(function (booking) {
            return String(booking.id) !== String(id);
        });
        saveLocalBookings(bookings);
        deleted = true;
    }
    await loadBookings();
    alert("Booking deleted successfully");
}

if (window.location.port !== "5500") {
    document.addEventListener("DOMContentLoaded", loadBookings);
}