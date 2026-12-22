// #7 / #1–3 / #4 / #5 / #6: отрисовка DOM и сообщений.
// Модуль только показывает переданные данные и вызывает обработчики действий,
// зарегистрированные в main.js. Не читает localStorage, не вызывает банк/заказы
// и не выполняет финансовых расчётов (кроме отображения готовых значений).

import {
    FULFILLMENT_NEW,
    FULFILLMENT_STATUSES
} from "./constants.js";
import {
    formatAverage,
    formatOrderDate,
    formatPrice
} from "./format.js";

// #1–3: ссылки на элементы интерфейса (единственное место запросов к DOM по ID)
export const elements = {
    catalog: document.querySelector("#catalog"),
    counter: document.querySelector("#counter"),
    categoryButtons: document.querySelector("#category-buttons"),
    searchInput: document.querySelector("#search-input"),
    minPriceInput: document.querySelector("#min-price"),
    maxPriceInput: document.querySelector("#max-price"),
    filterMessage: document.querySelector("#filter-message"),
    detailsInput: document.querySelector("#details-id"),
    detailsMessage: document.querySelector("#details-message"),
    details: document.querySelector("#product-details"),

    cartList: document.querySelector("#cart-list"),
    cartWarning: document.querySelector("#cart-warning"),
    positionsCount: document.querySelector("#positions-count"),
    unitsCount: document.querySelector("#units-count"),
    cartTotal: document.querySelector("#cart-total"),
    cartMessage: document.querySelector("#cart-message"),
    cartActionId: document.querySelector("#cart-action-id"),
    storageMessage: document.querySelector("#storage-message"),
    // #5: счётчик корзины в верхней панели
    topCartCount: document.querySelector("#top-cart-count"),
    // #6: имя пользователя в верхней панели
    topUser: document.querySelector("#top-user"),

    checkoutPanel: document.querySelector("#checkout-panel"),
    checkoutPreview: document.querySelector("#checkout-preview"),
    checkoutForm: document.querySelector("#checkout-form"),
    checkoutName: document.querySelector("#checkout-name"),
    checkoutAddress: document.querySelector("#checkout-address"),
    checkoutMessage: document.querySelector("#checkout-message"),
    checkoutSuccess: document.querySelector("#checkout-success"),

    accountGuest: document.querySelector("#account-guest"),
    accountUser: document.querySelector("#account-user"),
    accountMessage: document.querySelector("#account-message"),
    accountTitle: document.querySelector("#account-title"),
    accountEmail: document.querySelector("#account-email"),
    accountAvatar: document.querySelector("#account-avatar"),
    ordersCount: document.querySelector("#orders-count"),
    accountEmpty: document.querySelector("#account-empty"),
    // #6: подсказка сохранённого профиля
    savedProfileHint: document.querySelector("#saved-profile-hint"),

    registerForm: document.querySelector("#register-form"),
    registerName: document.querySelector("#register-name"),
    registerEmail: document.querySelector("#register-email"),
    registerMessage: document.querySelector("#register-message"),

    loginForm: document.querySelector("#login-form"),
    loginEmail: document.querySelector("#login-email"),
    loginMessage: document.querySelector("#login-message"),
    googleSignIn: document.querySelector("#google-signin"),
    googleSignInNote: document.querySelector("#google-signin-note"),

    ordersMessage: document.querySelector("#orders-message"),
    ordersList: document.querySelector("#orders-list"),
    navOrdersButton: document.querySelector("#nav-orders"),
    navBankButton: document.querySelector("#nav-bank"),

    bankMessage: document.querySelector("#bank-message"),
    debitBalance: document.querySelector("#debit-balance"),
    creditLimit: document.querySelector("#credit-limit"),
    creditDebt: document.querySelector("#credit-debt"),
    creditAvailable: document.querySelector("#credit-available"),
    topupForm: document.querySelector("#topup-form"),
    topupAmount: document.querySelector("#topup-amount"),
    topupMessage: document.querySelector("#topup-message"),
    creditToDebitForm: document.querySelector("#credit-to-debit-form"),
    creditToDebitAmount: document.querySelector("#credit-to-debit-amount"),
    creditToDebitMessage: document.querySelector("#credit-to-debit-message"),
    debitToCreditForm: document.querySelector("#debit-to-credit-form"),
    debitToCreditAmount: document.querySelector("#debit-to-credit-amount"),
    debitToCreditMessage: document.querySelector("#debit-to-credit-message"),
    transactionsList: document.querySelector("#transactions-list"),
    transactionsEmpty: document.querySelector("#transactions-empty"),

    adminNav: document.querySelector("#admin-nav"),
    adminBar: document.querySelector("#admin-bar"),
    adminModeMessage: document.querySelector("#admin-mode-message"),
    productsCount: document.querySelector("#products-count"),
    productsMessage: document.querySelector("#products-message"),
    productsTbody: document.querySelector("#products-tbody"),
    productFormTitle: document.querySelector("#product-form-title"),
    productLookupForm: document.querySelector("#product-lookup-form"),
    productLookupId: document.querySelector("#product-lookup-id"),
    productForm: document.querySelector("#product-form"),
    productEditId: document.querySelector("#product-edit-id"),
    productName: document.querySelector("#product-name"),
    productCategory: document.querySelector("#product-category"),
    productPrice: document.querySelector("#product-price"),
    productSave: document.querySelector("#product-save"),
    productCancel: document.querySelector("#product-cancel"),
    productMessage: document.querySelector("#product-message"),
    categoriesMessage: document.querySelector("#categories-message"),
    categoryForm: document.querySelector("#category-form"),
    newCategoryName: document.querySelector("#new-category-name"),
    categoriesList: document.querySelector("#categories-list"),
    ordersPaidFilter: document.querySelector("#orders-paid-filter"),
    ordersStageFilter: document.querySelector("#orders-stage-filter"),
    adminOrdersMessage: document.querySelector("#admin-orders-message"),
    adminOrdersList: document.querySelector("#admin-orders-list"),
    analyticsMessage: document.querySelector("#analytics-message"),
    statActiveProducts: document.querySelector("#stat-active-products"),
    statArchivedProducts: document.querySelector("#stat-archived-products"),
    statTotalOrders: document.querySelector("#stat-total-orders"),
    statPaidOrders: document.querySelector("#stat-paid-orders"),
    statUnpaidOrders: document.querySelector("#stat-unpaid-orders"),
    statSales: document.querySelector("#stat-sales"),
    statAverage: document.querySelector("#stat-average"),
    statUnits: document.querySelector("#stat-units"),
    topProductsEmpty: document.querySelector("#top-products-empty"),
    topProductsList: document.querySelector("#top-products-list")
};

// Обработчики действий, которые регистрирует main.js
let actions = {};

export function configureActions(handlers) {
    actions = handlers;
}

// #1–3: вывод сообщения в элемент интерфейса
export function setMessage(element, text, isError) {
    element.textContent = text;

    if (text !== "" && isError === false) {
        element.classList.add("ok");
    } else {
        element.classList.remove("ok");
    }
}

// #1–3: вывод общего сообщения о хранилище
export function setStorageMessage(text, isError) {
    setMessage(elements.storageMessage, text, isError);
}

// #5: эмодзи для товара (оформление карточки)
export function productEmoji(product) {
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

// #5: бейдж стадии заказа
export function createStageBadge(stage) {
    let badge = document.createElement("span");
    badge.className = "stage-badge stage-" + (stage === null ? "unknown" : stage.toLowerCase());
    badge.textContent = stage === null ? "Н/Д" : stage;
    return badge;
}

// #5: кнопки категорий (фильтр каталога)
export function renderCategoryButtons(categories, selectedCategory) {
    let container = elements.categoryButtons;
    container.innerHTML = "";

    let allButton = document.createElement("button");
    allButton.type = "button";
    allButton.className = "category-btn";
    allButton.setAttribute("data-category", "all");
    allButton.textContent = "Все товары";

    if (selectedCategory === "all") {
        allButton.classList.add("active");
    }

    allButton.addEventListener("click", function () {
        actions.selectCategory("all", this);
    });
    container.appendChild(allButton);

    for (let i = 0; i < categories.length; i++) {
        let category = categories[i];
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
                actions.selectCategory(name, this);
            };
        })(category));
        container.appendChild(button);
    }
}

// #1–3 / #5: отрисовка списка товаров
export function renderProducts(list, options) {
    let catalog = elements.catalog;
    catalog.innerHTML = "";

    if (options.catalogLoadError) {
        catalog.textContent = "Каталог недоступен: сохранённые данные повреждены.";
        elements.counter.textContent = "Всего товаров: 0";
        return;
    }

    if (list.length === 0) {
        catalog.textContent = "Товары не найдены";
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
            let sold = options.getSoldUnits(product.id);
            meta.textContent = sold < 0 ? "Продажи: нет данных" : "Продано: " + sold + " шт.";
            body.appendChild(meta);

            let button = document.createElement("button");
            button.type = "button";
            button.className = "product-add";
            button.textContent = "В корзину";
            button.addEventListener("click", (function (id) {
                return function () {
                    actions.addProductToCart(id);
                };
            })(product.id));
            body.appendChild(button);

            card.appendChild(body);
            card.addEventListener("click", (function (id) {
                return function (event) {
                    if (event.target.closest("button") !== null) {
                        return;
                    }

                    actions.showDetails(id);
                };
            })(product.id));

            catalog.appendChild(card);
        }
    }

    elements.counter.textContent = "Всего товаров: " + list.length;
}

// #1–3 / #5: сброс выбранного товара в блоке деталей
export function clearProductDetails() {
    elements.detailsInput.value = "";
    elements.details.className = "details";
    elements.details.textContent = "Товар не выбран";
    setMessage(elements.detailsMessage, "", true);
}

// #1–3 / #5: карточка товара в блоке деталей
export function renderProductDetails(product) {
    elements.detailsInput.value = product.id;
    elements.details.className = "details product-details";
    elements.details.innerHTML = "";

    let thumb = document.createElement("div");
    thumb.className = "details-thumb";
    thumb.textContent = productEmoji(product);
    elements.details.appendChild(thumb);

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

    elements.details.appendChild(info);
    setMessage(elements.detailsMessage, "", true);
}

// #1–3 / #4 / #5 / #6: отрисовка корзины по готовому расчёту
export function renderCart(view) {
    let list = elements.cartList;
    list.innerHTML = "";

    if (view.cartLoadError) {
        list.textContent = "Сохранённая корзина (os_cart) повреждена. Данные не перезаписаны.";
        elements.positionsCount.textContent = "—";
        elements.unitsCount.textContent = "—";
        elements.cartTotal.textContent = "—";
        elements.topCartCount.textContent = "—";
        setMessage(elements.cartWarning, "Корзина недоступна: исправьте или очистите os_cart вручную.", true);
        return;
    }

    let data = view.data;

    if (data.lines.length === 0) {
        list.textContent = "Корзина пуста";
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
                    actions.removeFromCart(id);
                };
            })(line.productId));
            row.appendChild(remove);

            list.appendChild(row);
        }
    }

    elements.positionsCount.textContent = data.positions;
    elements.unitsCount.textContent = data.units;
    elements.cartTotal.textContent = formatPrice(data.total);
    elements.topCartCount.textContent = data.units;

    if (data.unavailableCount > 0) {
        setMessage(elements.cartWarning,
            "В корзине есть недоступные товары (" + data.unavailableCount + "). Удалите их или восстановите товар в админ-панели — оформление заказа заблокировано.",
            true);
    } else {
        setMessage(elements.cartWarning, "", true);
    }
}

// #1–3 / #5 / #6: превью Checkout по готовому расчёту корзины
export function renderCheckoutPreview(data) {
    let preview = elements.checkoutPreview;
    preview.innerHTML = "";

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
        preview.appendChild(line);
    }

    let summary = document.createElement("p");
    summary.className = "checkout-total";
    summary.textContent = "Предварительный итог: " + formatPrice(data.total);
    preview.appendChild(summary);
}

// #1–3 / #4 / #5 / #6: личный кабинет
export function renderAccount(view) {
    elements.navOrdersButton.disabled = !view.isLoggedIn;
    elements.navBankButton.disabled = !view.isLoggedIn || view.profile === null;

    if (!view.isLoggedIn || view.profile === null) {
        elements.topUser.textContent = "Гость";
        elements.accountGuest.hidden = false;
        elements.accountUser.hidden = true;
        elements.ordersCount.textContent = "";
        elements.accountEmpty.textContent = "";

        if (view.profileLoadError) {
            elements.savedProfileHint.textContent = "Сохранённый профиль (os_profile) повреждён: регистрация и вход заблокированы, данные не перезаписаны.";
        } else if (view.savedProfile !== null) {
            elements.savedProfileHint.textContent = "Сохранённый профиль: " + view.savedProfile.name + " — " + view.savedProfile.email + ". Введите этот email для входа.";
        } else {
            elements.savedProfileHint.textContent = "Учебный профиль ещё не создан. Зарегистрируйтесь один раз, чтобы открыть банк, историю и Checkout.";
        }

        return;
    }

    let profile = view.profile;
    elements.topUser.textContent = profile.name;
    elements.accountGuest.hidden = true;
    elements.accountUser.hidden = false;
    elements.accountTitle.textContent = "Кабинет: " + profile.name;
    elements.accountEmail.textContent = profile.email;
    elements.accountAvatar.textContent = profile.name.trim().charAt(0).toUpperCase();
    elements.ordersCount.textContent = "Оформленных заказов: " + view.userOrdersCount;
    elements.accountEmpty.textContent = view.userOrdersCount === 0 ? "У вас пока нет заказов" : "";
}

// #1–3 / #4 / #5 / #6: история заказов по подготовленным карточкам
export function renderOrders(view) {
    let list = elements.ordersList;
    list.innerHTML = "";

    if (!view.isLoggedIn || view.profile === null) {
        elements.ordersMessage.textContent = "История доступна только после учебного входа.";
        return;
    }

    if (view.ordersLoadError) {
        elements.ordersMessage.textContent = "Не удалось прочитать заказы (os_orders). История недоступна, данные не перезаписаны.";
        return;
    }

    if (view.cards.length === 0) {
        elements.ordersMessage.textContent = "У вас пока нет заказов.";
        return;
    }

    elements.ordersMessage.textContent = "Всего заказов: " + view.cards.length;

    for (let i = 0; i < view.cards.length; i++) {
        let cardData = view.cards[i];
        let order = cardData.order;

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

        let paid = cardData.paid;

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
        stageLine.appendChild(createStageBadge(cardData.stage));
        card.appendChild(stageLine);

        if (paid === true) {
            let paymentTransaction = cardData.paymentTransaction;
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
            payButton.addEventListener("click", (function (orderId) {
                return function () {
                    actions.payOrder(orderId);
                };
            })(order.id));
            card.appendChild(payButton);
        }

        list.appendChild(card);
    }
}

// #4 / #6: счета и история операций по готовому описанию
export function renderBank(view) {
    elements.navBankButton.disabled = view.navDisabled;

    if (!view.accessible) {
        elements.debitBalance.textContent = "—";
        elements.creditLimit.textContent = "—";
        elements.creditDebt.textContent = "—";
        elements.creditAvailable.textContent = "—";
        elements.transactionsList.innerHTML = "";
        elements.transactionsEmpty.hidden = false;
        elements.transactionsEmpty.textContent = view.emptyText;
        setMessage(elements.bankMessage, view.message, true);
        return;
    }

    setMessage(elements.bankMessage, "", true);
    elements.debitBalance.textContent = formatPrice(view.bank.debitBalance);
    elements.creditLimit.textContent = formatPrice(view.bank.creditLimit);
    elements.creditDebt.textContent = formatPrice(view.bank.creditDebt);
    elements.creditAvailable.textContent = formatPrice(view.available);

    elements.transactionsList.innerHTML = "";
    elements.transactionsEmpty.hidden = view.rows.length > 0;
    elements.transactionsEmpty.textContent = "Операций пока нет";

    for (let i = 0; i < view.rows.length; i++) {
        let transaction = view.rows[i];

        let row = document.createElement("div");
        row.className = "transaction-row";

        let type = document.createElement("span");
        type.className = "transaction-type";
        type.textContent = "№" + transaction.id + " • " + transaction.typeLabel;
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

        elements.transactionsList.appendChild(row);
    }
}

// #5: список категорий в форме товара
export function renderProductCategoryOptions(categories, preferredValue) {
    let select = elements.productCategory;
    let current = preferredValue === undefined ? select.value : preferredValue;
    select.innerHTML = "";

    for (let i = 0; i < categories.length; i++) {
        let option = document.createElement("option");
        option.value = categories[i];
        option.textContent = categories[i];
        select.appendChild(option);
    }

    if (current !== "" && current !== undefined && categories.indexOf(current) !== -1) {
        select.value = current;
    } else if (categories.length > 0) {
        select.value = categories[0];
    }
}

// #5: сброс формы товара
export function resetProductForm(categories) {
    elements.productForm.reset();
    elements.productLookupId.value = "";
    elements.productEditId.value = "";
    elements.productFormTitle.textContent = "Новый товар";
    elements.productSave.textContent = "Добавить товар";
    elements.productCancel.hidden = true;
    renderProductCategoryOptions(categories, "");
    setMessage(elements.productMessage, "", true);
}

// #5: загрузка товара в форму редактирования
export function fillProductForm(product, categories) {
    elements.productLookupId.value = product.id;
    elements.productEditId.value = product.id;
    elements.productName.value = product.name;
    renderProductCategoryOptions(categories, product.category);
    elements.productPrice.value = product.price;
    elements.productFormTitle.textContent = "Изменение товара ID " + product.id;
    elements.productSave.textContent = "Сохранить изменения";
    elements.productCancel.hidden = false;
    setMessage(elements.productMessage, "", true);
    elements.productForm.scrollIntoView({ block: "start" });
}

// #5: таблица товаров в админ-панели (список уже отсортирован main)
export function renderProductsTable(view) {
    let tbody = elements.productsTbody;
    tbody.innerHTML = "";

    if (view.catalogLoadError) {
        elements.productsCount.textContent = "";
        setMessage(elements.productsMessage,
            "Каталог (os_catalog) повреждён или недоступен. Изменения заблокированы, данные не перезаписаны.",
            true);
        return;
    }

    let list = view.products;
    let activeCount = 0;
    let archivedCount = 0;

    for (let i = 0; i < list.length; i++) {
        if (list[i].isArchived) {
            archivedCount++;
        } else {
            activeCount++;
        }
    }

    elements.productsCount.textContent = "Всего: " + list.length +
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
        let actionsBox = document.createElement("div");
        actionsBox.className = "row-actions";

        let editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "small-btn";
        editButton.textContent = "Изменить";
        editButton.addEventListener("click", (function (id) {
            return function () {
                actions.startProductEdit(id);
            };
        })(product.id));
        actionsBox.appendChild(editButton);

        let archiveButton = document.createElement("button");
        archiveButton.type = "button";
        archiveButton.className = "small-btn secondary";
        archiveButton.textContent = product.isArchived ? "Восстановить" : "В архив";
        archiveButton.addEventListener("click", (function (id) {
            return function () {
                actions.toggleProductArchive(id);
            };
        })(product.id));
        actionsBox.appendChild(archiveButton);

        let deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "small-btn danger";
        deleteButton.textContent = "Удалить";
        deleteButton.addEventListener("click", (function (id) {
            return function () {
                actions.deleteProduct(id);
            };
        })(product.id));
        actionsBox.appendChild(deleteButton);

        actionsCell.appendChild(actionsBox);
        row.appendChild(actionsCell);
        tbody.appendChild(row);
    }
}

// #5: список категорий в админ-панели (counts — параллельный массив чисел)
export function renderCategories(view) {
    let container = elements.categoriesList;
    container.innerHTML = "";

    if (view.catalogLoadError) {
        setMessage(elements.categoriesMessage, "Каталог (os_catalog) повреждён. Управление категориями недоступно.", true);
        return;
    }

    if (view.categories.length === 0) {
        let empty = document.createElement("p");
        empty.className = "hint";
        empty.textContent = "Категорий пока нет";
        container.appendChild(empty);
        return;
    }

    for (let i = 0; i < view.categories.length; i++) {
        let category = view.categories[i];
        let row = document.createElement("div");
        row.className = "category-row";

        let input = document.createElement("input");
        input.type = "text";
        input.className = "category-name-input";
        input.value = category;
        row.appendChild(input);

        let count = document.createElement("span");
        count.className = "category-count";
        count.textContent = "Товаров: " + view.counts[i];
        row.appendChild(count);

        let saveButton = document.createElement("button");
        saveButton.type = "button";
        saveButton.className = "small-btn";
        saveButton.textContent = "Переименовать";
        saveButton.addEventListener("click", (function (oldName, inputElement) {
            return function () {
                actions.renameCategory(oldName, inputElement.value);
            };
        })(category, input));
        row.appendChild(saveButton);

        let deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "small-btn danger";
        deleteButton.textContent = "Удалить";
        deleteButton.addEventListener("click", (function (name) {
            return function () {
                actions.deleteCategory(name);
            };
        })(category));
        row.appendChild(deleteButton);

        container.appendChild(row);
    }
}

// #5 / #6: заказы и стадии в админ-панели (view — результат describeAdminOrdersView)
export function renderAdminOrders(view) {
    let list = elements.adminOrdersList;
    list.innerHTML = "";

    if (!view.isAdmin) {
        setMessage(elements.adminOrdersMessage, "Режим администратора не включён.", true);
        return;
    }

    if (view.ordersLoadError) {
        setMessage(elements.adminOrdersMessage,
            "Не удалось прочитать заказы (os_orders). Таблица недоступна, данные не перезаписаны.",
            true);
        return;
    }

    if (view.message !== "") {
        setMessage(elements.adminOrdersMessage, view.message, view.isError);
    }

    for (let i = 0; i < view.cards.length; i++) {
        let order = view.cards[i].order;
        let paid = view.cards[i].paid;
        let stage = view.cards[i].stage;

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
        applyButton.disabled = view.orderAdminLoadError;
        applyButton.addEventListener("click", (function (orderId, selectRef) {
            return function () {
                actions.applyOrderStage(orderId, selectRef.value);
            };
        })(order.id, stageSelect));
        stageRow.appendChild(applyButton);

        card.appendChild(stageRow);
        list.appendChild(card);
    }
}

// #5 / #6: аналитика (data === null при ошибках чтения)
export function renderAnalytics(view) {
    elements.topProductsList.innerHTML = "";

    if (view.errors.length > 0) {
        elements.statActiveProducts.textContent = "—";
        elements.statArchivedProducts.textContent = "—";
        elements.statTotalOrders.textContent = "—";
        elements.statPaidOrders.textContent = "—";
        elements.statUnpaidOrders.textContent = "—";
        elements.statSales.textContent = "—";
        elements.statAverage.textContent = "—";
        elements.statUnits.textContent = "—";
        elements.topProductsEmpty.hidden = false;
        elements.topProductsEmpty.textContent = "Данные недоступны";
        setMessage(elements.analyticsMessage,
            "Расчёт аналитики недоступен: повреждены или не прочитаны " + view.errors.join(", ") + ". Вымышленные нули не выводятся.",
            true);
        return;
    }

    let data = view.data;
    elements.statActiveProducts.textContent = data.active;
    elements.statArchivedProducts.textContent = data.archived;
    elements.statTotalOrders.textContent = data.totalOrders;
    elements.statPaidOrders.textContent = data.paidOrders;
    elements.statUnpaidOrders.textContent = data.unpaidOrders;
    elements.statSales.textContent = formatPrice(data.sales);
    elements.statAverage.textContent = formatAverage(data.average);
    elements.statUnits.textContent = data.units;
    setMessage(elements.analyticsMessage, "", true);

    if (data.top.length === 0) {
        elements.topProductsEmpty.hidden = false;
        elements.topProductsEmpty.textContent = "Продаж пока нет";
        return;
    }

    elements.topProductsEmpty.hidden = true;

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

        elements.topProductsList.appendChild(row);
    }
}

// #1–3 / #4 / #5: переключение видимого раздела
export function showView(name) {
    let views = document.querySelectorAll(".view");

    for (let i = 0; i < views.length; i++) {
        views[i].classList.toggle("active", views[i].id === "view-" + name);
    }

    let navButtons = document.querySelectorAll(".nav-btn");

    for (let i = 0; i < navButtons.length; i++) {
        navButtons[i].classList.toggle("active", navButtons[i].getAttribute("data-view") === name);
    }

    window.scrollTo(0, 0);
}

// #1–3 / #5: отметка активной кнопки сортировки
export function markActiveSortButton(activeButton) {
    let sortButtons = document.querySelectorAll(".sort-btn");

    for (let i = 0; i < sortButtons.length; i++) {
        sortButtons[i].classList.remove("active");
    }

    if (activeButton !== null) {
        activeButton.classList.add("active");
    }
}

// #1–3: снятие активной сортировки (при сбросе фильтров)
export function clearActiveSortButtons() {
    markActiveSortButton(null);
}

// #4 / #5: загрузка Google Identity Services и отрисовка кнопки входа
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

export function initGoogleSignIn(clientId, onCredential) {
    if (clientId === "") {
        elements.googleSignIn.hidden = true;
        elements.googleSignInNote.textContent = "Вход через Google не настроен: добавьте Client ID в index.html.";
        return;
    }

    elements.googleSignInNote.textContent = "Загрузка входа Google…";

    loadGoogleIdentityScript(function (loaded) {
        if (!loaded) {
            elements.googleSignInNote.textContent = "Не удалось загрузить Google Sign-In. Проверьте подключение к интернету.";
            return;
        }

        if (!window.google || !google.accounts || !google.accounts.id) {
            elements.googleSignInNote.textContent = "Google Sign-In недоступен в этом браузере.";
            return;
        }

        try {
            google.accounts.id.initialize({
                client_id: clientId,
                callback: onCredential,
                auto_select: false,
                cancel_on_tap_outside: true,
                ux_mode: "popup",
                locale: "ru"
            });

            elements.googleSignIn.innerHTML = "";

            google.accounts.id.renderButton(elements.googleSignIn, {
                type: "standard",
                theme: "outline",
                size: "large",
                text: "signin_with",
                shape: "rectangular",
                logo_alignment: "left",
                width: 300,
                locale: "ru"
            });
            elements.googleSignIn.hidden = false;
            elements.googleSignInNote.textContent = "Официальный вход Google: аккаунт выбирается в окне Google.";
        } catch (error) {
            elements.googleSignIn.hidden = true;
            elements.googleSignInNote.textContent = "Не удалось инициализировать вход Google. Проверьте Client ID.";
        }
    });
}

// #4: отключение авто-выбора Google
export function disableGoogleAutoSelect() {
    if (window.google && google.accounts && google.accounts.id) {
        google.accounts.id.disableAutoSelect();
    }
}

// #1–3 / #5 / #6: вспомогательные операции форм (только DOM)
export function uncheckPaymentRadios() {
    let paymentRadios = document.querySelectorAll('input[name="payment"]');

    for (let i = 0; i < paymentRadios.length; i++) {
        paymentRadios[i].checked = false;
    }
}

export function getCheckedPaymentValue() {
    let paymentInput = document.querySelector('input[name="payment"]:checked');
    return paymentInput === null ? null : paymentInput.value;
}

export function resetCheckoutForm() {
    elements.checkoutForm.reset();
    uncheckPaymentRadios();
}

export function showCheckoutPanel(profileName, data) {
    elements.checkoutName.value = profileName;
    elements.checkoutAddress.value = "";
    uncheckPaymentRadios();
    renderCheckoutPreview(data);
    elements.checkoutPanel.hidden = false;
    elements.checkoutPanel.scrollIntoView({ block: "start" });
}

export function hideCheckoutPanel() {
    elements.checkoutPanel.hidden = true;
}

export function showCheckoutSuccess(text) {
    elements.checkoutSuccess.textContent = text;
    elements.checkoutSuccess.hidden = false;
    elements.checkoutSuccess.scrollIntoView({ block: "center" });
}

export function scrollFormIntoView() {
    elements.productForm.scrollIntoView({ block: "start" });
}
