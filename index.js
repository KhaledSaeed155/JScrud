console.log("khaled Saeed");

// ================= DOM =================
const title = document.getElementById("title");
const price = document.getElementById("productPrice");
const taxes = document.getElementById("taxes");
const ads = document.getElementById("ads");
const discount = document.getElementById("discount");
const totalPrice = document.getElementById("totalPrice");
const category = document.getElementById("category");
const count = document.getElementById("count");

const addProductBtn = document.getElementById("addProduct");
const deleteAllBtn = document.getElementById("deleteAll");

const search = document.getElementById("search");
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
let pages = 1;

// ================= Init =================
getFromLocalStorage();
renderProducts();

// ================= Add / Update =================
function addProduct() {
    let product = {
        title: title.value,
        price: +price.value,
        taxes: +taxes.value,
        ads: +ads.value,
        discount: +discount.value,
        category: category.value,
    };
    //validation
    if (title.value === "" || price.value === "" || taxes.value === "" || ads.value === "" || discount.value === "" || category.value === "") {
        alert("Please fill all the fields");
        return;
    }

    else if(product.price<=0){
        alert("Please enter a valid price");
        return;
    }
    


    if (mood === "create") {
        let productCount = count.value > 0 ? +count.value : 1;
        for (let i = 0; i < productCount; i++) {
            products.push({ ...product });
        }
    } else {
        products[tmpIndex] = product;
        mood = "create";
        addProductBtn.innerHTML = "Add Product";
        count.style.display = "block";
    }

    saveToLocalStorage();
    clearInputs();
    renderProducts();
}

// ================= Total Price =================
function TotalPrice() {
    let total =
        (+price.value || 0) +
        (+taxes.value || 0) +
        (+ads.value || 0) -
        (+discount.value || 0);

    totalPrice.innerHTML = total > 0 ? total : "";
}


// ================= Render =================
function renderProducts() {
    let displayProducts =
        filteredProducts.length > 0 ? filteredProducts : products;

    let start = (currentPage - 1) * 10;
    let end = currentPage * 10;
    let productPerPage = displayProducts.slice(start, end);

    if (displayProducts.length === 0) {
        tableBody.innerHTML = "";
        deleteAllBtn.style.display = "none";
        return;
    }

    let rows = "";
    productPerPage.forEach((product, i) => {
        let realIndex = products.indexOf(product);

        rows += `
        <tr>
            <td>${realIndex + 1}</td>
            <td>${product.title}</td>
            <td>${product.price}</td>
            <td>${product.taxes}</td>
            <td>${product.ads}</td>
            <td>${product.discount}</td>
            <td>${product.category}</td>
            <td><button onclick="updateProduct(${realIndex})">Update</button></td>
            <td><button onclick="showDeleteModal(${realIndex})">Delete</button></td>
        </tr>
        `;
    });

    tableBody.innerHTML = rows;
    deleteAllBtn.style.display = "block";
    deleteAllBtn.innerHTML = `Delete All (${products.length})`;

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

    confirmDeleteAll.addEventListener("click" ,()=>{
        products = [];
        saveToLocalStorage();
        renderProducts();
        deleteAllModal.style.display = "none";
        pagination.innerHTML = "";
    })
    cancelDeleteAll.addEventListener("click" ,()=>{
        deleteAllModal.style.display = "none";
    })
}

// ================= Update =================
function updateProduct(index) {
    mood = "update";
    tmpIndex = index;

    window.scrollTo({ top: 0, behavior: "smooth" });

    title.value = products[index].title;
    price.value = products[index].price;
    taxes.value = products[index].taxes;
    ads.value = products[index].ads;
    discount.value = products[index].discount;
    category.value = products[index].category;

    count.style.display = "none";
    addProductBtn.innerHTML = "Update Product";
}

// ================= Search =================
function nameSearch() {
    searchMood = "name";
    search.value = "";
    search.focus();
}

function categorySearch() {
    searchMood = "category";
    search.value = "";
    search.focus();
}

function searchProduct() {
    let value = search.value.toLowerCase();

    filteredProducts = products.filter(product =>
        searchMood === "name"
            ? product.title.toLowerCase().includes(value)
            : product.category.toLowerCase().includes(value)
    );

    currentPage = 1;
    renderProducts();
}

// ================= Pagination =================
function displayNumberOfPages(list) {
    pages = Math.ceil(list.length / 10);
    let pagination = document.getElementById("pagination");
    pagination.innerHTML = "";

    for (let i = 1; i <= pages; i++) {
        pagination.innerHTML += `
        <button onclick="changePage(${i})">${i}</button>
        `;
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
    if (localStorage.getItem("products")) {
        products = JSON.parse(localStorage.getItem("products"));
    }
}

// ================= Utils =================
function clearInputs() {
    title.value = "";
    price.value = "";
    taxes.value = "";
    ads.value = "";
    discount.value = "";
    category.value = "";
    count.value = "";
    totalPrice.innerHTML = "";
}

// ================= Events =================
addProductBtn.addEventListener("click", addProduct);
deleteAllBtn.addEventListener("click", deleteAll);



const form = document.getElementById("productForm");

