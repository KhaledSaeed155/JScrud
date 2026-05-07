// ================= Product Management System =================

// ================= DOM =================
const titleInput    = document.getElementById("title");
const priceInput    = document.getElementById("productPrice");
const taxesInput    = document.getElementById("taxes");
const adsInput      = document.getElementById("ads");
const discountInput = document.getElementById("discount");
const totalPriceEl  = document.getElementById("totalPrice");
const totalPriceBar = document.getElementById("totalPriceBar");
const categoryInput = document.getElementById("category");
const countInput    = document.getElementById("count");

const addProductBtn      = document.getElementById("addProduct");
const deleteAllBtn       = document.getElementById("deleteAll");
const productCountBadge  = document.getElementById("productCountBadge");

const searchInput = document.getElementById("search");
const tableBody   = document.getElementById("tableBody");

const modal          = document.querySelector(".modal");
const confirmDelete  = document.getElementById("confirmDelete");
const cancelDelete   = document.getElementById("cancelDelete");
const deleteAllModal = document.querySelector(".deleteAllModal");
const confirmDeleteAll = document.getElementById("confirmDeleteAll");
const cancelDeleteAll  = document.getElementById("cancelDeleteAll");

// ================= Variables =================
let products        = [];
let mood            = "create";
let tmpIndex        = null;
let deleteIndex     = null;
let searchMood      = "name";
let filteredProducts = [];
let currentPage     = 1;
const PAGE_SIZE     = 10;

// ================= Init =================
getFromLocalStorage();
renderProducts();

// ================= Add / Update =================
function addProduct() {
    const titleVal    = titleInput.value.trim();
    const priceVal    = priceInput.value.trim();
    const taxesVal    = taxesInput.value.trim();
    const adsVal      = adsInput.value.trim();
    const discountVal = discountInput.value.trim();
    const categoryVal = categoryInput.value.trim();

    if (!titleVal || !priceVal || !taxesVal || !adsVal || !discountVal || !categoryVal) {
        shakeBtn(addProductBtn);
        showToast("Please fill all the fields", "error");
        return;
    }

    const product = {
        title:    titleVal,
        price:    +priceVal,
        taxes:    +taxesVal,
        ads:      +adsVal,
        discount: +discountVal,
        category: categoryVal,
    };

    if (product.price <= 0) {
        shakeBtn(addProductBtn);
        showToast("Price must be greater than 0", "error");
        return;
    }

    if (mood === "create") {
        const productCount = countInput.value > 0 ? +countInput.value : 1;
        for (let c = 0; c < productCount; c++) {
            products.push({ ...product });
        }
        showToast(`${productCount > 1 ? productCount + " products" : "Product"} added`, "success");
    } else {
        products[tmpIndex] = product;
        mood = "create";
        addProductBtn.querySelector(".btn-text").textContent = "Add Product";
        addProductBtn.querySelector(".btn-icon").textContent = "＋";
        countInput.style.display = "block";
        showToast("Product updated", "success");
    }

    refreshFilteredProducts();
    saveToLocalStorage();
    clearInputs();
    renderProducts();
}

// ================= Total Price =================
function TotalPrice() {
    const total =
        (+priceInput.value    || 0) +
        (+taxesInput.value    || 0) +
        (+adsInput.value      || 0) -
        (+discountInput.value || 0);

    if (total > 0) {
        totalPriceEl.textContent = total.toLocaleString();
        totalPriceBar.classList.add("visible");
    } else {
        totalPriceEl.textContent = "—";
        totalPriceBar.classList.remove("visible");
    }
}

// ================= Render =================
function renderProducts() {
    const displayProducts = filteredProducts.length > 0 ? filteredProducts : products;

    // Clamp current page
    const totalPages = Math.ceil(displayProducts.length / PAGE_SIZE);
    if (currentPage > totalPages && totalPages > 0) currentPage = totalPages;
    if (currentPage < 1) currentPage = 1;

    const start = (currentPage - 1) * PAGE_SIZE;
    const end   = currentPage * PAGE_SIZE;
    const pageItems = displayProducts.slice(start, end);

    // Update badge
    productCountBadge.textContent = products.length || "";
    productCountBadge.style.display = products.length ? "inline-flex" : "none";

    if (displayProducts.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="9">
                    <div class="empty-state">
                        <div class="empty-state-icon">📦</div>
                        <p>${searchInput.value.trim() ? "No products match your search." : "No products yet. Add your first one above."}</p>
                    </div>
                </td>
            </tr>`;
        deleteAllBtn.style.display = "none";
        document.getElementById("pagination").innerHTML = "";
        return;
    }

    let rows = "";
    pageItems.forEach((product) => {
        const realIndex = products.indexOf(product);
        rows += `
        <tr>
            <td><span style="color:var(--text-muted);font-size:0.8rem">${realIndex + 1}</span></td>
            <td style="font-weight:500;text-align:left">${escapeHtml(product.title)}</td>
            <td style="color:var(--accent);font-weight:600">${product.price.toLocaleString()}</td>
            <td>${product.taxes.toLocaleString()}</td>
            <td>${product.ads.toLocaleString()}</td>
            <td style="color:#ef9a9a">${product.discount.toLocaleString()}</td>
            <td><span class="category-tag">${escapeHtml(product.category)}</span></td>
            <td><button class="btn-update" onclick="updateProduct(${realIndex})">✏ Edit</button></td>
            <td><button class="btn-delete" onclick="showDeleteModal(${realIndex})">✕ Del</button></td>
        </tr>`;
    });

    tableBody.innerHTML = rows;
    deleteAllBtn.style.display = "inline-flex";
    displayPagination(displayProducts);
}

// ================= Delete =================
function showDeleteModal(index) {
    deleteIndex = index;
    modal.style.display = "flex";
}

confirmDelete.onclick = function () {
    if (deleteIndex !== null) {
        products.splice(deleteIndex, 1);
        refreshFilteredProducts();
        saveToLocalStorage();
        renderProducts();
        showToast("Product deleted", "info");
    }
    modal.style.display = "none";
    deleteIndex = null;
};

cancelDelete.onclick = function () {
    modal.style.display = "none";
    deleteIndex = null;
};

function deleteAll() {
    deleteAllModal.style.display = "flex";
}

confirmDeleteAll.onclick = function () {
    products = [];
    filteredProducts = [];
    searchInput.value = "";
    currentPage = 1;
    saveToLocalStorage();
    renderProducts();
    deleteAllModal.style.display = "none";
    showToast("All products deleted", "info");
};

cancelDeleteAll.onclick = function () {
    deleteAllModal.style.display = "none";
};

// Close modals on backdrop click
[modal, deleteAllModal].forEach(m => {
    m.addEventListener("click", function (e) {
        if (e.target === m) m.style.display = "none";
    });
});

// ================= Update =================
function updateProduct(index) {
    mood    = "update";
    tmpIndex = index;

    window.scrollTo({ top: 0, behavior: "smooth" });

    titleInput.value    = products[index].title;
    priceInput.value    = products[index].price;
    taxesInput.value    = products[index].taxes;
    adsInput.value      = products[index].ads;
    discountInput.value = products[index].discount;
    categoryInput.value = products[index].category;

    TotalPrice();

    countInput.style.display = "none";
    addProductBtn.querySelector(".btn-text").textContent = "Update Product";
    addProductBtn.querySelector(".btn-icon").textContent = "✎";
    titleInput.focus();
}

// ================= Search =================
function nameSearch() {
    searchMood = "name";
    searchInput.value = "";
    filteredProducts = [];
    currentPage = 1;
    renderProducts();
    searchInput.focus();
    document.getElementById("searchByName").classList.add("active-search");
    document.getElementById("searchByCategory").classList.remove("active-search");
}

function categorySearch() {
    searchMood = "category";
    searchInput.value = "";
    filteredProducts = [];
    currentPage = 1;
    renderProducts();
    searchInput.focus();
    document.getElementById("searchByCategory").classList.add("active-search");
    document.getElementById("searchByName").classList.remove("active-search");
}

function searchProduct() {
    const value = searchInput.value.toLowerCase().trim();
    filteredProducts = value === "" ? [] : products.filter(p =>
        searchMood === "name"
            ? p.title.toLowerCase().includes(value)
            : p.category.toLowerCase().includes(value)
    );
    currentPage = 1;
    renderProducts();
}

function refreshFilteredProducts() {
    const value = searchInput.value.toLowerCase().trim();
    filteredProducts = value === "" ? [] : products.filter(p =>
        searchMood === "name"
            ? p.title.toLowerCase().includes(value)
            : p.category.toLowerCase().includes(value)
    );
}

// ================= Pagination =================
function displayPagination(list) {
    const totalPages = Math.ceil(list.length / PAGE_SIZE);
    const pagination = document.getElementById("pagination");
    pagination.innerHTML = "";

    if (totalPages <= 1) return;

    // Prev button
    const prevBtn = makePageBtn("‹", () => {
        currentPage--;
        renderProducts();
        scrollToTable();
    }, "page-arrow");
    if (currentPage === 1) prevBtn.disabled = true;
    pagination.appendChild(prevBtn);

    // Page number buttons with ellipsis
    const pages = getPageRange(currentPage, totalPages);
    pages.forEach(p => {
        if (p === "…") {
            const ellipsis = document.createElement("span");
            ellipsis.className = "page-ellipsis";
            ellipsis.textContent = "…";
            pagination.appendChild(ellipsis);
        } else {
            const btn = makePageBtn(p, () => {
                currentPage = p;
                renderProducts();
                scrollToTable();
            });
            if (p === currentPage) btn.classList.add("active-page");
            pagination.appendChild(btn);
        }
    });

    // Next button
    const nextBtn = makePageBtn("›", () => {
        currentPage++;
        renderProducts();
        scrollToTable();
    }, "page-arrow");
    if (currentPage === totalPages) nextBtn.disabled = true;
    pagination.appendChild(nextBtn);
}

function makePageBtn(label, onClick, extraClass = "") {
    const btn = document.createElement("button");
    btn.className = "page-btn" + (extraClass ? " " + extraClass : "");
    btn.textContent = label;
    btn.onclick = onClick;
    return btn;
}

// Smart page range: always show first, last, current ±1, with ellipsis
function getPageRange(current, total) {
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

    const pages = [];
    const left  = Math.max(2, current - 1);
    const right = Math.min(total - 1, current + 1);

    pages.push(1);
    if (left > 2) pages.push("…");
    for (let i = left; i <= right; i++) pages.push(i);
    if (right < total - 1) pages.push("…");
    pages.push(total);

    return pages;
}

function scrollToTable() {
    document.querySelector(".table-section").scrollIntoView({ behavior: "smooth", block: "start" });
}

function changePage(page) {
    currentPage = page;
    renderProducts();
}

// ================= LocalStorage =================
function saveToLocalStorage() {
    localStorage.setItem("products", JSON.stringify(products));
}

function getFromLocalStorage() {
    const stored = localStorage.getItem("products");
    if (stored) {
        try { products = JSON.parse(stored); }
        catch { products = []; }
    }
}

// ================= Utils =================
function clearInputs() {
    titleInput.value    = "";
    priceInput.value    = "";
    taxesInput.value    = "";
    adsInput.value      = "";
    discountInput.value = "";
    categoryInput.value = "";
    countInput.value    = "";
    totalPriceEl.textContent = "—";
    totalPriceBar.classList.remove("visible");
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function shakeBtn(btn) {
    btn.classList.remove("shake");
    void btn.offsetWidth; // reflow
    btn.classList.add("shake");
    btn.addEventListener("animationend", () => btn.classList.remove("shake"), { once: true });
}

// ================= Toast Notifications =================
function showToast(message, type = "info") {
    let container = document.getElementById("toast-container");
    if (!container) {
        container = document.createElement("div");
        container.id = "toast-container";
        container.style.cssText = `
            position:fixed; bottom:24px; right:24px;
            display:flex; flex-direction:column; gap:8px;
            z-index:9999; pointer-events:none;
        `;
        document.body.appendChild(container);
    }

    const colors = {
        success: "#4caf50",
        error:   "#ef5350",
        info:    "#00bcd4"
    };

    const toast = document.createElement("div");
    toast.style.cssText = `
        background: #1f1f1f;
        border-left: 3px solid ${colors[type] || colors.info};
        color: #e8e8e8;
        padding: 12px 18px;
        border-radius: 8px;
        font-size: 0.85rem;
        font-family: Inter, Arial, sans-serif;
        font-weight: 500;
        box-shadow: 0 4px 20px rgba(0,0,0,0.5);
        animation: toastIn 0.3s cubic-bezier(0.34,1.56,0.64,1) both;
        pointer-events: auto;
        max-width: 280px;
    `;
    toast.textContent = message;
    container.appendChild(toast);

    // Inject toast animation if not already present
    if (!document.getElementById("toast-style")) {
        const style = document.createElement("style");
        style.id = "toast-style";
        style.textContent = `
            @keyframes toastIn {
                from { opacity:0; transform:translateX(20px) scale(0.95); }
                to   { opacity:1; transform:translateX(0) scale(1); }
            }
            @keyframes toastOut {
                from { opacity:1; transform:translateX(0) scale(1); }
                to   { opacity:0; transform:translateX(20px) scale(0.95); }
            }
            @keyframes shake {
                0%,100% { transform:translateX(0); }
                20%     { transform:translateX(-6px); }
                40%     { transform:translateX(6px); }
                60%     { transform:translateX(-4px); }
                80%     { transform:translateX(4px); }
            }
            .shake { animation: shake 0.35s ease both !important; }
            .category-tag {
                display:inline-block;
                background:rgba(0,188,212,0.1);
                color:var(--accent);
                border:1px solid rgba(0,188,212,0.25);
                border-radius:20px;
                padding:2px 10px;
                font-size:0.78rem;
                font-weight:500;
            }
        `;
        document.head.appendChild(style);
    }

    setTimeout(() => {
        toast.style.animation = "toastOut 0.25s ease forwards";
        toast.addEventListener("animationend", () => toast.remove(), { once: true });
    }, 2800);
}

// ================= Events =================
addProductBtn.addEventListener("click", addProduct);
deleteAllBtn.addEventListener("click", deleteAll);

const formInputs = [titleInput, priceInput, taxesInput, adsInput, discountInput, categoryInput, countInput];
formInputs.forEach(input => {
    input.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
            e.preventDefault();
            addProduct();
        }
    });
});
