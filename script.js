// ================= STATE & DATA =================
let currentRole = "admin";
const claimedBeneficiaries = new Set();
const claimsData = [];
const donorRecords = [];

const camps = [
  {
    id: 1,
    name: "Camp Alpha (North)",
    population: 500,
    stock: { water: 120, food: 90, medical: 20, blankets: 150 },
    capacity: { water: 1000, food: 500, medical: 100, blankets: 500 }
  },
  {
    id: 2,
    name: "Camp Beta (Riverbank)",
    population: 800,
    stock: { water: 650, food: 100, medical: 15, blankets: 200 },
    capacity: { water: 1600, food: 800, medical: 160, blankets: 800 }
  },
  {
    id: 3,
    name: "Camp Gamma (Highland)",
    population: 300,
    stock: { water: 480, food: 240, medical: 50, blankets: 40 },
    capacity: { water: 600, food: 300, medical: 60, blankets: 300 }
  }
];

const itemLabels = {
  water: "💧 Water Bottles",
  food: "🍱 Food Kits",
  medical: "🩹 Medical Kits",
  blankets: "🛏️ Blankets"
};

const dailyUsagePerPerson = { water: 0.5, food: 0.3, medical: 0.05, blankets: 0.1 };

// ================= DOM ELEMENTS =================
const loginScreen = document.getElementById("loginScreen");
const dashboardApp = document.getElementById("dashboardApp");
const loginForm = document.getElementById("loginForm");
const roleTabs = document.querySelectorAll(".role-tab");
const loginUser = document.getElementById("loginUser");
const loginPass = document.getElementById("loginPass");
const loginHint = document.getElementById("loginHint");
const roleBadge = document.getElementById("roleBadge");
const logoutBtn = document.getElementById("logoutBtn");

const navBtns = document.querySelectorAll(".nav-btn");
const appPages = document.querySelectorAll(".app-page");

const campsGridOverview = document.getElementById("campsGridOverview");
const campsGridFull = document.getElementById("campsGridFull");
const campSearchInput = document.getElementById("campSearchInput");
const addCampForm = document.getElementById("addCampForm");

const alertBanner = document.getElementById("alertBanner");
const alertList = document.getElementById("alertList");
const allocationLog = document.getElementById("allocationLog");
const supplyForm = document.getElementById("supplyForm");
const donorTableBody = document.getElementById("donorTableBody");
const donorTotalCount = document.getElementById("donorTotalCount");
const exportCsvBtn = document.getElementById("exportCsvBtn");

const beneficiaryForm = document.getElementById("beneficiaryForm");
const benCampSelect = document.getElementById("benCamp");
const claimList = document.getElementById("claimList");
const claimCount = document.getElementById("claimCount");
const claimSearchInput = document.getElementById("claimSearchInput");

const transferForm = document.getElementById("transferForm");
const fromCampSelect = document.getElementById("fromCamp");
const toCampSelect = document.getElementById("toCamp");
const transferLog = document.getElementById("transferLog");

const simulateDayBtn = document.getElementById("simulateDayBtn");
const toastEl = document.getElementById("toast");

const kpiCamps = document.getElementById("kpiCamps");
const kpiPeople = document.getElementById("kpiPeople");
const kpiStock = document.getElementById("kpiStock");
const kpiAlerts = document.getElementById("kpiAlerts");

// ================= TOAST =================
let toastTimeout;
function showToast(msg, isError = false) {
  toastEl.textContent = msg;
  toastEl.className = isError ? "toast toast-error" : "toast";
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toastEl.classList.add("hidden"), 3500);
}

// ================= LOGIN LOGIC =================
let selectedRole = "admin";
roleTabs.forEach(tab => {
  tab.addEventListener("click", () => {
    roleTabs.forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    selectedRole = tab.dataset.role;

    if (selectedRole === "admin") {
      loginUser.value = "admin";
      loginPass.value = "admin123";
      loginHint.innerHTML = "Demo Admin: <strong>admin</strong> / <strong>admin123</strong>";
    } else {
      loginUser.value = "volunteer";
      loginPass.value = "vol123";
      loginHint.innerHTML = "Demo Volunteer: <strong>volunteer</strong> / <strong>vol123</strong>";
    }
  });
});

loginForm.addEventListener("submit", e => {
  e.preventDefault();
  const u = loginUser.value.trim();
  const p = loginPass.value.trim();

  if (selectedRole === "admin" && u === "admin" && p === "admin123") {
    enterDashboard("admin");
  } else if (selectedRole === "volunteer" && u === "volunteer" && p === "vol123") {
    enterDashboard("volunteer");
  } else {
    showToast("❌ Invalid username or password!", true);
  }
});

function enterDashboard(role) {
  currentRole = role;
  loginScreen.classList.add("hidden");
  dashboardApp.classList.remove("hidden");
  roleBadge.textContent = role === "admin" ? "🛡️ Admin" : "🤝 Volunteer";

  document.querySelectorAll(".admin-only").forEach(el => {
    if (role === "admin") el.classList.remove("hidden");
    else el.classList.add("hidden");
  });

  switchPage("overviewPage");
  populateCampDropdowns();
  renderDashboard();
  showToast(`Welcome! Logged in as ${role.toUpperCase()}`);
}

logoutBtn.addEventListener("click", () => {
  dashboardApp.classList.add("hidden");
  loginScreen.classList.remove("hidden");
});

// ================= MULTI-PAGE NAVIGATION =================
function switchPage(pageId) {
  appPages.forEach(p => p.classList.add("hidden"));
  document.getElementById(pageId).classList.remove("hidden");
  navBtns.forEach(btn => {
    btn.classList.toggle("active", btn.dataset.page === pageId);
  });
}

navBtns.forEach(btn => {
  btn.addEventListener("click", () => switchPage(btn.dataset.page));
});

// ================= DROPDOWNS & RENDERING =================
function populateCampDropdowns() {
  const options = camps.map(c => `<option value="${c.id}">${c.name}</option>`).join("");
  benCampSelect.innerHTML = options;
  fromCampSelect.innerHTML = options;
  toCampSelect.innerHTML = options;
  if (camps.length > 1) toCampSelect.selectedIndex = 1;
}

function createCampCardHTML(camp) {
  let hasCritical = false;
  let rowsHTML = "";

  Object.keys(camp.stock).forEach(item => {
    const current = camp.stock[item];
    const max = camp.capacity[item];
    const pct = Math.min(100, Math.round((current / max) * 100));

    let statusClass = "fill-safe";
    if (pct < 25) {
      statusClass = "fill-critical";
      hasCritical = true;
    } else if (pct < 50) {
      statusClass = "fill-low";
    }

    rowsHTML += `
      <div class="supply-row">
        <div class="supply-label">
          <span>${itemLabels[item]}</span>
          <span><strong>${current}</strong> / ${max} (${pct}%)</span>
        </div>
        <div class="progress-bg">
          <div class="progress-fill ${statusClass}" style="width: ${pct}%"></div>
        </div>
      </div>
    `;
  });

  return `
    <div class="camp-card ${hasCritical ? "has-critical" : ""}">
      <div class="camp-header">
        <h3>${camp.name}</h3>
        <span class="pop-badge">👥 ${camp.population}</span>
      </div>
      ${rowsHTML}
    </div>
  `;
}

function renderDashboard() {
  campsGridOverview.innerHTML = "";
  alertList.innerHTML = "";
  let criticalCount = 0;
  let totalStock = 0;
  let totalPeople = 0;

  camps.forEach(camp => {
    totalPeople += camp.population;
    Object.keys(camp.stock).forEach(item => {
      const current = camp.stock[item];
      totalStock += current;
      const max = camp.capacity[item];
      const pct = Math.min(100, Math.round((current / max) * 100));
      if (pct < 25) {
        criticalCount++;
        const li = document.createElement("li");
        li.innerHTML = `<strong>${camp.name}</strong>: ${itemLabels[item]} critically low (${current}/${max} — ${pct}%)`;
        alertList.appendChild(li);
      }
    });
    campsGridOverview.innerHTML += createCampCardHTML(camp);
  });

  renderFilteredCamps();

  kpiCamps.textContent = camps.length;
  kpiPeople.textContent = totalPeople.toLocaleString();
  kpiStock.textContent = totalStock.toLocaleString();
  kpiAlerts.textContent = criticalCount;

  if (criticalCount > 0) alertBanner.classList.remove("hidden");
  else alertBanner.classList.add("hidden");
}

function renderFilteredCamps() {
  const q = campSearchInput.value.trim().toLowerCase();
  const filtered = camps.filter(c => c.name.toLowerCase().includes(q));
  campsGridFull.innerHTML = filtered.length
    ? filtered.map(createCampCardHTML).join("")
    : `<p class="empty-msg">Koi camp match nahi hua.</p>`;
}

campSearchInput.addEventListener("input", renderFilteredCamps);

// ================= ADD NEW CAMP =================
addCampForm.addEventListener("submit", e => {
  e.preventDefault();
  const name = document.getElementById("newCampName").value.trim();
  const pop = parseInt(document.getElementById("newCampPop").value, 10);

  if (name && pop > 0) {
    camps.push({
      id: Date.now(),
      name,
      population: pop,
      stock: { water: 0, food: 0, medical: 0, blankets: 0 },
      capacity: { water: pop * 2, food: pop, medical: Math.round(pop * 0.2), blankets: pop }
    });
    addCampForm.reset();
    document.getElementById("newCampPop").value = 400;
    populateCampDropdowns();
    renderDashboard();
    showToast(`⛺ ${name} registered successfully!`);
  }
});

// ================= DONOR ALLOCATION & CSV =================
function allocateSupply(donor, item, totalQty) {
  const deficits = camps.map(camp => ({
    camp,
    needed: Math.max(0, camp.capacity[item] - camp.stock[item])
  }));

  const totalDeficit = deficits.reduce((sum, d) => sum + d.needed, 0);
  const reasons = [];

  if (totalDeficit === 0) {
    const equalShare = Math.floor(totalQty / camps.length);
    camps.forEach(camp => {
      camp.stock[item] += equalShare;
      reasons.push(`<strong>${camp.name}</strong> got ${equalShare} (all camps full).`);
    });
  } else {
    let remaining = totalQty;
    deficits.forEach((d, index) => {
      if (d.needed === 0) {
        reasons.push(`<strong>${d.camp.name}</strong> got 0 (already full).`);
        return;
      }
      let share = index === deficits.length - 1
        ? Math.min(remaining, d.needed)
        : Math.min(Math.round((d.needed / totalDeficit) * totalQty), d.needed, remaining);

      if (share > 0) {
        const oldPct = Math.round((d.camp.stock[item] / d.camp.capacity[item]) * 100);
        d.camp.stock[item] += share;
        remaining -= share;
        const sharePct = Math.round((share / totalQty) * 100);
        reasons.push(`<strong>${d.camp.name}</strong> got <strong>${share}</strong> (${sharePct}%) — was at ${oldPct}%.`);
      }
    });
  }

  const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  donorRecords.unshift({ time, donor, item: itemLabels[item], qty: totalQty });
  renderDonorTable();

  const emptyMsg = allocationLog.querySelector(".empty-msg");
  if (emptyMsg) emptyMsg.remove();
  const entry = document.createElement("div");
  entry.className = "log-entry";
  entry.innerHTML = `<div class="log-header">[${time}] ${donor} donated ${totalQty} ${itemLabels[item]}</div><ul>${reasons.map(r => `<li>${r}</li>`).join("")}</ul>`;
  allocationLog.prepend(entry);

  renderDashboard();
  showToast(`✅ ${totalQty} ${itemLabels[item]} allocated fairly!`);
}

function renderDonorTable() {
  donorTotalCount.textContent = `${donorRecords.length} Donations`;
  donorTableBody.innerHTML = donorRecords
    .map(r => `<tr><td>${r.time}</td><td><strong>${r.donor}</strong></td><td>${r.item}</td><td>${r.qty}</td></tr>`)
    .join("");
}

exportCsvBtn.addEventListener("click", () => {
  if (donorRecords.length === 0) {
    showToast("⚠️ Export karne ke liye koi donor record nahi hai.", true);
    return;
  }
  const csv = "Time,Donor,Item,Quantity\n" + donorRecords.map(r => `"${r.time}","${r.donor}","${r.item}",${r.qty}`).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "donor_records.csv";
  a.click();
  URL.revokeObjectURL(url);
  showToast("⬇️ Donor records CSV downloaded!");
});

supplyForm.addEventListener("submit", e => {
  e.preventDefault();
  const donor = document.getElementById("donorName").value.trim();
  const item = document.getElementById("itemType").value;
  const qty = parseInt(document.getElementById("quantity").value, 10);
  if (donor && qty > 0) {
    allocateSupply(donor, item, qty);
    supplyForm.reset();
    document.getElementById("quantity").value = 500;
  }
});

// ================= ONE-TIME BENEFICIARY CLAIM =================
beneficiaryForm.addEventListener("submit", e => {
  e.preventDefault();
  const name = document.getElementById("benName").value.trim();
  const uid = document.getElementById("benId").value.trim().toLowerCase();
  const campId = parseInt(benCampSelect.value, 10);
  const item = document.getElementById("benItem").value;

  if (claimedBeneficiaries.has(uid)) {
    showToast(`🚫 Duplicate Blocked! ID "${uid}" pehle hi samaan le chuka hai.`, true);
    return;
  }

  const camp = camps.find(c => c.id === campId);
  if (camp.stock[item] <= 0) {
    showToast(`⚠️ ${camp.name} mein ${itemLabels[item]} khatam ho gaya hai!`, true);
    return;
  }

  camp.stock[item] -= 1;
  claimedBeneficiaries.add(uid);
  claimsData.unshift({ name, uid, item: itemLabels[item], campName: camp.name });
  claimCount.textContent = claimedBeneficiaries.size;

  renderClaims();
  renderDashboard();
  beneficiaryForm.reset();
  showToast(`✅ ${name} ko 1 ${itemLabels[item]} issue kar diya gaya!`);
});

function renderClaims() {
  const q = claimSearchInput.value.trim().toLowerCase();
  const filtered = claimsData.filter(c => c.name.toLowerCase().includes(q) || c.uid.includes(q));
  claimList.innerHTML = filtered.length
    ? filtered.map(c => `<div class="claim-item"><span><strong>${c.name}</strong> (${c.uid})</span><span>${c.item} • ${c.campName}</span></div>`).join("")
    : `<p class="empty-msg">Koi beneficiary record nahi mila.</p>`;
}

claimSearchInput.addEventListener("input", renderClaims);

// ================= INTER-CAMP TRANSFER =================
transferForm.addEventListener("submit", e => {
  e.preventDefault();
  const fromId = parseInt(fromCampSelect.value, 10);
  const toId = parseInt(toCampSelect.value, 10);
  const item = document.getElementById("transferItem").value;
  const qty = parseInt(document.getElementById("transferQty").value, 10);

  if (fromId === toId) {
    showToast("⚠️ Source aur Destination camp alag hone chahiye!", true);
    return;
  }

  const fromCamp = camps.find(c => c.id === fromId);
  const toCamp = camps.find(c => c.id === toId);

  if (fromCamp.stock[item] < qty) {
    showToast(`❌ ${fromCamp.name} mein sirf ${fromCamp.stock[item]} units available hain!`, true);
    return;
  }

  fromCamp.stock[item] -= qty;
  toCamp.stock[item] += qty;

  const emptyMsg = transferLog.querySelector(".empty-msg");
  if (emptyMsg) emptyMsg.remove();
  const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const entry = document.createElement("div");
  entry.className = "log-entry";
  entry.innerHTML = `<div class="log-header">[${time}] Dispatched ${qty} ${itemLabels[item]}</div><ul><li>From <strong>${fromCamp.name}</strong> ➔ To <strong>${toCamp.name}</strong></li></ul>`;
  transferLog.prepend(entry);

  renderDashboard();
  showToast(`🚚 ${qty} ${itemLabels[item]} transferred to ${toCamp.name}!`);
});

// ================= SIMULATE DAY =================
simulateDayBtn.addEventListener("click", () => {
  camps.forEach(camp => {
    Object.keys(camp.stock).forEach(item => {
      const used = Math.round(camp.population * dailyUsagePerPerson[item]);
      camp.stock[item] = Math.max(0, camp.stock[item] - used);
    });
  });
  renderDashboard();
  showToast("⏳ 1 day of camp usage simulated.");
});