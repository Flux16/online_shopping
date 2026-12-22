// #7 / #5 / #6 / #4: чистые проверки значений.
// Функции получают значения и возвращают результат проверки:
// не читают поля HTML, не обращаются к localStorage и не меняют состояние.

import {
    FULFILLMENT_STATUSES,
    GOOGLE_ISSUERS,
    PAYMENT_METHODS,
    TRANSACTION_TYPES
} from "./constants.js";

// #5: проверка товара из products.json
export function isValidSeedProduct(item) {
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
export function isValidCatalogProduct(item) {
    return isValidSeedProduct(item) &&
        typeof item.isArchived === "boolean";
}

// #5: проверка структуры os_catalog
export function isValidCatalog(data) {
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

// #1–3 / #5: проверка структуры заказа
export function isValidOrder(order) {
    return order !== null &&
        typeof order === "object" &&
        Number.isInteger(order.id) &&
        order.id > 0 &&
        typeof order.userEmail === "string" &&
        Array.isArray(order.items) &&
        typeof order.total === "number" &&
        PAYMENT_METHODS.indexOf(order.paymentMethod) !== -1 &&
        typeof order.status === "string";
}

// #4: проверка корректности email
export function isValidEmailText(value) {
    return typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

// #4: проверка банковской операции
export function isValidTransaction(transaction) {
    return transaction !== null &&
        typeof transaction === "object" &&
        Number.isInteger(transaction.id) &&
        transaction.id > 0 &&
        typeof transaction.createdAt === "string" &&
        TRANSACTION_TYPES.indexOf(transaction.type) !== -1 &&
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
export function isValidBankState(state) {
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
export function isValidBankMap(map) {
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

// #4 / #5: проверка данных Google-токена (без чтения DOM)
export function isValidGooglePayload(payload, clientId) {
    if (payload === null || typeof payload !== "object") {
        return false;
    }

    if (payload.aud !== clientId) {
        return false;
    }

    if (GOOGLE_ISSUERS.indexOf(payload.iss) === -1) {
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

// #1–3 / #4 / #5 / #6: чтение положительного целого ID из строки
// Единая реализация разбора — parsePositiveIntegerText(); здесь только правило «значение — строка»
export function readPositiveId(value) {
    if (typeof value !== "string") {
        return null;
    }

    return parsePositiveIntegerText(value);
}

// #6: строгая проверка суммы — только цифры (отклоняет 1e3, +500, дроби, 0)
// Единственная реализация проверки целого положительного числа в обычной записи
export function parsePositiveIntegerText(text) {
    if (typeof text !== "string" || !/^\d+$/.test(text.trim())) {
        return null;
    }

    let amount = Number(text.trim());

    if (!Number.isSafeInteger(amount) || amount <= 0) {
        return null;
    }

    return amount;
}

// #5: проверка цены в форме товара — целое положительное число рублей
// Использует ту же единую проверку целого положительного числа
export function parsePositivePriceText(text) {
    return parsePositiveIntegerText(text);
}

// #1–3: разбор границы цены в фильтре (неотрицательное конечное число)
export function parsePriceFilterText(text) {
    let trimmed = text.trim();

    if (trimmed === "") {
        return { used: false, value: null };
    }

    let number = Number(trimmed);

    if (!isFinite(number) || number < 0) {
        return { used: true, value: null };
    }

    return { used: true, value: number };
}

// #5: проверка стадии обработки заказа
export function isValidFulfillmentStatus(status) {
    return FULFILLMENT_STATUSES.indexOf(status) !== -1;
}
