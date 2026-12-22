// #6: шесть ключей localStorage (единая модель данных)
const STORAGE_PROFILE = "os_profile";
const STORAGE_CART = "os_cart";
const STORAGE_ORDERS = "os_orders";
const STORAGE_BANK = "os_bank";
const STORAGE_CATALOG = "os_catalog";
const STORAGE_ORDER_ADMIN = "os_order_admin";
const LEGACY_KEYS = ["os_profiles", "os_carts", "os_banks"];

// #4: параметры учебного банка
const DEBIT_START = 10000;
const CREDIT_LIMIT = 30000;
const CREDIT_RATE = 0.10;

// #5: стадии обработки заказа
const FULFILLMENT_NEW = "NEW";
const FULFILLMENT_PROCESSING = "PROCESSING";
const FULFILLMENT_SHIPPED = "SHIPPED";
const FULFILLMENT_COMPLETED = "COMPLETED";
const FULFILLMENT_STATUSES = [FULFILLMENT_NEW, FULFILLMENT_PROCESSING, FULFILLMENT_SHIPPED, FULFILLMENT_COMPLETED];
const FULFILLMENT_NEXT = {
    NEW: ["PROCESSING"],
    PROCESSING: ["SHIPPED"],
    SHIPPED: ["COMPLETED"],
    COMPLETED: []
};

// #4: вход через Google
let googleClientIdMeta = document.querySelector('meta[name="google-client-id"]');
const GOOGLE_CLIENT_ID = googleClientIdMeta === null ? "" : googleClientIdMeta.content.trim();
let googleAllowedEmailMeta = document.querySelector('meta[name="google-allowed-email"]');
const GOOGLE_ALLOWED_EMAIL = googleAllowedEmailMeta === null ? "" : googleAllowedEmailMeta.content.trim().toLowerCase();

// #4–#6: состояние приложения (флаги ошибок загрузки — #6)
let catalog = { products: [], categories: [], nextProductId: 10 };
let catalogLoadError = false;
let products = [];
let orderAdmin = [];
let orderAdminLoadError = false;
let ordersLoadError = false;
let isAdmin = false;

let profile = null;
let savedProfile = null;
let profileLoadError = false;
let isLoggedIn = false;
let cart = [];
let cartLoadError = false;
let orders = [];
let bank = null;
let bankLoadError = false;

let selectedCategory = "all";
let sortDirection = "none";
let searchQuery = "";
let minPrice = null;
let maxPrice = null;
let selectedProductId = null;

let catalogElement = document.querySelector("#catalog");
let counterElement = document.querySelector("#counter");
let categoryButtonsElement = document.querySelector("#category-buttons");

let searchInput = document.querySelector("#search-input");
let minPriceInput = document.querySelector("#min-price");
let maxPriceInput = document.querySelector("#max-price");
let filterMessageElement = document.querySelector("#filter-message");
let detailsInput = document.querySelector("#details-id");
let detailsMessageElement = document.querySelector("#details-message");
let detailsElement = document.querySelector("#product-details");

let cartListElement = document.querySelector("#cart-list");
let cartWarningElement = document.querySelector("#cart-warning");
let positionsElement = document.querySelector("#positions-count");
let unitsElement = document.querySelector("#units-count");
let totalElement = document.querySelector("#cart-total");
let cartMessageElement = document.querySelector("#cart-message");
let cartActionInput = document.querySelector("#cart-action-id");
let storageMessageElement = document.querySelector("#storage-message");
// #5: счётчик корзины в верхней панели
let topCartCountElement = document.querySelector("#top-cart-count");
// #6: имя пользователя в верхней панели
let topUserElement = document.querySelector("#top-user");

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
let accountAvatarElement = document.querySelector("#account-avatar");
let ordersCountElement = document.querySelector("#orders-count");
let accountEmptyElement = document.querySelector("#account-empty");
// #6: подсказка сохранённого профиля
let savedProfileHintElement = document.querySelector("#saved-profile-hint");

let registerForm = document.querySelector("#register-form");
let registerNameInput = document.querySelector("#register-name");
let registerEmailInput = document.querySelector("#register-email");
let registerMessageElement = document.querySelector("#register-message");

let loginForm = document.querySelector("#login-form");
let loginEmailInput = document.querySelector("#login-email");
let loginMessageElement = document.querySelector("#login-message");
let googleSignInContainer = document.querySelector("#google-signin");
let googleSignInNoteElement = document.querySelector("#google-signin-note");

let ordersMessageElement = document.querySelector("#orders-message");
let ordersListElement = document.querySelector("#orders-list");
let navOrdersButton = document.querySelector("#nav-orders");
let navBankButton = document.querySelector("#nav-bank");

let bankMessageElement = document.querySelector("#bank-message");
let debitBalanceElement = document.querySelector("#debit-balance");
let creditLimitElement = document.querySelector("#credit-limit");
let creditDebtElement = document.querySelector("#credit-debt");
let creditAvailableElement = document.querySelector("#credit-available");
let topupForm = document.querySelector("#topup-form");
let topupAmountInput = document.querySelector("#topup-amount");
let topupMessageElement = document.querySelector("#topup-message");
let creditToDebitForm = document.querySelector("#credit-to-debit-form");
let creditToDebitAmountInput = document.querySelector("#credit-to-debit-amount");
let creditToDebitMessageElement = document.querySelector("#credit-to-debit-message");
let debitToCreditForm = document.querySelector("#debit-to-credit-form");
let debitToCreditAmountInput = document.querySelector("#debit-to-credit-amount");
let debitToCreditMessageElement = document.querySelector("#debit-to-credit-message");
let transactionsListElement = document.querySelector("#transactions-list");
let transactionsEmptyElement = document.querySelector("#transactions-empty");

let adminNavElement = document.querySelector("#admin-nav");
let adminBarElement = document.querySelector("#admin-bar");
let adminModeMessageElement = document.querySelector("#admin-mode-message");
let productsCountElement = document.querySelector("#products-count");
let productsMessageElement = document.querySelector("#products-message");
let productsTbodyElement = document.querySelector("#products-tbody");
let productFormTitleElement = document.querySelector("#product-form-title");
let productLookupForm = document.querySelector("#product-lookup-form");
let productLookupIdInput = document.querySelector("#product-lookup-id");
let productForm = document.querySelector("#product-form");
let productEditIdInput = document.querySelector("#product-edit-id");
let productNameInput = document.querySelector("#product-name");
let productCategorySelect = document.querySelector("#product-category");
let productPriceInput = document.querySelector("#product-price");
let productSaveButton = document.querySelector("#product-save");
let productCancelButton = document.querySelector("#product-cancel");
let productMessageElement = document.querySelector("#product-message");
let categoriesMessageElement = document.querySelector("#categories-message");
let categoryForm = document.querySelector("#category-form");
let newCategoryNameInput = document.querySelector("#new-category-name");
let categoriesListElement = document.querySelector("#categories-list");
let ordersPaidFilter = document.querySelector("#orders-paid-filter");
let ordersStageFilter = document.querySelector("#orders-stage-filter");
let adminOrdersMessageElement = document.querySelector("#admin-orders-message");
let adminOrdersListElement = document.querySelector("#admin-orders-list");
let analyticsMessageElement = document.querySelector("#analytics-message");
let statActiveProductsElement = document.querySelector("#stat-active-products");
let statArchivedProductsElement = document.querySelector("#stat-archived-products");
let statTotalOrdersElement = document.querySelector("#stat-total-orders");
let statPaidOrdersElement = document.querySelector("#stat-paid-orders");
let statUnpaidOrdersElement = document.querySelector("#stat-unpaid-orders");
let statSalesElement = document.querySelector("#stat-sales");
let statAverageElement = document.querySelector("#stat-average");
let statUnitsElement = document.querySelector("#stat-units");
let topProductsEmptyElement = document.querySelector("#top-products-empty");
let topProductsListElement = document.querySelector("#top-products-list");

// #1–3: форматирование цены в рублях
function formatPrice(value) {
    return value.toLocaleString("ru-RU") + " ₽";
}

// #5: форматирование среднего чека
function formatAverage(value) {
    return value.toLocaleString("ru-RU", { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + " ₽";
}

// #1–3: вывод сообщения в элемент интерфейса
function setMessage(element, text, isError) {
    element.textContent = text;

    if (text !== "" && isError === false) {
        element.classList.add("ok");
    } else {
        element.classList.remove("ok");
    }
}

// #1–3: вывод общего сообщения о хранилище
function setStorageMessage(text, isError) {
    setMessage(storageMessageElement, text, isError);
}

// #1–3: безопасная запись значения в localStorage
function saveJSON(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (error) {
        setStorageMessage("Не удалось сохранить данные (" + key + "). Проверьте доступность localStorage.", true);
        return false;
    }
}

// #5: проверка товара из products.json
function isValidSeedProduct(item) {
    return item !== null &&
        typeof item === "object" &&
        Number.isInteger(item.id) &&
        item.id > 0 &&
        typeof item.name === "string" &&
        item.name.trim().length >= 2 &&
        typeof item.category === "string" &&
        item.category.trim() !== "" &&
        typeof item.price === "number" &&
        Number.isSafeInteger(item.price) &&
        item.price > 0;
}

// #5: проверка товара каталога
function isValidCatalogProduct(item) {
    return item !== null &&
        typeof item === "object" &&
        Number.isInteger(item.id) &&
        item.id > 0 &&
        typeof item.name === "string" &&
        item.name.trim().length >= 2 &&
        typeof item.category === "string" &&
        item.category.trim() !== "" &&
        typeof item.price === "number" &&
        Number.isSafeInteger(item.price) &&
        item.price > 0 &&
        typeof item.isArchived === "boolean";
}

// #5: проверка структуры os_catalog
function isValidCatalog(data) {
    if (data === null || typeof data !== "object" || Array.isArray(data)) {
        return false;
    }

    if (!Array.isArray(data.products) || !Array.isArray(data.categories)) {
        return false;
    }

    if (!Number.isSafeInteger(data.nextProductId) || data.nextProductId <= 0) {
        return false;
    }

    let categoryKeys = [];

    for (let i = 0; i < data.categories.length; i++) {
        let category = data.categories[i];

        if (typeof category !== "string") {
            return false;
        }

        let trimmed = category.trim();

        if (trimmed.length < 2) {
            return false;
        }

        let key = trimmed.toLowerCase();

        if (categoryKeys.indexOf(key) !== -1) {
            return false;
        }

        categoryKeys.push(key);
    }

    let ids = [];
    let maxId = 0;

    for (let i = 0; i < data.products.length; i++) {
        let product = data.products[i];

        if (!isValidCatalogProduct(product)) {
            return false;
        }

        if (ids.indexOf(product.id) !== -1) {
            return false;
        }

        ids.push(product.id);

        if (categoryKeys.indexOf(product.category.trim().toLowerCase()) === -1) {
            return false;
        }

        if (product.id > maxId) {
            maxId = product.id;
        }
    }

    if (data.nextProductId <= maxId) {
        return false;
    }

    return true;
}

// #5: нормализация каталога
function normalizeCatalog(data) {
    let categories = [];

    for (let i = 0; i < data.categories.length; i++) {
        categories.push(data.categories[i].trim());
    }

    let items = [];

    for (let i = 0; i < data.products.length; i++) {
        items.push({
            id: data.products[i].id,
            name: data.products[i].name.trim(),
            category: data.products[i].category.trim(),
            price: data.products[i].price,
            isArchived: data.products[i].isArchived
        });
    }

    return { products: items, categories: categories, nextProductId: data.nextProductId };
}

// #5: копия списка товаров
function copyProducts(list) {
    let result = [];

    for (let i = 0; i < list.length; i++) {
        result.push({
            id: list[i].id,
            name: list[i].name,
            category: list[i].category,
            price: list[i].price,
            isArchived: list[i].isArchived
        });
    }

    return result;
}

// #5: сборка стартового каталога из products.json
function buildInitialCatalog(seed) {
    let categories = [];
    let items = [];
    let maxId = 0;

    for (let i = 0; i < seed.length; i++) {
        let item = seed[i];
        let category = item.category.trim();

        if (categories.indexOf(category) === -1) {
            categories.push(category);
        }

        items.push({
            id: item.id,
            name: item.name.trim(),
            category: category,
            price: item.price,
            isArchived: false
        });

        if (item.id > maxId) {
            maxId = item.id;
        }
    }

    return { products: items, categories: categories, nextProductId: maxId + 1 };
}

// #5: загрузка стартовых товаров из products.json
async function loadSeedProducts() {
    try {
        let response = await fetch("products.json");

        if (!response.ok) {
            throw new Error("HTTP " + response.status);
        }

        let data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error("JSON должен содержать массив товаров");
        }

        let loaded = [];

        for (let i = 0; i < data.length; i++) {
            if (isValidSeedProduct(data[i])) {
                loaded.push({
                    id: data[i].id,
                    name: data[i].name.trim(),
                    category: data[i].category.trim(),
                    price: data[i].price
                });
            }
        }

        if (loaded.length === 0) {
            throw new Error("В products.json нет корректных товаров");
        }

        return loaded;
    } catch (error) {
        if (location.protocol === "file:") {
            setMessage(filterMessageElement,
                "Файл открыт напрямую (file://), поэтому браузер блокирует загрузку products.json. Запустите start.bat или выполните py -m http.server 8000 и откройте http://localhost:8000.",
                true);
        } else {
            setMessage(filterMessageElement,
                "Не удалось загрузить products.json (" + error.message + "). Проверьте, что файл лежит рядом с index.html, и обновите страницу.",
                true);
        }

        return null;
    }
}

// #5: загрузка каталога из os_catalog
function loadCatalog(seed) {
    catalogLoadError = false;
    catalog = { products: [], categories: [], nextProductId: 1 };
    products = [];

    let raw;

    try {
        raw = localStorage.getItem(STORAGE_CATALOG);
    } catch (error) {
        catalogLoadError = true;
        setStorageMessage("Не удалось прочитать сохранённый каталог (os_catalog). Данные не перезаписаны.", true);
        return false;
    }

    if (raw === null) {
        if (seed === null) {
            catalogLoadError = true;
            setStorageMessage("Каталог ещё не сохранён, а products.json недоступен. Начальные товары не созданы.", true);
            return false;
        }

        let initial = buildInitialCatalog(seed);

        if (!isValidCatalog(initial)) {
            catalogLoadError = true;
            setStorageMessage("Не удалось подготовить начальный каталог: проверьте products.json.", true);
            return false;
        }

        if (!saveJSON(STORAGE_CATALOG, initial)) {
            catalogLoadError = true;
            setStorageMessage("Не удалось сохранить начальный каталог (os_catalog).", true);
            return false;
        }

        catalog = initial;
        products = initial.products;
        return true;
    }

    let parsed;

    try {
        parsed = JSON.parse(raw);
    } catch (error) {
        catalogLoadError = true;
        setStorageMessage("Сохранённый каталог (os_catalog) повреждён. Начальные товары не записываются.", true);
        return false;
    }

    if (!isValidCatalog(parsed)) {
        catalogLoadError = true;
        setStorageMessage("Сохранённый каталог (os_catalog) имеет неверный формат. Данные не перезаписаны.", true);
        return false;
    }

    catalog = normalizeCatalog(parsed);
    products = catalog.products;
    return true;
}

// #1–3: единый поиск товара по ID
function findProductById(id) {
    for (let i = 0; i < products.length; i++) {
        if (products[i].id === id) {
            return products[i];
        }
    }

    return null;
}

// #1–3: проверка структуры заказа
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

// #4: проверка корректности email
function isValidEmailText(value) {
    return typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

// #4: нормализация профиля
function normalizeProfile(raw) {
    if (raw === null || typeof raw !== "object") {
        return null;
    }

    if (typeof raw.name !== "string" || typeof raw.email !== "string") {
        return null;
    }

    let name = raw.name.trim();
    let email = raw.email.trim().toLowerCase();

    if (name.length < 2 || !isValidEmailText(email)) {
        return null;
    }

    return { name: name, email: email };
}

// #6: копия профиля
function copyProfile(item) {
    return { name: item.name, email: item.email };
}

// #1–3, доработано в #4, #5: очистка и проверка корзины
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

        if (!Number.isInteger(quantity) || quantity <= 0) {
            continue;
        }

        let index = -1;

        for (let j = 0; j < result.length; j++) {
            if (result[j].productId === productId) {
                index = j;
                break;
            }
        }

        if (index === -1) {
            result.push({ productId: productId, quantity: quantity });
        } else {
            result[index].quantity = result[index].quantity + quantity;
        }
    }

    return result;
}

// #4: копия корзины
function copyCart(items) {
    let result = [];

    for (let i = 0; i < items.length; i++) {
        result.push({ productId: items[i].productId, quantity: items[i].quantity });
    }

    return result;
}

// #6: чтение ключа со статусом ok / missing / error
function readStoredValue(key) {
    try {
        let raw = localStorage.getItem(key);

        if (raw === null) {
            return { status: "missing", value: null };
        }

        return { status: "ok", value: JSON.parse(raw) };
    } catch (error) {
        return { status: "error", value: null };
    }
}

// #6: разовая миграция старых ключей в шесть основных
function migrateLegacyStorage() {
    let legacyExists = false;

    for (let i = 0; i < LEGACY_KEYS.length; i++) {
        if (readStoredValue(LEGACY_KEYS[i]).status !== "missing") {
            legacyExists = true;
        }
    }

    if (!legacyExists) {
        return;
    }

    let legacyProfiles = readStoredValue("os_profiles");
    let legacyCarts = readStoredValue("os_carts");
    let legacyBanks = readStoredValue("os_banks");
    let profileValue = readStoredValue(STORAGE_PROFILE);
    let cartValue = readStoredValue(STORAGE_CART);
    let bankValue = readStoredValue(STORAGE_BANK);

    let legacyProfileList = [];

    if (legacyProfiles.status === "ok" && Array.isArray(legacyProfiles.value)) {
        for (let i = 0; i < legacyProfiles.value.length; i++) {
            let item = normalizeProfile(legacyProfiles.value[i]);

            if (item !== null) {
                legacyProfileList.push(item);
            }
        }
    }

    let chosenProfile = null;

    if (profileValue.status === "ok") {
        chosenProfile = normalizeProfile(profileValue.value);
    }

    let legacyBankMap = legacyBanks.status === "ok" && isValidBankMap(legacyBanks.value) ? legacyBanks.value : null;
    let workingBank = bankValue.status === "ok" && isValidBankState(bankValue.value) ? normalizeBankState(bankValue.value) : null;

    if (chosenProfile === null && workingBank !== null) {
        for (let i = 0; i < legacyProfileList.length; i++) {
            if (legacyProfileList[i].email === workingBank.userEmail) {
                chosenProfile = legacyProfileList[i];
            }
        }
    }

    if (chosenProfile === null && legacyProfileList.length > 0) {
        chosenProfile = legacyProfileList[legacyProfileList.length - 1];
    }

    if (workingBank === null && legacyBankMap !== null && chosenProfile !== null) {
        let savedState = legacyBankMap[chosenProfile.email];

        if (savedState !== undefined && isValidBankState(savedState)) {
            workingBank = normalizeBankState(savedState);
        }
    }

    let allSaved = true;

    if (profileValue.status === "missing" && chosenProfile !== null) {
        allSaved = saveJSON(STORAGE_PROFILE, chosenProfile) && allSaved;
    }

    if (cartValue.status === "missing" && legacyCarts.status === "ok" && legacyCarts.value !== null && typeof legacyCarts.value === "object" && !Array.isArray(legacyCarts.value)) {
        let legacyItems = [];

        if (chosenProfile !== null && Array.isArray(legacyCarts.value[chosenProfile.email])) {
            legacyItems = sanitizeCart(legacyCarts.value[chosenProfile.email]);
        }

        if (legacyItems.length === 0) {
            legacyItems = sanitizeCart(legacyCarts.value.guest);
        }

        allSaved = saveJSON(STORAGE_CART, copyCart(legacyItems)) && allSaved;
    }

    if (cartValue.status === "ok" && Array.isArray(cartValue.value) && cartValue.value.length === 0 &&
        legacyCarts.status === "ok" && legacyCarts.value !== null && typeof legacyCarts.value === "object" &&
        chosenProfile !== null && Array.isArray(legacyCarts.value[chosenProfile.email])) {
        let legacyItems = sanitizeCart(legacyCarts.value[chosenProfile.email]);

        if (legacyItems.length > 0) {
            allSaved = saveJSON(STORAGE_CART, copyCart(legacyItems)) && allSaved;
        }
    }

    if (bankValue.status === "missing" && workingBank !== null) {
        allSaved = saveJSON(STORAGE_BANK, workingBank) && allSaved;
    }

    if (!allSaved) {
        return;
    }

    try {
        for (let i = 0; i < LEGACY_KEYS.length; i++) {
            localStorage.removeItem(LEGACY_KEYS[i]);
        }
    } catch (error) {
        setStorageMessage("Не удалось удалить устаревшие ключи localStorage. Данные перенесены в шесть основных ключей.", true);
    }
}

// #6: загрузка профиля из os_profile
function loadProfileState() {
    savedProfile = null;
    profileLoadError = false;

    let stored = readStoredValue(STORAGE_PROFILE);

    if (stored.status === "missing") {
        return;
    }

    if (stored.status === "error") {
        profileLoadError = true;
        setStorageMessage("Сохранённый профиль (os_profile) повреждён или недоступен. Данные не перезаписаны.", true);
        return;
    }

    let normalized = normalizeProfile(stored.value);

    if (normalized === null) {
        profileLoadError = true;
        setStorageMessage("Сохранённый профиль (os_profile) имеет неверный формат. Данные не перезаписаны.", true);
        return;
    }

    savedProfile = normalized;
}

// #6: загрузка корзины из os_cart
function loadCartState() {
    cart = [];
    cartLoadError = false;

    let stored = readStoredValue(STORAGE_CART);

    if (stored.status === "missing") {
        return;
    }

    if (stored.status === "error") {
        cartLoadError = true;
        setStorageMessage("Сохранённая корзина (os_cart) повреждена или недоступна. Данные не перезаписаны.", true);
        return;
    }

    if (!Array.isArray(stored.value)) {
        cartLoadError = true;
        setStorageMessage("Сохранённая корзина (os_cart) имеет неверный формат. Данные не перезаписаны.", true);
        return;
    }

    cart = sanitizeCart(stored.value);
}

// #5: загрузка заказов из os_orders
function loadOrders() {
    ordersLoadError = false;
    orders = [];

    let raw;

    try {
        raw = localStorage.getItem(STORAGE_ORDERS);
    } catch (error) {
        ordersLoadError = true;
        setStorageMessage("Не удалось прочитать заказы (os_orders). Данные не перезаписаны.", true);
        return;
    }

    if (raw === null) {
        return;
    }

    let parsed;

    try {
        parsed = JSON.parse(raw);
    } catch (error) {
        ordersLoadError = true;
        setStorageMessage("Сохранённые заказы (os_orders) повреждены. Данные не перезаписаны.", true);
        return;
    }

    if (!Array.isArray(parsed)) {
        ordersLoadError = true;
        setStorageMessage("Сохранённые заказы (os_orders) имеют неверный формат. Данные не перезаписаны.", true);
        return;
    }

    let invalid = false;

    for (let i = 0; i < parsed.length; i++) {
        if (isValidOrder(parsed[i])) {
            orders.push(parsed[i]);
        } else {
            invalid = true;
        }
    }

    if (invalid) {
        setStorageMessage("Часть записей заказов имеет неверный формат и пропущена.", true);
    }
}

// #5: загрузка стадий из os_order_admin
function loadOrderAdmin() {
    orderAdmin = [];
    orderAdminLoadError = false;

    let raw;

    try {
        raw = localStorage.getItem(STORAGE_ORDER_ADMIN);
    } catch (error) {
        orderAdminLoadError = true;
        setStorageMessage("Не удалось прочитать стадии обработки (os_order_admin). Данные не перезаписаны.", true);
        return;
    }

    if (raw === null) {
        return;
    }

    let parsed;

    try {
        parsed = JSON.parse(raw);
    } catch (error) {
        orderAdminLoadError = true;
        setStorageMessage("Сохранённые стадии обработки (os_order_admin) повреждены. Данные не перезаписаны.", true);
        return;
    }

    if (!Array.isArray(parsed)) {
        orderAdminLoadError = true;
        setStorageMessage("Сохранённые стадии обработки имеют неверный формат. Данные не перезаписаны.", true);
        return;
    }

    let seenIds = [];
    let loaded = [];

    for (let i = 0; i < parsed.length; i++) {
        let record = parsed[i];

        if (record === null ||
            typeof record !== "object" ||
            !Number.isInteger(record.orderId) ||
            record.orderId <= 0 ||
            FULFILLMENT_STATUSES.indexOf(record.fulfillmentStatus) === -1 ||
            seenIds.indexOf(record.orderId) !== -1) {
            orderAdminLoadError = true;
            orderAdmin = [];
            setStorageMessage("Сохранённые стадии обработки (os_order_admin) имеют неверный формат. Данные не перезаписаны.", true);
            return;
        }

        seenIds.push(record.orderId);
        loaded.push({ orderId: record.orderId, fulfillmentStatus: record.fulfillmentStatus });
    }

    orderAdmin = loaded;
}

// #1–3, доработано в #4, #5, #6: загрузка профиля, корзины, заказов и банка
function loadSavedData() {
    loadProfileState();
    loadCartState();
    loadOrders();
    profile = null;
    isLoggedIn = false;
    loadBankState();
}

// #4: проверка банковской операции
function isValidTransaction(transaction) {
    let types = ["TOP_UP", "CREDIT_TO_DEBIT", "DEBIT_TO_CREDIT", "PAYMENT_DEBIT", "PAYMENT_CREDIT"];

    return transaction !== null &&
        typeof transaction === "object" &&
        Number.isInteger(transaction.id) &&
        transaction.id > 0 &&
        typeof transaction.createdAt === "string" &&
        types.indexOf(transaction.type) !== -1 &&
        Number.isSafeInteger(transaction.amount) &&
        transaction.amount > 0 &&
        Number.isSafeInteger(transaction.interest) &&
        transaction.interest >= 0 &&
        (transaction.orderId === null ||
            (Number.isInteger(transaction.orderId) && transaction.orderId > 0)) &&
        Number.isSafeInteger(transaction.debitAfter) &&
        transaction.debitAfter >= 0 &&
        Number.isSafeInteger(transaction.debtAfter) &&
        transaction.debtAfter >= 0;
}

// #4: проверка состояния банка
function isValidBankState(state) {
    if (state === null || typeof state !== "object") {
        return false;
    }

    if (typeof state.userEmail !== "string" || state.userEmail.trim() === "") {
        return false;
    }

    if (!Number.isSafeInteger(state.debitBalance) || state.debitBalance < 0) {
        return false;
    }

    if (!Number.isSafeInteger(state.creditLimit) || state.creditLimit <= 0) {
        return false;
    }

    if (!Number.isSafeInteger(state.creditDebt) || state.creditDebt < 0) {
        return false;
    }

    if (state.creditDebt > state.creditLimit) {
        return false;
    }

    if (!Array.isArray(state.transactions)) {
        return false;
    }

    for (let i = 0; i < state.transactions.length; i++) {
        if (!isValidTransaction(state.transactions[i])) {
            return false;
        }
    }

    return true;
}

// #4: проверка старой карты счетов
function isValidBankMap(map) {
    if (map === null || typeof map !== "object" || Array.isArray(map)) {
        return false;
    }

    let keys = Object.keys(map);

    for (let i = 0; i < keys.length; i++) {
        let state = map[keys[i]];

        if (!isValidBankState(state)) {
            return false;
        }

        if (state.userEmail.trim().toLowerCase() !== keys[i].trim().toLowerCase()) {
            return false;
        }
    }

    return true;
}

// #4: нормализация состояния банка
function normalizeBankState(state) {
    return {
        userEmail: state.userEmail.trim().toLowerCase(),
        debitBalance: state.debitBalance,
        creditLimit: state.creditLimit,
        creditDebt: state.creditDebt,
        transactions: state.transactions
    };
}

// #6: загрузка банка из os_bank
function loadBankState() {
    bank = null;
    bankLoadError = false;

    let stored = readStoredValue(STORAGE_BANK);

    if (stored.status === "missing") {
        return;
    }

    if (stored.status === "error") {
        bankLoadError = true;
        setStorageMessage("Сохранённые банковские счета (os_bank) повреждены или недоступны. Начальные значения не записываются.", true);
        return;
    }

    if (!isValidBankState(stored.value)) {
        bankLoadError = true;
        setStorageMessage("Сохранённое банковское состояние (os_bank) имеет неверный формат. Счета не перезаписаны.", true);
        return;
    }

    bank = normalizeBankState(stored.value);
}

// #4: стартовые счета: Debit 10 000, лимит 30 000
function createInitialBankState(email) {
    return {
        userEmail: email,
        debitBalance: DEBIT_START,
        creditLimit: CREDIT_LIMIT,
        creditDebt: 0,
        transactions: []
    };
}

// #4, доработано в #6: создание или привязка банка к профилю
function ensureBankState() {
    if (profile === null) {
        return false;
    }

    if (bankLoadError) {
        setMessage(bankMessageElement, "Сохранённые банковские данные повреждены. Счета не перезаписаны, операции заблокированы.", true);
        renderBank();
        return false;
    }

    if (bank !== null) {
        bank = normalizeBankState(bank);
    } else {
        let initial = createInitialBankState(profile.email);

        if (!saveJSON(STORAGE_BANK, initial)) {
            setMessage(bankMessageElement, "Не удалось создать учебные счета. Проверьте localStorage.", true);
            renderBank();
            return false;
        }

        bank = initial;
    }

    renderBank();
    return true;
}

// #4: проверка владельца банка
function bankBelongsToProfile() {
    return bank !== null &&
        profile !== null &&
        bank.userEmail.toLowerCase() === profile.email;
}

// #4: проверка доступа к банку
function bankAccessible() {
    return isLoggedIn &&
        profile !== null &&
        bank !== null &&
        !bankLoadError &&
        bankBelongsToProfile();
}

// #4: расчёт доступного кредита
function availableCredit(state) {
    return state.creditLimit - state.creditDebt;
}

// #4: проверка доступа к банку перед операцией
function requireBankAccess(messageElement) {
    if (!isLoggedIn || profile === null) {
        setMessage(messageElement, "Для банковских операций выполните учебный вход.", true);
        return false;
    }

    if (bankLoadError) {
        setMessage(messageElement, "Сохранённые счета повреждены. Операции заблокированы.", true);
        return false;
    }

    if (bank === null) {
        setMessage(messageElement, "Счета не инициализированы. Войдите в профиль заново.", true);
        return false;
    }

    if (!bankBelongsToProfile()) {
        setMessage(messageElement, "Счета принадлежат другому учебному профилю. Операции недоступны.", true);
        return false;
    }

    return true;
}

// #4, доработано в #6: чтение и проверка суммы
function readAmount(input, messageElement) {
    let text = input.value.trim();

    if (text === "") {
        setMessage(messageElement, "Введите сумму.", true);
        return null;
    }

    // #6: строгая проверка суммы — только цифры (отклоняет 1e3, +500, дроби)
    if (!/^\d+$/.test(text)) {
        setMessage(messageElement, "Сумма должна быть целым положительным числом (например, 500).", true);
        return null;
    }

    let amount = Number(text);

    if (!Number.isSafeInteger(amount) || amount <= 0) {
        setMessage(messageElement, "Сумма должна быть целым положительным числом (например, 500).", true);
        return null;
    }

    return amount;
}

// #4: следующий ID операции
function nextTransactionId(transactions) {
    let maxId = 0;

    for (let i = 0; i < transactions.length; i++) {
        if (transactions[i].id > maxId) {
            maxId = transactions[i].id;
        }
    }

    return maxId + 1;
}

// #4: создание записи операции
function createTransaction(state, type, amount, interest, orderId, debitAfter, debtAfter) {
    return {
        id: nextTransactionId(state.transactions),
        createdAt: new Date().toISOString(),
        type: type,
        amount: amount,
        interest: interest,
        orderId: orderId,
        debitAfter: debitAfter,
        debtAfter: debtAfter
    };
}

// #4, доработано в #5, #6: сохранение банка и обновление интерфейса
function commitBankState(nextState) {
    if (!isValidBankState(nextState)) {
        setMessage(bankMessageElement, "Операция отклонена: нарушена целостность счетов.", true);
        return false;
    }

    if (profile === null || nextState.userEmail.toLowerCase() !== profile.email) {
        setMessage(bankMessageElement, "Операция отклонена: счета не принадлежат текущему профилю.", true);
        return false;
    }

    let normalized = normalizeBankState(nextState);

    if (!saveJSON(STORAGE_BANK, normalized)) {
        setMessage(bankMessageElement, "Не удалось сохранить банковские счета в localStorage. Данные не изменены.", true);
        return false;
    }

    bank = normalized;
    renderBank();
    renderOrders();

    if (isAdmin) {
        renderAdminOrders();
        renderAnalytics();
    }

    return true;
}

// #4, доработано в #5, #6: поиск платежа по заказу
function findPaymentTransaction(order) {
    if (order === null || typeof order !== "object" || typeof order.userEmail !== "string") {
        return null;
    }

    if (bank === null || bankLoadError || !Array.isArray(bank.transactions)) {
        return null;
    }

    if (bank.userEmail !== order.userEmail.trim().toLowerCase()) {
        return null;
    }

    for (let i = 0; i < bank.transactions.length; i++) {
        let transaction = bank.transactions[i];

        if (transaction.orderId === order.id &&
            (transaction.type === "PAYMENT_DEBIT" || transaction.type === "PAYMENT_CREDIT")) {
            return transaction;
        }
    }

    return null;
}

// #4, доработано в #5: определение факта оплаты заказа
function isOrderPaid(order) {
    return findPaymentTransaction(order) !== null;
}

// #4: подпись типа операции
function transactionLabel(transaction) {
    if (transaction.type === "TOP_UP") {
        return "Пополнение Debit";
    }

    if (transaction.type === "CREDIT_TO_DEBIT") {
        return "Credit → Debit";
    }

    if (transaction.type === "DEBIT_TO_CREDIT") {
        return "Debit → Credit (погашение)";
    }

    if (transaction.type === "PAYMENT_DEBIT") {
        return "Оплата заказа №" + transaction.orderId + " (Debit)";
    }

    return "Оплата заказа №" + transaction.orderId + " (Credit)";
}

// #4, доработано в #6: отрисовка счетов и истории операций
function renderBank() {
    navBankButton.disabled = !isLoggedIn || profile === null;

    if (!bankAccessible()) {
        debitBalanceElement.textContent = "—";
        creditLimitElement.textContent = "—";
        creditDebtElement.textContent = "—";
        creditAvailableElement.textContent = "—";
        transactionsListElement.innerHTML = "";
        transactionsEmptyElement.hidden = false;

        if (!isLoggedIn || profile === null) {
            transactionsEmptyElement.textContent = "Операций пока нет";
            setMessage(bankMessageElement, "Банк доступен только после учебного входа.", true);
        // #6: при повреждённом os_bank показывается ошибка, а не «Операций пока нет»
        } else if (bankLoadError) {
            transactionsEmptyElement.textContent = "История операций недоступна: os_bank повреждён";
            setMessage(bankMessageElement, "Сохранённые счета повреждены. Счета не перезаписаны, операции заблокированы.", true);
        } else if (bank === null) {
            transactionsEmptyElement.textContent = "История операций недоступна: счета не инициализированы";
            setMessage(bankMessageElement, "Счета не инициализированы. Войдите в профиль заново.", true);
        } else {
            transactionsEmptyElement.textContent = "История операций недоступна";
            setMessage(bankMessageElement, "Счета принадлежат другому учебному профилю. Операции недоступны.", true);
        }

        return;
    }

    setMessage(bankMessageElement, "", true);
    debitBalanceElement.textContent = formatPrice(bank.debitBalance);
    creditLimitElement.textContent = formatPrice(bank.creditLimit);
    creditDebtElement.textContent = formatPrice(bank.creditDebt);
    creditAvailableElement.textContent = formatPrice(availableCredit(bank));

    transactionsListElement.innerHTML = "";
    transactionsEmptyElement.hidden = bank.transactions.length > 0;
    transactionsEmptyElement.textContent = "Операций пока нет";

    for (let i = bank.transactions.length - 1; i >= 0; i--) {
        let transaction = bank.transactions[i];

        let row = document.createElement("div");
        row.className = "transaction-row";

        let type = document.createElement("span");
        type.className = "transaction-type";
        type.textContent = "№" + transaction.id + " • " + transactionLabel(transaction);
        row.appendChild(type);

        let amount = document.createElement("span");
        amount.className = "transaction-amount";
        amount.textContent = formatPrice(transaction.amount) +
            (transaction.interest > 0 ? " • проценты " + formatPrice(transaction.interest) : "");
        row.appendChild(amount);

        let after = document.createElement("span");
        after.className = "transaction-after";
        after.textContent = "Debit: " + formatPrice(transaction.debitAfter) +
            " • Долг: " + formatPrice(transaction.debtAfter) +
            " • " + formatOrderDate(transaction.createdAt);
        row.appendChild(after);

        transactionsListElement.appendChild(row);
    }
}

// #4: пополнение Debit
function handleTopUp(event) {
    event.preventDefault();

    if (!requireBankAccess(topupMessageElement)) {
        return;
    }

    let amount = readAmount(topupAmountInput, topupMessageElement);

    if (amount === null) {
        return;
    }

    let newDebit = bank.debitBalance + amount;

    if (!Number.isSafeInteger(newDebit)) {
        setMessage(topupMessageElement, "Сумма слишком велика для безопасного расчёта.", true);
        return;
    }

    let nextState = {
        userEmail: bank.userEmail,
        debitBalance: newDebit,
        creditLimit: bank.creditLimit,
        creditDebt: bank.creditDebt,
        transactions: bank.transactions.slice()
    };

    let transaction = createTransaction(nextState, "TOP_UP", amount, 0, null, newDebit, nextState.creditDebt);
    nextState.transactions.push(transaction);

    if (!commitBankState(nextState)) {
        setMessage(topupMessageElement, "Не удалось сохранить операцию. Баланс не изменён.", true);
        return;
    }

    topupForm.reset();
    setMessage(topupMessageElement, "Debit пополнен на " + formatPrice(amount) + ".", false);
}

// #4: перевод Credit → Debit с процентами
function handleCreditToDebit(event) {
    event.preventDefault();

    if (!requireBankAccess(creditToDebitMessageElement)) {
        return;
    }

    let amount = readAmount(creditToDebitAmountInput, creditToDebitMessageElement);

    if (amount === null) {
        return;
    }

    let interest = Math.round(amount * CREDIT_RATE);
    let increase = amount + interest;
    let available = availableCredit(bank);

    if (increase > available) {
        setMessage(creditToDebitMessageElement,
            "Недостаточно доступного кредита: нужно " + formatPrice(increase) +
            " с процентами " + formatPrice(interest) + ", доступно " + formatPrice(available) + ".",
            true);
        return;
    }

    let newDebit = bank.debitBalance + amount;
    let newDebt = bank.creditDebt + increase;

    if (!Number.isSafeInteger(newDebit) || newDebt > bank.creditLimit) {
        setMessage(creditToDebitMessageElement, "Операция превышает допустимые лимиты счетов.", true);
        return;
    }

    let nextState = {
        userEmail: bank.userEmail,
        debitBalance: newDebit,
        creditLimit: bank.creditLimit,
        creditDebt: newDebt,
        transactions: bank.transactions.slice()
    };

    let transaction = createTransaction(nextState, "CREDIT_TO_DEBIT", amount, interest, null, newDebit, newDebt);
    nextState.transactions.push(transaction);

    if (!commitBankState(nextState)) {
        setMessage(creditToDebitMessageElement, "Не удалось сохранить операцию. Счета не изменены.", true);
        return;
    }

    creditToDebitForm.reset();
    setMessage(creditToDebitMessageElement,
        "Переведено " + formatPrice(amount) + " на Debit. Долг вырос на " + formatPrice(increase) +
        " (проценты " + formatPrice(interest) + ").",
        false);
}

// #4: погашение Debit → Credit
function handleDebitToCredit(event) {
    event.preventDefault();

    if (!requireBankAccess(debitToCreditMessageElement)) {
        return;
    }

    let amount = readAmount(debitToCreditAmountInput, debitToCreditMessageElement);

    if (amount === null) {
        return;
    }

    if (bank.creditDebt <= 0) {
        setMessage(debitToCreditMessageElement, "Задолженности нет — погашение недоступно.", true);
        return;
    }

    if (amount > bank.creditDebt) {
        setMessage(debitToCreditMessageElement,
            "Сумма больше текущей задолженности (" + formatPrice(bank.creditDebt) + ").",
            true);
        return;
    }

    if (amount > bank.debitBalance) {
        setMessage(debitToCreditMessageElement,
            "Недостаточно средств на Debit: доступно " + formatPrice(bank.debitBalance) + ".",
            true);
        return;
    }

    let newDebit = bank.debitBalance - amount;
    let newDebt = bank.creditDebt - amount;

    let nextState = {
        userEmail: bank.userEmail,
        debitBalance: newDebit,
        creditLimit: bank.creditLimit,
        creditDebt: newDebt,
        transactions: bank.transactions.slice()
    };

    let transaction = createTransaction(nextState, "DEBIT_TO_CREDIT", amount, 0, null, newDebit, newDebt);
    nextState.transactions.push(transaction);

    if (!commitBankState(nextState)) {
        setMessage(debitToCreditMessageElement, "Не удалось сохранить операцию. Счета не изменены.", true);
        return;
    }

    debitToCreditForm.reset();
    setMessage(debitToCreditMessageElement,
        "Погашено " + formatPrice(amount) + ". Остаток долга: " + formatPrice(newDebt) + ".",
        false);
}

// #4: оплата заказа Debit или Credit
function payOrder(order, messageElement) {
    if (!isLoggedIn || profile === null) {
        setMessage(messageElement, "Для оплаты заказа выполните учебный вход.", true);
        return;
    }

    if (order.userEmail.toLowerCase() !== profile.email) {
        setMessage(messageElement, "Заказ принадлежит другому учебному профилю.", true);
        return;
    }

    if (isOrderPaid(order)) {
        setMessage(messageElement, "Заказ №" + order.id + " уже оплачен. Повторное списание запрещено.", true);
        return;
    }

    if (!requireBankAccess(messageElement)) {
        return;
    }

    if (!Number.isSafeInteger(order.total) || order.total <= 0) {
        setMessage(messageElement, "Сумма заказа некорректна. Оплата не выполнена.", true);
        return;
    }

    if (order.paymentMethod !== "Debit" && order.paymentMethod !== "Credit") {
        setMessage(messageElement, "Способ оплаты заказа не поддерживается.", true);
        return;
    }

    let newDebit = bank.debitBalance;
    let newDebt = bank.creditDebt;
    let interest = 0;
    let type = "PAYMENT_DEBIT";

    if (order.paymentMethod === "Debit") {
        if (order.total > bank.debitBalance) {
            setMessage(messageElement,
                "Недостаточно средств на Debit: нужно " + formatPrice(order.total) +
                ", доступно " + formatPrice(bank.debitBalance) + ". Заказ остаётся DEMO_CREATED.",
                true);
            return;
        }

        newDebit = bank.debitBalance - order.total;
    } else {
        interest = Math.round(order.total * CREDIT_RATE);
        let increase = order.total + interest;

        if (increase > availableCredit(bank)) {
            setMessage(messageElement,
                "Недостаточно доступного кредита: нужно " + formatPrice(increase) +
                " с процентами " + formatPrice(interest) + ", доступно " + formatPrice(availableCredit(bank)) + ".",
                true);
            return;
        }

        newDebt = bank.creditDebt + increase;
        type = "PAYMENT_CREDIT";
    }

    let nextState = {
        userEmail: bank.userEmail,
        debitBalance: newDebit,
        creditLimit: bank.creditLimit,
        creditDebt: newDebt,
        transactions: bank.transactions.slice()
    };

    let transaction = createTransaction(nextState, type, order.total, interest, order.id, newDebit, newDebt);
    nextState.transactions.push(transaction);

    if (!commitBankState(nextState)) {
        setMessage(messageElement, "Не удалось сохранить оплату. Счета и заказ не изменены.", true);
        return;
    }

    renderOrders();
    setMessage(ordersMessageElement,
        "Учебная оплата выполнена: заказ №" + order.id + " списан с " + order.paymentMethod + ".",
        false);
}

// #4, доработано в #5: загрузка Google Identity Services
function loadGoogleIdentityScript(callback) {
    if (window.google && google.accounts && google.accounts.id) {
        callback(true);
        return;
    }

    let script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = function () {
        callback(true);
    };
    script.onerror = function () {
        callback(false);
    };
    document.head.appendChild(script);
}

// #4, доработано в #5: декодирование Google-токена
function decodeGoogleCredential(credential) {
    try {
        let parts = credential.split(".");

        if (parts.length !== 3) {
            return null;
        }

        let base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");

        while (base64.length % 4 !== 0) {
            base64 += "=";
        }

        let binary = atob(base64);
        let bytes = new Uint8Array(binary.length);

        for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
        }

        return JSON.parse(new TextDecoder().decode(bytes));
    } catch (error) {
        return null;
    }
}

// #4, доработано в #5: проверка данных Google
function isValidGooglePayload(payload) {
    if (payload === null || typeof payload !== "object") {
        return false;
    }

    if (payload.aud !== GOOGLE_CLIENT_ID) {
        return false;
    }

    if (payload.iss !== "accounts.google.com" && payload.iss !== "https://accounts.google.com") {
        return false;
    }

    if (typeof payload.exp !== "number" || payload.exp * 1000 <= Date.now()) {
        return false;
    }

    if (payload.email_verified !== true) {
        return false;
    }

    return isValidEmailText(payload.email);
}

// #4, доработано в #6: вход через Google
function handleGoogleCredential(response) {
    setMessage(loginMessageElement, "", true);

    if (response === null ||
        typeof response !== "object" ||
        typeof response.credential !== "string") {
        setMessage(loginMessageElement, "Google не вернул данные аккаунта. Попробуйте ещё раз.", true);
        return;
    }

    let payload = decodeGoogleCredential(response.credential);

    if (!isValidGooglePayload(payload)) {
        setMessage(loginMessageElement, "Не удалось проверить ответ Google. Вход отменён.", true);
        return;
    }

    let email = payload.email.trim().toLowerCase();
    let googleName = typeof payload.name === "string" ? payload.name.trim() : "";
    let name = googleName.length >= 2 ? googleName : email.split("@")[0];

    if (GOOGLE_ALLOWED_EMAIL !== "" && email !== GOOGLE_ALLOWED_EMAIL) {
        setMessage(loginMessageElement,
            "Разрешён только один Google-аккаунт: " + GOOGLE_ALLOWED_EMAIL + ".",
            true);
        return;
    }

    if (profileLoadError) {
        setMessage(loginMessageElement, "Сохранённый профиль (os_profile) повреждён. Вход через Google недоступен, данные не перезаписаны.", true);
        return;
    }

    let found = null;

    if (savedProfile !== null) {
        if (savedProfile.email !== email) {
            setMessage(loginMessageElement,
                "В этом браузере сохранён один учебный профиль: " + savedProfile.email + ". Вход через Google с другим email отклонён.",
                true);
            return;
        }

        found = copyProfile(savedProfile);
    } else {
        found = { name: name, email: email };

        if (!saveJSON(STORAGE_PROFILE, found)) {
            setMessage(loginMessageElement, "Не удалось сохранить профиль Google. Попробуйте ещё раз.", true);
            return;
        }

        savedProfile = copyProfile(found);
    }

    completeLogin(found);
    setMessage(accountMessageElement,
        "Вы вошли через Google как " + found.name + " (" + found.email + ").",
        false);
}

// #4: инициализация кнопки Google
function initGoogleSignIn() {
    if (GOOGLE_CLIENT_ID === "") {
        googleSignInContainer.hidden = true;
        googleSignInNoteElement.textContent = "Вход через Google не настроен: добавьте Client ID в index.html.";
        return;
    }

    googleSignInNoteElement.textContent = "Загрузка входа Google…";

    loadGoogleIdentityScript(function (loaded) {
        if (!loaded) {
            googleSignInNoteElement.textContent = "Не удалось загрузить Google Sign-In. Проверьте подключение к интернету.";
            return;
        }

        if (!window.google || !google.accounts || !google.accounts.id) {
            googleSignInNoteElement.textContent = "Google Sign-In недоступен в этом браузере.";
            return;
        }

        try {
            google.accounts.id.initialize({
                client_id: GOOGLE_CLIENT_ID,
                callback: handleGoogleCredential,
                auto_select: false,
                cancel_on_tap_outside: true,
                ux_mode: "popup",
                locale: "ru"
            });

            googleSignInContainer.innerHTML = "";

            google.accounts.id.renderButton(googleSignInContainer, {
                type: "standard",
                theme: "outline",
                size: "large",
                text: "signin_with",
                shape: "rectangular",
                logo_alignment: "left",
                width: 300,
                locale: "ru"
            });
            googleSignInContainer.hidden = false;
            googleSignInNoteElement.textContent = "Официальный вход Google: аккаунт выбирается в окне Google.";
        } catch (error) {
            googleSignInContainer.hidden = true;
            googleSignInNoteElement.textContent = "Не удалось инициализировать вход Google. Проверьте Client ID.";
        }
    });
}

// #4: отключение авто-выбора Google
function disableGoogleAutoSelect() {
    if (window.google && google.accounts && google.accounts.id) {
        google.accounts.id.disableAutoSelect();
    }
}

// #5: эмодзи для товара
function productEmoji(product) {
    let name = product.name.toLowerCase();

    if (name.indexOf("ноутбук") !== -1) {
        return "🖥️";
    }

    if (name.indexOf("телефон") !== -1) {
        return "☎️";
    }

    if (name.indexOf("наушник") !== -1) {
        return "🎵";
    }

    if (name.indexOf("мышь") !== -1 || name.indexOf("мышк") !== -1) {
        return "🐭";
    }

    if (name.indexOf("футболк") !== -1) {
        return "👚";
    }

    if (name.indexOf("куртк") !== -1) {
        return "🥼";
    }

    if (name.indexOf("джинс") !== -1) {
        return "🩳";
    }

    if (name.indexOf("чайник") !== -1) {
        return "🍵";
    }

    if (name.indexOf("ламп") !== -1) {
        return "🔦";
    }

    if (name.indexOf("кружк") !== -1) {
        return "🥤";
    }

    if (product.category === "Электроника") {
        return "🔋";
    }

    if (product.category === "Одежда") {
        return "🎩";
    }

    if (product.category === "Дом") {
        return "🛋️";
    }

    return "📦";
}

// #5: число проданных единиц товара
function countSoldUnits(productId) {
    if (ordersLoadError || bankLoadError) {
        return -1;
    }

    let units = 0;

    for (let i = 0; i < orders.length; i++) {
        let order = orders[i];

        if (!isOrderPaid(order)) {
            continue;
        }

        for (let j = 0; j < order.items.length; j++) {
            let item = order.items[j];

            if (item !== null && typeof item === "object" &&
                item.productId === productId &&
                Number.isInteger(item.quantity) && item.quantity > 0) {
                units = units + item.quantity;
            }
        }
    }

    return units;
}

// #5: выбор категории фильтра
function selectCategory(name, button) {
    selectedCategory = name;

    let buttons = categoryButtonsElement.querySelectorAll(".category-btn");

    for (let i = 0; i < buttons.length; i++) {
        buttons[i].classList.remove("active");
    }

    button.classList.add("active");
    clearSelectedProduct();
    updateCatalog();
}

// #5: кнопки категорий
function renderCategoryButtons() {
    categoryButtonsElement.innerHTML = "";

    if (selectedCategory !== "all" && catalog.categories.indexOf(selectedCategory) === -1) {
        selectedCategory = "all";
    }

    let allButton = document.createElement("button");
    allButton.type = "button";
    allButton.className = "category-btn";
    allButton.setAttribute("data-category", "all");
    allButton.textContent = "Все товары";

    if (selectedCategory === "all") {
        allButton.classList.add("active");
    }

    allButton.addEventListener("click", function () {
        selectCategory("all", this);
    });
    categoryButtonsElement.appendChild(allButton);

    for (let i = 0; i < catalog.categories.length; i++) {
        let category = catalog.categories[i];
        let button = document.createElement("button");
        button.type = "button";
        button.className = "category-btn";
        button.setAttribute("data-category", category);
        button.textContent = category;

        if (selectedCategory === category) {
            button.classList.add("active");
        }

        button.addEventListener("click", (function (name) {
            return function () {
                selectCategory(name, this);
            };
        })(category));
        categoryButtonsElement.appendChild(button);
    }
}

// #1–3, доработано в #5: отрисовка списка товаров
function showProducts(list) {
    catalogElement.innerHTML = "";

    if (catalogLoadError) {
        catalogElement.textContent = "Каталог недоступен: сохранённые данные повреждены.";
        counterElement.textContent = "Всего товаров: 0";
        return;
    }

    if (list.length === 0) {
        catalogElement.textContent = "Товары не найдены";
    } else {
        for (let i = 0; i < list.length; i++) {
            let product = list[i];
            let card = document.createElement("article");
            card.className = "product-card";
            card.setAttribute("data-id", product.id);

            let thumb = document.createElement("div");
            thumb.className = "product-thumb";
            thumb.textContent = productEmoji(product);

            let badge = document.createElement("span");
            badge.className = "thumb-badge";
            badge.textContent = "ID " + product.id;
            thumb.appendChild(badge);
            card.appendChild(thumb);

            let body = document.createElement("div");
            body.className = "product-body";

            let name = document.createElement("h3");
            name.className = "product-name";
            name.textContent = product.name;
            body.appendChild(name);

            let category = document.createElement("span");
            category.className = "product-category";
            category.textContent = product.category;
            body.appendChild(category);

            let price = document.createElement("div");
            price.className = "product-price";
            let current = document.createElement("strong");
            current.textContent = formatPrice(product.price);
            price.appendChild(current);
            body.appendChild(price);

            let meta = document.createElement("div");
            meta.className = "product-meta";
            let sold = countSoldUnits(product.id);
            meta.textContent = sold < 0 ? "Продажи: нет данных" : "Продано: " + sold + " шт.";
            body.appendChild(meta);

            let button = document.createElement("button");
            button.type = "button";
            button.className = "product-add";
            button.textContent = "В корзину";
            button.addEventListener("click", function () {
                addProductToCart(product.id, filterMessageElement);
            });
            body.appendChild(button);

            card.appendChild(body);
            card.addEventListener("click", function (event) {
                if (event.target.closest("button") !== null) {
                    return;
                }

                detailsInput.value = product.id;
                showDetails(product.id);
                detailsElement.scrollIntoView({ block: "center" });
            });

            catalogElement.appendChild(card);
        }
    }

    counterElement.textContent = "Всего товаров: " + list.length;
}

// #1–3, доработано в #5: фильтрация каталога
function filterProducts() {
    let result = [];

    for (let i = 0; i < products.length; i++) {
        let product = products[i];

        if (product.isArchived === true) {
            continue;
        }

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

// #1–3, доработано в #5: сортировка каталога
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

// #1–3: обновление каталога и счётчика
function updateCatalog() {
    let list = filterProducts();

    if (sortDirection !== "none") {
        list = sortProducts(list, sortDirection);
    }

    showProducts(list);
}

// #1–3, доработано в #5: сброс выбранного товара
function clearSelectedProduct() {
    selectedProductId = null;
    detailsInput.value = "";
    detailsElement.className = "details";
    detailsElement.textContent = "Товар не выбран";
    setMessage(detailsMessageElement, "", true);
}

// #1–3, доработано в #5: показ карточки товара по ID
function showDetails(id) {
    let product = findProductById(id);

    if (product === null) {
        clearSelectedProduct();
        setMessage(detailsMessageElement, "Товар с ID " + id + " не найден.", true);
        return;
    }

    selectedProductId = product.id;
    detailsInput.value = product.id;
    detailsElement.className = "details product-details";
    detailsElement.innerHTML = "";

    let thumb = document.createElement("div");
    thumb.className = "details-thumb";
    thumb.textContent = productEmoji(product);
    detailsElement.appendChild(thumb);

    let info = document.createElement("div");
    info.className = "details-info";

    let title = document.createElement("h3");
    title.textContent = product.name;
    info.appendChild(title);

    let rows = [
        "ID: " + product.id,
        "Категория: " + product.category,
        "Цена: " + formatPrice(product.price),
        product.isArchived ? "Состояние: архив (снят с продажи)" : "Состояние: активен"
    ];

    for (let i = 0; i < rows.length; i++) {
        let row = document.createElement("p");
        row.className = "details-row";
        row.textContent = rows[i];
        info.appendChild(row);
    }

    detailsElement.appendChild(info);
    setMessage(detailsMessageElement, "", true);
}

// #1–3: применение фильтров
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

// #1–3, доработано в #5: сброс фильтров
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

    renderCategoryButtons();

// #1–3: обработчики каталога, корзины и Checkout
    let sortButtons = document.querySelectorAll(".sort-btn");

    for (let i = 0; i < sortButtons.length; i++) {
        sortButtons[i].classList.remove("active");
    }

    clearSelectedProduct();
    setMessage(filterMessageElement, "Фильтры сброшены.", false);
    updateCatalog();
}

// #1–3: поиск позиции корзины
function findCartIndex(productId) {
    for (let i = 0; i < cart.length; i++) {
        if (cart[i].productId === productId) {
            return i;
        }
    }

    return -1;
}

// #6: проверка возможности менять корзину
function requireCartWritable(messageElement) {
    if (cartLoadError) {
        setMessage(messageElement, "Сохранённая корзина (os_cart) повреждена или недоступна. Действие отклонено, данные не перезаписаны.", true);
        return false;
    }

    return true;
}

// #5, доработано в #6: добавление товара в корзину
function addProductToCart(productId, messageElement) {
    if (!requireCartWritable(messageElement)) {
        return;
    }

    let product = findProductById(productId);

    if (product === null) {
        setMessage(messageElement, "Товар с ID " + productId + " не найден. Корзина не изменена.", true);
        return;
    }

    if (product.isArchived) {
        setMessage(messageElement, "Товар «" + product.name + "» снят с продажи и недоступен для покупки.", true);
        return;
    }

    let index = findCartIndex(productId);

    if (index === -1) {
        cart.push({ productId: productId, quantity: 1 });
    } else {
        cart[index].quantity = cart[index].quantity + 1;
    }

    updateCart();
    setMessage(messageElement, "Товар «" + product.name + "» добавлен в корзину.", false);
}

// #1–3, доработано в #5: добавление товара по ID из формы
function addToCart() {
    if (selectedProductId === null) {
        setMessage(detailsMessageElement, "Сначала выберите товар по ID.", true);
        return;
    }

    addProductToCart(selectedProductId, detailsMessageElement);
}

// #5, доработано в #6: проверка недоступных товаров в корзине
function cartHasUnavailable() {
    let data = calculateCart();

    return data.unavailableCount > 0 || data.lines.length !== cart.length;
}

// #6: единый расчёт корзины
function calculateCart() {
    let lines = [];
    let units = 0;
    let total = 0;
    let unavailableCount = 0;

    for (let i = 0; i < cart.length; i++) {
        let item = cart[i];
        let product = findProductById(item.productId);
        let unavailable = product === null || product.isArchived;
        let lineTotal = unavailable ? 0 : product.price * item.quantity;

        lines.push({
            productId: item.productId,
            quantity: item.quantity,
            product: product,
            unavailable: unavailable,
            lineTotal: lineTotal
        });
        units = units + item.quantity;

        if (unavailable) {
            unavailableCount++;
        } else {
            total = total + lineTotal;
        }
    }

    return {
        lines: lines,
        positions: cart.length,
        units: units,
        total: total,
        unavailableCount: unavailableCount
    };
}

// #1–3, доработано в #4, #5, #6: отрисовка корзины
function updateCart() {
    cartListElement.innerHTML = "";

    if (cartLoadError) {
        cartListElement.textContent = "Сохранённая корзина (os_cart) повреждена. Данные не перезаписаны.";
        positionsElement.textContent = "—";
        unitsElement.textContent = "—";
        totalElement.textContent = "—";
        topCartCountElement.textContent = "—";
        setMessage(cartWarningElement, "Корзина недоступна: исправьте или очистите os_cart вручную.", true);
        return;
    }

    let data = calculateCart();

    if (data.lines.length === 0) {
        cartListElement.textContent = "Корзина пуста";
    } else {
        for (let i = 0; i < data.lines.length; i++) {
            let line = data.lines[i];
            let product = line.product;

            let row = document.createElement("div");
            row.className = "cart-item";

            if (line.unavailable) {
                row.classList.add("cart-unavailable");
            }

            let thumb = document.createElement("div");
            thumb.className = "item-thumb";
            thumb.textContent = product === null ? "❔" : productEmoji(product);
            row.appendChild(thumb);

            let info = document.createElement("div");
            info.className = "item-info";

            let name = document.createElement("strong");
            name.className = "item-name";
            name.textContent = product === null ? "Товар не найден (ID " + line.productId + ")" : product.name;
            info.appendChild(name);

            let meta = document.createElement("span");
            meta.className = "item-meta";

            if (product === null) {
                meta.textContent = "ID " + line.productId + " • позиция недоступна";
            } else if (product.isArchived) {
                meta.textContent = "ID " + product.id + " • " + product.category + " • снят с продажи";
            } else {
                meta.textContent = "ID " + product.id + " • " + product.category + " • " + formatPrice(product.price) + " за шт.";
            }

            info.appendChild(meta);
            row.appendChild(info);

            let qty = document.createElement("span");
            qty.className = "item-qty";
            qty.textContent = "× " + line.quantity;
            row.appendChild(qty);

            let totalLine = document.createElement("span");
            totalLine.className = "item-total";
            totalLine.textContent = line.unavailable ? "недоступно" : formatPrice(line.lineTotal);
            row.appendChild(totalLine);

            let remove = document.createElement("button");
            remove.type = "button";
            remove.className = "item-remove";
            remove.textContent = "Удалить";
            remove.addEventListener("click", (function (id) {
                return function () {
                    removeFromCart(id);
                };
            })(line.productId));
            row.appendChild(remove);

            cartListElement.appendChild(row);
        }
    }

    positionsElement.textContent = data.positions;
    unitsElement.textContent = data.units;
    totalElement.textContent = formatPrice(data.total);
    topCartCountElement.textContent = data.units;

    if (data.unavailableCount > 0) {
        setMessage(cartWarningElement,
            "В корзине есть недоступные товары (" + data.unavailableCount + "). Удалите их или восстановите товар в админ-панели — оформление заказа заблокировано.",
            true);
    } else {
        setMessage(cartWarningElement, "", true);
    }

    saveCartState();
}

// #4, доработано в #6: сохранение корзины
function saveCartState() {
    if (cartLoadError) {
        return false;
    }

    return saveJSON(STORAGE_CART, copyCart(cart));
}

// #4, доработано в #5, #6: завершение входа
function completeLogin(userProfile) {
    resetAdminMode();
    profile = copyProfile(userProfile);
    isLoggedIn = true;
    registerForm.reset();
    loginForm.reset();
    ensureBankState();
    updateCart();
    renderAccount();
    renderOrders();
    renderBank();
    showView("account");
}

// #4, доработано в #5, #6: выход из профиля
function leaveUser(message) {
    disableGoogleAutoSelect();
    resetAdminMode();
    profile = null;
    isLoggedIn = false;
    updateCart();
    registerForm.reset();
    loginForm.reset();
    renderAccount();
    renderOrders();
    renderBank();
    showView("account");
    setMessage(accountMessageElement, message, false);
}

// #1–3, доработано в #6: изменение количества товара
function changeQuantity(productId, delta) {
    if (!requireCartWritable(cartMessageElement)) {
        return;
    }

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

// #1–3, доработано в #6: удаление позиции из корзины
function removeFromCart(productId) {
    if (!requireCartWritable(cartMessageElement)) {
        return;
    }

    let index = findCartIndex(productId);

    if (index === -1) {
        setMessage(cartMessageElement, "Позиция с ID " + productId + " не найдена в корзине.", true);
        return;
    }

    cart.splice(index, 1);
    updateCart();
    setMessage(cartMessageElement, "Позиция удалена из корзины.", false);
}

// #1–3, доработано в #6: очистка корзины
function clearCart() {
    if (!requireCartWritable(cartMessageElement)) {
        return;
    }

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

// #1–3: заказы текущего пользователя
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

// #1–3, доработано в #4, #5, #6: отрисовка личного кабинета
function renderAccount() {
    navOrdersButton.disabled = !isLoggedIn;
    navBankButton.disabled = !isLoggedIn || profile === null;

    if (!isLoggedIn || profile === null) {
        topUserElement.textContent = "Гость";
        accountGuestElement.hidden = false;
        accountUserElement.hidden = true;
        ordersCountElement.textContent = "";
        accountEmptyElement.textContent = "";

        if (profileLoadError) {
            savedProfileHintElement.textContent = "Сохранённый профиль (os_profile) повреждён: регистрация и вход заблокированы, данные не перезаписаны.";
        } else if (savedProfile !== null) {
            savedProfileHintElement.textContent = "Сохранённый профиль: " + savedProfile.name + " — " + savedProfile.email + ". Введите этот email для входа.";
        } else {
            savedProfileHintElement.textContent = "Учебный профиль ещё не создан. Зарегистрируйтесь один раз, чтобы открыть банк, историю и Checkout.";
        }

        return;
    }

    topUserElement.textContent = profile.name;
    accountGuestElement.hidden = true;
    accountUserElement.hidden = false;
    accountTitleElement.textContent = "Кабинет: " + profile.name;
    accountEmailElement.textContent = profile.email;
    accountAvatarElement.textContent = profile.name.trim().charAt(0).toUpperCase();

    let userOrders = currentUserOrders();
    ordersCountElement.textContent = "Оформленных заказов: " + userOrders.length;
    accountEmptyElement.textContent = userOrders.length === 0 ? "У вас пока нет заказов" : "";
}

// #1–3, доработано в #4, #6: регистрация профиля
function handleRegister(event) {
    event.preventDefault();
    setMessage(registerMessageElement, "", true);

    let name = registerNameInput.value.trim();
    let email = registerEmailInput.value.trim().toLowerCase();

    if (name.length < 2) {
        setMessage(registerMessageElement, "Имя должно содержать не менее 2 символов.", true);
        return;
    }

    if (email === "" || !registerEmailInput.checkValidity()) {
        setMessage(registerMessageElement, "Введите корректный email.", true);
        return;
    }

    if (profileLoadError) {
        setMessage(registerMessageElement, "Сохранённый профиль (os_profile) повреждён. Регистрация недоступна, данные не перезаписаны.", true);
        return;
    }

    if (savedProfile !== null) {
        loginEmailInput.value = savedProfile.email;

        if (savedProfile.email === email) {
            setMessage(registerMessageElement,
                "Профиль с email " + email + " уже существует. Войдите под ним.",
                true);
        } else {
            setMessage(registerMessageElement,
                "В этом браузере уже сохранён один учебный профиль (" + savedProfile.email + "). Новый профиль не создан.",
                true);
        }

        return;
    }

    let newProfile = { name: name, email: email };

    if (!saveJSON(STORAGE_PROFILE, newProfile)) {
        setMessage(registerMessageElement, "Не удалось сохранить профиль. Попробуйте ещё раз.", true);
        return;
    }

    savedProfile = copyProfile(newProfile);
    completeLogin(newProfile);
    setMessage(accountMessageElement,
        "Профиль создан и сохранён в os_profile. Вы вошли как " + newProfile.name + " (" + newProfile.email + ").",
        false);
}

// #1–3, доработано в #4, #6: вход по email
function handleLogin(event) {
    event.preventDefault();
    setMessage(loginMessageElement, "", true);

    let email = loginEmailInput.value.trim().toLowerCase();

    if (email === "") {
        setMessage(loginMessageElement, "Введите email.", true);
        return;
    }

    if (profileLoadError) {
        setMessage(loginMessageElement, "Сохранённый профиль (os_profile) повреждён. Вход недоступен, данные не перезаписаны.", true);
        return;
    }

    if (savedProfile === null) {
        setMessage(loginMessageElement, "Профиль не найден. Сначала зарегистрируйтесь.", true);
        return;
    }

    if (email !== savedProfile.email) {
        setMessage(loginMessageElement,
            "Профиль с email " + email + " не найден. Сохранённый профиль: " + savedProfile.email + ".",
            true);
        return;
    }

    completeLogin(savedProfile);
    setMessage(accountMessageElement, "Вы вошли как " + savedProfile.name + " (" + savedProfile.email + ").", false);
}

// #1–3, доработано в #4: выход из профиля
function handleLogout() {
    leaveUser("Вы вышли из учебного профиля. Каталог и корзина доступны без входа.");
}

// #1–3, доработано в #5, #6: превью Checkout
function renderCheckoutPreview() {
    checkoutPreview.innerHTML = "";
    let data = calculateCart();

    for (let i = 0; i < data.lines.length; i++) {
        let lineData = data.lines[i];
        let product = lineData.product;
        let text;

        if (product === null) {
            text = "ID " + lineData.productId + " — товар не найден (" + lineData.quantity + " шт.)";
        } else if (product.isArchived) {
            text = product.name + " × " + lineData.quantity + " — снят с продажи";
        } else {
            text = product.name + " × " + lineData.quantity + " = " + formatPrice(lineData.lineTotal);
        }

        let line = document.createElement("p");
        line.className = lineData.unavailable ? "checkout-line checkout-line-bad" : "checkout-line";
        line.textContent = text;
        checkoutPreview.appendChild(line);
    }

    let summary = document.createElement("p");
    summary.className = "checkout-total";
    summary.textContent = "Предварительный итог: " + formatPrice(data.total);
    checkoutPreview.appendChild(summary);
}

// #1–3, доработано в #5, #6: открытие Checkout
function openCheckout() {
    setMessage(cartMessageElement, "", true);
    setMessage(checkoutMessageElement, "", true);
    checkoutSuccessElement.hidden = true;

    if (!requireCartWritable(cartMessageElement)) {
        checkoutPanel.hidden = true;
        return;
    }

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

    if (cartHasUnavailable()) {
        checkoutPanel.hidden = true;
        setMessage(cartMessageElement,
            "В корзине есть недоступные товары. Удалите их или восстановите товар в админ-панели — новый заказ не создан.",
            true);
        return;
    }

    if (ordersLoadError) {
        checkoutPanel.hidden = true;
        setMessage(cartMessageElement,
            "История заказов (os_orders) повреждена или не прочитана. Оформление заказа недоступно, сохранённые данные не перезаписаны.",
            true);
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

// #1–3, доработано в #5, #6: сборка позиций заказа
function buildCheckoutItems() {
    let data = calculateCart();

    if (data.unavailableCount > 0 || data.lines.length !== cart.length) {
        return null;
    }

    let items = [];

    for (let i = 0; i < data.lines.length; i++) {
        let line = data.lines[i];
        let product = line.product;

        if (product === null ||
            !Number.isInteger(line.quantity) ||
            line.quantity <= 0 ||
            !Number.isSafeInteger(product.price) ||
            product.price <= 0) {
            return null;
        }

        items.push({
            productId: product.id,
            name: product.name,
            price: product.price,
            quantity: line.quantity
        });
    }

    return { items: items, total: data.total };
}

// #1–3, доработано в #5: создание заказа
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

    if (ordersLoadError) {
        let message = "История заказов (os_orders) повреждена или не прочитана. Новый заказ не создан, сохранённые данные не перезаписаны.";
        setMessage(checkoutMessageElement, message, true);
        setMessage(cartMessageElement, message, true);
        return;
    }

    let recipientName = checkoutNameInput.value.trim();
    let address = checkoutAddressInput.value.trim();
    let paymentInput = document.querySelector('input[name="payment"]:checked');
    let checkoutData = buildCheckoutItems();

    if (checkoutData === null) {
        setMessage(checkoutMessageElement,
            "В корзине есть недоступные или некорректные позиции. Удалите их или восстановите товар — заказ не создан.",
            true);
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

    if (isAdmin) {
        renderAdminOrders();
        renderAnalytics();
    }

    checkoutSuccessElement.textContent =
        "Заказ №" + order.id + " • " + formatPrice(order.total) + " • " + order.status + "\n" +
        "Учебный заказ создан. Оплата не выполнялась.";
    checkoutSuccessElement.hidden = false;
    checkoutSuccessElement.scrollIntoView({ block: "center" });
}

// #1–3: возврат к корзине
function backToCart() {
    checkoutPanel.hidden = true;
    setMessage(checkoutMessageElement, "", true);
    setMessage(cartMessageElement, "", true);
}

// #1–3: форматирование даты заказа
function formatOrderDate(value) {
    let date = new Date(value);

    if (isNaN(date.getTime())) {
        return String(value);
    }

    return date.toLocaleString("ru-RU");
}

// #5: стадия заказа из os_order_admin
function orderFulfillmentStatus(orderId) {
    for (let i = 0; i < orderAdmin.length; i++) {
        if (orderAdmin[i].orderId === orderId) {
            return orderAdmin[i].fulfillmentStatus;
        }
    }

    return FULFILLMENT_NEW;
}

// #5: копия стадий заказов
function copyOrderAdmin() {
    let result = [];

    for (let i = 0; i < orderAdmin.length; i++) {
        result.push({
            orderId: orderAdmin[i].orderId,
            fulfillmentStatus: orderAdmin[i].fulfillmentStatus
        });
    }

    return result;
}

// #5: бейдж стадии заказа
function createStageBadge(stage) {
    let badge = document.createElement("span");
    badge.className = "stage-badge stage-" + (stage === null ? "unknown" : stage.toLowerCase());
    badge.textContent = stage === null ? "Н/Д" : stage;
    return badge;
}

// #1–3, доработано в #4, #5, #6: отрисовка истории заказов
function renderOrders() {
    ordersListElement.innerHTML = "";

    if (!isLoggedIn || profile === null) {
        ordersMessageElement.textContent = "История доступна только после учебного входа.";
        return;
    }

    if (ordersLoadError) {
        ordersMessageElement.textContent = "Не удалось прочитать заказы (os_orders). История недоступна, данные не перезаписаны.";
        return;
    }

    let userOrders = currentUserOrders();

    if (userOrders.length === 0) {
        ordersMessageElement.textContent = "У вас пока нет заказов.";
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

        let paid = bankLoadError ? null : isOrderPaid(order);

        let payment = document.createElement("p");
        payment.textContent = "Оплата: " + order.paymentMethod +
            " • Сумма: " + formatPrice(order.total) + " • Статус: ";

        let status = document.createElement("span");

        if (paid === null) {
            status.className = "order-unpaid";
            status.textContent = "Н/Д";
        } else {
            status.className = paid ? "order-paid" : "order-unpaid";
            status.textContent = paid ? "DEMO_PAID" : "DEMO_CREATED";
        }

        payment.appendChild(status);
        card.appendChild(payment);

        let stageLine = document.createElement("p");
        stageLine.className = "order-stage";
        stageLine.textContent = "Стадия обработки: ";
        stageLine.appendChild(createStageBadge(orderAdminLoadError ? null : orderFulfillmentStatus(order.id)));
        card.appendChild(stageLine);

        if (paid === true) {
            let paymentTransaction = findPaymentTransaction(order);
            let info = document.createElement("p");
            info.className = "hint";
            info.textContent = "Банковская операция №" + paymentTransaction.id +
                " • проценты: " + formatPrice(paymentTransaction.interest);
            card.appendChild(info);
        }

        if (paid !== null) {
            let payButton = document.createElement("button");
            payButton.type = "button";
            payButton.className = "pay-order-btn";
            // #6: кнопка «Оплатить повторно» для проверки запрета повторной оплаты
            payButton.textContent = paid ? "Оплатить повторно" : "Оплатить";
            payButton.addEventListener("click", function () {
                payOrder(order, ordersMessageElement);
            });
            card.appendChild(payButton);
        }

        ordersListElement.appendChild(card);
    }
}

// #5: сброс режима администратора
function resetAdminMode() {
    isAdmin = false;
    adminNavElement.hidden = true;
    adminBarElement.hidden = true;
    setMessage(adminModeMessageElement, "", true);
    resetProductForm();
}

// #5: проверка прав администратора
function requireAdmin(messageElement) {
    if (!isLoggedIn || profile === null) {
        setMessage(messageElement, "Действие доступно только после учебного входа.", true);
        return false;
    }

    if (!isAdmin) {
        setMessage(messageElement, "Действие доступно только в режиме администратора.", true);
        return false;
    }

    return true;
}

// #5: включение режима администратора
function enableAdminMode() {
    if (!isLoggedIn || profile === null) {
        setMessage(accountMessageElement, "Режим администратора доступен только после учебного входа.", true);
        return;
    }

    isAdmin = true;
    adminNavElement.hidden = false;
    adminBarElement.hidden = false;
    setMessage(adminModeMessageElement, "Выберите раздел: товары, категории, заказы или аналитика.", false);
    resetProductForm();
    renderProductsTable();
    renderCategories();
    renderAdminOrders();
    renderAnalytics();
    showView("admin-products");
}

// #5: выход из режима администратора
function exitAdminMode() {
    resetAdminMode();
    showView("account");
    setMessage(accountMessageElement, "Режим администратора выключен. Для возврата включите его снова.", false);
}

// #5: сохранение каталога
function saveCatalog(next) {
    if (!isValidCatalog(next)) {
        setMessage(productsMessageElement, "Не удалось сохранить каталог: нарушена целостность данных.", true);
        return false;
    }

    if (!saveJSON(STORAGE_CATALOG, next)) {
        setMessage(productsMessageElement, "Не удалось сохранить каталог в localStorage. Данные не изменены.", true);
        return false;
    }

    catalog = normalizeCatalog(next);
    products = catalog.products;
    renderCategoryButtons();
    renderProductCategoryOptions();
    updateCatalog();
    renderProductsTable();
    renderCategories();
    updateCart();
    renderAnalytics();
    return true;
}

// #5: таблица товаров в админ-панели
function renderProductsTable() {
    productsTbodyElement.innerHTML = "";

    if (catalogLoadError) {
        productsCountElement.textContent = "";
        setMessage(productsMessageElement,
            "Каталог (os_catalog) повреждён или недоступен. Изменения заблокированы, данные не перезаписаны.",
            true);
        return;
    }

    let list = copyProducts(catalog.products);
    list.sort(function (a, b) {
        return a.id - b.id;
    });

    let activeCount = 0;
    let archivedCount = 0;

    for (let i = 0; i < list.length; i++) {
        if (list[i].isArchived) {
            archivedCount++;
        } else {
            activeCount++;
        }
    }

    productsCountElement.textContent = "Всего: " + list.length +
        " • активных: " + activeCount + " • архивных: " + archivedCount;

    for (let i = 0; i < list.length; i++) {
        let product = list[i];
        let row = document.createElement("tr");

        let idCell = document.createElement("td");
        idCell.textContent = product.id;
        row.appendChild(idCell);

        let nameCell = document.createElement("td");
        nameCell.className = "cell-name";
        nameCell.textContent = product.name;
        row.appendChild(nameCell);

        let categoryCell = document.createElement("td");
        categoryCell.textContent = product.category;
        row.appendChild(categoryCell);

        let priceCell = document.createElement("td");
        priceCell.className = "cell-price";
        priceCell.textContent = formatPrice(product.price);
        row.appendChild(priceCell);

        let stateCell = document.createElement("td");
        let stateBadge = document.createElement("span");
        stateBadge.className = product.isArchived ? "state-badge state-archived" : "state-badge state-active";
        stateBadge.textContent = product.isArchived ? "В архиве" : "Активен";
        stateCell.appendChild(stateBadge);
        row.appendChild(stateCell);

        let actionsCell = document.createElement("td");
        let actions = document.createElement("div");
        actions.className = "row-actions";

        let editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "small-btn";
        editButton.textContent = "Изменить";
        editButton.addEventListener("click", (function (id) {
            return function () {
                startProductEdit(id);
            };
        })(product.id));
        actions.appendChild(editButton);

        let archiveButton = document.createElement("button");
        archiveButton.type = "button";
        archiveButton.className = "small-btn secondary";
        archiveButton.textContent = product.isArchived ? "Восстановить" : "В архив";
        archiveButton.addEventListener("click", (function (id) {
            return function () {
                toggleProductArchive(id);
            };
        })(product.id));
        actions.appendChild(archiveButton);

        let deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "small-btn danger";
        deleteButton.textContent = "Удалить";
        deleteButton.addEventListener("click", (function (id) {
            return function () {
                deleteProduct(id);
            };
        })(product.id));
        actions.appendChild(deleteButton);

        actionsCell.appendChild(actions);
        row.appendChild(actionsCell);
        productsTbodyElement.appendChild(row);
    }
}

// #5: список категорий в форме товара
function renderProductCategoryOptions() {
    let current = productCategorySelect.value;
    productCategorySelect.innerHTML = "";

    for (let i = 0; i < catalog.categories.length; i++) {
        let option = document.createElement("option");
        option.value = catalog.categories[i];
        option.textContent = catalog.categories[i];
        productCategorySelect.appendChild(option);
    }

    if (current !== "" && catalog.categories.indexOf(current) !== -1) {
        productCategorySelect.value = current;
    } else if (catalog.categories.length > 0) {
        productCategorySelect.value = catalog.categories[0];
    }
}

// #5: сброс формы товара
function resetProductForm() {
    productForm.reset();
    productLookupIdInput.value = "";
    productEditIdInput.value = "";
    productFormTitleElement.textContent = "Новый товар";
    productSaveButton.textContent = "Добавить товар";
    productCancelButton.hidden = true;
    renderProductCategoryOptions();
    setMessage(productMessageElement, "", true);
}

// #5: загрузка товара в форму редактирования
function startProductEdit(id) {
    if (catalogLoadError) {
        setMessage(productsMessageElement, "Каталог повреждён: редактирование недоступно.", true);
        setMessage(productMessageElement, "Каталог повреждён: редактирование недоступно.", true);
        return;
    }

    let product = findProductById(id);

    if (product === null) {
        setMessage(productsMessageElement,
            "Товар с ID " + id + " не найден. Изменение невозможно, данные не изменены.",
            true);
        setMessage(productMessageElement,
            "Товар с ID " + id + " не найден. Данные не изменены.",
            true);
        return;
    }

    setMessage(productsMessageElement, "", true);
    productLookupIdInput.value = product.id;
    productEditIdInput.value = product.id;
    productNameInput.value = product.name;
    renderProductCategoryOptions();
    productCategorySelect.value = product.category;
    productPriceInput.value = product.price;
    productFormTitleElement.textContent = "Изменение товара ID " + product.id;
    productSaveButton.textContent = "Сохранить изменения";
    productCancelButton.hidden = false;
    setMessage(productMessageElement, "", true);
    productForm.scrollIntoView({ block: "start" });
}

// #5: добавление или изменение товара
function handleProductSubmit(event) {
    event.preventDefault();

    if (!requireAdmin(productMessageElement)) {
        return;
    }

    if (catalogLoadError) {
        setMessage(productMessageElement, "Каталог повреждён: изменения недоступны.", true);
        return;
    }

    let name = productNameInput.value.trim();
    let category = productCategorySelect.value;
    let priceText = productPriceInput.value.trim();
    let price = Number(priceText);

    if (name.length < 2) {
        setMessage(productMessageElement, "Название должно содержать не менее 2 символов.", true);
        return;
    }

    if (catalog.categories.indexOf(category) === -1) {
        setMessage(productMessageElement, "Выберите существующую категорию из списка.", true);
        return;
    }

    if (priceText === "" || !/^\d+$/.test(priceText) || !Number.isSafeInteger(price) || price <= 0) {
        setMessage(productMessageElement, "Цена должна быть целым положительным числом рублей (например, 1200).", true);
        return;
    }

    let editText = productEditIdInput.value.trim();
    let editId = null;

    if (editText !== "") {
        editId = readPositiveId(editText);

        if (editId === null) {
            setMessage(productMessageElement, "Некорректный ID редактируемого товара.", true);
            return;
        }
    }

    let nextProducts = copyProducts(catalog.products);

    if (editId === null) {
        let newId = catalog.nextProductId;
        nextProducts.push({ id: newId, name: name, category: category, price: price, isArchived: false });
        let next = {
            products: nextProducts,
            categories: catalog.categories.slice(),
            nextProductId: newId + 1
        };

        if (!saveCatalog(next)) {
            setMessage(productMessageElement, "Не удалось сохранить каталог. Товар не добавлен.", true);
            return;
        }

        resetProductForm();
        setMessage(productMessageElement, "Товар «" + name + "» добавлен с ID " + newId + ".", false);
        return;
    }

    let index = -1;

    for (let i = 0; i < nextProducts.length; i++) {
        if (nextProducts[i].id === editId) {
            index = i;
            break;
        }
    }

    if (index === -1) {
        setMessage(productMessageElement, "Товар с ID " + editId + " не найден. Изменения не сохранены.", true);
        return;
    }

    let oldPrice = nextProducts[index].price;
    let inCart = findCartIndex(editId) !== -1;
    nextProducts[index].name = name;
    nextProducts[index].category = category;
    nextProducts[index].price = price;

    let next = {
        products: nextProducts,
        categories: catalog.categories.slice(),
        nextProductId: catalog.nextProductId
    };

    if (!saveCatalog(next)) {
        setMessage(productMessageElement, "Не удалось сохранить каталог. Изменения не применены.", true);
        return;
    }

    resetProductForm();
    let message = "Товар ID " + editId + " сохранён.";

    if (oldPrice !== price) {
        message += " Цена изменена: " + formatPrice(oldPrice) + " → " + formatPrice(price) + ".";

        if (inCart) {
            message += " Сумма в корзине пересчитана по новой цене.";
        }
    }

    setMessage(productMessageElement, message, false);
}

// #5: перевод товара в архив и обратно
function toggleProductArchive(id) {
    if (!requireAdmin(productsMessageElement)) {
        return;
    }

    if (catalogLoadError) {
        setMessage(productsMessageElement, "Каталог повреждён: изменения недоступны.", true);
        return;
    }

    let nextProducts = copyProducts(catalog.products);
    let index = -1;

    for (let i = 0; i < nextProducts.length; i++) {
        if (nextProducts[i].id === id) {
            index = i;
            break;
        }
    }

    if (index === -1) {
        setMessage(productsMessageElement, "Товар с ID " + id + " не найден.", true);
        return;
    }

    let wasArchived = nextProducts[index].isArchived;
    nextProducts[index].isArchived = !wasArchived;

    let next = {
        products: nextProducts,
        categories: catalog.categories.slice(),
        nextProductId: catalog.nextProductId
    };

    if (!saveCatalog(next)) {
        setMessage(productsMessageElement, "Не удалось сохранить каталог. Состояние товара не изменено.", true);
        return;
    }

    if (selectedProductId === id) {
        showDetails(id);
    }

    if (productEditIdInput.value.trim() === String(id)) {
        resetProductForm();
    }

    let message = wasArchived
        ? "Товар ID " + id + " «" + nextProducts[index].name + "» восстановлен."
        : "Товар ID " + id + " «" + nextProducts[index].name + "» переведён в архив.";

    if (!wasArchived && findCartIndex(id) !== -1) {
        message += " Позиция в корзине помечена как недоступная.";
    }

    setMessage(productsMessageElement, message, false);
}

// #5: проверка товара в заказах
function productUsedInOrders(productId) {
    for (let i = 0; i < orders.length; i++) {
        let order = orders[i];

        if (!Array.isArray(order.items)) {
            continue;
        }

        for (let j = 0; j < order.items.length; j++) {
            if (order.items[j].productId === productId) {
                return true;
            }
        }
    }

    return false;
}

// #5, доработано в #6: проверка товара в корзине
function productUsedInCarts(productId) {
    for (let i = 0; i < cart.length; i++) {
        if (cart[i].productId === productId) {
            return true;
        }
    }

    return false;
}

// #5: удаление товара навсегда
function deleteProduct(id) {
    if (!requireAdmin(productsMessageElement)) {
        return;
    }

    if (catalogLoadError) {
        setMessage(productsMessageElement, "Каталог повреждён: изменения недоступны.", true);
        return;
    }

    let product = findProductById(id);

    if (product === null) {
        setMessage(productsMessageElement, "Товар с ID " + id + " не найден.", true);
        return;
    }

    if (ordersLoadError) {
        setMessage(productsMessageElement,
            "Нельзя удалить товар ID " + id + ": история заказов (os_orders) не прочитана. Данные не изменены.",
            true);
        return;
    }

    if (productUsedInOrders(id)) {
        setMessage(productsMessageElement,
            "Нельзя удалить товар ID " + id + ": он входит в заказы. Используйте архивирование.",
            true);
        return;
    }

    if (productUsedInCarts(id)) {
        setMessage(productsMessageElement,
            "Нельзя удалить товар ID " + id + ": он есть в корзине. Сначала удалите позицию из корзины.",
            true);
        return;
    }

    if (!window.confirm("Удалить товар ID " + id + " «" + product.name + "» навсегда? Этот ID больше не будет использоваться.")) {
        setMessage(productsMessageElement, "Удаление товара ID " + id + " отменено.", false);
        return;
    }

    let nextProducts = [];

    for (let i = 0; i < catalog.products.length; i++) {
        if (catalog.products[i].id !== id) {
            nextProducts.push({
                id: catalog.products[i].id,
                name: catalog.products[i].name,
                category: catalog.products[i].category,
                price: catalog.products[i].price,
                isArchived: catalog.products[i].isArchived
            });
        }
    }

    let next = {
        products: nextProducts,
        categories: catalog.categories.slice(),
        nextProductId: catalog.nextProductId
    };

    if (!saveCatalog(next)) {
        setMessage(productsMessageElement, "Не удалось сохранить каталог. Товар не удалён.", true);
        return;
    }

    if (productEditIdInput.value.trim() === String(id)) {
        resetProductForm();
    }

    if (selectedProductId === id) {
        clearSelectedProduct();
    }

    setMessage(productsMessageElement, "Товар ID " + id + " «" + product.name + "» удалён навсегда.", false);
}

// #5: проверка дубля категории
function categoryExists(name) {
    let key = name.trim().toLowerCase();

    for (let i = 0; i < catalog.categories.length; i++) {
        if (catalog.categories[i].trim().toLowerCase() === key) {
            return true;
        }
    }

    return false;
}

// #5: число товаров в категории с архивными
function countProductsInCategory(name) {
    let count = 0;

    for (let i = 0; i < catalog.products.length; i++) {
        if (catalog.products[i].category === name) {
            count++;
        }
    }

    return count;
}

// #5: список категорий в админ-панели
function renderCategories() {
    categoriesListElement.innerHTML = "";

    if (catalogLoadError) {
        setMessage(categoriesMessageElement, "Каталог (os_catalog) повреждён. Управление категориями недоступно.", true);
        return;
    }

    if (catalog.categories.length === 0) {
        let empty = document.createElement("p");
        empty.className = "hint";
        empty.textContent = "Категорий пока нет";
        categoriesListElement.appendChild(empty);
        return;
    }

    for (let i = 0; i < catalog.categories.length; i++) {
        let category = catalog.categories[i];
        let row = document.createElement("div");
        row.className = "category-row";

        let input = document.createElement("input");
        input.type = "text";
        input.className = "category-name-input";
        input.value = category;
        row.appendChild(input);

        let count = document.createElement("span");
        count.className = "category-count";
        count.textContent = "Товаров: " + countProductsInCategory(category);
        row.appendChild(count);

        let saveButton = document.createElement("button");
        saveButton.type = "button";
        saveButton.className = "small-btn";
        saveButton.textContent = "Переименовать";
        saveButton.addEventListener("click", (function (oldName, inputElement) {
            return function () {
                renameCategory(oldName, inputElement.value);
            };
        })(category, input));
        row.appendChild(saveButton);

        let deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "small-btn danger";
        deleteButton.textContent = "Удалить";
        deleteButton.addEventListener("click", (function (name) {
            return function () {
                deleteCategory(name);
            };
        })(category));
        row.appendChild(deleteButton);

        categoriesListElement.appendChild(row);
    }
}

// #5: добавление категории
function handleCategorySubmit(event) {
    event.preventDefault();

    if (!requireAdmin(categoriesMessageElement)) {
        return;
    }

    if (catalogLoadError) {
        setMessage(categoriesMessageElement, "Каталог повреждён: изменения недоступны.", true);
        return;
    }

    let name = newCategoryNameInput.value.trim();

    if (name.length < 2) {
        setMessage(categoriesMessageElement, "Название категории должно содержать не менее 2 символов.", true);
        return;
    }

    if (categoryExists(name)) {
        setMessage(categoriesMessageElement, "Категория «" + name + "» уже существует.", true);
        return;
    }

    let next = {
        products: copyProducts(catalog.products),
        categories: catalog.categories.slice(),
        nextProductId: catalog.nextProductId
    };
    next.categories.push(name);

    if (!saveCatalog(next)) {
        setMessage(categoriesMessageElement, "Не удалось сохранить категорию. Данные не изменены.", true);
        return;
    }

    newCategoryNameInput.value = "";
    setMessage(categoriesMessageElement, "Категория «" + name + "» добавлена.", false);
}

// #5: переименование категории у всех товаров
function renameCategory(oldName, rawValue) {
    if (!requireAdmin(categoriesMessageElement)) {
        return;
    }

    if (catalogLoadError) {
        setMessage(categoriesMessageElement, "Каталог повреждён: изменения недоступны.", true);
        return;
    }

    if (catalog.categories.indexOf(oldName) === -1) {
        setMessage(categoriesMessageElement, "Категория «" + oldName + "» не найдена.", true);
        return;
    }

    let newName = rawValue.trim();

    if (newName.length < 2) {
        setMessage(categoriesMessageElement, "Название категории должно содержать не менее 2 символов.", true);
        return;
    }

    if (newName === oldName) {
        setMessage(categoriesMessageElement, "Название категории не изменилось.", false);
        return;
    }

    if (categoryExists(newName)) {
        setMessage(categoriesMessageElement, "Категория «" + newName + "» уже существует.", true);
        return;
    }

    let nextCategories = catalog.categories.slice();
    nextCategories[nextCategories.indexOf(oldName)] = newName;

    let nextProducts = copyProducts(catalog.products);
    let changed = 0;

    for (let i = 0; i < nextProducts.length; i++) {
        if (nextProducts[i].category === oldName) {
            nextProducts[i].category = newName;
            changed++;
        }
    }

    let previousSelected = selectedCategory;

    if (selectedCategory === oldName) {
        selectedCategory = newName;
    }

    let next = {
        products: nextProducts,
        categories: nextCategories,
        nextProductId: catalog.nextProductId
    };

    if (!saveCatalog(next)) {
        selectedCategory = previousSelected;
        setMessage(categoriesMessageElement, "Не удалось сохранить категорию. Данные не изменены.", true);
        return;
    }

    setMessage(categoriesMessageElement,
        "Категория «" + oldName + "» переименована в «" + newName + "». Обновлено товаров: " + changed + ".",
        false);
}

// #5: удаление пустой категории
function deleteCategory(name) {
    if (!requireAdmin(categoriesMessageElement)) {
        return;
    }

    if (catalogLoadError) {
        setMessage(categoriesMessageElement, "Каталог повреждён: изменения недоступны.", true);
        return;
    }

    if (catalog.categories.indexOf(name) === -1) {
        setMessage(categoriesMessageElement, "Категория «" + name + "» не найдена.", true);
        return;
    }

    let count = countProductsInCategory(name);

    if (count > 0) {
        setMessage(categoriesMessageElement,
            "Нельзя удалить категорию «" + name + "»: в ней " + count + " товар(ов), включая архивные.",
            true);
        return;
    }

    let nextCategories = [];

    for (let i = 0; i < catalog.categories.length; i++) {
        if (catalog.categories[i] !== name) {
            nextCategories.push(catalog.categories[i]);
        }
    }

    let previousSelected = selectedCategory;

    if (selectedCategory === name) {
        selectedCategory = "all";
    }

    let next = {
        products: copyProducts(catalog.products),
        categories: nextCategories,
        nextProductId: catalog.nextProductId
    };

    if (!saveCatalog(next)) {
        selectedCategory = previousSelected;
        setMessage(categoriesMessageElement, "Не удалось сохранить изменения. Категория не удалена.", true);
        return;
    }

    setMessage(categoriesMessageElement, "Категория «" + name + "» удалена.", false);
}

// #5, доработано в #6: заказы и стадии в админ-панели
function renderAdminOrders() {
    adminOrdersListElement.innerHTML = "";

    if (!isAdmin) {
        setMessage(adminOrdersMessageElement, "Режим администратора не включён.", true);
        return;
    }

    if (ordersLoadError) {
        setMessage(adminOrdersMessageElement,
            "Не удалось прочитать заказы (os_orders). Таблица недоступна, данные не перезаписаны.",
            true);
        return;
    }

    let paidFilterValue = ordersPaidFilter.value;
    let stageFilterValue = ordersStageFilter.value;
    let sorted = orders.slice();

    sorted.sort(function (a, b) {
        return b.id - a.id;
    });

    let list = [];

    for (let i = 0; i < sorted.length; i++) {
        let order = sorted[i];
        let paid = bankLoadError ? null : isOrderPaid(order);
        let stage = orderAdminLoadError ? null : orderFulfillmentStatus(order.id);

        if (paidFilterValue === "paid" && paid !== true) {
            continue;
        }

        if (paidFilterValue === "unpaid" && paid !== false) {
            continue;
        }

        if (stageFilterValue !== "all" && stage !== stageFilterValue) {
            continue;
        }

        list.push({ order: order, paid: paid, stage: stage });
    }

    let warnings = [];

    if (bankLoadError) {
        warnings.push("банковские данные (os_bank) повреждены — статус оплаты недоступен");
    }

    if (orderAdminLoadError) {
        warnings.push("стадии обработки (os_order_admin) повреждены — смена стадий заблокирована");
    }

    let prefix = warnings.length > 0 ? "Внимание: " + warnings.join("; ") + ". " : "";

    if (list.length === 0) {
        setMessage(adminOrdersMessageElement, prefix + "Заказов не найдено.", warnings.length > 0);
        return;
    }

    setMessage(adminOrdersMessageElement,
        prefix + "Показано заказов: " + list.length + " из " + sorted.length + ".",
        warnings.length > 0);

    for (let i = 0; i < list.length; i++) {
        let order = list[i].order;
        let paid = list[i].paid;
        let stage = list[i].stage;

        let card = document.createElement("div");
        card.className = "admin-order-card";

        let head = document.createElement("div");
        head.className = "admin-order-head";

        let title = document.createElement("h3");
        title.textContent = "Заказ №" + order.id + " — " + formatPrice(order.total);
        head.appendChild(title);

        let paidBadge = document.createElement("span");

        if (paid === null) {
            paidBadge.className = "status-badge status-unknown";
            paidBadge.textContent = "Оплата: Н/Д";
        } else if (paid) {
            paidBadge.className = "status-badge status-paid";
            paidBadge.textContent = "Оплачен · DEMO_PAID";
        } else {
            paidBadge.className = "status-badge status-unpaid";
            paidBadge.textContent = "Не оплачен · DEMO_CREATED";
        }

        head.appendChild(paidBadge);
        card.appendChild(head);

        let meta = document.createElement("p");
        meta.className = "admin-order-meta";
        meta.textContent = "Дата: " + formatOrderDate(order.createdAt) +
            " • Покупатель: " + order.userEmail +
            " • Способ оплаты: " + order.paymentMethod +
            " • Сумма: " + formatPrice(order.total);
        card.appendChild(meta);

        let items = document.createElement("p");
        items.className = "order-items";
        let lines = [];

        for (let j = 0; j < order.items.length; j++) {
            let item = order.items[j];
            lines.push(item.name + " × " + item.quantity + " = " + formatPrice(item.price * item.quantity));
        }

        items.textContent = lines.join("\n");
        card.appendChild(items);

        let stageRow = document.createElement("div");
        stageRow.className = "stage-row";

        let stageLabel = document.createElement("span");
        stageLabel.className = "stage-label";
        stageLabel.textContent = "Стадия обработки: ";
        stageRow.appendChild(stageLabel);

        let badge = createStageBadge(stage);
        stageRow.appendChild(badge);

        let stageSelect = document.createElement("select");
        stageSelect.className = "stage-select";

        for (let j = 0; j < FULFILLMENT_STATUSES.length; j++) {
            let option = document.createElement("option");
            option.value = FULFILLMENT_STATUSES[j];
            option.textContent = FULFILLMENT_STATUSES[j];

            if (FULFILLMENT_STATUSES[j] === (stage === null ? FULFILLMENT_NEW : stage)) {
                option.selected = true;
            }

            stageSelect.appendChild(option);
        }

        stageRow.appendChild(stageSelect);

        let applyButton = document.createElement("button");
        applyButton.type = "button";
        applyButton.className = "small-btn";
        applyButton.textContent = "Применить стадию";
        applyButton.disabled = orderAdminLoadError;
        applyButton.addEventListener("click", (function (orderRef, selectRef) {
            return function () {
                changeOrderStage(orderRef, selectRef.value);
                selectRef.value = orderFulfillmentStatus(orderRef.id);
            };
        })(order, stageSelect));
        stageRow.appendChild(applyButton);

        card.appendChild(stageRow);
        adminOrdersListElement.appendChild(card);
    }
}

// #5: смена стадии обработки заказа
function changeOrderStage(order, newStatus) {
    if (!requireAdmin(adminOrdersMessageElement)) {
        return;
    }

    if (orderAdminLoadError) {
        setMessage(adminOrdersMessageElement,
            "Стадии обработки (os_order_admin) повреждены. Изменения заблокированы.",
            true);
        return;
    }

    if (ordersLoadError) {
        setMessage(adminOrdersMessageElement, "Заказы (os_orders) не прочитаны. Изменения заблокированы.", true);
        return;
    }

    if (FULFILLMENT_STATUSES.indexOf(newStatus) === -1) {
        setMessage(adminOrdersMessageElement, "Неизвестная стадия обработки.", true);
        return;
    }

    if (bankLoadError) {
        setMessage(adminOrdersMessageElement,
            "Нельзя менять стадию: банковские данные повреждены, статус оплаты неизвестен.",
            true);
        return;
    }

    let current = orderFulfillmentStatus(order.id);

    if (newStatus === current) {
        setMessage(adminOrdersMessageElement, "Заказ №" + order.id + " уже в стадии " + current + ".", false);
        return;
    }

    let paid = isOrderPaid(order);

    if (newStatus === FULFILLMENT_PROCESSING && !paid) {
        setMessage(adminOrdersMessageElement,
            "Нельзя перевести заказ №" + order.id + " в PROCESSING: заказ не оплачен.",
            true);
        return;
    }

    let allowed = FULFILLMENT_NEXT[current];

    if (allowed === undefined || allowed.indexOf(newStatus) === -1) {
        setMessage(adminOrdersMessageElement,
            "Недопустимый переход стадии для заказа №" + order.id + ": " + current + " → " + newStatus + ". Обратные переходы запрещены.",
            true);
        return;
    }

    let next = copyOrderAdmin();
    let index = -1;

    for (let i = 0; i < next.length; i++) {
        if (next[i].orderId === order.id) {
            index = i;
            break;
        }
    }

    if (index === -1) {
        next.push({ orderId: order.id, fulfillmentStatus: newStatus });
    } else {
        next[index].fulfillmentStatus = newStatus;
    }

    if (!saveJSON(STORAGE_ORDER_ADMIN, next)) {
        setMessage(adminOrdersMessageElement,
            "Не удалось сохранить стадию в localStorage. Изменения не применены.",
            true);
        return;
    }

    orderAdmin = next;
    renderAdminOrders();
    renderOrders();
    setMessage(adminOrdersMessageElement,
        "Заказ №" + order.id + ": стадия изменена " + current + " → " + newStatus + ".",
        false);
}

// #5: расчёт показателей аналитики
function computeAnalytics() {
    let active = 0;
    let archived = 0;

    for (let i = 0; i < catalog.products.length; i++) {
        if (catalog.products[i].isArchived) {
            archived++;
        } else {
            active++;
        }
    }

    let totalOrders = orders.length;
    let paidOrders = 0;
    let sales = 0;
    let units = 0;
    let grouped = [];
    let groupedKeys = [];

    for (let i = 0; i < orders.length; i++) {
        let order = orders[i];

        if (!isOrderPaid(order)) {
            continue;
        }

        paidOrders++;
        sales = sales + order.total;

        for (let j = 0; j < order.items.length; j++) {
            let item = order.items[j];

            if (item === null || typeof item !== "object" ||
                !Number.isInteger(item.productId) || item.productId <= 0 ||
                !Number.isInteger(item.quantity) || item.quantity <= 0) {
                continue;
            }

            units = units + item.quantity;

            let key = String(item.productId);
            let index = groupedKeys.indexOf(key);

            if (index === -1) {
                groupedKeys.push(key);
                grouped.push({
                    productId: item.productId,
                    name: typeof item.name === "string" ? item.name : "Товар ID " + item.productId,
                    quantity: item.quantity
                });
            } else {
                grouped[index].quantity = grouped[index].quantity + item.quantity;
            }
        }
    }

    let unpaidOrders = totalOrders - paidOrders;
    let average = paidOrders === 0 ? 0 : sales / paidOrders;

    grouped.sort(function (a, b) {
        if (b.quantity !== a.quantity) {
            return b.quantity - a.quantity;
        }

        return a.productId - b.productId;
    });

    return {
        active: active,
        archived: archived,
        totalOrders: totalOrders,
        paidOrders: paidOrders,
        unpaidOrders: unpaidOrders,
        sales: sales,
        average: average,
        units: units,
        top: grouped.slice(0, 5)
    };
}

// #5, доработано в #6: отрисовка аналитики
function renderAnalytics() {
    let errors = [];

    if (catalogLoadError) {
        errors.push("каталог (os_catalog)");
    }

    if (ordersLoadError) {
        errors.push("заказы (os_orders)");
    }

    if (bankLoadError) {
        errors.push("банк (os_bank)");
    }

    topProductsListElement.innerHTML = "";

    if (errors.length > 0) {
        statActiveProductsElement.textContent = "—";
        statArchivedProductsElement.textContent = "—";
        statTotalOrdersElement.textContent = "—";
        statPaidOrdersElement.textContent = "—";
        statUnpaidOrdersElement.textContent = "—";
        statSalesElement.textContent = "—";
        statAverageElement.textContent = "—";
        statUnitsElement.textContent = "—";
        topProductsEmptyElement.hidden = false;
        topProductsEmptyElement.textContent = "Данные недоступны";
        setMessage(analyticsMessageElement,
            "Расчёт аналитики недоступен: повреждены или не прочитаны " + errors.join(", ") + ". Вымышленные нули не выводятся.",
            true);
        return;
    }

    let data = computeAnalytics();

    statActiveProductsElement.textContent = data.active;
    statArchivedProductsElement.textContent = data.archived;
    statTotalOrdersElement.textContent = data.totalOrders;
    statPaidOrdersElement.textContent = data.paidOrders;
    statUnpaidOrdersElement.textContent = data.unpaidOrders;
    statSalesElement.textContent = formatPrice(data.sales);
    statAverageElement.textContent = formatAverage(data.average);
    statUnitsElement.textContent = data.units;
    setMessage(analyticsMessageElement, "", true);

    if (data.top.length === 0) {
        topProductsEmptyElement.hidden = false;
        topProductsEmptyElement.textContent = "Продаж пока нет";
        return;
    }

    topProductsEmptyElement.hidden = true;

    for (let i = 0; i < data.top.length; i++) {
        let item = data.top[i];
        let row = document.createElement("div");
        row.className = "top-row";

        let rank = document.createElement("span");
        rank.className = "top-rank";
        rank.textContent = "№" + (i + 1);
        row.appendChild(rank);

        let name = document.createElement("span");
        name.className = "top-name";
        name.textContent = item.name + " ";

        let idText = document.createElement("small");
        idText.textContent = "ID " + item.productId;
        name.appendChild(idText);
        row.appendChild(name);

        let qty = document.createElement("strong");
        qty.className = "top-qty";
        qty.textContent = item.quantity + " шт.";
        row.appendChild(qty);

        topProductsListElement.appendChild(row);
    }
}

// #1–3, доработано в #4, #5: переключение разделов
function showView(name) {
    if (name === "orders" && (!isLoggedIn || profile === null)) {
        setMessage(accountMessageElement, "История заказов доступна только после входа.", true);
        name = "account";
    }

    if (name === "bank" && (!isLoggedIn || profile === null)) {
        setMessage(accountMessageElement, "Банк доступен только после учебного входа.", true);
        name = "account";
    }

    if (name.indexOf("admin-") === 0) {
        if (!isLoggedIn || profile === null) {
            setMessage(accountMessageElement, "Режим администратора доступен только после учебного входа.", true);
            name = "account";
        } else if (!isAdmin) {
            setMessage(accountMessageElement, "Сначала включите «Режим администратора» в личном кабинете.", true);
            name = "account";
        }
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
    } else if (name === "bank") {
        renderBank();
    } else if (name === "orders") {
        renderOrders();
    } else if (name === "admin-products") {
        renderProductsTable();
        renderProductCategoryOptions();
    } else if (name === "admin-categories") {
        renderCategories();
    } else if (name === "admin-orders") {
        renderAdminOrders();
    } else if (name === "admin-analytics") {
        renderAnalytics();
    }

    window.scrollTo(0, 0);
}

// #1–3, доработано в #4, #5, #6: чтение положительного целого ID
function readPositiveId(value) {
    let text = value.trim();

    if (!/^\d+$/.test(text)) {
        return null;
    }

    let number = Number(text);

    if (!Number.isSafeInteger(number) || number <= 0) {
        return null;
    }

    return number;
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

let navButtons = document.querySelectorAll(".nav-btn");

for (let i = 0; i < navButtons.length; i++) {
    navButtons[i].addEventListener("click", function () {
        showView(this.getAttribute("data-view"));
    });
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

// #4: профиль, банк и Google
registerForm.addEventListener("submit", handleRegister);
loginForm.addEventListener("submit", handleLogin);
topupForm.addEventListener("submit", handleTopUp);
creditToDebitForm.addEventListener("submit", handleCreditToDebit);
debitToCreditForm.addEventListener("submit", handleDebitToCredit);
document.querySelector("#logout").addEventListener("click", handleLogout);
document.querySelector("#go-bank").addEventListener("click", function () {
    showView("bank");
});
document.querySelector("#go-orders").addEventListener("click", function () {
    showView("orders");
});
// #5: админ-панель
document.querySelector("#admin-mode").addEventListener("click", enableAdminMode);
document.querySelector("#admin-exit").addEventListener("click", exitAdminMode);
document.querySelector("#admin-exit-2").addEventListener("click", exitAdminMode);
productLookupForm.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!requireAdmin(productsMessageElement)) {
        return;
    }

    let id = readPositiveId(productLookupIdInput.value);

    if (id === null) {
        setMessage(productsMessageElement, "Введите корректный ID товара (целое число больше 0).", true);
        setMessage(productMessageElement, "Введите корректный ID товара (целое число больше 0).", true);
        return;
    }

    startProductEdit(id);
});
productForm.addEventListener("submit", handleProductSubmit);
productCancelButton.addEventListener("click", function () {
    resetProductForm();
    setMessage(productMessageElement, "Редактирование отменено. Форма очищена.", false);
});
categoryForm.addEventListener("submit", handleCategorySubmit);
ordersPaidFilter.addEventListener("change", renderAdminOrders);
ordersStageFilter.addEventListener("change", renderAdminOrders);

// #5: переходы из верхней панели
document.querySelector("#top-cart-btn").addEventListener("click", function () {
    showView("cart");
});
document.querySelector("#top-account-btn").addEventListener("click", function () {
    showView("account");
});
document.querySelector("#logo-home").addEventListener("click", function () {
    showView("catalog");
});

// #1–3, доработано в #4, #5, #6: запуск приложения
async function init() {
    // #6: разовая миграция старых ключей перед загрузкой данных
    migrateLegacyStorage();

    let hasStoredCatalog = false;

    try {
        hasStoredCatalog = localStorage.getItem(STORAGE_CATALOG) !== null;
    } catch (error) {
        hasStoredCatalog = true;
    }

    let seed = null;

    if (!hasStoredCatalog) {
        seed = await loadSeedProducts();
    }

    let catalogOk = loadCatalog(seed);

    if (catalogOk) {
        setMessage(filterMessageElement, "", true);
    }

    loadSavedData();
    loadOrderAdmin();

    renderCategoryButtons();
    renderProductCategoryOptions();
    initGoogleSignIn();
    renderAccount();
    renderBank();
    renderOrders();
    updateCatalog();
    updateCart();
    renderProductsTable();
    renderCategories();
    renderAdminOrders();
    renderAnalytics();
}

init();

