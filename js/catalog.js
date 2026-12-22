// #7 / #5: каталог, категории, поиск, сортировка, архив и проверка ссылок.
// Чистые операции над переданными данными: ничего не читают из DOM и не пишут в localStorage.
// Подтверждённое сохранение выполняет store.commitCatalog().

import { isValidCatalogProduct, isValidSeedProduct, parsePositivePriceText } from "./validators.js";

// #5: нормализация каталога
export function normalizeCatalog(data) {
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
export function copyProducts(list) {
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
export function buildInitialCatalog(seed) {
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

// #5: загрузка стартовых товаров из products.json (единственный fetch проекта)
export async function loadSeedProducts() {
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

        return { seed: loaded, message: "" };
    } catch (error) {
        if (location.protocol === "file:") {
            return {
                seed: null,
                message: "Файл открыт напрямую (file://), поэтому браузер блокирует загрузку products.json. Запустите start.bat или выполните py -m http.server 8000 и откройте http://localhost:8000."
            };
        }

        return {
            seed: null,
            message: "Не удалось загрузить products.json (" + error.message + "). Проверьте, что файл лежит рядом с index.html, и обновите страницу."
        };
    }
}

// #1–3: единый поиск товара по ID в переданном списке
export function findProductById(products, id) {
    for (let i = 0; i < products.length; i++) {
        if (products[i].id === id) {
            return products[i];
        }
    }

    return null;
}

// #1–3 / #5: фильтрация каталога по выбранной категории, поиску и диапазону цен
export function filterProducts(products, filters) {
    let result = [];

    for (let i = 0; i < products.length; i++) {
        let product = products[i];

        if (product.isArchived === true) {
            continue;
        }

        let byCategory = filters.selectedCategory === "all" || product.category === filters.selectedCategory;
        let bySearch = filters.searchQuery === "" ||
            product.name.toLowerCase().includes(filters.searchQuery.toLowerCase());
        let byMin = filters.minPrice === null || product.price >= filters.minPrice;
        let byMax = filters.maxPrice === null || product.price <= filters.maxPrice;

        if (byCategory && bySearch && byMin && byMax) {
            result.push(product);
        }
    }

    return result;
}

// #1–3 / #5: сортировка каталога (копия списка)
export function sortProducts(list, direction) {
    let copy = list.slice();

    copy.sort(function (a, b) {
        if (direction === "asc") {
            return a.price - b.price;
        }

        return b.price - a.price;
    });

    return copy;
}

// #1–3: видимый список товаров с учётом фильтров и сортировки
export function selectVisibleProducts(products, filters) {
    let list = filterProducts(products, filters);

    if (filters.sortDirection !== "none") {
        list = sortProducts(list, filters.sortDirection);
    }

    return list;
}

// #5: проверка дубля категории
export function categoryExists(catalog, name) {
    let key = name.trim().toLowerCase();

    for (let i = 0; i < catalog.categories.length; i++) {
        if (catalog.categories[i].trim().toLowerCase() === key) {
            return true;
        }
    }

    return false;
}

// #5: число товаров в категории (включая архивные)
export function countProductsInCategory(catalog, name) {
    let count = 0;

    for (let i = 0; i < catalog.products.length; i++) {
        if (catalog.products[i].category === name) {
            count++;
        }
    }

    return count;
}

// #5: проверка товара в заказах (для запрета удаления)
export function productUsedInOrders(orders, productId) {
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

// #5 / #6: проверка товара в корзине (для запрета удаления)
export function productUsedInCart(cart, productId) {
    for (let i = 0; i < cart.length; i++) {
        if (cart[i].productId === productId) {
            return true;
        }
    }

    return false;
}

// #5: проверка полей формы товара (без чтения DOM)
export function validateProductDraft(draft, catalog) {
    let name = draft.name.trim();

    if (name.length < 2) {
        return { ok: false, message: "Название должно содержать не менее 2 символов." };
    }

    if (catalog.categories.indexOf(draft.category) === -1) {
        return { ok: false, message: "Выберите существующую категорию из списка." };
    }

    let price = parsePositivePriceText(draft.priceText);

    if (price === null) {
        return { ok: false, message: "Цена должна быть целым положительным числом рублей (например, 1200)." };
    }

    return { ok: true, name: name, category: draft.category, price: price };
}

// #5: подготовка нового каталога с добавленным товаром
export function addProduct(catalog, draft) {
    let nextProducts = copyProducts(catalog.products);
    let newId = catalog.nextProductId;

    nextProducts.push({
        id: newId,
        name: draft.name,
        category: draft.category,
        price: draft.price,
        isArchived: false
    });

    return {
        nextCatalog: {
            products: nextProducts,
            categories: catalog.categories.slice(),
            nextProductId: newId + 1
        },
        newId: newId
    };
}

// #5: подготовка нового каталога с изменённым товаром
export function updateProduct(catalog, editId, draft) {
    let nextProducts = copyProducts(catalog.products);
    let index = -1;

    for (let i = 0; i < nextProducts.length; i++) {
        if (nextProducts[i].id === editId) {
            index = i;
            break;
        }
    }

    if (index === -1) {
        return { ok: false, message: "Товар с ID " + editId + " не найден. Изменения не сохранены." };
    }

    let oldPrice = nextProducts[index].price;
    nextProducts[index].name = draft.name;
    nextProducts[index].category = draft.category;
    nextProducts[index].price = draft.price;

    return {
        ok: true,
        oldPrice: oldPrice,
        nextCatalog: {
            products: nextProducts,
            categories: catalog.categories.slice(),
            nextProductId: catalog.nextProductId
        }
    };
}

// #5: подготовка каталога с переключённым архивом товара
export function toggleProductArchive(catalog, id) {
    let nextProducts = copyProducts(catalog.products);
    let index = -1;

    for (let i = 0; i < nextProducts.length; i++) {
        if (nextProducts[i].id === id) {
            index = i;
            break;
        }
    }

    if (index === -1) {
        return { ok: false, message: "Товар с ID " + id + " не найден." };
    }

    let wasArchived = nextProducts[index].isArchived;
    nextProducts[index].isArchived = !wasArchived;

    return {
        ok: true,
        wasArchived: wasArchived,
        product: nextProducts[index],
        nextCatalog: {
            products: nextProducts,
            categories: catalog.categories.slice(),
            nextProductId: catalog.nextProductId
        }
    };
}

// #5: подготовка каталога без удалённого товара
export function removeProduct(catalog, id) {
    let product = findProductById(catalog.products, id);

    if (product === null) {
        return { ok: false, message: "Товар с ID " + id + " не найден." };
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

    return {
        ok: true,
        product: product,
        nextCatalog: {
            products: nextProducts,
            categories: catalog.categories.slice(),
            nextProductId: catalog.nextProductId
        }
    };
}

// #5: проверка названия новой категории
export function validateNewCategory(catalog, name) {
    let trimmed = name.trim();

    if (trimmed.length < 2) {
        return { ok: false, message: "Название категории должно содержать не менее 2 символов." };
    }

    if (categoryExists(catalog, trimmed)) {
        return { ok: false, message: "Категория «" + trimmed + "» уже существует." };
    }

    return { ok: true, name: trimmed };
}

// #5: подготовка каталога с новой категорией
export function addCategory(catalog, name) {
    let next = {
        products: copyProducts(catalog.products),
        categories: catalog.categories.slice(),
        nextProductId: catalog.nextProductId
    };
    next.categories.push(name);

    return { nextCatalog: next };
}

// #5: подготовка каталога с переименованной категорией у всех товаров
export function renameCategory(catalog, oldName, rawNewName) {
    if (catalog.categories.indexOf(oldName) === -1) {
        return { ok: false, message: "Категория «" + oldName + "» не найдена." };
    }

    let newName = rawNewName.trim();

    if (newName.length < 2) {
        return { ok: false, message: "Название категории должно содержать не менее 2 символов." };
    }

    if (newName === oldName) {
        return { ok: true, unchanged: true };
    }

    if (categoryExists(catalog, newName)) {
        return { ok: false, message: "Категория «" + newName + "» уже существует." };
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

    return {
        ok: true,
        unchanged: false,
        oldName: oldName,
        newName: newName,
        changed: changed,
        nextCatalog: {
            products: nextProducts,
            categories: nextCategories,
            nextProductId: catalog.nextProductId
        }
    };
}

// #5: подготовка каталога без пустой категории
export function removeCategory(catalog, name) {
    if (catalog.categories.indexOf(name) === -1) {
        return { ok: false, message: "Категория «" + name + "» не найдена." };
    }

    let count = countProductsInCategory(catalog, name);

    if (count > 0) {
        return {
            ok: false,
            message: "Нельзя удалить категорию «" + name + "»: в ней " + count + " товар(ов), включая архивные."
        };
    }

    let nextCategories = [];

    for (let i = 0; i < catalog.categories.length; i++) {
        if (catalog.categories[i] !== name) {
            nextCategories.push(catalog.categories[i]);
        }
    }

    return {
        ok: true,
        nextCatalog: {
            products: copyProducts(catalog.products),
            categories: nextCategories,
            nextProductId: catalog.nextProductId
        }
    };
}

// #5: проверка, что объект является корректным товаром (реэкспорт для удобства)
export { isValidCatalogProduct };
