// ==============================
// 1. DATA STORAGE
// ==============================

let donations = JSON.parse(localStorage.getItem("rtDonations")) || [];
let donors = JSON.parse(localStorage.getItem("rtDonors")) || [];
let beneficiaries = JSON.parse(localStorage.getItem("rtBeneficiaries")) || [];
let volunteers = JSON.parse(localStorage.getItem("rtVolunteers")) || [];
let tasks = JSON.parse(localStorage.getItem("rtTasks")) || [];

let currentRole = "";
let currentEmail = "";
let currentName = "";

function saveData() {
    localStorage.setItem("rtDonations", JSON.stringify(donations));
    localStorage.setItem("rtDonors", JSON.stringify(donors));
    localStorage.setItem("rtBeneficiaries", JSON.stringify(beneficiaries));
    localStorage.setItem("rtVolunteers", JSON.stringify(volunteers));
    localStorage.setItem("rtTasks", JSON.stringify(tasks));
}

function safe(value) {
    return String(value ?? "").replace(/[&<>"']/g, function(char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char];
    });
}

function money(amount) {
    return "₹" + Number(amount).toLocaleString("en-IN");
}

function emptyMessage(message) {
    return `<p class="empty">${message}</p>`;
}


// ==============================
// 2. LOGIN AND LOGOUT
// ==============================

function login() {
    currentRole = document.getElementById("role").value;
    currentEmail = document.getElementById("email").value.trim();
    let password = document.getElementById("password").value;

    if (!currentEmail || !password) {
        alert("Enter email and password");
        return;
    }

    if (currentRole === "Donor") {
        let donor = donors.find(function(item) {
            return item.email.toLowerCase() === currentEmail.toLowerCase();
        });

        if (donor) {
            currentName = donor.name;
        } else {
            currentName = currentEmail.split("@")[0];

            donors.push({
                name: currentName,
                email: currentEmail,
                phone: "Not provided"
            });

            saveData();
        }
    }

    if (currentRole === "Volunteer") {
        let volunteer = volunteers.find(function(item) {
            return item.email.toLowerCase() === currentEmail.toLowerCase();
        });

        if (volunteer) {
            currentName = volunteer.name;
        } else {
            alert("Volunteer not registered by Admin yet.");
            return;
        }
    }

    if (currentRole === "Admin") {
        currentName = "Administrator";
    }

    localStorage.setItem("rtRole", currentRole);
    localStorage.setItem("rtEmail", currentEmail);
    localStorage.setItem("rtName", currentName);

    document.getElementById("loginPage").style.display = "none";
    document.getElementById("app").style.display = "flex";

    document.getElementById("accountName").innerText = currentName;
    document.getElementById("accountRole").innerText = currentRole;
    document.getElementById("avatar").innerText = currentName.charAt(0).toUpperCase();
    document.getElementById("roleLabel").innerText = currentRole + " PANEL";

    if (currentRole === "Admin") {
        openAdminDashboard();
    }

    if (currentRole === "Donor") {
        openDonorDashboard();
    }

    if (currentRole === "Volunteer") {
        openVolunteerDashboard();
    }
}

function logout() {
    localStorage.removeItem("rtRole");
    localStorage.removeItem("rtEmail");
    localStorage.removeItem("rtName");

    currentRole = "";
    currentEmail = "";
    currentName = "";

    document.getElementById("app").style.display = "none";
    document.getElementById("loginPage").style.display = "flex";
}


// ==============================
// 3. COMMON PAGE NAVIGATION
// ==============================

function showSection(page, title) {
    document.querySelectorAll(".role-dashboard").forEach(function(section) {
        section.style.display = "none";
    });

    document.getElementById(page).style.display = "block";
    document.getElementById("heading").innerText = title;

    document.querySelectorAll("#navigation button").forEach(function(button) {
        button.classList.remove("active");

        if (button.dataset.page === page) {
            button.classList.add("active");
        }
    });
}

function createNavigation(items) {
    let nav = document.getElementById("navigation");

    nav.innerHTML = "";

    items.forEach(function(item) {
        let button = document.createElement("button");

        button.innerText = item.label;
        button.dataset.page = item.page;

        button.onclick = function() {
            if (currentRole === "Admin") adminPage(item.page);
            if (currentRole === "Donor") donorPage(item.page);
            if (currentRole === "Volunteer") volunteerPage(item.page);
        };

        nav.appendChild(button);
    });
}


// ==============================
// 4. ADMIN FUNCTIONS
// ==============================

function openAdminDashboard() {
    createNavigation([
        {label:"Dashboard", page:"adminDashboard"},
        {label:"Donations", page:"adminDonations"},
        {label:"Donors", page:"adminDonors"},
        {label:"Beneficiaries", page:"adminBeneficiariesPage"},
        {label:"Volunteers", page:"adminVolunteersPage"},
        {label:"Assign Tasks", page:"adminTasks"}
    ]);

    adminDashboard();
    adminDonationPage();
    adminDonorPage();
    adminBeneficiaryPage();
    adminVolunteerPage();
    adminTaskPage();

    showSection("adminDashboard", "Admin Dashboard");
}

function adminPage(page) {
    let titles = {
        adminDashboard: "Admin Dashboard",
        adminDonations: "Donation Management",
        adminDonors: "Donor Management",
        adminBeneficiariesPage: "Beneficiary Management",
        adminVolunteersPage: "Volunteer Management",
        adminTasks: "Task Management"
    };

    showSection(page, titles[page]);

    if (page === "adminDashboard") adminDashboard();
    if (page === "adminDonations") adminDonationPage();
    if (page === "adminDonors") adminDonorPage();
    if (page === "adminBeneficiariesPage") adminBeneficiaryPage();
    if (page === "adminVolunteersPage") adminVolunteerPage();
    if (page === "adminTasks") adminTaskPage();
}


// ADMIN DASHBOARD

function adminDashboard() {
    let total = 0;

    donations.forEach(function(item) {
        total += Number(item.amount);
    });

    document.getElementById("adminMoney").innerText = money(total);
    document.getElementById("adminDonors").innerText = donors.length;
    document.getElementById("adminBeneficiaries").innerText = beneficiaries.length;
    document.getElementById("adminVolunteers").innerText = volunteers.length;

    let recent = donations.slice(-5).reverse();

    document.getElementById("adminRecent").innerHTML =
        recent.length ? recent.map(function(item) {
            return `
                <div class="record">
                    <div>
                        <strong>${safe(item.name)}</strong>
                        <small>${safe(item.type)} · ${safe(item.date)}</small>
                    </div>
                    <strong>${money(item.amount)}</strong>
                </div>
            `;
        }).join("") : emptyMessage("No donations received.");

    let pending = beneficiaries.filter(function(item) {
        return item.status === "Pending";
    });

    document.getElementById("adminPending").innerHTML =
        pending.length ? pending.map(function(item) {
            return `
                <div class="record">
                    <div>
                        <strong>${safe(item.name)}</strong>
                        <small>${safe(item.help)}</small>
                    </div>
                    <span class="status pending">Pending</span>
                </div>
            `;
        }).join("") : emptyMessage("No pending requests.");
}


// ADMIN DONATION MANAGEMENT

function adminDonationPage() {
    let output = donations.map(function(item, index) {
        return `
            <div class="record">
                <div>
                    <strong>${safe(item.name)}</strong>
                    <small>${safe(item.type)} · ${safe(item.date)}</small>
                </div>
                <div>
                    <strong>${money(item.amount)}</strong>
                    <button class="small-btn danger-btn"
                        onclick="adminDeleteDonation(${index})">Delete</button>
                </div>
            </div>
        `;
    }).join("");

    document.getElementById("adminDonationList").innerHTML =
        output || emptyMessage("No donation records.");
}

function adminDeleteDonation(index) {
    if (confirm("Delete this donation record?")) {
        donations.splice(index, 1);
        saveData();
        adminDonationPage();
        adminDashboard();
    }
}


// ADMIN DONOR MANAGEMENT

function adminDonorPage() {
    let output = donors.map(function(item) {
        return `
            <div class="record">
                <div>
                    <strong>${safe(item.name)}</strong>
                    <small>${safe(item.email)} · ${safe(item.phone)}</small>
                </div>
                <span class="status">Registered</span>
            </div>
        `;
    }).join("");

    document.getElementById("adminDonorList").innerHTML =
        output || emptyMessage("No donors registered.");
}


// ADMIN BENEFICIARY MANAGEMENT

document.getElementById("beneficiaryForm").addEventListener("submit", function(e) {
    e.preventDefault();

    beneficiaries.push({
        id: Date.now(),
        name: document.getElementById("beneficiaryName").value,
        phone: document.getElementById("beneficiaryPhone").value,
        address: document.getElementById("beneficiaryAddress").value,
        help: document.getElementById("beneficiaryHelp").value,
        status: "Pending"
    });

    saveData();
    this.reset();
    adminBeneficiaryPage();
    adminDashboard();

    alert("Beneficiary request added!");
});

function adminBeneficiaryPage() {
    let output = beneficiaries.map(function(item) {
        return `
            <div class="record">
                <div>
                    <strong>${safe(item.name)}</strong>
                    <small>${safe(item.phone)} · ${safe(item.address)}</small>
                    <small>Help: ${safe(item.help)}</small>
                </div>
                <div>
                    <span class="status ${item.status === "Pending" ? "pending" : ""}">
                        ${safe(item.status)}
                    </span>
                    ${item.status === "Pending" ? `
                        <button class="small-btn"
                            onclick="approveBeneficiary(${item.id})">Approve</button>
                    ` : ""}
                </div>
            </div>
        `;
    }).join("");

    document.getElementById("adminBeneficiaryList").innerHTML =
        output || emptyMessage("No beneficiary requests.");
}

function approveBeneficiary(id) {
    let item = beneficiaries.find(function(b) {
        return b.id === id;
    });

    if (item) {
        item.status = "Approved";
        saveData();
        adminBeneficiaryPage();
        adminDashboard();
    }
}


// ADMIN VOLUNTEER MANAGEMENT

document.getElementById("volunteerForm").addEventListener("submit", function(e) {
    e.preventDefault();

    let email = document.getElementById("volunteerEmail").value.trim();

    let exists = volunteers.some(function(item) {
        return item.email.toLowerCase() === email.toLowerCase();
    });

    if (exists) {
        alert("This volunteer is already registered.");
        return;
    }

    volunteers.push({
        id: Date.now(),
        name: document.getElementById("volunteerName").value,
        email: email,
        phone: document.getElementById("volunteerPhone").value
    });

    saveData();
    this.reset();
    adminVolunteerPage();
    adminDashboard();

    alert("Volunteer registered!");
});

function adminVolunteerPage() {
    let output = volunteers.map(function(item) {
        return `
            <div class="record">
                <div>
                    <strong>${safe(item.name)}</strong>
                    <small>${safe(item.email)} · ${safe(item.phone)}</small>
                </div>
                <span class="status">Active</span>
            </div>
        `;
    }).join("");

    document.getElementById("adminVolunteerList").innerHTML =
        output || emptyMessage("No volunteers registered.");
}


// ADMIN TASK ASSIGNMENT

function adminTaskPage() {
    let select = document.getElementById("taskVolunteer");

    select.innerHTML = volunteers.map(function(item) {
        return `<option value="${item.id}">${safe(item.name)}</option>`;
    }).join("");

    if (volunteers.length === 0) {
        select.innerHTML = `<option value="">Register a volunteer first</option>`;
    }

    let output = tasks.map(function(item) {
        return `
            <div class="record">
                <div>
                    <strong>${safe(item.title)}</strong>
                    <small>${safe(item.volunteerName)} · ${safe(item.location)}</small>
                    <small>${safe(item.description)}</small>
                </div>
                <span class="status ${item.status === "Completed" ? "completed" : "pending"}">
                    ${safe(item.status)}
                </span>
            </div>
        `;
    }).join("");

    document.getElementById("adminTaskList").innerHTML =
        output || emptyMessage("No tasks assigned.");
}

document.getElementById("taskForm").addEventListener("submit", function(e) {
    e.preventDefault();

    let volunteerId = Number(document.getElementById("taskVolunteer").value);
    let volunteer = volunteers.find(function(item) {
        return item.id === volunteerId;
    });

    if (!volunteer) {
        alert("Please register a volunteer first.");
        return;
    }

    tasks.push({
        id: Date.now(),
        volunteerEmail: volunteer.email,
        volunteerName: volunteer.name,
        title: document.getElementById("taskTitle").value,
        location: document.getElementById("taskLocation").value,
        description: document.getElementById("taskDescription").value,
        status: "Pending"
    });

    saveData();
    this.reset();
    adminTaskPage();

    alert("Task assigned successfully!");
});
// ==============================
// 5. DONOR FUNCTIONS
// ==============================

function openDonorDashboard() {
    createNavigation([
        {label:"My Dashboard", page:"donorDashboard"},
        {label:"Make Donation", page:"donorDonate"},
        {label:"Donation History", page:"donorHistory"},
        {label:"My Profile", page:"donorProfile"}
    ]);

    document.getElementById("donationName").value = currentName;

    donorDashboard();
    donorHistoryPage();
    donorProfilePage();

    showSection("donorDashboard", "Donor Dashboard");
}

function donorPage(page) {
    let titles = {
        donorDashboard: "My Dashboard",
        donorDonate: "Make a Donation",
        donorHistory: "Donation History",
        donorProfile: "My Profile"
    };

    showSection(page, titles[page]);

    if (page === "donorDashboard") donorDashboard();
    if (page === "donorHistory") donorHistoryPage();
    if (page === "donorProfile") donorProfilePage();
}


// DONOR DASHBOARD

function donorDashboard() {
    let myDonations = donations.filter(function(item) {
        return item.donorEmail === currentEmail;
    });

    let total = 0;

    myDonations.forEach(function(item) {
        total += Number(item.amount);
    });

    document.getElementById("donorTotal").innerText = money(total);
    document.getElementById("donorCount").innerText = myDonations.length;

    let recent = myDonations.slice(-5).reverse();

    document.getElementById("donorRecent").innerHTML =
        recent.map(function(item) {
            return `
                <div class="record">
                    <div>
                        <strong>${safe(item.type)}</strong>
                        <small>${safe(item.date)}</small>
                    </div>
                    <strong>${money(item.amount)}</strong>
                </div>
            `;
        }).join("") || emptyMessage("You have not donated yet.");
}


// DONOR MAKES DONATION

document.getElementById("donorDonationForm").addEventListener("submit", function(e) {
    e.preventDefault();

    let amount = Number(document.getElementById("donationAmount").value);

    if (amount <= 0) {
        alert("Enter a valid donation amount.");
        return;
    }

    donations.push({
        id: Date.now(),
        name: currentName,
        donorEmail: currentEmail,
        type: document.getElementById("donationCategory").value,
        amount: amount,
        message: document.getElementById("donationMessage").value,
        date: new Date().toLocaleDateString("en-IN"),
        status: "Recorded"
    });

    saveData();
    this.reset();

    document.getElementById("donationName").value = currentName;

    donorDashboard();
    donorHistoryPage();

    alert("Thank you! Your demo donation has been recorded.");
});


// DONOR HISTORY

function donorHistoryPage() {
    let myDonations = donations.filter(function(item) {
        return item.donorEmail === currentEmail;
    });

    document.getElementById("donorHistoryList").innerHTML =
        myDonations.slice().reverse().map(function(item) {
            return `
                <div class="record">
                    <div>
                        <strong>${safe(item.type)}</strong>
                        <small>${safe(item.date)} · ${safe(item.message || "No message")}</small>
                    </div>
                    <div>
                        <strong>${money(item.amount)}</strong>
                        <small>${safe(item.status || "Recorded")}</small>
                    </div>
                </div>
            `;
        }).join("") || emptyMessage("No donation history found.");
}


// DONOR PROFILE

function donorProfilePage() {
    let donor = donors.find(function(item) {
        return item.email.toLowerCase() === currentEmail.toLowerCase();
    });

    document.getElementById("donorProfileDetails").innerHTML = `
        <div class="record">
            <strong>Name</strong>
            <span>${safe(donor ? donor.name : currentName)}</span>
        </div>
        <div class="record">
            <strong>Email</strong>
            <span>${safe(currentEmail)}</span>
        </div>
        <div class="record">
            <strong>Phone</strong>
            <span>${safe(donor ? donor.phone : "Not provided")}</span>
        </div>
        <div class="record">
            <strong>Account Type</strong>
            <span>Donor</span>
        </div>
    `;
}


// ==============================
// 6. VOLUNTEER FUNCTIONS
// ==============================

function openVolunteerDashboard() {
    createNavigation([
        {label:"My Dashboard", page:"volunteerDashboard"},
        {label:"Assigned Tasks", page:"volunteerTasks"},
        {label:"Beneficiaries", page:"volunteerBeneficiaries"},
        {label:"Work History", page:"volunteerHistory"}
    ]);

    volunteerDashboard();
    volunteerTaskPage();
    volunteerBeneficiaryPage();
    volunteerHistoryPage();

    showSection("volunteerDashboard", "Volunteer Dashboard");
}

function volunteerPage(page) {
    let titles = {
        volunteerDashboard: "My Dashboard",
        volunteerTasks: "My Assigned Tasks",
        volunteerBeneficiaries: "Beneficiary Information",
        volunteerHistory: "Completed Work History"
    };

    showSection(page, titles[page]);

    if (page === "volunteerDashboard") volunteerDashboard();
    if (page === "volunteerTasks") volunteerTaskPage();
    if (page === "volunteerBeneficiaries") volunteerBeneficiaryPage();
    if (page === "volunteerHistory") volunteerHistoryPage();
}


// VOLUNTEER DASHBOARD

function myTasks() {
    return tasks.filter(function(item) {
        return item.volunteerEmail.toLowerCase() === currentEmail.toLowerCase();
    });
}

function volunteerDashboard() {
    let mine = myTasks();

    let pending = mine.filter(function(item) {
        return item.status === "Pending";
    });

    let completed = mine.filter(function(item) {
        return item.status === "Completed";
    });

    document.getElementById("volunteerTotalTasks").innerText = mine.length;
    document.getElementById("volunteerPendingTasks").innerText = pending.length;
    document.getElementById("volunteerCompletedTasks").innerText = completed.length;

    document.getElementById("volunteerRecentTasks").innerHTML =
        mine.slice(-5).reverse().map(function(item) {
            return `
                <div class="record">
                    <div>
                        <strong>${safe(item.title)}</strong>
                        <small>${safe(item.location)}</small>
                    </div>
                    <span class="status ${item.status === "Completed" ? "completed" : "pending"}">
                        ${safe(item.status)}
                    </span>
                </div>
            `;
        }).join("") || emptyMessage("No tasks assigned yet.");
}


// VOLUNTEER TASK MANAGEMENT

function volunteerTaskPage() {
    let output = myTasks().map(function(item) {
        return `
            <div class="record">
                <div>
                    <strong>${safe(item.title)}</strong>
                    <small>Location: ${safe(item.location)}</small>
                    <small>${safe(item.description)}</small>
                </div>
                <div>
                    <span class="status ${item.status === "Completed" ? "completed" : "pending"}">
                        ${safe(item.status)}
                    </span>

                    ${item.status !== "Completed" ? `
                        <button class="small-btn"
                            onclick="completeVolunteerTask(${item.id})">
                            Mark Complete
                        </button>
                    ` : ""}
                </div>
            </div>
        `;
    }).join("");

    document.getElementById("volunteerTaskList").innerHTML =
        output || emptyMessage("No assigned tasks.");
}

function completeVolunteerTask(id) {
    let task = tasks.find(function(item) {
        return item.id === id &&
            item.volunteerEmail.toLowerCase() === currentEmail.toLowerCase();
    });

    if (task) {
        task.status = "Completed";
        saveData();

        volunteerTaskPage();
        volunteerDashboard();
        volunteerHistoryPage();

        alert("Task marked as completed!");
    }
}


// VOLUNTEER BENEFICIARY INFORMATION

function volunteerBeneficiaryPage() {
    let approved = beneficiaries.filter(function(item) {
        return item.status === "Approved";
    });

    let output = approved.map(function(item) {
        return `
            <div class="record">
                <div>
                    <strong>${safe(item.name)}</strong>
                    <small>Phone: ${safe(item.phone)}</small>
                    <small>Address: ${safe(item.address)}</small>
                    <small>Help Required: ${safe(item.help)}</small>
                </div>
                <span class="status">Approved</span>
            </div>
        `;
    }).join("");

    document.getElementById("volunteerBeneficiaryList").innerHTML =
        output || emptyMessage("No approved beneficiary records.");
}


// VOLUNTEER WORK HISTORY

function volunteerHistoryPage() {
    let completed = myTasks().filter(function(item) {
        return item.status === "Completed";
    });

    let output = completed.map(function(item) {
        return `
            <div class="record">
                <div>
                    <strong>${safe(item.title)}</strong>
                    <small>${safe(item.location)}</small>
                </div>
                <span class="status completed">Completed</span>
            </div>
        `;
    }).join("");

    document.getElementById("volunteerHistoryList").innerHTML =
        output || emptyMessage("No completed work yet.");
}


// ==============================
// 7. AUTO LOGIN AFTER REFRESH
// ==============================

window.addEventListener("load", function() {
    let savedRole = localStorage.getItem("rtRole");

    if (savedRole) {
        currentRole = savedRole;
        currentEmail = localStorage.getItem("rtEmail") || "";
        currentName = localStorage.getItem("rtName") || "";

        document.getElementById("loginPage").style.display = "none";
        document.getElementById("app").style.display = "flex";

        document.getElementById("accountName").innerText = currentName;
        document.getElementById("accountRole").innerText = currentRole;
        document.getElementById("avatar").innerText =
            currentName.charAt(0).toUpperCase();

        document.getElementById("roleLabel").innerText =
            currentRole + " PANEL";

        if (currentRole === "Admin") openAdminDashboard();
        if (currentRole === "Donor") openDonorDashboard();
        if (currentRole === "Volunteer") openVolunteerDashboard();
    }
});