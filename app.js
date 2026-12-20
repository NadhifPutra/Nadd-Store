const ADMIN_WHATSAPP = "6282132313588"; // Ganti dengan nomor WA kamu (format 62...)

// --- 1. STATE & ELEMEN HTML ---
let packages = [];
let selectedPackage = null;

let payments = [];
let selectedPayment = null;

const packageListEl = document.getElementById("package-list");
const usernameInput = document.getElementById("username");
const displayNameInput =
  document.getElementById("displayName") || document.getElementById("displayname");
const orderBtn = document.getElementById("order-btn");

const paymentListEl = document.getElementById("payment-list");
const paymentInfoEl = document.getElementById("payment-info");
const paymentDisplayEl = document.getElementById("payment-display");

// Elemen ringkasan / detail pesanan di layar
const summaryUsernameEl = document.getElementById("summary-username");
const summaryDisplayEl = document.getElementById("summary-display");
const selectedPackageEl = document.getElementById("selected-package");
const selectedPaymentEl = document.getElementById("selected-payment");
const totalPriceEl = document.getElementById("total-price");

// --- 2. FUNGSI BANTU ---
function formatRupiah(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(amount);
}

// --- 3. DETAIL / RINGKASAN PESANAN ---
function getOrderSummary() {
  const username = usernameInput ? usernameInput.value.trim() : "";
  const rawDisplay = displayNameInput ? displayNameInput.value.trim() : "";

  return {
    username,
    displayName: rawDisplay || "-",
    package: selectedPackage,
    payment: selectedPayment,
    total: selectedPackage ? selectedPackage.price : 0
  };
}

function renderOrderSummary() {
  const summary = getOrderSummary();

  if (summaryUsernameEl) {
    summaryUsernameEl.textContent = summary.username || "-";
  }

  if (summaryDisplayEl) {
    summaryDisplayEl.textContent = summary.displayName;
  }

  if (selectedPackageEl) {
    selectedPackageEl.textContent = summary.package
      ? `${summary.package.amount} Robux`
      : "-";
  }

  if (selectedPaymentEl) {
    selectedPaymentEl.textContent = summary.payment ? summary.payment.name : "-";
  }

  if (totalPriceEl) {
    totalPriceEl.textContent = formatRupiah(summary.total);
  }
}

// --- 4. FUNGSI PAKET ROBUX ---
async function loadPackages() {
  try {
    const response = await fetch("data/packages.json");
    if (!response.ok) {
      throw new Error("Gagal memuat packages.json");
    }
    packages = await response.json();
    renderPackages();
  } catch (error) {
    packageListEl.innerHTML = `<p>Gagal memuat paket: ${error.message}</p>`;
  }
}

function renderPackages() {
  packageListEl.innerHTML = "";

  packages.forEach((pkg) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "package-item";
    btn.dataset.id = pkg.id;

    const labelText = pkg.label ? ` (${pkg.label})` : "";
    btn.textContent = `${pkg.amount} Robux - ${formatRupiah(pkg.price)}${labelText}`;

    btn.addEventListener("click", () => selectPackage(pkg, btn));
    packageListEl.appendChild(btn);
  });
}

function selectPackage(pkg, clickedBtn) {
  selectedPackage = pkg;

  document.querySelectorAll(".package-item").forEach((el) => {
    el.classList.toggle("active", el === clickedBtn);
  });

  renderOrderSummary();
}

// --- 5. FUNGSI METODE PEMBAYARAN ---
async function loadPayments() {
  try {
    const response = await fetch("data/payments.json");
    if (!response.ok) {
      throw new Error("Gagal memuat payments.json");
    }
    payments = await response.json();
    renderPayments();
  } catch (error) {
    paymentListEl.innerHTML = `<p>Gagal memuat metode pembayaran: ${error.message}</p>`;
  }
}

function renderPayments() {
  paymentListEl.innerHTML = "";

  payments.forEach((method) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "payment-item";
    btn.dataset.id = method.id;

    const logoHtml = method.logo
      ? `<img class="payment-logo" src="${method.logo}" alt="${method.name}">`
      : "";

    btn.innerHTML = `
      <div class="payment-header">
        ${logoHtml}
      </div>
    `;
    btn.setAttribute("aria-label", method.name);
    btn.title = method.name;

    const img = btn.querySelector("img");
    if (img) {
      img.addEventListener("error", () => {
        console.warn("Logo gagal dimuat:", img.src);
        const fallback = document.createElement("span");
        fallback.className = "payment-logo-fallback";
        fallback.textContent = method.name.slice(0, 3).toUpperCase();
        img.replaceWith(fallback);
      });
    }

    btn.addEventListener("click", () => selectPayment(method, btn));
    paymentListEl.appendChild(btn);
  });
}

function selectPayment(method, clickedBtn) {
  selectedPayment = method;

  document.querySelectorAll(".payment-item").forEach((el) => {
    el.classList.toggle("active", el === clickedBtn);
  });

  if (paymentInfoEl) {
    paymentInfoEl.textContent = `Tujuan: ${method.account} (${method.holder})`;
  }

  if (paymentDisplayEl) {
    paymentDisplayEl.innerHTML = `
      <div class="payment-detail-box">
        <strong>${method.name}</strong>
        <span>${method.category || ""}</span>
        <p>Tujuan: <b>${method.account}</b></p>
        <small>a.n. ${method.holder}</small>
      </div>
    `;
  }

  renderOrderSummary();
}

// --- 6. CHECKOUT WHATSAPP ---
function buildWhatsAppUrl(summary) {
  const message = [
    "Halo Admin, saya mau order Top Up Robux:",
    `- Username: ${summary.username}`,
    `- Display Name: ${summary.displayName}`,
    `- Paket: ${summary.package.amount} Robux`,
    `- Pembayaran: ${summary.payment.name} (${summary.payment.account})`,
    `- Total: ${formatRupiah(summary.total)}`
  ].join("\n");

  return `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(message)}`;
}

if (usernameInput) {
  usernameInput.addEventListener("input", renderOrderSummary);
}

if (displayNameInput) {
  displayNameInput.addEventListener("input", renderOrderSummary);
}

if (orderBtn) {
  orderBtn.addEventListener("click", () => {
    const summary = getOrderSummary();

    if (!summary.username) {
      alert("Masukkan username Roblox terlebih dahulu.");
      usernameInput?.focus();
      return;
    }

    if (!summary.package) {
      alert("Pilih nominal Robux terlebih dahulu.");
      return;
    }

    if (!summary.payment) {
      alert("Pilih metode pembayaran terlebih dahulu.");
      return;
    }

    const waUrl = buildWhatsAppUrl(summary);
    window.open(waUrl, "_blank", "noopener,noreferrer");
  });
}

// --- 7. JALANKAN SAAT HALAMAN DIBUKA ---
renderOrderSummary();
loadPackages();
loadPayments();