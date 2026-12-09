// Online Shopping v3.0. Каталог и корзина из ТЗ №1–2 сохранены.
// Каталог — единый источник цен и названий. Корзина и заказы хранятся отдельно.
const STORAGE_PROFILE = "os_profile";
const STORAGE_CART = "os_cart";
const STORAGE_ORDERS = "os_orders";

let products = [
    { id: 1, name: "Ноутбук", category: "Электроника", price: 85000 },
    { id: 2, name: "Футболка", category: "Одежда", price: 1500 },
    { id: 3, name: "Чайник", category: "Дом", price: 2800 },
    { id: 4, name: "Телефон", category: "Электроника", price: 35000 },
    { id: 5, name: "Куртка", category: "Одежда", price: 6200 },
    { id: 6, name: "Настольная лампа", category: "Дом", price: 3900 },
    { id: 7, name: "Наушники", category: "Электроника", price: 4500 },
    { id: 8, name: "Джинсы", category: "Одежда", price: 3200 },
    { id: 9, name: "Кружка", category: "Дом", price: 650 }
];

let profile = null;
let isLoggedIn = false;
let cart = [];
let orders = [];

let selectedCategory = "all";
let sortDirection = "none";
let searchQuery = "";
let minPrice = null;
let maxPrice = null;
let selectedProductId = null;

let catalogElement = document.querySelector("#catalog");
let counterElement = document.querySelector("#counter");

let searchInput = document.querySelector("#search-input");
let minPriceInput = document.querySelector("#min-price");
let maxPriceInput = document.querySelector("#max-price");
let filterMessageElement = document.querySelector("#filter-message");
let detailsInput = document.querySelector("#details-id");
let detailsMessageElement = document.querySelector("#details-message");
let detailsElement = document.querySelector("#product-details");
let cartListElement = document.querySelector("#cart-list");
let positionsElement = document.querySelector("#positions-count");
let unitsElement = document.querySelector("#units-count");
let totalElement = document.querySelector("#cart-total");
let cartMessageElement = document.querySelector("#cart-message");
let cartActionInput = document.querySelector("#cart-action-id");
let storageMessageElement = document.querySelector("#storage-message");

let checkoutPanel = document.querySelector("#checkout-panel");
let checkoutPreview = document.querySelector("#checkout-preview");
let checkoutForm = document.querySelector("#checkout-form");
let checkoutNameInput = document.querySelector("#checkout-name");
let checkoutAddressInput = document.querySelector("#checkout-address");
let checkoutMessageElement = document.querySelector("#checkout-message");
let checkoutSuccessElement = document.querySelector("#checkout-success");

let accountGuestElement = document.querySelector("#account-guest");
let accountUserElement = document.querySelector("#account-user");
let accountMessageElement = document.querySelector("#account-message");
let accountTitleElement = document.querySelector("#account-title");
let accountEmailElement = document.querySelector("#account-email");
let ordersCountElement = document.querySelector("#orders-count");
let accountEmptyElement = document.querySelector("#account-empty");

let registerForm = document.querySelector("#register-form");
let registerNameInput = document.querySelector("#register-name");
let registerEmailInput = document.querySelector("#register-email");
let registerMessageElement = document.querySelector("#register-message");

let loginForm = document.querySelector("#login-form");
let loginEmailInput = document.querySelector("#login-email");
let loginMessageElement = document.querySelector("#login-message");

let ordersMessageElement = document.querySelector("#orders-message");
let ordersListElement = document.querySelector("#orders-list");
let jsonStateElement = document.querySelector("#json-state");
let navOrdersButton = document.querySelector("#nav-orders");

function formatPrice(value) {
    return value.toLocaleString("ru-RU") + " ₽";
}

function setMessage(element, text, isError) {
    element.textContent = text;

    if (text !== "" && isError === false) {
        element.classList.add("ok");
    } else {
        element.classList.remove("ok");
    }
}

function setStorageMessage(text, isError) {
    setMessage(storageMessageElement, text, isError);
}

// ---------- localStorage + JSON ----------

function loadJSON(key, fallback) {
    try {
        let raw = localStorage.getItem(key);

        if (raw === null) {
            return fallback;
        }

        return JSON.parse(raw);
    } catch (error) {
        setStorageMessage("Не удалось прочитать сохранённые данные (" + key + "). Используются безопасные значения.", true);
        return fallback;
    }
}

function saveJSON(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (error) {
        setStorageMessage("Не удалось сохранить данные (" + key + "). Проверьте доступность localStorage.", true);
        return false;
    }
}

function findProductById(id) {
    for (let i = 0; i < products.length; i++) {
        if (products[i].id === id) {
            return products[i];
        }
    }

    return null;
}

function sanitizeCart(rawCart) {
    let result = [];

    if (!Array.isArray(rawCart)) {
        return result;
    }

    for (let i = 0; i < rawCart.length; i++) {
        let item = rawCart[i];

        if (item === null || typeof item !== "object") {
            continue;
        }

        let productId = Number(item.productId);
        let quantity = Number(item.quantity);

        if (!Number.isInteger(productId) || productId <= 0) {
            continue;
        }

        if (findProductById(productId) === null) {
            continue;
        }

        if (!Number.isInteger(quantity) || quantity <= 0) {
            continue;
        }

        let index = findCartIndex(productId);

        if (index === -1) {
            result.push({ productId: productId, quantity: quantity });
        } else {
            result[index].quantity = result[index].quantity + quantity;
        }
    }

    return result;
}

function isValidOrder(order) {
    return order !== null &&
        typeof order === "object" &&
        Number.isInteger(order.id) &&
        order.id > 0 &&
        typeof order.userEmail === "string" &&
        Array.isArray(order.items) &&
        typeof order.total === "number" &&
        (order.paymentMethod === "Debit" || order.paymentMethod === "Credit") &&
        typeof order.status === "string";
}

function loadSavedData() {
    let savedProfile = loadJSON(STORAGE_PROFILE, null);

    if (savedProfile !== null &&
        typeof savedProfile === "object" &&
        typeof savedProfile.name === "string" &&
        typeof savedProfile.email === "string") {
        profile = {
            name: savedProfile.name.trim(),
            email: savedProfile.email.trim().toLowerCase()
        };
    } else {
        profile = null;
    }

    let savedCart = loadJSON(STORAGE_CART, []);
    cart = sanitizeCart(savedCart);

    let savedOrders = loadJSON(STORAGE_ORDERS, []);

    if (Array.isArray(savedOrders)) {
        orders = [];

        for (let i = 0; i < savedOrders.length; i++) {
            if (isValidOrder(savedOrders[i])) {
                orders.push(savedOrders[i]);
            }
        }
    } else {
        orders = [];
    }

    // Учебный вход после перезагрузки всегда сброшен.
    isLoggedIn = false;
}

function getStateObject() {
    return {
        profile: profile,
        cart: cart,
        orders: orders,
        products: products
    };
}

function updateJsonPreview() {
    if (jsonStateElement !== null) {
        jsonStateElement.textContent = JSON.stringify(getStateObject(), null, 2);
    }
}

function downloadJson() {
    let json = JSON.stringify(getStateObject(), null, 2);
    let blob = new Blob([json], { type: "application/json" });
    let url = URL.createObjectURL(blob);
    let link = document.createElement("a");

    link.href = url;
    link.download = "online_shopping_state.json";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

// ---------- Каталог из ТЗ №2 ----------

function showProducts(list) {
    let text = "";

    for (let i = 0; i < list.length; i++) {
        text += list[i].name + " | " + list[i].category + " | " +
            list[i].price.toLocaleString("ru-RU") + "\n";
    }

    if (list.length === 0) {
        catalogElement.textContent = "Товары не найдены";
    } else {
        catalogElement.textContent = text;
    }

    counterElement.textContent = "Всего товаров: " + list.length;
}

function filterProducts() {
    let result = [];

    for (let i = 0; i < products.length; i++) {
        let product = products[i];
        let byCategory = selectedCategory === "all" || product.category === selectedCategory;
        let bySearch = searchQuery === "" || product.name.toLowerCase().includes(searchQuery.toLowerCase());
        let byMin = minPrice === null || product.price >= minPrice;
        let byMax = maxPrice === null || product.price <= maxPrice;

        if (byCategory && bySearch && byMin && byMax) {
            result.push(product);
        }
    }

    return result;
}

function sortProducts(list, direction) {
    let copy = [];

    for (let i = 0; i < list.length; i++) {
        copy.push(list[i]);
    }

    copy.sort(function (a, b) {
        if (direction === "asc") {
            return a.price - b.price;
        }
        return b.price - a.price;
    });

    return copy;
}

function updateCatalog() {
    let list = filterProducts();

    if (sortDirection !== "none") {
        list = sortProducts(list, sortDirection);
    }

    showProducts(list);
}

function clearSelectedProduct() {
    selectedProductId = null;
    detailsElement.textContent = "Товар не выбран";
    setMessage(detailsMessageElement, "", true);
}

function showDetails(id) {
    let product = findProductById(id);

    if (product === null) {
        clearSelectedProduct();
        setMessage(detailsMessageElement, "Товар с ID " + id + " не найден.", true);
        return;
    }

    selectedProductId = product.id;
    detailsInput.value = product.id;
    detailsElement.textContent =
        "ID: " + product.id + "\n" +
        "Название: " + product.name + "\n" +
        "Категория: " + product.category + "\n" +
        "Цена: " + formatPrice(product.price);
    setMessage(detailsMessageElement, "", true);
}

function applyFilters() {
    let minText = minPriceInput.value.trim();
    let maxText = maxPriceInput.value.trim();
    let newMinPrice = null;
    let newMaxPrice = null;

    if (minText !== "") {
        let minNumber = Number(minText);

        if (!isFinite(minNumber) || minNumber < 0) {
            setMessage(filterMessageElement, "Цена должна быть неотрицательным числом. Фильтр не применён.", true);
            return;
        }

        newMinPrice = minNumber;
    }

    if (maxText !== "") {
        let maxNumber = Number(maxText);

        if (!isFinite(maxNumber) || maxNumber < 0) {
            setMessage(filterMessageElement, "Цена должна быть неотрицательным числом. Фильтр не применён.", true);
            return;
        }

        newMaxPrice = maxNumber;
    }

    if (newMinPrice !== null && newMaxPrice !== null && newMinPrice > newMaxPrice) {
        setMessage(filterMessageElement, "Минимальная цена не может быть больше максимальной. Фильтр не применён.", true);
        return;
    }

    searchQuery = searchInput.value.trim();
    minPrice = newMinPrice;
    maxPrice = newMaxPrice;
    setMessage(filterMessageElement, "", true);
    clearSelectedProduct();
    updateCatalog();
}

function resetFilters() {
    searchInput.value = "";
    minPriceInput.value = "";
    maxPriceInput.value = "";
    detailsInput.value = "";

    searchQuery = "";
    minPrice = null;
    maxPrice = null;
    selectedCategory = "all";
    sortDirection = "none";

    for (let i = 0; i < categoryButtons.length; i++) {
        categoryButtons[i].classList.remove("active");
        if (categoryButtons[i].getAttribute("data-category") === "all") {
            categoryButtons[i].classList.add("active");
        }
    }

    for (let i = 0; i < sortButtons.length; i++) {
        sortButtons[i].classList.remove("active");
    }

    clearSelectedProduct();
    setMessage(filterMessageElement, "Фильтры сброшены.", false);
    updateCatalog();
}

// ---------- Корзина из ТЗ №2 ----------

function findCartIndex(productId) {
    for (let i = 0; i < cart.length; i++) {
        if (cart[i].productId === productId) {
            return i;
        }
    }

    return -1;
}

function addToCart() {
    if (selectedProductId === null) {
        setMessage(detailsMessageElement, "Сначала выберите товар по ID.", true);
        return;
    }

    let product = findProductById(selectedProductId);

    if (product === null) {
        setMessage(detailsMessageElement, "Товар не найден. Корзина не изменена.", true);
        return;
    }

    let index = findCartIndex(product.id);

    if (index === -1) {
        cart.push({ productId: product.id, quantity: 1 });
    } else {
        cart[index].quantity = cart[index].quantity + 1;
    }

    updateCart();
    setMessage(detailsMessageElement, "Товар «" + product.name + "» добавлен в корзину.", false);
}

function updateCart() {
    let text = "";
    let units = 0;
    let total = 0;

    for (let i = 0; i < cart.length; i++) {
        let item = cart[i];
        let product = findProductById(item.productId);

        if (product !== null) {
            text += "ID " + product.id + " — " + product.name + " | " +
                formatPrice(product.price) + " × " + item.quantity +
                " = " + formatPrice(product.price * item.quantity) + "\n";
            units = units + item.quantity;
            total = total + product.price * item.quantity;
        }
    }

    if (cart.length === 0) {
        cartListElement.textContent = "Корзина пуста";
    } else {
        cartListElement.textContent = text;
    }

    positionsElement.textContent = cart.length;
    unitsElement.textContent = units;
    totalElement.textContent = formatPrice(total);

    saveJSON(STORAGE_CART, cart);
    updateJsonPreview();
}

function changeQuantity(productId, delta) {
    let index = findCartIndex(productId);

    if (index === -1) {
        setMessage(cartMessageElement, "Позиция с ID " + productId + " не найдена в корзине.", true);
        return;
    }

    let newQuantity = cart[index].quantity + delta;

    if (newQuantity <= 0) {
        cart.splice(index, 1);
        setMessage(cartMessageElement, "Товар удалён из корзины.", false);
    } else {
        cart[index].quantity = newQuantity;
        setMessage(cartMessageElement, "Количество изменено.", false);
    }

    updateCart();
}

function removeFromCart(productId) {
    let index = findCartIndex(productId);

    if (index === -1) {
        setMessage(cartMessageElement, "Позиция с ID " + productId + " не найдена в корзине.", true);
        return;
    }

    cart.splice(index, 1);
    updateCart();
    setMessage(cartMessageElement, "Позиция удалена из корзины.", false);
}

function clearCart() {
    if (cart.length === 0) {
        setMessage(cartMessageElement, "Корзина уже пуста.", true);
        return;
    }

    cart = [];
    checkoutPanel.hidden = true;
    checkoutSuccessElement.hidden = true;
    updateCart();
    setMessage(cartMessageElement, "Корзина очищена. Каталог и фильтры не изменены.", false);
}

// ---------- Учебный профиль ----------

function currentUserOrders() {
    let result = [];

    if (profile === null) {
        return result;
    }

    for (let i = 0; i < orders.length; i++) {
        if (orders[i].userEmail.toLowerCase() === profile.email) {
            result.push(orders[i]);
        }
    }

    result.sort(function (a, b) {
        return b.id - a.id;
    });

    return result;
}

function renderAccount() {
    navOrdersButton.disabled = !isLoggedIn;

    if (!isLoggedIn || profile === null) {
        accountGuestElement.hidden = false;
        accountUserElement.hidden = true;
        ordersCountElement.textContent = "";
        accountEmptyElement.textContent = "";
        return;
    }

    accountGuestElement.hidden = true;
    accountUserElement.hidden = false;
    accountTitleElement.textContent = "Кабинет: " + profile.name;
    accountEmailElement.textContent = profile.email;

    let userOrders = currentUserOrders();
    ordersCountElement.textContent = "Оформленных заказов: " + userOrders.length;
    accountEmptyElement.textContent = userOrders.length === 0 ? "У вас пока нет заказов" : "";
    updateJsonPreview();
}

function handleRegister(event) {
    event.preventDefault();
    setMessage(registerMessageElement, "", true);

    let name = registerNameInput.value.trim();
    let email = registerEmailInput.value.trim().toLowerCase();

    if (profile !== null) {
        setMessage(registerMessageElement, "Профиль уже создан. Выполните вход с сохранённым email.", true);
        setMessage(accountMessageElement, "Учебный профиль уже существует — используйте форму входа.", true);
        return;
    }

    if (name.length < 2) {
        setMessage(registerMessageElement, "Имя должно содержать не менее 2 символов.", true);
        return;
    }

    if (email === "" || !registerEmailInput.checkValidity()) {
        setMessage(registerMessageElement, "Введите корректный email.", true);
        return;
    }

    let newProfile = { name: name, email: email };

    if (!saveJSON(STORAGE_PROFILE, newProfile)) {
        setMessage(registerMessageElement, "Не удалось сохранить профиль. Попробуйте ещё раз.", true);
        return;
    }

    profile = newProfile;
    isLoggedIn = true;
    registerForm.reset();
    loginForm.reset();
    renderAccount();
    renderOrders();
    showView("account");
    setMessage(accountMessageElement, "Профиль создан. Вы вошли в личный кабинет.", false);
}

function handleLogin(event) {
    event.preventDefault();
    setMessage(loginMessageElement, "", true);

    let email = loginEmailInput.value.trim().toLowerCase();

    if (email === "") {
        setMessage(loginMessageElement, "Введите email.", true);
        return;
    }

    if (profile === null || email !== profile.email) {
        isLoggedIn = false;
        renderAccount();
        setMessage(loginMessageElement, "Профиль не найден. Проверьте email или зарегистрируйтесь.", true);
        return;
    }

    isLoggedIn = true;
    loginForm.reset();
    renderAccount();
    renderOrders();
    showView("account");
    setMessage(accountMessageElement, "Вы вошли как " + profile.name + " (" + profile.email + ").", false);
}

function handleLogout() {
    isLoggedIn = false;
    setMessage(accountMessageElement, "Вы вышли из учебного профиля. Каталог и корзина доступны без входа.", false);
    renderAccount();
    showView("account");
}

// ---------- Оформление заказа ----------

function renderCheckoutPreview() {
    let text = "";
    let total = 0;

    for (let i = 0; i < cart.length; i++) {
        let product = findProductById(cart[i].productId);

        if (product !== null) {
            let lineTotal = product.price * cart[i].quantity;
            text += product.name + " × " + cart[i].quantity + " = " + formatPrice(lineTotal) + "\n";
            total = total + lineTotal;
        }
    }

    text += "\nПредварительный итог: " + formatPrice(total);
    checkoutPreview.textContent = text;
}

function openCheckout() {
    setMessage(cartMessageElement, "", true);
    setMessage(checkoutMessageElement, "", true);
    checkoutSuccessElement.hidden = true;

    if (cart.length === 0) {
        checkoutPanel.hidden = true;
        setMessage(cartMessageElement, "Добавьте товары в корзину.", true);
        return;
    }

    if (!isLoggedIn || profile === null) {
        checkoutPanel.hidden = true;
        setMessage(cartMessageElement, "Для оформления заказа выполните учебный вход. Корзина сохранена.", true);
        setMessage(loginMessageElement, "Войдите, чтобы оформить заказ. Корзина не очищена.", false);
        showView("account");
        return;
    }

    checkoutNameInput.value = profile.name;
    checkoutAddressInput.value = "";

    let paymentRadios = document.querySelectorAll('input[name="payment"]');
    for (let i = 0; i < paymentRadios.length; i++) {
        paymentRadios[i].checked = false;
    }

    renderCheckoutPreview();
    checkoutPanel.hidden = false;
    checkoutPanel.scrollIntoView({ block: "start" });
}

function buildCheckoutItems() {
    let items = [];
    let total = 0;

    for (let i = 0; i < cart.length; i++) {
        let product = findProductById(cart[i].productId);
        let quantity = cart[i].quantity;

        if (product === null || !Number.isInteger(quantity) || quantity <= 0) {
            return null;
        }

        items.push({
            productId: product.id,
            name: product.name,
            price: product.price,
            quantity: quantity
        });
        total = total + product.price * quantity;
    }

    return { items: items, total: total };
}

function handleCheckoutSubmit(event) {
    event.preventDefault();
    setMessage(checkoutMessageElement, "", true);

    if (!isLoggedIn || profile === null) {
        setMessage(checkoutMessageElement, "Для оформления заказа выполните учебный вход.", true);
        return;
    }

    if (cart.length === 0) {
        setMessage(checkoutMessageElement, "Добавьте товары в корзину.", true);
        return;
    }

    let recipientName = checkoutNameInput.value.trim();
    let address = checkoutAddressInput.value.trim();
    let paymentInput = document.querySelector('input[name="payment"]:checked');
    let checkoutData = buildCheckoutItems();

    if (checkoutData === null) {
        setMessage(checkoutMessageElement, "В корзине есть некорректные позиции. Заказ не создан.", true);
        return;
    }

    if (recipientName.length < 2) {
        setMessage(checkoutMessageElement, "Имя получателя должно содержать не менее 2 символов.", true);
        return;
    }

    if (address.length < 5) {
        setMessage(checkoutMessageElement, "Адрес доставки должен содержать не менее 5 символов.", true);
        return;
    }

    if (paymentInput === null) {
        setMessage(checkoutMessageElement, "Выберите способ оплаты Debit или Credit.", true);
        return;
    }

    let maxId = 0;

    for (let i = 0; i < orders.length; i++) {
        if (orders[i].id > maxId) {
            maxId = orders[i].id;
        }
    }

    let order = {
        id: maxId + 1,
        createdAt: new Date().toISOString(),
        userEmail: profile.email,
        items: checkoutData.items,
        total: checkoutData.total,
        paymentMethod: paymentInput.value,
        status: "DEMO_CREATED"
    };

    let newOrders = orders.slice();
    newOrders.push(order);

    // Сначала сохраняем историю. При ошибке корзина остаётся нетронутой.
    if (!saveJSON(STORAGE_ORDERS, newOrders)) {
        setMessage(checkoutMessageElement, "Не удалось сохранить историю заказов. Корзина не очищена, заказ не создан.", true);
        return;
    }

    orders = newOrders;
    cart = [];
    checkoutPanel.hidden = true;
    checkoutForm.reset();
    updateCart();
    renderAccount();
    renderOrders();
    updateJsonPreview();

    checkoutSuccessElement.textContent =
        "Заказ №" + order.id + " • " + formatPrice(order.total) + " • " + order.status + "\n" +
        "Учебный заказ создан. Оплата не выполнялась.";
    checkoutSuccessElement.hidden = false;
    checkoutSuccessElement.scrollIntoView({ block: "center" });
}

function backToCart() {
    checkoutPanel.hidden = true;
    setMessage(checkoutMessageElement, "", true);
    setMessage(cartMessageElement, "", true);
}

// ---------- История заказов ----------

function formatOrderDate(value) {
    let date = new Date(value);

    if (isNaN(date.getTime())) {
        return String(value);
    }

    return date.toLocaleString("ru-RU");
}

function renderOrders() {
    ordersListElement.innerHTML = "";

    if (!isLoggedIn || profile === null) {
        ordersMessageElement.textContent = "История доступна только после учебного входа.";
        updateJsonPreview();
        return;
    }

    let userOrders = currentUserOrders();

    if (userOrders.length === 0) {
        ordersMessageElement.textContent = "У вас пока нет заказов.";
        updateJsonPreview();
        return;
    }

    ordersMessageElement.textContent = "Всего заказов: " + userOrders.length;

    for (let i = 0; i < userOrders.length; i++) {
        let order = userOrders[i];

        let card = document.createElement("div");
        card.className = "order-card";

        let title = document.createElement("h3");
        title.textContent = "Заказ №" + order.id + " — " + formatPrice(order.total);
        card.appendChild(title);

        let date = document.createElement("p");
        date.textContent = "Дата: " + formatOrderDate(order.createdAt);
        card.appendChild(date);

        let items = document.createElement("p");
        items.className = "order-items";
        let lines = [];

        for (let j = 0; j < order.items.length; j++) {
            let item = order.items[j];
            lines.push(item.name + " × " + item.quantity + " = " + formatPrice(item.price * item.quantity));
        }

        items.textContent = lines.join("\n");
        card.appendChild(items);

        let payment = document.createElement("p");
        payment.textContent = "Оплата: " + order.paymentMethod + " • Статус: " + order.status;
        card.appendChild(payment);

        ordersListElement.appendChild(card);
    }

    updateJsonPreview();
}

// ---------- Навигация по разделам ----------

function showView(name) {
    if (name === "orders" && (!isLoggedIn || profile === null)) {
        setMessage(accountMessageElement, "История заказов доступна только после входа.", true);
        name = "account";
    }

    let views = document.querySelectorAll(".view");

    for (let i = 0; i < views.length; i++) {
        views[i].classList.toggle("active", views[i].id === "view-" + name);
    }

    let navButtons = document.querySelectorAll(".nav-btn");

    for (let i = 0; i < navButtons.length; i++) {
        navButtons[i].classList.toggle("active", navButtons[i].getAttribute("data-view") === name);
    }

    if (name === "cart") {
        updateCart();
    } else if (name === "account") {
        renderAccount();
    } else if (name === "orders") {
        renderOrders();
    }

    window.scrollTo(0, 0);
}

// ---------- Обработчики ----------

let categoryButtons = document.querySelectorAll(".category-btn");

for (let i = 0; i < categoryButtons.length; i++) {
    categoryButtons[i].addEventListener("click", function () {
        selectedCategory = this.getAttribute("data-category");

        for (let j = 0; j < categoryButtons.length; j++) {
            categoryButtons[j].classList.remove("active");
        }
        this.classList.add("active");

        clearSelectedProduct();
        updateCatalog();
    });
}

let sortButtons = document.querySelectorAll(".sort-btn");

for (let i = 0; i < sortButtons.length; i++) {
    sortButtons[i].addEventListener("click", function () {
        sortDirection = this.getAttribute("data-sort");

        for (let j = 0; j < sortButtons.length; j++) {
            sortButtons[j].classList.remove("active");
        }
        this.classList.add("active");

        updateCatalog();
    });
}

for (let i = 0; i < categoryButtons.length; i++) {
    if (categoryButtons[i].getAttribute("data-category") === "all") {
        categoryButtons[i].classList.add("active");
    }
}

let navButtons = document.querySelectorAll(".nav-btn");

for (let i = 0; i < navButtons.length; i++) {
    navButtons[i].addEventListener("click", function () {
        showView(this.getAttribute("data-view"));
    });
}

function readPositiveId(value) {
    let text = value.trim();
    let number = Number(text);

    if (text === "" || !Number.isInteger(number) || number <= 0) {
        return null;
    }

    return number;
}

document.querySelector("#apply-filters").addEventListener("click", applyFilters);
document.querySelector("#reset-filters").addEventListener("click", resetFilters);

searchInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        applyFilters();
    }
});

document.querySelector("#show-details").addEventListener("click", function () {
    let id = readPositiveId(detailsInput.value);

    if (id === null) {
        clearSelectedProduct();
        setMessage(detailsMessageElement, "Введите корректный ID товара (целое число больше 0).", true);
        return;
    }

    showDetails(id);
});

detailsInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        document.querySelector("#show-details").click();
    }
});

document.querySelector("#add-to-cart").addEventListener("click", addToCart);
document.querySelector("#clear-cart").addEventListener("click", clearCart);
document.querySelector("#checkout-start").addEventListener("click", openCheckout);
document.querySelector("#checkout-back").addEventListener("click", backToCart);
checkoutForm.addEventListener("submit", handleCheckoutSubmit);

document.querySelector("#cart-plus").addEventListener("click", function () {
    let id = readPositiveId(cartActionInput.value);

    if (id === null) {
        setMessage(cartMessageElement, "Введите корректный ID позиции.", true);
        return;
    }

    changeQuantity(id, 1);
});

document.querySelector("#cart-minus").addEventListener("click", function () {
    let id = readPositiveId(cartActionInput.value);

    if (id === null) {
        setMessage(cartMessageElement, "Введите корректный ID позиции.", true);
        return;
    }

    changeQuantity(id, -1);
});

document.querySelector("#cart-remove").addEventListener("click", function () {
    let id = readPositiveId(cartActionInput.value);

    if (id === null) {
        setMessage(cartMessageElement, "Введите корректный ID позиции.", true);
        return;
    }

    removeFromCart(id);
});

registerForm.addEventListener("submit", handleRegister);
loginForm.addEventListener("submit", handleLogin);
document.querySelector("#logout").addEventListener("click", handleLogout);
document.querySelector("#go-orders").addEventListener("click", function () {
    showView("orders");
});
document.querySelector("#download-json").addEventListener("click", downloadJson);

// ---------- Запуск ----------

loadSavedData();
renderAccount();
updateCatalog();
updateCart();
updateJsonPreview();
