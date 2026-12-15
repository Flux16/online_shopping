const STORAGE_PROFILE = "os_profile";
const STORAGE_PROFILES = "os_profiles";
const STORAGE_CART = "os_cart";
const STORAGE_CARTS = "os_carts";
const STORAGE_ORDERS = "os_orders";
const STORAGE_BANK = "os_bank";
const STORAGE_BANKS = "os_banks";

const DEBIT_START = 10000;
const CREDIT_LIMIT = 30000;
const CREDIT_RATE = 0.10;
let googleClientIdMeta = document.querySelector('meta[name="google-client-id"]');
const GOOGLE_CLIENT_ID = googleClientIdMeta === null ? "" : googleClientIdMeta.content.trim();
let googleAllowedEmailMeta = document.querySelector('meta[name="google-allowed-email"]');
const GOOGLE_ALLOWED_EMAIL = googleAllowedEmailMeta === null ? "" : googleAllowedEmailMeta.content.trim().toLowerCase();

let products = [];

let profiles = [];
let carts = { guest: [] };
let banks = {};
let profile = null;
let isLoggedIn = false;
let cart = [];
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
let profilesBlockElement = document.querySelector("#profiles-block");
let profilesListElement = document.querySelector("#profiles-list");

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

function isValidProduct(item) {
    return item !== null &&
        typeof item === "object" &&
        Number.isInteger(item.id) &&
        item.id > 0 &&
        typeof item.name === "string" &&
        item.name.trim() !== "" &&
        typeof item.category === "string" &&
        item.category.trim() !== "" &&
        typeof item.price === "number" &&
        Number.isFinite(item.price) &&
        item.price >= 0;
}

async function loadProducts() {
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
            if (isValidProduct(data[i])) {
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

        products = loaded;
        return true;
    } catch (error) {
        products = [];
        catalogElement.textContent = "Не удалось загрузить каталог из products.json.";

        if (location.protocol === "file:") {
            setMessage(filterMessageElement,
                "Файл открыт напрямую (file://), поэтому браузер блокирует загрузку products.json. Запустите сайт через сервер: py -m http.server 8000 и откройте http://localhost:8000. Или используйте https://flux16.github.io/online_shopping/.",
                true);
        } else {
            setMessage(filterMessageElement,
                "Не удалось загрузить products.json (" + error.message + "). Проверьте, что файл лежит рядом с index.html, и обновите страницу.",
                true);
        }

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

function isValidEmailText(value) {
    return typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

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

function findProfileByEmail(email) {
    let normalized = String(email).trim().toLowerCase();

    for (let i = 0; i < profiles.length; i++) {
        if (profiles[i].email === normalized) {
            return profiles[i];
        }
    }

    return null;
}

function copyCart(items) {
    let result = [];

    for (let i = 0; i < items.length; i++) {
        result.push({ productId: items[i].productId, quantity: items[i].quantity });
    }

    return result;
}

function mergeCartItems(base, extra) {
    let result = copyCart(base);

    for (let i = 0; i < extra.length; i++) {
        let item = extra[i];
        let index = -1;

        for (let j = 0; j < result.length; j++) {
            if (result[j].productId === item.productId) {
                index = j;
                break;
            }
        }

        if (index === -1) {
            result.push({ productId: item.productId, quantity: item.quantity });
        } else {
            result[index].quantity = result[index].quantity + item.quantity;
        }
    }

    return result;
}

function normalizeBankState(state) {
    return {
        userEmail: state.userEmail.trim().toLowerCase(),
        debitBalance: state.debitBalance,
        creditLimit: state.creditLimit,
        creditDebt: state.creditDebt,
        transactions: state.transactions
    };
}

function copyBanks() {
    let result = {};
    let keys = Object.keys(banks);

    for (let i = 0; i < keys.length; i++) {
        result[keys[i]] = normalizeBankState(banks[keys[i]]);
    }

    return result;
}

function loadProfiles() {
    let saved = loadJSON(STORAGE_PROFILES, null);
    profiles = [];

    if (Array.isArray(saved)) {
        for (let i = 0; i < saved.length; i++) {
            let item = normalizeProfile(saved[i]);

            if (item !== null && findProfileByEmail(item.email) === null) {
                profiles.push(item);
            }
        }
    }

    let legacy = normalizeProfile(loadJSON(STORAGE_PROFILE, null));

    if (legacy !== null && findProfileByEmail(legacy.email) === null) {
        profiles.push(legacy);
    }

    saveJSON(STORAGE_PROFILES, profiles);
}

function loadCarts() {
    let saved = loadJSON(STORAGE_CARTS, null);
    carts = {};

    if (saved !== null && typeof saved === "object" && !Array.isArray(saved)) {
        let keys = Object.keys(saved);

        for (let i = 0; i < keys.length; i++) {
            let key = keys[i].trim().toLowerCase();

            if (key === "") {
                continue;
            }

            let items = sanitizeCart(saved[keys[i]]);

            if (carts[key] === undefined) {
                carts[key] = items;
            } else {
                carts[key] = mergeCartItems(carts[key], items);
            }
        }
    }

    if (carts.guest === undefined) {
        carts.guest = sanitizeCart(loadJSON(STORAGE_CART, []));
    }

    carts.guest = copyCart(carts.guest);
    saveJSON(STORAGE_CARTS, carts);
    saveJSON(STORAGE_CART, carts.guest);
    cart = copyCart(carts.guest);
}

function loadSavedData() {
    loadProfiles();
    loadCarts();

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

    profile = null;
    isLoggedIn = false;
    bank = null;
    loadBankStores();
}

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

function loadBankStores() {
    banks = {};
    bank = null;
    bankLoadError = false;

    let rawBanks;

    try {
        rawBanks = localStorage.getItem(STORAGE_BANKS);
    } catch (error) {
        bankLoadError = true;
        setStorageMessage("Не удалось прочитать банковские счета (os_banks).", true);
        return;
    }

    if (rawBanks !== null) {
        let parsed;

        try {
            parsed = JSON.parse(rawBanks);
        } catch (error) {
            bankLoadError = true;
            setStorageMessage("Сохранённые банковские счета (os_banks) повреждены. Начальные значения не записываются.", true);
            return;
        }

        if (!isValidBankMap(parsed)) {
            bankLoadError = true;
            setStorageMessage("Сохранённое банковское состояние имеет неверный формат. Счета не перезаписаны.", true);
            return;
        }

        let keys = Object.keys(parsed);

        for (let i = 0; i < keys.length; i++) {
            let email = keys[i].trim().toLowerCase();
            banks[email] = normalizeBankState(parsed[keys[i]]);
        }

        return;
    }

    let legacyRaw;

    try {
        legacyRaw = localStorage.getItem(STORAGE_BANK);
    } catch (error) {
        bankLoadError = true;
        setStorageMessage("Не удалось прочитать банковские счета (os_bank).", true);
        return;
    }

    if (legacyRaw === null) {
        return;
    }

    let legacy;

    try {
        legacy = JSON.parse(legacyRaw);
    } catch (error) {
        bankLoadError = true;
        setStorageMessage("Сохранённые банковские счета повреждены. Начальные значения не записываются.", true);
        return;
    }

    if (!isValidBankState(legacy)) {
        bankLoadError = true;
        setStorageMessage("Сохранённое банковское состояние имеет неверный формат. Счета не перезаписаны.", true);
        return;
    }

    banks[legacy.userEmail.trim().toLowerCase()] = normalizeBankState(legacy);
    saveJSON(STORAGE_BANKS, banks);
}

function createInitialBankState(email) {
    return {
        userEmail: email,
        debitBalance: DEBIT_START,
        creditLimit: CREDIT_LIMIT,
        creditDebt: 0,
        transactions: []
    };
}

function ensureBankState() {
    if (profile === null) {
        return false;
    }

    if (bankLoadError) {
        setMessage(bankMessageElement, "Сохранённые банковские данные повреждены. Счета не перезаписаны, операции заблокированы.", true);
        renderBank();
        return false;
    }

    if (Object.prototype.hasOwnProperty.call(banks, profile.email)) {
        bank = normalizeBankState(banks[profile.email]);
    } else {
        let initial = createInitialBankState(profile.email);
        let nextBanks = copyBanks();
        nextBanks[profile.email] = initial;

        if (!saveJSON(STORAGE_BANKS, nextBanks)) {
            setMessage(bankMessageElement, "Не удалось создать учебные счета. Проверьте localStorage.", true);
            renderBank();
            return false;
        }

        banks = nextBanks;
        saveJSON(STORAGE_BANK, initial);
        bank = initial;
    }

    renderBank();
    return true;
}

function bankBelongsToProfile() {
    return bank !== null &&
        profile !== null &&
        bank.userEmail.toLowerCase() === profile.email;
}

function bankAccessible() {
    return isLoggedIn &&
        profile !== null &&
        bank !== null &&
        !bankLoadError &&
        bankBelongsToProfile();
}

function availableCredit(state) {
    return state.creditLimit - state.creditDebt;
}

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

function readAmount(input, messageElement) {
    let text = input.value.trim();

    if (text === "") {
        setMessage(messageElement, "Введите сумму.", true);
        return null;
    }

    let amount = Number(text);

    if (!Number.isSafeInteger(amount) || amount <= 0) {
        setMessage(messageElement, "Сумма должна быть целым положительным числом (например, 500).", true);
        return null;
    }

    return amount;
}

function nextTransactionId(transactions) {
    let maxId = 0;

    for (let i = 0; i < transactions.length; i++) {
        if (transactions[i].id > maxId) {
            maxId = transactions[i].id;
        }
    }

    return maxId + 1;
}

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
    let nextBanks = copyBanks();
    nextBanks[normalized.userEmail] = normalized;

    if (!saveJSON(STORAGE_BANKS, nextBanks)) {
        return false;
    }

    saveJSON(STORAGE_BANK, normalized);
    banks = nextBanks;
    bank = normalized;
    renderBank();
    renderOrders();
    return true;
}

function findPaymentTransaction(orderId) {
    if (bank === null || !Array.isArray(bank.transactions)) {
        return null;
    }

    for (let i = 0; i < bank.transactions.length; i++) {
        let transaction = bank.transactions[i];

        if (transaction.orderId === orderId &&
            (transaction.type === "PAYMENT_DEBIT" || transaction.type === "PAYMENT_CREDIT")) {
            return transaction;
        }
    }

    return null;
}

function isOrderPaid(order) {
    return findPaymentTransaction(order.id) !== null;
}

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

function renderBank() {
    navBankButton.disabled = !isLoggedIn || profile === null;

    if (!bankAccessible()) {
        debitBalanceElement.textContent = "—";
        creditLimitElement.textContent = "—";
        creditDebtElement.textContent = "—";
        creditAvailableElement.textContent = "—";
        transactionsListElement.innerHTML = "";
        transactionsEmptyElement.hidden = false;
        transactionsEmptyElement.textContent = "Операций пока нет";

        if (!isLoggedIn || profile === null) {
            setMessage(bankMessageElement, "Банк доступен только после учебного входа.", true);
        } else if (bankLoadError) {
            setMessage(bankMessageElement, "Сохранённые счета повреждены. Счета не перезаписаны, операции заблокированы.", true);
        } else if (bank === null) {
            setMessage(bankMessageElement, "Счета не инициализированы. Войдите в профиль заново.", true);
        } else {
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

function loadGoogleIdentityScript(callback) {
    if (window.google && google.accounts && google.accounts.id) {
        callback(true);
        return;
    }

    let existing = document.querySelector('script[data-google-identity="true"]');

    if (existing !== null) {
        existing.addEventListener("load", function () {
            callback(true);
        });
        existing.addEventListener("error", function () {
            callback(false);
        });
        return;
    }

    let script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.setAttribute("data-google-identity", "true");
    script.addEventListener("load", function () {
        callback(true);
    });
    script.addEventListener("error", function () {
        callback(false);
    });
    document.head.appendChild(script);
}

function decodeGoogleCredential(credential) {
    let parts = credential.split(".");

    if (parts.length !== 3) {
        return null;
    }

    let base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");

    while (base64.length % 4 !== 0) {
        base64 += "=";
    }

    try {
        let binary = atob(base64);
        let bytes = new Uint8Array(binary.length);

        for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
        }

        return JSON.parse(new TextDecoder("utf-8").decode(bytes));
    } catch (error) {
        return null;
    }
}

function isValidGooglePayload(payload) {
    return payload !== null &&
        typeof payload === "object" &&
        payload.aud === GOOGLE_CLIENT_ID &&
        (payload.iss === "accounts.google.com" || payload.iss === "https://accounts.google.com") &&
        typeof payload.exp === "number" &&
        payload.exp * 1000 > Date.now() &&
        payload.email_verified === true &&
        typeof payload.email === "string" &&
        isValidEmailText(payload.email);
}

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

    let found = findProfileByEmail(email);

    if (found === null) {
        found = { name: name, email: email };
        let newProfiles = profiles.slice();
        newProfiles.push(found);

        if (!saveJSON(STORAGE_PROFILES, newProfiles)) {
            setMessage(loginMessageElement, "Не удалось сохранить профиль Google. Попробуйте ещё раз.", true);
            return;
        }

        profiles = newProfiles;
    }

    completeLogin(found);
    setMessage(accountMessageElement,
        "Вы вошли через Google как " + found.name + " (" + found.email + ").",
        false);
}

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

function disableGoogleAutoSelect() {
    if (window.google && google.accounts && google.accounts.id) {
        google.accounts.id.disableAutoSelect();
    }
}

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

    saveCartState();
}

function saveCartState() {
    if (profile !== null && isLoggedIn) {
        carts[profile.email] = copyCart(cart);
    } else {
        carts.guest = copyCart(cart);
        saveJSON(STORAGE_CART, carts.guest);
    }

    saveJSON(STORAGE_CARTS, carts);
}

function activateUserCart(email) {
    let key = email.trim().toLowerCase();
    let userCart = sanitizeCart(carts[key] || []);
    let guestCart = sanitizeCart(carts.guest || []);

    if (guestCart.length > 0) {
        userCart = mergeCartItems(userCart, guestCart);
        carts.guest = [];
        saveJSON(STORAGE_CART, []);
    }

    carts[key] = copyCart(userCart);
    cart = copyCart(userCart);
    updateCart();
}

function completeLogin(userProfile) {
    profile = userProfile;
    isLoggedIn = true;
    saveJSON(STORAGE_PROFILE, userProfile);
    registerForm.reset();
    loginForm.reset();
    activateUserCart(profile.email);
    ensureBankState();
    renderAccount();
    renderOrders();
    renderBank();
    showView("account");
}

function leaveUser(message) {
    if (profile !== null && isLoggedIn) {
        carts[profile.email] = copyCart(cart);
    }

    disableGoogleAutoSelect();
    profile = null;
    isLoggedIn = false;
    bank = null;
    cart = sanitizeCart(carts.guest || []);
    saveJSON(STORAGE_CARTS, carts);
    updateCart();
    registerForm.reset();
    loginForm.reset();
    renderAccount();
    renderOrders();
    renderBank();
    showView("account");
    setMessage(accountMessageElement, message, false);
}

function renderProfiles() {
    profilesListElement.innerHTML = "";
    profilesBlockElement.hidden = profiles.length === 0;

    for (let i = 0; i < profiles.length; i++) {
        let savedProfile = profiles[i];
        let button = document.createElement("button");
        button.type = "button";
        button.className = "profile-btn";
        button.textContent = savedProfile.name + " — " + savedProfile.email;
        button.addEventListener("click", function () {
            if (isLoggedIn) {
                return;
            }

            completeLogin(savedProfile);
            setMessage(accountMessageElement,
                "Вы вошли как " + savedProfile.name + " (" + savedProfile.email + ").",
                false);
        });
        profilesListElement.appendChild(button);
    }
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
    navBankButton.disabled = !isLoggedIn || profile === null;

    if (!isLoggedIn || profile === null) {
        accountGuestElement.hidden = false;
        accountUserElement.hidden = true;
        ordersCountElement.textContent = "";
        accountEmptyElement.textContent = "";
        renderProfiles();
        return;
    }

    accountGuestElement.hidden = true;
    accountUserElement.hidden = false;
    accountTitleElement.textContent = "Кабинет: " + profile.name;
    accountEmailElement.textContent = profile.email;

    let userOrders = currentUserOrders();
    ordersCountElement.textContent = "Оформленных заказов: " + userOrders.length;
    accountEmptyElement.textContent = userOrders.length === 0 ? "У вас пока нет заказов" : "";
}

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

    let existing = findProfileByEmail(email);

    if (existing !== null) {
        loginEmailInput.value = existing.email;
        setMessage(registerMessageElement,
            "Профиль с email " + email + " уже существует. Войдите под ним или укажите другой email.",
            true);
        return;
    }

    let newProfile = { name: name, email: email };
    let newProfiles = profiles.slice();
    newProfiles.push(newProfile);

    if (!saveJSON(STORAGE_PROFILES, newProfiles)) {
        setMessage(registerMessageElement, "Не удалось сохранить профиль. Попробуйте ещё раз.", true);
        return;
    }

    profiles = newProfiles;
    completeLogin(newProfile);
    setMessage(accountMessageElement,
        "Профиль создан. Вы вошли как " + newProfile.name + " (" + newProfile.email + ").",
        false);
}

function handleLogin(event) {
    event.preventDefault();
    setMessage(loginMessageElement, "", true);

    let email = loginEmailInput.value.trim().toLowerCase();

    if (email === "") {
        setMessage(loginMessageElement, "Введите email.", true);
        return;
    }

    let found = findProfileByEmail(email);

    if (found === null) {
        setMessage(loginMessageElement, "Профиль не найден. Проверьте email или зарегистрируйтесь.", true);
        return;
    }

    completeLogin(found);
    setMessage(accountMessageElement, "Вы вошли как " + found.name + " (" + found.email + ").", false);
}

function handleLogout() {
    leaveUser("Вы вышли из учебного профиля. Каталог и корзина доступны без входа.");
}

function handleSwitchUser() {
    leaveUser("Выберите сохранённый профиль или войдите под другим email.");
    loginEmailInput.focus();
}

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

        let paid = isOrderPaid(order);

        let payment = document.createElement("p");
        payment.textContent = "Оплата: " + order.paymentMethod +
            " • Сумма: " + formatPrice(order.total) + " • Статус: ";

        let status = document.createElement("span");
        status.className = paid ? "order-paid" : "order-unpaid";
        status.textContent = paid ? "DEMO_PAID" : "DEMO_CREATED";
        payment.appendChild(status);
        card.appendChild(payment);

        if (paid) {
            let paymentTransaction = findPaymentTransaction(order.id);
            let info = document.createElement("p");
            info.className = "hint";
            info.textContent = "Банковская операция №" + paymentTransaction.id +
                " • проценты: " + formatPrice(paymentTransaction.interest);
            card.appendChild(info);
        } else {
            let payButton = document.createElement("button");
            payButton.type = "button";
            payButton.className = "pay-order-btn";
            payButton.textContent = "Оплатить";
            payButton.addEventListener("click", function () {
                payOrder(order, ordersMessageElement);
            });
            card.appendChild(payButton);
        }

        ordersListElement.appendChild(card);
    }
}

function showView(name) {
    if (name === "orders" && (!isLoggedIn || profile === null)) {
        setMessage(accountMessageElement, "История заказов доступна только после входа.", true);
        name = "account";
    }

    if (name === "bank" && (!isLoggedIn || profile === null)) {
        setMessage(accountMessageElement, "Банк доступен только после учебного входа.", true);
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
    } else if (name === "bank") {
        renderBank();
    } else if (name === "orders") {
        renderOrders();
    }

    window.scrollTo(0, 0);
}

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
topupForm.addEventListener("submit", handleTopUp);
creditToDebitForm.addEventListener("submit", handleCreditToDebit);
debitToCreditForm.addEventListener("submit", handleDebitToCredit);
document.querySelector("#logout").addEventListener("click", handleLogout);
document.querySelector("#switch-user").addEventListener("click", handleSwitchUser);
document.querySelector("#go-bank").addEventListener("click", function () {
    showView("bank");
});
document.querySelector("#go-orders").addEventListener("click", function () {
    showView("orders");
});

async function init() {
    let loaded = await loadProducts();

    if (!loaded) {
        return;
    }

    loadSavedData();
    initGoogleSignIn();
    renderAccount();
    renderBank();
    updateCatalog();
    updateCart();
}

init();
