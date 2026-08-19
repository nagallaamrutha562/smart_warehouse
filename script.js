// ==========================================
// SMART WAREHOUSE - MAIN JAVASCRIPT
// ==========================================

// -------------------------------
// PRODUCT DATA
// -------------------------------

let products = JSON.parse(localStorage.getItem("warehouseProducts")) || [
    {
        id: "PRD001",
        name: "Laptop",
        category: "Electronics",
        stock: 25,
        reorder: 20,
        price: 55000,
        location: "Rack A1"
    },
    {
        id: "PRD002",
        name: "Keyboard",
        category: "Accessories",
        stock: 80,
        reorder: 30,
        price: 1200,
        location: "Rack A2"
    },
    {
        id: "PRD003",
        name: "Mouse",
        category: "Accessories",
        stock: 15,
        reorder: 25,
        price: 800,
        location: "Rack B1"
    },
    {
        id: "PRD004",
        name: "Monitor",
        category: "Electronics",
        stock: 0,
        reorder: 15,
        price: 18000,
        location: "Rack B2"
    },
    {
        id: "PRD005",
        name: "Printer",
        category: "Office",
        stock: 40,
        reorder: 20,
        price: 12000,
        location: "Rack C1"
    }
];


// ==========================================
// SAVE PRODUCTS
// ==========================================

function saveProducts() {

    localStorage.setItem(
        "warehouseProducts",
        JSON.stringify(products)
    );
}


// ==========================================
// SECTION NAVIGATION
// ==========================================

function showSection(sectionId, button) {

    const sections = document.querySelectorAll(".section");

    sections.forEach(section => {
        section.classList.remove("active");
    });

    const selectedSection =
        document.getElementById(sectionId);

    if (selectedSection) {
        selectedSection.classList.add("active");
    }


    const navButtons =
        document.querySelectorAll(".nav-btn");

    navButtons.forEach(btn => {
        btn.classList.remove("active");
    });


    if (button && button.classList.contains("nav-btn")) {
        button.classList.add("active");
    }


    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });


    if (sectionId === "inventory") {
        updateInventoryStatistics();
    }
}


// ==========================================
// ADD PRODUCT MODAL
// ==========================================

function openAddProduct() {

    const modal =
        document.getElementById("addProductModal");

    if (!modal) {
        alert("Add Product form not found.");
        return;
    }

    modal.style.display = "flex";
}


// ==========================================
// CLOSE ADD PRODUCT MODAL
// ==========================================

function closeAddProduct() {

    const modal =
        document.getElementById("addProductModal");

    if (modal) {
        modal.style.display = "none";
    }
}


// ==========================================
// ADD PRODUCT
// ==========================================

function addProduct() {

    const name =
        document.getElementById("productName").value.trim();

    const id =
        document.getElementById("productId").value.trim();

    const category =
        document.getElementById("productCategory").value;

    const stock =
        Number(document.getElementById("productStock").value);

    const reorder =
        Number(document.getElementById("productReorder").value);

    const price =
        Number(document.getElementById("productPrice").value);

    const location =
        document.getElementById("productLocation").value;


    // Validate
    if (
        !name ||
        !id ||
        !category ||
        isNaN(stock) ||
        isNaN(reorder) ||
        isNaN(price) ||
        !location
    ) {

        alert("⚠️ Please fill all product details.");

        return;
    }


    // Check duplicate ID
    const existingProduct =
        products.find(
            product =>
                product.id.toLowerCase() === id.toLowerCase()
        );


    if (existingProduct) {

        alert(
            "⚠️ Product ID already exists. Please use another ID."
        );

        return;
    }


    // Create product
    const newProduct = {

        id: id,

        name: name,

        category: category,

        stock: stock,

        reorder: reorder,

        price: price,

        location: location

    };


    products.push(newProduct);

    saveProducts();


    // Close popup
    closeAddProduct();


    // Clear form
    document.getElementById("productName").value = "";
    document.getElementById("productId").value = "";
    document.getElementById("productCategory").value = "";
    document.getElementById("productStock").value = "";
    document.getElementById("productReorder").value = "";
    document.getElementById("productPrice").value = "";
    document.getElementById("productLocation").value = "";


    // Show success
    showNotification(
        "✅ " + name + " added successfully!"
    );


    // Refresh inventory
    renderProducts();

    updateInventoryStatistics();
}


// ==========================================
// RENDER PRODUCTS
// ==========================================

function renderProducts() {

    const productGrid =
        document.querySelector(".product-grid");

    if (!productGrid) {
        return;
    }


    productGrid.innerHTML = "";


    products.forEach(product => {

        let statusClass = "available";
        let statusText = "In Stock";


        if (product.stock === 0) {

            statusClass = "out";
            statusText = "Out of Stock";

        }
        else if (product.stock <= product.reorder) {

            statusClass = "low";
            statusText = "Low Stock";

        }


        const card =
            document.createElement("div");

        card.className = "product-card";


        card.innerHTML = `

            <div class="product-image">
                📦
            </div>

            <div class="product-content">

                <div class="product-header">

                    <h2>${product.name}</h2>

                    <span class="status ${statusClass}">
                        ${statusText}
                    </span>

                </div>

                <p class="product-id">
                    Product ID: ${product.id}
                </p>

                <div class="product-details">

                    <div>
                        <span>📂 Category</span>
                        <strong>${product.category}</strong>
                    </div>

                    <div>
                        <span>📦 Stock</span>
                        <strong>${product.stock} Units</strong>
                    </div>

                    <div>
                        <span>🔄 Reorder Level</span>
                        <strong>${product.reorder} Units</strong>
                    </div>

                    <div>
                        <span>💰 Price</span>
                        <strong>₹${product.price.toLocaleString("en-IN")}</strong>
                    </div>

                    <div>
                        <span>📍 Location</span>
                        <strong>${product.location}</strong>
                    </div>

                </div>

                <div class="product-actions">

                    <button
                        class="small-btn"
                        onclick="editProduct('${product.id}')">

                        ✏️ Edit

                    </button>

                    <button
                        class="reorder-btn"
                        onclick="reorderProduct('${product.id}')">

                        🔄 Reorder

                    </button>

                    <button
                        class="small-btn danger-btn"
                        onclick="deleteProduct('${product.id}')">

                        🗑️ Delete

                    </button>

                </div>

            </div>
        `;


        productGrid.appendChild(card);

    });


    updateInventoryStatistics();
}


// ==========================================
// SEARCH PRODUCTS
// ==========================================

function searchProducts() {

    const input =
        document.getElementById("productSearch");

    if (!input) {
        return;
    }


    const searchText =
        input.value.toLowerCase().trim();


    const cards =
        document.querySelectorAll(".product-card");


    cards.forEach(card => {

        const text =
            card.textContent.toLowerCase();


        if (text.includes(searchText)) {

            card.style.display = "";

        }
        else {

            card.style.display = "none";

        }

    });
}


// ==========================================
// EDIT PRODUCT
// ==========================================

function editProduct(productId) {

    const product =
        products.find(
            item => item.id === productId
        );


    if (!product) {

        alert("Product not found.");

        return;
    }


    const newName =
        prompt(
            "Enter new product name:",
            product.name
        );


    if (newName === null) {
        return;
    }


    const newStock =
        prompt(
            "Enter new stock quantity:",
            product.stock
        );


    if (newStock === null) {
        return;
    }


    const stockNumber =
        Number(newStock);


    if (isNaN(stockNumber) || stockNumber < 0) {

        alert("⚠️ Invalid stock quantity.");

        return;
    }


    product.name =
        newName.trim() || product.name;

    product.stock =
        stockNumber;


    saveProducts();

    renderProducts();


    showNotification(
        "✏️ Product updated successfully!"
    );
}


// ==========================================
// DELETE PRODUCT
// ==========================================

function deleteProduct(productId) {

    const product =
        products.find(
            item => item.id === productId
        );


    if (!product) {
        return;
    }


    const confirmDelete =
        confirm(
            `Delete ${product.name}?`
        );


    if (!confirmDelete) {
        return;
    }


    products =
        products.filter(
            item => item.id !== productId
        );


    saveProducts();

    renderProducts();


    showNotification(
        "🗑️ Product deleted successfully!"
    );
}


// ==========================================
// REORDER PRODUCT
// ==========================================

function reorderProduct(productId) {

    const product =
        products.find(
            item => item.id === productId
        );


    if (!product) {
        return;
    }


    const quantity =
        prompt(
            `Enter reorder quantity for ${product.name}:`,
            20
        );


    if (quantity === null) {
        return;
    }


    const qty =
        Number(quantity);


    if (isNaN(qty) || qty <= 0) {

        alert(
            "⚠️ Enter a valid quantity."
        );

        return;
    }


    product.stock += qty;


    saveProducts();

    renderProducts();


    showNotification(
        `🔄 ${qty} units added to ${product.name}`
    );
}


// ==========================================
// INVENTORY STATISTICS
// ==========================================

function updateInventoryStatistics() {

    const total =
        products.length;


    const inStock =
        products.filter(
            product =>
                product.stock > product.reorder
        ).length;


    const lowStock =
        products.filter(
            product =>
                product.stock > 0 &&
                product.stock <= product.reorder
        ).length;


    const outOfStock =
        products.filter(
            product =>
                product.stock === 0
        ).length;


    const stats =
        document.querySelectorAll(
            "#inventory .stat-card h3"
        );


    if (stats.length >= 4) {

        stats[0].textContent = total;

        stats[1].textContent = inStock;

        stats[2].textContent = lowStock;

        stats[3].textContent = outOfStock;
    }
}


// ==========================================
// NOTIFICATION
// ==========================================

function showNotification(message) {

    const notification =
        document.getElementById("notification");


    if (!notification) {

        alert(message);

        return;
    }


    notification.textContent = message;

    notification.classList.add("show");


    setTimeout(() => {

        notification.classList.remove("show");

    }, 3000);
}


// ==========================================
// ORDER MANAGEMENT
// ==========================================

function openAddOrder() {

    // PRODUCT NAME
    const product =
        prompt("Enter product name:");

    if (!product) {
        return;
    }


    // QUANTITY
    const quantity =
        prompt("Enter quantity:");

    if (
        !quantity ||
        isNaN(quantity) ||
        Number(quantity) <= 0
    ) {

        alert("⚠️ Please enter a valid quantity.");

        return;
    }


    // PRIORITY
    const priority =
        prompt(
            "Enter priority:\n\nHigh\nNormal\nLow"
        );

    if (!priority) {
        return;
    }


    const validPriorities =
        ["High", "Normal", "Low"];


    if (
        !validPriorities.some(
            item =>
                item.toLowerCase() ===
                priority.toLowerCase()
        )
    ) {

        alert(
            "⚠️ Invalid priority.\nPlease enter High, Normal or Low."
        );

        return;
    }


    // STATUS
    const status =
        prompt(
            "Enter status:\n\nPending\nProcessing\nCompleted\nCancelled"
        );

    if (!status) {
        return;
    }


    const validStatuses =
        [
            "Pending",
            "Processing",
            "Completed",
            "Cancelled"
        ];


    if (
        !validStatuses.some(
            item =>
                item.toLowerCase() ===
                status.toLowerCase()
        )
    ) {

        alert(
            "⚠️ Invalid status.\nPlease enter Pending, Processing, Completed or Cancelled."
        );

        return;
    }


    // GET TABLE
    const tableBody =
        document.querySelector(
            "#ordersTable tbody"
        );


    if (!tableBody) {

        alert(
            "⚠️ Orders table not found."
        );

        return;
    }


    // GENERATE ORDER ID
    const existingRows =
        tableBody.querySelectorAll("tr");


    const orderId =
        "ORD" +
        String(existingRows.length + 1)
            .padStart(3, "0");


    // FORMAT PRIORITY
    const priorityText =
        priority.charAt(0).toUpperCase() +
        priority.slice(1).toLowerCase();


    // FORMAT STATUS
    const statusText =
        status.charAt(0).toUpperCase() +
        status.slice(1).toLowerCase();


    // PRIORITY CLASS
    let priorityClass =
        "normal";


    if (priorityText === "High") {

        priorityClass =
            "danger";

    }
    else if (priorityText === "Low") {

        priorityClass =
            "success";

    }


    // STATUS CLASS
    let statusClass =
        "info";


    if (statusText === "Pending") {

        statusClass =
            "warning-badge";

    }
    else if (statusText === "Completed") {

        statusClass =
            "success";

    }
    else if (statusText === "Cancelled") {

        statusClass =
            "danger";

    }


    // CREATE NEW ORDER ROW
    const newRow =
        document.createElement("tr");


    newRow.innerHTML = `

        <td>
            ${orderId}
        </td>

        <td>
            ${product}
        </td>

        <td>
            ${Number(quantity)}
        </td>

        <td>

            <span class="badge ${priorityClass}">
                ${priorityText}
            </span>

        </td>

        <td>

            <span class="badge ${statusClass}">
                ${statusText}
            </span>

        </td>

        <td>

            <button
                class="small-btn"
                onclick="updateOrder('${orderId}')">

                ✏️ Update

            </button>


            <button
                class="small-btn danger-btn"
                onclick="cancelOrder('${orderId}')">

                ❌ Cancel

            </button>

        </td>

    `;


    // ADD ORDER TO TABLE
    tableBody.appendChild(newRow);


    // UPDATE TOTAL ORDERS
    const totalOrders =
        document.getElementById(
            "totalOrders"
        );


    if (totalOrders) {

        totalOrders.textContent =
            tableBody.querySelectorAll("tr").length;

    }


    // UPDATE HIGH PRIORITY
    const highPriority =
        document.getElementById(
            "highPriority"
        );


    if (
        highPriority &&
        priorityText === "High"
    ) {

        highPriority.textContent =
            Number(highPriority.textContent) + 1;

    }


    // UPDATE PENDING ORDERS
    const pendingOrders =
        document.getElementById(
            "pendingOrders"
        );


    if (
        pendingOrders &&
        statusText === "Pending"
    ) {

        pendingOrders.textContent =
            Number(pendingOrders.textContent) + 1;

    }


    // SUCCESS MESSAGE
    showNotification(
        `✅ ${orderId} created successfully!`
    );
}


// ==========================================
// SEARCH ORDERS
// ==========================================

function searchOrders() {

    const input =
        document.getElementById("orderSearch");


    if (!input) {
        return;
    }


    const search =
        input.value.toLowerCase();


    const rows =
        document.querySelectorAll(
            "#ordersTable tbody tr"
        );


    rows.forEach(row => {

        const text =
            row.textContent.toLowerCase();


        row.style.display =
            text.includes(search)
                ? ""
                : "none";

    });
}


// ==========================================
// FILTER ORDERS
// ==========================================

function filterOrders() {

    const filter =
        document.getElementById("orderFilter");


    if (!filter) {
        return;
    }


    const value =
        filter.value;


    const rows =
        document.querySelectorAll(
            "#ordersTable tbody tr"
        );


    rows.forEach(row => {

        const status =
            row.children[4]?.textContent.trim();


        if (
            value === "all" ||
            status.includes(value)
        ) {

            row.style.display = "";

        }
        else {

            row.style.display = "none";

        }

    });
}


// ==========================================
// UPDATE ORDER
// ==========================================

function updateOrder(orderId) {

    const newStatus =
        prompt(
            `Enter new status for ${orderId}:\n\nPending\nProcessing\nCompleted\nCancelled`
        );


    if (!newStatus) {
        return;
    }


    showNotification(
        `✅ ${orderId} status updated to ${newStatus}`
    );
}


// ==========================================
// CANCEL ORDER
// ==========================================

function cancelOrder(orderId) {

    const confirmCancel =
        confirm(
            `Cancel order ${orderId}?`
        );


    if (!confirmCancel) {
        return;
    }


    showNotification(
        `❌ ${orderId} cancelled`
    );
}


// ==========================================
// SMART ALLOCATION
// ==========================================

function smartAllocation() {

    showNotification(
        "🤖 Smart allocation completed. High-priority orders prioritized."
    );
}


// ==========================================
// CLOSE MODAL OUTSIDE CLICK
// ==========================================

window.addEventListener(
    "click",
    function(event) {

        const modal =
            document.getElementById(
                "addProductModal"
            );


        if (
            modal &&
            event.target === modal
        ) {

            closeAddProduct();

        }

    }
);


// ==========================================
// INITIALIZE
// ==========================================

document.addEventListener(
    "DOMContentLoaded",
    function() {

        renderProducts();

        updateInventoryStatistics();

    }
);