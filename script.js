// =====================================
// RELIEFTRACK - BASIC JAVASCRIPT
// =====================================

// Get saved data from browser
let donations = JSON.parse(localStorage.getItem("rtDonations")) || [];
let beneficiaries = JSON.parse(localStorage.getItem("rtBeneficiaries")) || [];
let volunteers = JSON.parse(localStorage.getItem("rtVolunteers")) || [];
let tasks = JSON.parse(localStorage.getItem("rtTasks")) || [];

let currentRole = "";
let currentEmail = "";
let currentName = "";
let currentPage = "dashboard";

// Save data
function saveData() {
    localStorage.setItem("rtDonations", JSON.stringify(donations));
    localStorage.setItem("rtBeneficiaries", JSON.stringify(beneficiaries));
    localStorage.setItem("rtVolunteers", JSON.stringify(volunteers));
    localStorage.setItem("rtTasks", JSON.stringify(tasks));
}

// Safe text for HTML
function safe(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[char];
    });
}

// Format amount
function money(amount) {
    return "₹" + Number(amount || 0).toLocaleString("en-IN");
}

// Get today's date
document.getElementById("todayDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

// =====================================
// LOGIN
// =====================================

document.getElementById("loginForm").addEventListener("submit", function (e) {
    e.preventDefault();

    const role = document.getElementById("loginRole").value;
    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;

    if (!email || !password) {
        alert("Please enter email and password.");
        return;
    }

    if (role === "volunteer") {
        const found = volunteers.find(function (v) {
            return v.email === email;
        });

        if (!found) {
            alert("Volunteer account not found. Please contact Admin.");
            return;
        }

        currentName = found.name;
    } else if (role === "donor") {
        let found = donations.find(function (d) {
            return d.donorEmail === email;
        });

        currentName = found ? found.donorName : email.split("@")[0];
    } else {
        currentName = "Admin";
    }

    currentRole = role;
    currentEmail = email;

    document.getElementById("loginPage").classList.add("hidden");
    document.getElementById("app").classList.remove("hidden");

    document.getElementById("userName").textContent = currentName;
    document.getElementById("userRole").textContent = role;
    document.getElementById("userAvatar").textContent =
        currentName.charAt(0).toUpperCase();

    createNavigation();
    showPage("dashboard");
});

// =====================================
// ROLE-WISE NAVIGATION
// =====================================

function createNavigation() {
    const navigation = document.getElementById("navigation");

    let items = [];

    if (currentRole === "admin") {
        items = [
            ["dashboard", "📊 Dashboard"],
            ["donations", "💰 Donations"],
            ["beneficiaries", "🤝 Beneficiaries"],
            ["volunteers", "👥 Volunteers"],
            ["tasks", "📋 Manage Tasks"]
        ];
    }

    if (currentRole === "donor") {
        items = [
            ["dashboard", "📊 Dashboard"],
            ["donate", "💚 Make Donation"],
            ["history", "📜 My History"],
            ["profile", "👤 My Profile"]
        ];
    }

    if (currentRole === "volunteer") {
        items = [
            ["dashboard", "📊 Dashboard"],
            ["tasks", "📋 My Tasks"],
            ["beneficiaries", "🤝 Beneficiaries"],
            ["history", "📜 My History"]
        ];
    }

    navigation.innerHTML = items.map(function (item) {
        return `
            <button type="button"
                data-page="${item[0]}">
                ${item[1]}
            </button>
        `;
    }).join("");
}

// Navigation click
document.getElementById("navigation").addEventListener("click", function (e) {
    const button = e.target.closest("button[data-page]");

    if (button) {
        showPage(button.dataset.page);
    }
});

// =====================================
// PAGE CONTROLLER
// =====================================

function showPage(page) {
    currentPage = page;

    document.querySelectorAll("#navigation button").forEach(function (btn) {
        btn.classList.toggle("active", btn.dataset.page === page);
    });

    const titles = {
        dashboard: "Dashboard",
        donations: "All Donations",
        beneficiaries: "Beneficiaries",
        volunteers: "Volunteers",
        tasks: currentRole === "admin" ? "Manage Tasks" : "My Tasks",
        donate: "Make a Donation",
        history: "My History",
        profile: "My Profile"
    };

    document.getElementById("pageTitle").textContent =
        titles[page] || "Dashboard";

    if (currentRole === "admin") {
        if (page === "dashboard") adminDashboard();
        if (page === "donations") adminDonations();
        if (page === "beneficiaries") adminBeneficiaries();
        if (page === "volunteers") adminVolunteers();
        if (page === "tasks") adminTasks();
    }

    if (currentRole === "donor") {
        if (page === "dashboard") donorDashboard();
        if (page === "donate") donorDonate();
        if (page === "history") donorHistory();
        if (page === "profile") donorProfile();
    }

    if (currentRole === "volunteer") {
        if (page === "dashboard") volunteerDashboard();
        if (page === "tasks") volunteerTasks();
        if (page === "beneficiaries") volunteerBeneficiaries();
        if (page === "history") volunteerHistory();
    }
}

// =====================================
// COMMON HELPERS
// =====================================

function setContent(html) {
    document.getElementById("content").innerHTML = html;
}

function statCard(icon, title, value) {
    return `
        <div class="stat-card">
            <div class="stat-icon">${icon}</div>
            <p>${title}</p>
            <h2>${value}</h2>
        </div>
    `;
}

function emptyMessage(message) {
    return `<div class="empty-state">${message}</div>`;
}

function tableHTML(headers, rows) {
    if (rows.length === 0) {
        return emptyMessage("No records available yet.");
    }

    return `
        <div class="table-wrap">
            <table>
                <thead>
                    <tr>${headers.map(h => `<th>${h}</th>`).join("")}</tr>
                </thead>
                <tbody>${rows.join("")}</tbody>
            </table>
        </div>
    `;
}

// =====================================
// ADMIN DASHBOARD
// =====================================

function adminDashboard() {
    const totalAmount = donations.reduce(function (sum, d) {
        return sum + Number(d.amount);
    }, 0);

    const pending = beneficiaries.filter(b => b.status === "Pending").length;
    const completed = tasks.filter(t => t.status === "Completed").length;

    setContent(`
        <div class="page-heading">
            <h2>Welcome, Admin 👋</h2>
            <p>Manage donations, beneficiaries and volunteers from here.</p>
        </div>

        <div class="stats-grid">
            ${statCard("💰", "Total Donations", money(totalAmount))}
            ${statCard("👥", "Total Donors", new Set(donations.map(d => d.donorEmail)).size)}
            ${statCard("🤝", "Beneficiaries", beneficiaries.length)}
            ${statCard("📋", "Completed Tasks", completed)}
        </div>

        <div class="panel">
            <div class="panel-header">
                <h3>Recent Donations</h3>
                <button class="secondary-btn" data-page="donations">
                    View All
                </button>
            </div>
            ${tableHTML(
                ["Donor", "Amount", "Date"],
                donations.slice().reverse().slice(0, 5).map(d => `
                    <tr>
                        <td>${safe(d.donorName)}</td>
                        <td>${money(d.amount)}</td>
                        <td>${safe(d.date)}</td>
                    </tr>
                `)
            )}
        </div>

        <div class="panel">
            <h3>Pending Beneficiary Requests</h3>
            <p class="muted">${pending} requests are waiting for approval.</p>
            <button class="primary-btn" data-page="beneficiaries">
                Manage Requests
            </button>
        </div>
    `);
}

// =====================================
// ADMIN DONATIONS
// =====================================

function adminDonations() {
    const rows = donations.slice().reverse().map(function (d) {
        return `
            <tr>
                <td>${safe(d.donorName)}</td>
                <td>${safe(d.donorEmail)}</td>
                <td>${money(d.amount)}</td>
                <td>${safe(d.type)}</td>
                <td>${safe(d.date)}</td>
                <td>
                    <button class="danger-btn"
                        data-action="delete-donation"
                        data-id="${d.id}">
                        Delete
                    </button>
                </td>
            </tr>
        `;
    });

    setContent(`
        <div class="page-heading">
            <h2>Donation Records</h2>
            <p>All donations made through this demo project.</p>
        </div>

        <div class="stats-grid">
            ${statCard("💰", "Total Amount", money(donations.reduce((s, d) => s + Number(d.amount), 0)))}
            ${statCard("📦", "Total Donations", donations.length)}
        </div>

        <div class="panel">
            ${tableHTML(
                ["Donor", "Email", "Amount", "Type", "Date", "Action"],
                rows
            )}
        </div>
    `);
}

// =====================================
// ADMIN BENEFICIARIES
// =====================================

function adminBeneficiaries() {
    const rows = beneficiaries.slice().reverse().map(function (b) {
        return `
            <tr>
                <td>${safe(b.name)}</td>
                <td>${safe(b.phone)}</td>
                <td>${safe(b.need)}</td>
                <td><span class="status ${b.status === "Pending" ? "pending" : "completed"}">${safe(b.status)}</span></td>
                <td>
                    ${b.status === "Pending" ? `
                        <button class="primary-btn"
                            data-action="approve-beneficiary"
                            data-id="${b.id}">
                            Approve
                        </button>
                    ` : "Approved"}
                </td>
            </tr>
        `;
    });

    setContent(`
        <div class="page-heading">
            <h2>Manage Beneficiaries</h2>
            <p>Add people who need relief support and approve their requests.</p>
        </div>

        <div class="panel">
            <h3>Add Beneficiary</h3>

            <form id="beneficiaryForm">
                <div class="form-grid">
                    <div class="form-group">
                        <label>Full Name</label>
                        <input name="name" required placeholder="Enter name">
                    </div>

                    <div class="form-group">
                        <label>Phone Number</label>
                        <input name="phone" required placeholder="Enter phone">
                    </div>

                    <div class="form-group form-full">
                        <label>Help Required</label>
                        <select name="need" required>
                            <option value="">Select help</option>
                            <option>Food</option>
                            <option>Clothes</option>
                            <option>Medical Help</option>
                            <option>Shelter</option>
                            <option>Other</option>
                        </select>
                    </div>
                </div>

                <div class="form-actions">
                    <button class="primary-btn">Add Beneficiary</button>
                </div>
            </form>
        </div>

        <div class="panel">
            <div class="panel-header">
                <h3>Beneficiary List</h3>
            </div>

            ${tableHTML(
                ["Name", "Phone", "Need", "Status", "Action"],
                rows
            )}
        </div>
    `);
}

// =====================================
// ADMIN VOLUNTEERS
// =====================================

function adminVolunteers() {
    const rows = volunteers.map(function (v) {
        return `
            <tr>
                <td>${safe(v.name)}</td>
                <td>${safe(v.email)}</td>
                <td>${safe(v.phone)}</td>
                <td><span class="status">Registered</span></td>
            </tr>
        `;
    });

    setContent(`
        <div class="page-heading">
            <h2>Manage Volunteers</h2>
            <p>Register volunteers who can help with relief activities.</p>
        </div>

        <div class="panel">
            <h3>Register New Volunteer</h3>

            <form id="volunteerForm">
                <div class="form-grid">
                    <div class="form-group">
                        <label>Volunteer Name</label>
                        <input name="name" required placeholder="Enter name">
                    </div>

                    <div class="form-group">
                        <label>Email</label>
                        <input name="email" type="email" required placeholder="Enter email">
                    </div>

                    <div class="form-group form-full">
                        <label>Phone Number</label>
                        <input name="phone" required placeholder="Enter phone">
                    </div>
                </div>

                <div class="form-actions">
                    <button class="primary-btn">Add Volunteer</button>
                </div>
            </form>
        </div>

        <div class="panel">
            <h3>Registered Volunteers</h3>
            ${tableHTML(
                ["Name", "Email", "Phone", "Status"],
                rows
            )}
        </div>
    `);
}

// =====================================
// ADMIN TASK MANAGEMENT
// =====================================

function adminTasks() {
    const volunteerOptions = volunteers.map(v => `
        <option value="${safe(v.email)}">${safe(v.name)} - ${safe(v.email)}</option>
    `).join("");

    const rows = tasks.slice().reverse().map(function (t) {
        return `
            <tr>
                <td>${safe(t.title)}</td>
                <td>${safe(t.volunteerEmail)}</td>
                <td>${safe(t.date)}</td>
                <td><span class="status ${t.status === "Pending" ? "pending" : "completed"}">${safe(t.status)}</span></td>
            </tr>
        `;
    });

    setContent(`
        <div class="page-heading">
            <h2>Assign Volunteer Tasks</h2>
            <p>Give relief activities to registered volunteers.</p>
        </div>

        <div class="panel">
            <h3>Create New Task</h3>

            ${volunteers.length === 0
                ? emptyMessage("Please register a volunteer first.")
                : `
                <form id="taskForm">
                    <label>Task Title</label>
                    <input name="title" required placeholder="Example: Distribute food packets">

                    <label>Assign Volunteer</label>
                    <select name="volunteerEmail" required>
                        <option value="">Select volunteer</option>
                        ${volunteerOptions}
                    </select>

                    <label>Task Details</label>
                    <textarea name="details" required placeholder="Write task details"></textarea>

                    <button class="primary-btn">Assign Task</button>
                </form>
            `}
        </div>

        <div class="panel">
            <h3>All Assigned Tasks</h3>
            ${tableHTML(
                ["Task", "Volunteer Email", "Date", "Status"],
                rows
            )}
        </div>
    `);
}

// =====================================
// DONOR DASHBOARD
// =====================================

function myDonations() {
    return donations.filter(d => d.donorEmail === currentEmail);
}

function donorDashboard() {
    const mine = myDonations();
    const total = mine.reduce((s, d) => s + Number(d.amount), 0);

    setContent(`
        <div class="page-heading">
            <h2>Welcome, ${safe(currentName)} 👋</h2>
            <p>Thank you for supporting people in need.</p>
        </div>

        <div class="stats-grid">
            ${statCard("💚", "My Donations", mine.length)}
            ${statCard("💰", "Total Donated", money(total))}
            ${statCard("📅", "Latest Donation", mine.length ? safe(mine[mine.length - 1].date) : "None")}
        </div>

        <div class="panel">
            <h3>Make a Difference Today</h3>
            <p class="muted">Your contribution helps provide food, clothes and other essential support.</p>
            <button class="primary-btn" data-page="donate">
                Make a Donation
            </button>
        </div>

        <div class="panel">
            <h3>Recent Donation History</h3>
            ${tableHTML(
                ["Amount", "Type", "Date"],
                mine.slice().reverse().slice(0, 5).map(d => `
                    <tr>
                        <td>${money(d.amount)}</td>
                        <td>${safe(d.type)}</td>
                        <td>${safe(d.date)}</td>
                    </tr>
                `)
            )}
        </div>
    `);
}

// =====================================
// DONOR DONATION FORM
// =====================================

function donorDonate() {
    setContent(`
        <div class="page-heading">
            <h2>Make a Donation 💚</h2>
            <p>Every contribution can help someone.</p>
        </div>

        <div class="panel">
            <div class="info-box">
                This is a demo donation form. No real payment will be collected.
            </div>

            <form id="donationForm">
                <label>Your Name</label>
                <input name="donorName" required value="${safe(currentName)}">

                <label>Donation Amount (₹)</label>
                <input name="amount" type="number" min="1" required placeholder="Enter amount">

                <label>Donation Type</label>
                <select name="type" required>
                    <option value="">Choose donation type</option>
                    <option>Food</option>
                    <option>Clothes</option>
                    <option>Medical Support</option>
                    <option>General Donation</option>
                </select>

                <label>Message (Optional)</label>
                <textarea name="message" placeholder="Write a message"></textarea>

                <button class="primary-btn">Submit Demo Donation</button>
            </form>
        </div>
    `);
}

// =====================================
// DONOR HISTORY
// =====================================

function donorHistory() {
    const mine = myDonations();

    setContent(`
        <div class="page-heading">
            <h2>My Donation History</h2>
            <p>Here you can see all your previous contributions.</p>
        </div>

        <div class="panel">
            ${tableHTML(
                ["Amount", "Donation Type", "Message", "Date"],
                mine.slice().reverse().map(d => `
                    <tr>
                        <td>${money(d.amount)}</td>
                        <td>${safe(d.type)}</td>
                        <td>${safe(d.message || "-")}</td>
                        <td>${safe(d.date)}</td>
                    </tr>
                `)
            )}
        </div>
    `);
}

// =====================================
// DONOR PROFILE
// =====================================

function donorProfile() {
    const mine = myDonations();

    setContent(`
        <div class="page-heading">
            <h2>My Profile</h2>
            <p>Your account information.</p>
        </div>

        <div class="panel">
            <div class="user-avatar">${safe(currentName.charAt(0).toUpperCase())}</div>
            <br>
            <h3>${safe(currentName)}</h3>
            <p class="muted">${safe(currentEmail)}</p>
            <p><strong>Account Type:</strong> Donor</p>
            <p><strong>Total Donations:</strong> ${mine.length}</p>
            <p><strong>Total Contribution:</strong> ${money(mine.reduce((s, d) => s + Number(d.amount), 0))}</p>
        </div>
    `);
}

// =====================================
// VOLUNTEER DASHBOARD
// =====================================

function myTasks() {
    return tasks.filter(t => t.volunteerEmail === currentEmail);
}

function volunteerDashboard() {
    const mine = myTasks();
    const completed = mine.filter(t => t.status === "Completed").length;
    const pending = mine.filter(t => t.status === "Pending").length;

    setContent(`
        <div class="page-heading">
            <h2>Welcome, ${safe(currentName)} 👋</h2>
            <p>Thank you for being part of the ReliefTrack volunteer team.</p>
        </div>

        <div class="stats-grid">
            ${statCard("📋", "Total Tasks", mine.length)}
            ${statCard("⏳", "Pending Tasks", pending)}
            ${statCard("✅", "Completed Tasks", completed)}
        </div>

        <div class="panel">
            <h3>Your Responsibilities</h3>
            <p class="muted">Check your assigned tasks regularly and update their status after completing them.</p>
            <button class="primary-btn" data-page="tasks">
                View My Tasks
            </button>
        </div>
    `);
}

// =====================================
// VOLUNTEER TASKS
// =====================================

function volunteerTasks() {
    const mine = myTasks();

    const rows = mine.slice().reverse().map(function (t) {
        return `
            <tr>
                <td>${safe(t.title)}</td>
                <td>${safe(t.details)}</td>
                <td>${safe(t.date)}</td>
                <td><span class="status ${t.status === "Pending" ? "pending" : "completed"}">${safe(t.status)}</span></td>
                <td>
                    ${t.status === "Pending" ? `
                        <button class="primary-btn"
                            data-action="complete-task"
                            data-id="${t.id}">
                            Complete
                        </button>
                    ` : "Done"}
                </td>
            </tr>
        `;
    });

    setContent(`
        <div class="page-heading">
            <h2>My Assigned Tasks</h2>
            <p>Complete your assigned relief activities.</p>
        </div>

        <div class="panel">
            ${tableHTML(
                ["Task", "Details", "Date", "Status", "Action"],
                rows
            )}
        </div>
    `);
}

// =====================================
// VOLUNTEER BENEFICIARIES
// =====================================

function volunteerBeneficiaries() {
    const approved = beneficiaries.filter(b => b.status === "Approved");

    const rows = approved.map(b => `
        <tr>
            <td>${safe(b.name)}</td>
            <td>${safe(b.phone)}</td>
            <td>${safe(b.need)}</td>
            <td><span class="status">Approved</span></td>
        </tr>
    `);

    setContent(`
        <div class="page-heading">
            <h2>Approved Beneficiaries</h2>
            <p>View people approved for relief support.</p>
        </div>

        <div class="panel">
            ${tableHTML(
                ["Name", "Phone", "Help Required", "Status"],
                rows
            )}
        </div>
    `);
}

// =====================================
// VOLUNTEER HISTORY
// =====================================

function volunteerHistory() {
    const completed = myTasks().filter(t => t.status === "Completed");

    const rows = completed.map(t => `
        <tr>
            <td>${safe(t.title)}</td>
            <td>${safe(t.details)}</td>
            <td>${safe(t.date)}</td>
            <td><span class="status completed">Completed</span></td>
        </tr>
    `);

    setContent(`
        <div class="page-heading">
            <h2>My Work History</h2>
            <p>All the tasks you have completed.</p>
        </div>

        <div class="panel">
            ${tableHTML(
                ["Task", "Details", "Date", "Status"],
                rows
            )}
        </div>
    `);
}

// =====================================
// FORM SUBMISSIONS
// =====================================

document.getElementById("content").addEventListener("submit", function (e) {
    e.preventDefault();

    const form = e.target;
    const data = Object.fromEntries(new FormData(form).entries());

    // Add donation
    if (form.id === "donationForm") {
        const amount = Number(data.amount);

        if (!Number.isFinite(amount) || amount <= 0) {
            alert("Please enter a valid donation amount.");
            return;
        }

        donations.push({
            id: Date.now(),
            donorName: data.donorName.trim(),
            donorEmail: currentEmail,
            amount: amount,
            type: data.type,
            message: data.message.trim(),
            date: new Date().toLocaleDateString("en-IN")
        });

        currentName = data.donorName.trim();

        saveData();
        alert("Your demo donation has been recorded!");
        showPage("dashboard");
    }

    // Add beneficiary
    if (form.id === "beneficiaryForm") {
        beneficiaries.push({
            id: Date.now(),
            name: data.name.trim(),
            phone: data.phone.trim(),
            need: data.need,
            status: "Pending"
        });

        saveData();
        alert("Beneficiary added successfully!");
        showPage("beneficiaries");
    }

    // Add volunteer
    if (form.id === "volunteerForm") {
        const email = data.email.trim().toLowerCase();

        const alreadyExists = volunteers.some(v => v.email === email);

        if (alreadyExists) {
            alert("This volunteer email is already registered.");
            return;
        }

        volunteers.push({
            id: Date.now(),
            name: data.name.trim(),
            email: email,
            phone: data.phone.trim()
        });

        saveData();
        alert("Volunteer registered successfully!");
        showPage("volunteers");
    }

    // Assign task
    if (form.id === "taskForm") {
        tasks.push({
            id: Date.now(),
            title: data.title.trim(),
            volunteerEmail: data.volunteerEmail,
            details: data.details.trim(),
            date: new Date().toLocaleDateString("en-IN"),
            status: "Pending"
        });

        saveData();
        alert("Task assigned successfully!");
        showPage("tasks");
    }
});

// =====================================
// BUTTON ACTIONS
// =====================================

document.getElementById("content").addEventListener("click", function (e) {
    const button = e.target.closest("button");

    if (!button) return;

    // Page navigation buttons
    if (button.dataset.page) {
        showPage(button.dataset.page);
        return;
    }

    const action = button.dataset.action;
    const id = Number(button.dataset.id);

    // Approve beneficiary
    if (action === "approve-beneficiary") {
        const person = beneficiaries.find(b => b.id === id);

        if (person) {
            person.status = "Approved";
            saveData();
            showPage("beneficiaries");
        }
    }

    // Delete donation
    if (action === "delete-donation") {
        const confirmDelete = confirm("Delete this donation record?");

        if (confirmDelete) {
            donations = donations.filter(d => d.id !== id);
            saveData();
            showPage("donations");
        }
    }

    // Complete volunteer task
    if (action === "complete-task") {
        const task = tasks.find(t =>
            t.id === id && t.volunteerEmail === currentEmail
        );

        if (task) {
            task.status = "Completed";
            saveData();
            showPage("tasks");
        }
    }
});

// =====================================
// LOGOUT
// =====================================

document.getElementById("logoutBtn").addEventListener("click", function () {
    currentRole = "";
    currentEmail = "";
    currentName = "";

    document.getElementById("app").classList.add("hidden");
    document.getElementById("loginPage").classList.remove("hidden");

    document.getElementById("loginForm").reset();
});