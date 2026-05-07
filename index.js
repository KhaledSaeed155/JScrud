// ================= Product Management System =================

// ================= DOM =================
const titleInput = document.getElementById("title");
const priceInput = document.getElementById("productPrice");
const taxesInput = document.getElementById("taxes");
const adsInput = document.getElementById("ads");
const discountInput = document.getElementById("discount");
const totalPriceEl = document.getElementById("totalPrice");
const categoryInput = document.getElementById("category");
const countInput = document.getElementById("count");

const addProductBtn = document.getElementById("addProduct");
const deleteAllBtn = document.getElementById("deleteAll");

const searchInput = document.getElementById("search");
const tableBody = document.getElementById("tableBody");

const modal = document.querySelector(".modal");
const confirmDelete = document.getElementById("confirmDelete");
const cancelDelete = document.getElementById("cancelDelete");
const deleteAllModal = document.querySelector(".deleteAllModal");
const confirmDeleteAll = document.getElementById("confirmDeleteAll");
const cancelDeleteAll = document.getElementById("cancelDeleteAll");

// ================= Variables =================
let products = [];
let mood = "create";
let tmpIndex = null;
let deleteIndex = null;

let searchMood = "name";
let filteredProducts = [];

let currentPage = 1;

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

    // Validate required fields first (before any conversion)
    if (!titleVal || !priceVal || !taxesVal || !adsVal || !discountVal || !categoryVal) {
        alert("Please fill all the fields");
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
        alert("Please enter a valid price (must be greater than 0)");
        return;
    }

    if (mood === "create") {
        const productCount = countInput.value > 0 ? +countInput.value : 1;
        for (let c = 0; c < productCount; c++) {
            products.push({ ...product });
        }
    } else {
        products[tmpIndex] = product;
        mood = "create";
        addProductBtn.textContent = "Add Product";
        countInput.style.display = "block";
    }

    // After a product change, refresh filtered results to stay in sync
    refreshFilteredProducts();
    saveToLocalStorage();
    clearInputs();
    renderProducts();
}

// ================= Total Price =================
function TotalPrice() {
    const total =
        (+priceInput.value || 0) +
        (+taxesInput.value || 0) +
        (+adsInput.value || 0) -
        (+discountInput.value || 0);

    totalPriceEl.textContent = total > 0 ? total : "";
}

// ================= Render =================
function renderProducts() {
    const displayProducts = filteredProducts.length > 0 ? filteredProducts : products;

    // If current page is beyond available pages, go back to last valid page
    const totalPages = Math.ceil(displayProducts.length / 10);
    if (currentPage > totalPages && totalPages > 0) {
        currentPage = totalPages;
    }

    const start = (currentPage - 1) * 10;
    const end = currentPage * 10;
    const productPerPage = displayProducts.slice(start, end);

    if (displayProducts.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="9" style="text-align:center; padding:20px; color:#aaa;">No products found.</td></tr>`;
        deleteAllBtn.style.display = "none";
        document.getElementById("pagination").innerHTML = "";
        return;
    }

    let rows = "";
    productPerPage.forEach((product) => {
        // Use a unique id stored on the product to find the real index safely
        const realIndex = products.indexOf(product);

        rows += `
        <tr>
            <td>${realIndex + 1}</td>
            <td>${escapeHtml(product.title)}</td>
            <td>${product.price}</td>
            <td>${product.taxes}</td>
            <td>${product.ads}</td>
            <td>${product.discount}</td>
            <td>${escapeHtml(product.category)}</td>
            <td><button class="btn-update" onclick="updateProduct(${realIndex})">Update</button></td>
            <td><button class="btn-delete" onclick="showDeleteModal(${realIndex})">Delete</button></td>
        </tr>
        `;
    });

    tableBody.innerHTML = rows;
    deleteAllBtn.style.display = "block";
    deleteAllBtn.textContent = `Delete All (${products.length})`;

    displayNumberOfPages(displayProducts);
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
};

cancelDeleteAll.onclick = function () {
    deleteAllModal.style.display = "none";
};

// ================= Update =================
function updateProduct(index) {
    mood = "update";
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
    addProductBtn.textContent = "Update Product";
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

    if (value === "") {
        filteredProducts = [];
    } else {
        filteredProducts = products.filter(product =>
            searchMood === "name"
                ? product.title.toLowerCase().includes(value)
                : product.category.toLowerCase().includes(value)
        );
    }

    currentPage = 1;
    renderProducts();
}

// Re-run the current search filter against the updated products array
function refreshFilteredProducts() {
    const value = searchInput.value.toLowerCase().trim();
    if (value === "") {
        filteredProducts = [];
    } else {
        filteredProducts = products.filter(product =>
            searchMood === "name"
                ? product.title.toLowerCase().includes(value)
                : product.category.toLowerCase().includes(value)
        );
    }
}

// ================= Pagination =================
function displayNumberOfPages(list) {
    const pages = Math.ceil(list.length / 10);
    const pagination = document.getElementById("pagination");
    pagination.innerHTML = "";

    if (pages <= 1) return; // no pagination needed for a single page

    for (let i = 1; i <= pages; i++) {
        const btn = document.createElement("button");
        btn.textContent = i;
        btn.onclick = () => changePage(i);
        if (i === currentPage) btn.classList.add("active-page");
        pagination.appendChild(btn);
    }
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
        try {
            products = JSON.parse(stored);
        } catch {
            products = [];
        }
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
    totalPriceEl.textContent = "";
}

// Prevent XSS from user-entered product names/categories
function escapeHtml(str) {
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

// ================= Events =================
addProductBtn.addEventListener("click", addProduct);
deleteAllBtn.addEventListener("click", deleteAll);

// Enter key submits only when focused on a form input (not search)
const formInputs = [titleInput, priceInput, taxesInput, adsInput, discountInput, categoryInput, countInput];
formInputs.forEach(input => {
    input.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
            e.preventDefault();
            addProduct();
        }
    });
});
