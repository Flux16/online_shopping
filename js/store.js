// #7 / #4 / #5 / #6: единое состояние приложения Online Shopping.
// Хранит каталог, корзину, профиль, заказы, банк, стадии и временные флаги сеанса.
// Загрузка шести ключей вызывается явно из main.js.
// Изменения — только через подтверждённые функции commit*: проверка → запись в storage → замена в памяти.
// Не импортирует ui и main; другие модули получают состояние через getState().

import {
    FULFILLMENT_NEW,
    INITIAL_NEXT_PRODUCT_ID,
    LEGACY_KEYS,
    READ_MISSING,
    READ_OK,
    STORAGE_BANK,
    STORAGE_CART,
    STORAGE_CATALOG,
    STORAGE_ORDER_ADMIN,
    STORAGE_ORDERS,
    STORAGE_PROFILE
} from "./constants.js";
import {
    hasStoredKey,
    readStoredValue,
    removeStoredItem,
    writeStoredJSON
} from "./storage.js";
import {
    isValidBankMap,
    isValidBankState,
    isValidCatalog
} from "./validators.js";
import {
    buildInitialCatalog,
    normalizeCatalog
} from "./catalog.js";
import { copyCart, sanitizeCart } from "./cart.js";
import { copyProfile, normalizeProfile } from "./account.js";
import { filterValidOrders } from "./orders.js";
import { createInitialBankState, normalizeBankState } from "./bank.js";
import { parseOrderAdmin } from "./admin.js";

// #4–#6: состояние приложения (флаги ошибок загрузки — #6)
const state = {
    catalog: { products: [], categories: [], nextProductId: INITIAL_NEXT_PRODUCT_ID },
    catalogLoadError: false,
    orderAdmin: [],
    orderAdminLoadError: false,
    ordersLoadError: false,
    isAdmin: false,
    profile: null,
    savedProfile: null,
    profileLoadError: false,
    isLoggedIn: false,
    cart: [],
    cartLoadError: false,
    orders: [],
    bank: null,
    bankLoadError: false,
    selectedCategory: "all",
    sortDirection: "none",
    searchQuery: "",
    minPrice: null,
    maxPrice: null,
    selectedProductId: null
};

// Единая точка чтения состояния для остальных модулей и main
export function getState() {
    return state;
}

// #6: проверка наличия сохранённого каталога до загрузки products.json
export function hasStoredCatalog() {
    return hasStoredKey(STORAGE_CATALOG);
}

// #6: разовая миграция старых ключей в шесть основных (возвращает текст предупреждения или "")
export function migrateLegacyStorage() {
    let legacyExists = false;

    for (let i = 0; i < LEGACY_KEYS.length; i++) {
        if (readStoredValue(LEGACY_KEYS[i]).status !== READ_MISSING) {
            legacyExists = true;
        }
    }

    if (!legacyExists) {
        return "";
    }

    let legacyProfiles = readStoredValue("os_profiles");
    let legacyCarts = readStoredValue("os_carts");
    let legacyBanks = readStoredValue("os_banks");
    let profileValue = readStoredValue(STORAGE_PROFILE);
    let cartValue = readStoredValue(STORAGE_CART);
    let bankValue = readStoredValue(STORAGE_BANK);

    let legacyProfileList = [];

    if (legacyProfiles.status === READ_OK && Array.isArray(legacyProfiles.value)) {
        for (let i = 0; i < legacyProfiles.value.length; i++) {
            let item = normalizeProfile(legacyProfiles.value[i]);

            if (item !== null) {
                legacyProfileList.push(item);
            }
        }
    }

    let chosenProfile = null;

    if (profileValue.status === READ_OK) {
        chosenProfile = normalizeProfile(profileValue.value);
    }

    let legacyBankMap = legacyBanks.status === READ_OK && isValidBankMap(legacyBanks.value) ? legacyBanks.value : null;
    let workingBank = bankValue.status === READ_OK && isValidBankState(bankValue.value) ? normalizeBankState(bankValue.value) : null;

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

    if (profileValue.status === READ_MISSING && chosenProfile !== null) {
        allSaved = writeStoredJSON(STORAGE_PROFILE, chosenProfile).ok && allSaved;
    }

    if (cartValue.status === READ_MISSING && legacyCarts.status === READ_OK && legacyCarts.value !== null &&
        typeof legacyCarts.value === "object" && !Array.isArray(legacyCarts.value)) {
        let legacyItems = [];

        if (chosenProfile !== null && Array.isArray(legacyCarts.value[chosenProfile.email])) {
            legacyItems = sanitizeCart(legacyCarts.value[chosenProfile.email]);
        }

        if (legacyItems.length === 0) {
            legacyItems = sanitizeCart(legacyCarts.value.guest);
        }

        allSaved = writeStoredJSON(STORAGE_CART, copyCart(legacyItems)).ok && allSaved;
    }

    if (cartValue.status === READ_OK && Array.isArray(cartValue.value) && cartValue.value.length === 0 &&
        legacyCarts.status === READ_OK && legacyCarts.value !== null && typeof legacyCarts.value === "object" &&
        chosenProfile !== null && Array.isArray(legacyCarts.value[chosenProfile.email])) {
        let legacyItems = sanitizeCart(legacyCarts.value[chosenProfile.email]);

        if (legacyItems.length > 0) {
            allSaved = writeStoredJSON(STORAGE_CART, copyCart(legacyItems)).ok && allSaved;
        }
    }

    if (bankValue.status === READ_MISSING && workingBank !== null) {
        allSaved = writeStoredJSON(STORAGE_BANK, workingBank).ok && allSaved;
    }

    if (!allSaved) {
        return "";
    }

    let warning = "";

    for (let i = 0; i < LEGACY_KEYS.length; i++) {
        if (!removeStoredItem(LEGACY_KEYS[i]).ok) {
            warning = "Не удалось удалить устаревшие ключи localStorage. Данные перенесены в шесть основных ключей.";
        }
    }

    return warning;
}

// #5 / #6: загрузка каталога из os_catalog или сборка стартового каталога из products.json
export function loadCatalog(seed) {
    state.catalogLoadError = false;
    state.catalog = { products: [], categories: [], nextProductId: 1 };

    let stored = readStoredValue(STORAGE_CATALOG);

    if (stored.status === "error") {
        state.catalogLoadError = true;

        if (stored.reason === "invalid-json") {
            return { ok: false, message: "Сохранённый каталог (os_catalog) повреждён. Начальные товары не записываются." };
        }

        return { ok: false, message: "Не удалось прочитать сохранённый каталог (os_catalog). Данные не перезаписаны." };
    }

    if (stored.status === "missing") {
        if (seed === null) {
            state.catalogLoadError = true;
            return { ok: false, message: "Каталог ещё не сохранён, а products.json недоступен. Начальные товары не созданы." };
        }

        let initial = buildInitialCatalog(seed);

        if (!isValidCatalog(initial)) {
            state.catalogLoadError = true;
            return { ok: false, message: "Не удалось подготовить начальный каталог: проверьте products.json." };
        }

        if (!writeStoredJSON(STORAGE_CATALOG, initial).ok) {
            state.catalogLoadError = true;
            return { ok: false, message: "Не удалось сохранить начальный каталог (os_catalog)." };
        }

        state.catalog = initial;
        return { ok: true, message: "" };
    }

    if (!isValidCatalog(stored.value)) {
        state.catalogLoadError = true;
        return { ok: false, message: "Сохранённый каталог (os_catalog) имеет неверный формат. Данные не перезаписаны." };
    }

    state.catalog = normalizeCatalog(stored.value);
    return { ok: true, message: "" };
}

// #6: загрузка профиля из os_profile
function loadProfileState() {
    state.savedProfile = null;
    state.profileLoadError = false;

    let stored = readStoredValue(STORAGE_PROFILE);

    if (stored.status === READ_MISSING) {
        return "";
    }

    if (stored.status === "error") {
        state.profileLoadError = true;
        return "Сохранённый профиль (os_profile) повреждён или недоступен. Данные не перезаписаны.";
    }

    let normalized = normalizeProfile(stored.value);

    if (normalized === null) {
        state.profileLoadError = true;
        return "Сохранённый профиль (os_profile) имеет неверный формат. Данные не перезаписаны.";
    }

    state.savedProfile = normalized;
    return "";
}

// #6: загрузка корзины из os_cart
function loadCartState() {
    state.cart = [];
    state.cartLoadError = false;

    let stored = readStoredValue(STORAGE_CART);

    if (stored.status === READ_MISSING) {
        return "";
    }

    if (stored.status === "error") {
        state.cartLoadError = true;
        return "Сохранённая корзина (os_cart) повреждена или недоступна. Данные не перезаписаны.";
    }

    if (!Array.isArray(stored.value)) {
        state.cartLoadError = true;
        return "Сохранённая корзина (os_cart) имеет неверный формат. Данные не перезаписаны.";
    }

    state.cart = sanitizeCart(stored.value);
    return "";
}

// #5 / #6: загрузка заказов из os_orders
function loadOrders() {
    state.ordersLoadError = false;
    state.orders = [];

    let stored = readStoredValue(STORAGE_ORDERS);

    if (stored.status === READ_MISSING) {
        return "";
    }

    if (stored.status === "error") {
        state.ordersLoadError = true;

        if (stored.reason === "invalid-json") {
            return "Сохранённые заказы (os_orders) повреждены. Данные не перезаписаны.";
        }

        return "Не удалось прочитать заказы (os_orders). Данные не перезаписаны.";
    }

    if (!Array.isArray(stored.value)) {
        state.ordersLoadError = true;
        return "Сохранённые заказы (os_orders) имеют неверный формат. Данные не перезаписаны.";
    }

    let result = filterValidOrders(stored.value);
    state.orders = result.orders;

    if (result.hasInvalid) {
        return "Часть записей заказов имеет неверный формат и пропущена.";
    }

    return "";
}

// #5 / #6: загрузка стадий из os_order_admin
export function loadOrderAdmin() {
    state.orderAdmin = [];
    state.orderAdminLoadError = false;

    let stored = readStoredValue(STORAGE_ORDER_ADMIN);

    if (stored.status === READ_MISSING) {
        return "";
    }

    if (stored.status === "error") {
        state.orderAdminLoadError = true;

        if (stored.reason === "invalid-json") {
            return "Сохранённые стадии обработки (os_order_admin) повреждены. Данные не перезаписаны.";
        }

        return "Не удалось прочитать стадии обработки (os_order_admin). Данные не перезаписаны.";
    }

    if (!Array.isArray(stored.value)) {
        state.orderAdminLoadError = true;
        return "Сохранённые стадии обработки имеют неверный формат. Данные не перезаписаны.";
    }

    let result = parseOrderAdmin(stored.value);

    if (!result.ok) {
        state.orderAdminLoadError = true;
        state.orderAdmin = [];
        return "Сохранённые стадии обработки (os_order_admin) имеют неверный формат. Данные не перезаписаны.";
    }

    state.orderAdmin = result.records;
    return "";
}

// #6: загрузка банка из os_bank
function loadBankState() {
    state.bank = null;
    state.bankLoadError = false;

    let stored = readStoredValue(STORAGE_BANK);

    if (stored.status === READ_MISSING) {
        return "";
    }

    if (stored.status === "error") {
        state.bankLoadError = true;
        return "Сохранённые банковские счета (os_bank) повреждены или недоступны. Начальные значения не записываются.";
    }

    if (!isValidBankState(stored.value)) {
        state.bankLoadError = true;
        return "Сохранённое банковское состояние (os_bank) имеет неверный формат. Счета не перезаписаны.";
    }

    state.bank = normalizeBankState(stored.value);
    return "";
}

// #1–3 / #4 / #5 / #6: загрузка профиля, корзины, заказов и банка
export function loadSavedData() {
    let messages = [];

    let profileMessage = loadProfileState();

    if (profileMessage !== "") {
        messages.push(profileMessage);
    }

    let cartMessage = loadCartState();

    if (cartMessage !== "") {
        messages.push(cartMessage);
    }

    let ordersMessage = loadOrders();

    if (ordersMessage !== "") {
        messages.push(ordersMessage);
    }

    state.profile = null;
    state.isLoggedIn = false;
    state.isAdmin = false;

    let bankMessage = loadBankState();

    if (bankMessage !== "") {
        messages.push(bankMessage);
    }

    return messages;
}

// #4 / #6: создание или привязка банка к профилю (подтверждённая запись)
export function ensureBankState() {
    if (state.profile === null) {
        return { ok: false, reason: "no-profile" };
    }

    if (state.bankLoadError) {
        return { ok: false, reason: "load-error" };
    }

    if (state.bank !== null) {
        state.bank = normalizeBankState(state.bank);
        return { ok: true, reason: "ok" };
    }

    let initial = createInitialBankState(state.profile.email);

    if (!writeStoredJSON(STORAGE_BANK, initial).ok) {
        return { ok: false, reason: "storage" };
    }

    state.bank = initial;
    return { ok: true, reason: "created" };
}

// #5 / #6: подтверждённое сохранение каталога (проверка → storage → память)
export function commitCatalog(next) {
    if (!isValidCatalog(next)) {
        return { ok: false, reason: "invalid" };
    }

    if (!writeStoredJSON(STORAGE_CATALOG, next).ok) {
        return { ok: false, reason: "storage" };
    }

    state.catalog = normalizeCatalog(next);
    return { ok: true, reason: "ok" };
}

// #4 / #6: подтверждённое сохранение корзины
export function commitCart(nextCart) {
    if (state.cartLoadError) {
        return { ok: false, reason: "load-error" };
    }

    let next = copyCart(nextCart);

    if (!writeStoredJSON(STORAGE_CART, next).ok) {
        return { ok: false, reason: "storage" };
    }

    state.cart = next;
    return { ok: true, reason: "ok" };
}

// #1–3 / #5 / #6: подтверждённое сохранение заказов
export function commitOrders(nextOrders) {
    if (!writeStoredJSON(STORAGE_ORDERS, nextOrders).ok) {
        return { ok: false, reason: "storage" };
    }

    state.orders = nextOrders.slice();
    return { ok: true, reason: "ok" };
}

// #4 / #6: подтверждённое сохранение банка (целостность, владелец, storage)
export function commitBank(nextState) {
    if (!isValidBankState(nextState)) {
        return { ok: false, reason: "invalid" };
    }

    if (state.profile === null || nextState.userEmail.toLowerCase() !== state.profile.email) {
        return { ok: false, reason: "owner" };
    }

    let normalized = normalizeBankState(nextState);

    if (!writeStoredJSON(STORAGE_BANK, normalized).ok) {
        return { ok: false, reason: "storage" };
    }

    state.bank = normalized;
    return { ok: true, reason: "ok" };
}

// #5 / #6: подтверждённое сохранение стадий обработки
export function commitOrderAdmin(next) {
    if (!writeStoredJSON(STORAGE_ORDER_ADMIN, next).ok) {
        return { ok: false, reason: "storage" };
    }

    state.orderAdmin = next;
    return { ok: true, reason: "ok" };
}

// #4 / #6: подтверждённое сохранение учебного профиля
export function commitProfile(profile) {
    if (!writeStoredJSON(STORAGE_PROFILE, profile).ok) {
        return { ok: false, reason: "storage" };
    }

    state.savedProfile = copyProfile(profile);
    return { ok: true, reason: "ok" };
}

// #4 / #5 / #6: временный вход в учебный профиль (не сохраняется в localStorage)
export function login(profile) {
    state.isAdmin = false;
    state.profile = copyProfile(profile);
    state.isLoggedIn = true;
}

// #4 / #5 / #6: временный выход из профиля
export function logout() {
    state.isAdmin = false;
    state.profile = null;
    state.isLoggedIn = false;
}

// #5: временный режим администратора
export function setAdminMode(value) {
    state.isAdmin = value === true;
}

// #1–3 / #5: локальная сессия каталога (фильтры, сортировка, выбранный товар)
export function setSelectedCategory(name) {
    state.selectedCategory = name;
}

export function setSortDirection(direction) {
    state.sortDirection = direction;
}

export function applyCatalogFilters(filters) {
    state.searchQuery = filters.searchQuery;
    state.minPrice = filters.minPrice;
    state.maxPrice = filters.maxPrice;
}

export function resetCatalogFilters() {
    state.searchQuery = "";
    state.minPrice = null;
    state.maxPrice = null;
    state.selectedCategory = "all";
    state.sortDirection = "none";
}

export function setSelectedProduct(id) {
    state.selectedProductId = id;
}

// #5: значение стадии по умолчанию (для отрисовки без записи)
export function defaultFulfillmentStatus() {
    return FULFILLMENT_NEW;
}
