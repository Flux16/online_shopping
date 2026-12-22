// #7 / #1–3 / #4 / #5 / #6: корзина и предварительная сумма по текущему каталогу.
// Чистые операции над переданными корзиной и списком товаров.
// Сохранение корзины выполняет store.commitCart().

import { findProductById } from "./catalog.js";

// #1–3 / #4 / #5: очистка и проверка корзины при загрузке
export function sanitizeCart(rawCart) {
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

        let index = findCartIndex(result, productId);

        if (index === -1) {
            result.push({ productId: productId, quantity: quantity });
        } else {
            result[index].quantity = result[index].quantity + quantity;
        }
    }

    return result;
}

// #4: копия корзины
export function copyCart(items) {
    let result = [];

    for (let i = 0; i < items.length; i++) {
        result.push({ productId: items[i].productId, quantity: items[i].quantity });
    }

    return result;
}

// #1–3: поиск позиции корзины
export function findCartIndex(cart, productId) {
    for (let i = 0; i < cart.length; i++) {
        if (cart[i].productId === productId) {
            return i;
        }
    }

    return -1;
}

// #6: единый расчёт корзины по текущим ценам каталога
export function calculateCart(cart, products) {
    let lines = [];
    let units = 0;
    let total = 0;
    let unavailableCount = 0;

    for (let i = 0; i < cart.length; i++) {
        let item = cart[i];
        let product = findProductById(products, item.productId);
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

// #5 / #6: проверка недоступных товаров в корзине
export function cartHasUnavailable(cart, products) {
    let data = calculateCart(cart, products);

    return data.unavailableCount > 0 || data.lines.length !== cart.length;
}

// #5 / #6: добавление товара в корзину (новая копия корзины)
export function addProductToCart(cart, products, productId) {
    let product = findProductById(products, productId);

    if (product === null) {
        return {
            ok: false,
            message: "Товар с ID " + productId + " не найден. Корзина не изменена."
        };
    }

    if (product.isArchived) {
        return {
            ok: false,
            message: "Товар «" + product.name + "» снят с продажи и недоступен для покупки."
        };
    }

    let nextCart = copyCart(cart);
    let index = findCartIndex(nextCart, productId);

    if (index === -1) {
        nextCart.push({ productId: productId, quantity: 1 });
    } else {
        nextCart[index].quantity = nextCart[index].quantity + 1;
    }

    return {
        ok: true,
        nextCart: nextCart,
        product: product,
        message: "Товар «" + product.name + "» добавлен в корзину."
    };
}

// #1–3 / #6: изменение количества товара
export function changeQuantity(cart, productId, delta) {
    let nextCart = copyCart(cart);
    let index = findCartIndex(nextCart, productId);

    if (index === -1) {
        return {
            ok: false,
            message: "Позиция с ID " + productId + " не найдена в корзине."
        };
    }

    let newQuantity = nextCart[index].quantity + delta;

    if (newQuantity <= 0) {
        nextCart.splice(index, 1);
        return { ok: true, nextCart: nextCart, message: "Товар удалён из корзины." };
    }

    nextCart[index].quantity = newQuantity;
    return { ok: true, nextCart: nextCart, message: "Количество изменено." };
}

// #1–3 / #6: удаление позиции из корзины
export function removeFromCart(cart, productId) {
    let nextCart = copyCart(cart);
    let index = findCartIndex(nextCart, productId);

    if (index === -1) {
        return {
            ok: false,
            message: "Позиция с ID " + productId + " не найдена в корзине."
        };
    }

    nextCart.splice(index, 1);
    return { ok: true, nextCart: nextCart, message: "Позиция удалена из корзины." };
}

// #1–3 / #5 / #6: сборка позиций заказа из текущего каталога
export function buildCheckoutItems(cart, products) {
    let data = calculateCart(cart, products);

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
