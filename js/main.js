// #7 / #1–3 / #4 / #5 / #6: точка входа приложения Online Shopping (Frontend v7.0).
// Только запуск, подписка на события через addEventListener, вызов логики модулей,
// подтверждённое сохранение через store и обновление интерфейса через ui.
// Другие модули main.js не импортируют.

import {
    addProduct as addProductToCatalog,
    addCategory as addCategoryToCatalog,
    copyProducts,
    countProductsInCategory,
    findProductById,
    loadSeedProducts,
    productUsedInCart,
    productUsedInOrders,
    removeCategory as removeCategoryFromCatalog,
    removeProduct as removeProductFromCatalog,
    renameCategory as renameCategoryInCatalog,
    selectVisibleProducts,
    toggleProductArchive as buildArchiveCatalog,
    updateProduct as updateProductInCatalog,
    validateNewCategory,
    validateProductDraft
} from "./catalog.js";
import { parsePriceFilterText, readPositiveId } from "./validators.js";
import { formatPrice } from "./format.js";
import {
    buildCheckoutItems,
    calculateCart,
    cartHasUnavailable,
    changeQuantity as changeQuantityInCart,
    findCartIndex,
    addProductToCart as addProductToCartLogic,
    removeFromCart as removeFromCartLogic
} from "./cart.js";
import {
    googleAccount,
    loginAccount,
    registerAccount
} from "./account.js";
import {
    buildOrder,
    currentUserOrders,
    findOrderById,
    validateCheckoutForm
} from "./orders.js";
import {
    checkBankAccess,
    creditToDebit as creditToDebitOperation,
    debitToCredit as debitToCreditOperation,
    describeBankView,
    findPaymentTransaction,
    isOrderPaid,
    payOrder as payOrderOperation,
    readAmount,
    topUp as topUpOperation,
    transactionLabel
} from "./bank.js";
import {
    changeOrderStage,
    describeAdminOrdersView,
    orderFulfillmentStatus
} from "./admin.js";
import {
    computeAnalytics,
    countSoldUnits,
    getAnalyticsErrors
} from "./analytics.js";
import * as store from "./store.js";
import * as ui from "./ui.js";

const elements = ui.elements;

// #4: настройки Google-входа из meta-тегов страницы
const googleClientIdMeta = document.querySelector('meta[name="google-client-id"]');
const GOOGLE_CLIENT_ID = googleClientIdMeta === null ? "" : googleClientIdMeta.content.trim();
const googleAllowedEmailMeta = document.querySelector('meta[name="google-allowed-email"]');
const GOOGLE_ALLOWED_EMAIL = googleAllowedEmailMeta === null ? "" : googleAllowedEmailMeta.content.trim().toLowerCase();

// Вспомогательные проверки состояния сеанса
function isLoggedInUser() {
    let state = store.getState();
    return state.isLoggedIn && state.profile !== null;
}

function getBankAccessInput() {
    let state = store.getState();
    return {
        isLoggedIn: state.isLoggedIn,
        profile: state.profile,
        bank: state.bank,
        bankLoadError: state.bankLoadError
    };
}

// #5 / #6: обновление каталога и счётчика
function refreshCategoryButtons() {
    let state = store.getState();

    if (state.selectedCategory !== "all" && state.catalog.categories.indexOf(state.selectedCategory) === -1) {
        store.setSelectedCategory("all");
    }

    ui.renderCategoryButtons(state.catalog.categories, state.selectedCategory);
}

function refreshProductCategoryOptions(preferredValue) {
    ui.renderProductCategoryOptions(store.getState().catalog.categories, preferredValue);
}

function refreshCatalog() {
    let state = store.getState();
    let list = selectVisibleProducts(state.catalog.products, {
        selectedCategory: state.selectedCategory,
        sortDirection: state.sortDirection,
        searchQuery: state.searchQuery,
        minPrice: state.minPrice,
        maxPrice: state.maxPrice
    });

    ui.renderProducts(list, {
        catalogLoadError: state.catalogLoadError,
        getSoldUnits: function (productId) {
            let current = store.getState();
            return countSoldUnits(productId, {
                orders: current.orders,
                bank: current.bank,
                ordersLoadError: current.ordersLoadError,
                bankLoadError: current.bankLoadError
            });
        }
    });
}

// #1–3 / #5: сброс выбранного товара
function clearSelectedProduct() {
    store.setSelectedProduct(null);
    ui.clearProductDetails();
}

// #1–3 / #5: показ карточки товара по ID
function showDetails(id) {
    let state = store.getState();
    let product = findProductById(state.catalog.products, id);

    if (product === null) {
        clearSelectedProduct();
        ui.setMessage(elements.detailsMessage, "Товар с ID " + id + " не найден.", true);
        return;
    }

    store.setSelectedProduct(product.id);
    ui.renderProductDetails(product);
}

// #5: выбор категории фильтра
function selectCategory(name) {
    store.setSelectedCategory(name);
    clearSelectedProduct();
    refreshCategoryButtons();
    refreshCatalog();
}

// #1–3: применение фильтров
function applyFilters() {
    let minResult = parsePriceFilterText(elements.minPriceInput.value);
    let maxResult = parsePriceFilterText(elements.maxPriceInput.value);

    if ((minResult.used && minResult.value === null) || (maxResult.used && maxResult.value === null)) {
        ui.setMessage(elements.filterMessage, "Цена должна быть неотрицательным числом. Фильтр не применён.", true);
        return;
    }

    if (minResult.value !== null && maxResult.value !== null && minResult.value > maxResult.value) {
        ui.setMessage(elements.filterMessage, "Минимальная цена не может быть больше максимальной. Фильтр не применён.", true);
        return;
    }

    store.applyCatalogFilters({
        searchQuery: elements.searchInput.value.trim(),
        minPrice: minResult.value,
        maxPrice: maxResult.value
    });
    ui.setMessage(elements.filterMessage, "", true);
    clearSelectedProduct();
    refreshCatalog();
}

// #1–3 / #5: сброс фильтров
function resetFilters() {
    elements.searchInput.value = "";
    elements.minPriceInput.value = "";
    elements.maxPriceInput.value = "";
    elements.detailsInput.value = "";

    store.resetCatalogFilters();
    refreshCategoryButtons();
    ui.clearActiveSortButtons();
    clearSelectedProduct();
    ui.setMessage(elements.filterMessage, "Фильтры сброшены.", false);
    refreshCatalog();
}

// #1–3 / #4 / #5 / #6: отрисовка корзины по единому расчёту
function refreshCart() {
    let state = store.getState();

    if (state.cartLoadError) {
        ui.renderCart({ cartLoadError: true, data: null });
        return;
    }

    ui.renderCart({
        cartLoadError: false,
        data: calculateCart(state.cart, state.catalog.products)
    });
}

// #4 / #5 / #6: отрисовка личного кабинета
function refreshAccount() {
    let state = store.getState();
    let userOrdersCount = currentUserOrders(state.orders, state.profile).length;

    ui.renderAccount({
        isLoggedIn: state.isLoggedIn,
        profile: state.profile,
        savedProfile: state.savedProfile,
        profileLoadError: state.profileLoadError,
        userOrdersCount: userOrdersCount
    });
}

// #1–3 / #4 / #5 / #6: история заказов с признаком оплаты из bank и стадией из admin
function refreshOrders() {
    let state = store.getState();
    let cards = [];

    if (state.isLoggedIn && state.profile !== null && !state.ordersLoadError) {
        let userOrders = currentUserOrders(state.orders, state.profile);

        for (let i = 0; i < userOrders.length; i++) {
            let order = userOrders[i];
            let paid = state.bankLoadError ? null : isOrderPaid(order, state.bank, state.bankLoadError);
            let stage = state.orderAdminLoadError ? null : orderFulfillmentStatus(state.orderAdmin, order.id);
            let paymentTransaction = paid === true ? findPaymentTransaction(order, state.bank, state.bankLoadError) : null;

            cards.push({
                order: order,
                paid: paid,
                stage: stage,
                paymentTransaction: paymentTransaction
            });
        }
    }

    ui.renderOrders({
        isLoggedIn: state.isLoggedIn,
        profile: state.profile,
        ordersLoadError: state.ordersLoadError,
        cards: cards
    });
}

// #4 / #6: счета и история операций (view готовит bank.describeBankView)
function refreshBank() {
    let state = store.getState();
    let view = describeBankView({
        isLoggedIn: state.isLoggedIn,
        profile: state.profile,
        bank: state.bank,
        bankLoadError: state.bankLoadError
    });
    let rows = [];

    if (view.accessible) {
        for (let i = view.bank.transactions.length - 1; i >= 0; i--) {
            let transaction = view.bank.transactions[i];
            rows.push({
                id: transaction.id,
                typeLabel: transactionLabel(transaction),
                amount: transaction.amount,
                interest: transaction.interest,
                debitAfter: transaction.debitAfter,
                debtAfter: transaction.debtAfter,
                createdAt: transaction.createdAt
            });
        }
    }

    ui.renderBank({
        navDisabled: view.navDisabled,
        accessible: view.accessible,
        mode: view.mode,
        emptyText: view.emptyText,
        message: view.message,
        bank: view.bank,
        available: view.available,
        rows: rows
    });
}

// #5: таблица товаров админ-панели
function refreshProductsTable() {
    let state = store.getState();

    if (state.catalogLoadError) {
        ui.renderProductsTable({ catalogLoadError: true, products: [] });
        return;
    }

    let list = copyProducts(state.catalog.products);
    list.sort(function (a, b) {
        return a.id - b.id;
    });

    ui.renderProductsTable({ catalogLoadError: false, products: list });
}

// #5: категории админ-панели
function refreshCategories() {
    let state = store.getState();

    if (state.catalogLoadError) {
        ui.renderCategories({ catalogLoadError: true, categories: [], counts: [] });
        return;
    }

    let counts = [];

    for (let i = 0; i < state.catalog.categories.length; i++) {
        counts.push(countProductsInCategory(state.catalog, state.catalog.categories[i]));
    }

    ui.renderCategories({
        catalogLoadError: false,
        categories: state.catalog.categories,
        counts: counts
    });
}

// #5 / #6: заказы и стадии в админ-панели
function refreshAdminOrders() {
    let state = store.getState();
    let view = describeAdminOrdersView({
        orders: state.orders,
        orderAdmin: state.orderAdmin,
        bank: state.bank,
        ordersLoadError: state.ordersLoadError,
        bankLoadError: state.bankLoadError,
        orderAdminLoadError: state.orderAdminLoadError,
        isAdmin: state.isAdmin,
        paidFilter: elements.ordersPaidFilter.value,
        stageFilter: elements.ordersStageFilter.value
    });

    ui.renderAdminOrders({
        isAdmin: state.isAdmin,
        ordersLoadError: state.ordersLoadError,
        orderAdminLoadError: state.orderAdminLoadError,
        message: view.message,
        isError: view.isError,
        cards: view.cards
    });
}

// #5 / #6: аналитика по оплаченным заказам
function refreshAnalytics() {
    let state = store.getState();
    let errors = getAnalyticsErrors({
        catalogLoadError: state.catalogLoadError,
        ordersLoadError: state.ordersLoadError,
        bankLoadError: state.bankLoadError
    });

    if (errors.length > 0) {
        ui.renderAnalytics({ errors: errors, data: null });
        return;
    }

    ui.renderAnalytics({
        errors: errors,
        data: computeAnalytics({
            catalog: state.catalog,
            orders: state.orders,
            bank: state.bank,
            bankLoadError: state.bankLoadError
        })
    });
}

// #5: после подтверждённого сохранения каталога
function refreshAfterCatalogChange() {
    refreshCategoryButtons();
    refreshProductCategoryOptions();
    refreshCatalog();
    refreshProductsTable();
    refreshCategories();
    refreshCart();
    refreshAnalytics();
}

// #4 / #5 / #6: после подтверждённого сохранения банка
function refreshAfterBankChange() {
    refreshBank();
    refreshOrders();

    let state = store.getState();

    if (state.isAdmin) {
        refreshAdminOrders();
        refreshAnalytics();
    }
}

// #1–3 / #4 / #5: переключение разделов с проверкой доступа
function navigateToView(name) {
    let state = store.getState();
    let target = name;

    if (target === "orders" && (!state.isLoggedIn || state.profile === null)) {
        ui.setMessage(elements.accountMessage, "История заказов доступна только после входа.", true);
        target = "account";
    }

    if (target === "bank" && (!state.isLoggedIn || state.profile === null)) {
        ui.setMessage(elements.accountMessage, "Банк доступен только после учебного входа.", true);
        target = "account";
    }

    if (target.indexOf("admin-") === 0) {
        if (!state.isLoggedIn || state.profile === null) {
            ui.setMessage(elements.accountMessage, "Режим администратора доступен только после учебного входа.", true);
            target = "account";
        } else if (!state.isAdmin) {
            ui.setMessage(elements.accountMessage, "Сначала включите «Режим администратора» в личном кабинете.", true);
            target = "account";
        }
    }

    ui.showView(target);

    if (target === "cart") {
        refreshCart();
    } else if (target === "account") {
        refreshAccount();
    } else if (target === "bank") {
        refreshBank();
    } else if (target === "orders") {
        refreshOrders();
    } else if (target === "admin-products") {
        refreshProductsTable();
        refreshProductCategoryOptions();
    } else if (target === "admin-categories") {
        refreshCategories();
    } else if (target === "admin-orders") {
        refreshAdminOrders();
    } else if (target === "admin-analytics") {
        refreshAnalytics();
    }
}

// ---------------------------------------------------------------------------
// Каталог и корзина: действия
// ---------------------------------------------------------------------------

// #1–3 / #5: показать товар по ID из поля
function showDetailsFromInput() {
    let id = readPositiveId(elements.detailsInput.value);

    if (id === null) {
        clearSelectedProduct();
        ui.setMessage(elements.detailsMessage, "Введите корректный ID товара (целое число больше 0).", true);
        return;
    }

    showDetails(id);
}

// #1–3 / #5: добавление товара по ID из блока деталей
function addToCartFromDetails() {
    let state = store.getState();

    if (state.selectedProductId === null) {
        ui.setMessage(elements.detailsMessage, "Сначала выберите товар по ID.", true);
        return;
    }

    handleAddToCart(state.selectedProductId, elements.detailsMessage);
}

// #6: проверка возможности менять корзину
function cartWritable(messageElement) {
    if (store.getState().cartLoadError) {
        ui.setMessage(messageElement,
            "Сохранённая корзина (os_cart) повреждена или недоступна. Действие отклонено, данные не перезаписаны.",
            true);
        return false;
    }

    return true;
}

// #5 / #6: добавление товара в корзину
function handleAddToCart(productId, messageElement) {
    if (!cartWritable(messageElement)) {
        return;
    }

    let state = store.getState();
    let result = addProductToCartLogic(state.cart, state.catalog.products, productId);

    if (!result.ok) {
        ui.setMessage(messageElement, result.message, true);
        return;
    }

    let saved = store.commitCart(result.nextCart);

    if (!saved.ok) {
        ui.setMessage(messageElement, "Не удалось сохранить корзину (os_cart). Данные не изменены.", true);
        return;
    }

    refreshCart();
    ui.setMessage(messageElement, result.message, false);
}

// #1–3 / #6: изменение количества товара
function handleQuantityChange(productId, delta) {
    if (!cartWritable(elements.cartMessage)) {
        return;
    }

    let result = changeQuantityInCart(store.getState().cart, productId, delta);

    if (!result.ok) {
        ui.setMessage(elements.cartMessage, result.message, true);
        return;
    }

    let saved = store.commitCart(result.nextCart);

    if (!saved.ok) {
        ui.setMessage(elements.cartMessage, "Не удалось сохранить корзину (os_cart). Данные не изменены.", true);
        return;
    }

    refreshCart();
    ui.setMessage(elements.cartMessage, result.message, false);
}

// #1–3 / #6: удаление позиции из корзины
function handleRemoveFromCart(productId) {
    if (!cartWritable(elements.cartMessage)) {
        return;
    }

    let result = removeFromCartLogic(store.getState().cart, productId);

    if (!result.ok) {
        ui.setMessage(elements.cartMessage, result.message, true);
        return;
    }

    let saved = store.commitCart(result.nextCart);

    if (!saved.ok) {
        ui.setMessage(elements.cartMessage, "Не удалось сохранить корзину (os_cart). Данные не изменены.", true);
        return;
    }

    refreshCart();
    ui.setMessage(elements.cartMessage, result.message, false);
}

// #1–3 / #6: очистка корзины
function clearCart() {
    if (!cartWritable(elements.cartMessage)) {
        return;
    }

    if (store.getState().cart.length === 0) {
        ui.setMessage(elements.cartMessage, "Корзина уже пуста.", true);
        return;
    }

    let saved = store.commitCart([]);

    if (!saved.ok) {
        ui.setMessage(elements.cartMessage, "Не удалось сохранить корзину (os_cart). Данные не изменены.", true);
        return;
    }

    ui.hideCheckoutPanel();
    elements.checkoutSuccess.hidden = true;
    refreshCart();
    ui.setMessage(elements.cartMessage, "Корзина очищена. Каталог и фильтры не изменены.", false);
}

function readCartActionId() {
    let id = readPositiveId(elements.cartActionId.value);

    if (id === null) {
        ui.setMessage(elements.cartMessage, "Введите корректный ID позиции.", true);
        return null;
    }

    return id;
}

// ---------------------------------------------------------------------------
// Checkout: действия
// ---------------------------------------------------------------------------

// #1–3 / #5 / #6: открытие Checkout
function openCheckout() {
    ui.setMessage(elements.cartMessage, "", true);
    ui.setMessage(elements.checkoutMessage, "", true);
    elements.checkoutSuccess.hidden = true;

    if (!cartWritable(elements.cartMessage)) {
        ui.hideCheckoutPanel();
        return;
    }

    let state = store.getState();

    if (state.cart.length === 0) {
        ui.hideCheckoutPanel();
        ui.setMessage(elements.cartMessage, "Добавьте товары в корзину.", true);
        return;
    }

    if (!state.isLoggedIn || state.profile === null) {
        ui.hideCheckoutPanel();
        ui.setMessage(elements.cartMessage, "Для оформления заказа выполните учебный вход. Корзина сохранена.", true);
        ui.setMessage(elements.loginMessage, "Войдите, чтобы оформить заказ. Корзина не очищена.", false);
        navigateToView("account");
        return;
    }

    if (cartHasUnavailable(state.cart, state.catalog.products)) {
        ui.hideCheckoutPanel();
        ui.setMessage(elements.cartMessage,
            "В корзине есть недоступные товары. Удалите их или восстановите товар в админ-панели — новый заказ не создан.",
            true);
        return;
    }

    if (state.ordersLoadError) {
        ui.hideCheckoutPanel();
        ui.setMessage(elements.cartMessage,
            "История заказов (os_orders) повреждена или не прочитана. Оформление заказа недоступно, сохранённые данные не перезаписаны.",
            true);
        return;
    }

    ui.showCheckoutPanel(state.profile.name, calculateCart(state.cart, state.catalog.products));
}

// #1–3 / #5: создание заказа
function handleCheckoutSubmit(event) {
    event.preventDefault();
    ui.setMessage(elements.checkoutMessage, "", true);

    let state = store.getState();

    if (!state.isLoggedIn || state.profile === null) {
        ui.setMessage(elements.checkoutMessage, "Для оформления заказа выполните учебный вход.", true);
        return;
    }

    if (state.cart.length === 0) {
        ui.setMessage(elements.checkoutMessage, "Добавьте товары в корзину.", true);
        return;
    }

    if (state.ordersLoadError) {
        let message = "История заказов (os_orders) повреждена или не прочитана. Новый заказ не создан, сохранённые данные не перезаписаны.";
        ui.setMessage(elements.checkoutMessage, message, true);
        ui.setMessage(elements.cartMessage, message, true);
        return;
    }

    let checkoutData = buildCheckoutItems(state.cart, state.catalog.products);
    let paymentMethod = ui.getCheckedPaymentValue();
    let validation = validateCheckoutForm({
        loggedIn: state.isLoggedIn,
        profile: state.profile,
        cartLength: state.cart.length,
        checkoutData: checkoutData,
        recipientName: elements.checkoutName.value,
        address: elements.checkoutAddress.value,
        paymentMethod: paymentMethod
    });

    if (!validation.ok) {
        ui.setMessage(elements.checkoutMessage, validation.message, true);
        return;
    }

    let order = buildOrder(state.orders, state.profile, checkoutData, paymentMethod);
    let nextOrders = state.orders.slice();
    nextOrders.push(order);

    let savedOrders = store.commitOrders(nextOrders);

    if (!savedOrders.ok) {
        ui.setMessage(elements.checkoutMessage, "Не удалось сохранить историю заказов. Корзина не очищена, заказ не создан.", true);
        return;
    }

    let savedCart = store.commitCart([]);

    if (!savedCart.ok) {
        ui.setMessage(elements.checkoutMessage, "Заказ сохранён, но не удалось очистить корзину (os_cart).", true);
        return;
    }

    ui.hideCheckoutPanel();
    ui.resetCheckoutForm();
    refreshCart();
    refreshAccount();
    refreshOrders();

    if (store.getState().isAdmin) {
        refreshAdminOrders();
        refreshAnalytics();
    }

    ui.showCheckoutSuccess(
        "Заказ №" + order.id + " • " + formatPrice(order.total) + " • " + order.status + "\n" +
        "Учебный заказ создан. Оплата не выполнялась."
    );
}

// #1–3: возврат к корзине
function backToCart() {
    ui.hideCheckoutPanel();
    ui.setMessage(elements.checkoutMessage, "", true);
    ui.setMessage(elements.cartMessage, "", true);
}

// ---------------------------------------------------------------------------
// Профиль, вход и Google
// ---------------------------------------------------------------------------

// #5: сброс административного режима и форм
function resetAdminUi() {
    store.setAdminMode(false);
    elements.adminNav.hidden = true;
    elements.adminBar.hidden = true;
    ui.setMessage(elements.adminModeMessage, "", true);
    ui.resetProductForm(store.getState().catalog.categories);
}

// #4 / #5 / #6: завершение входа
function completeLogin(userProfile) {
    resetAdminUi();
    store.login(userProfile);
    elements.registerForm.reset();
    elements.loginForm.reset();

    let bankResult = store.ensureBankState();

    if (!bankResult.ok && bankResult.reason === "load-error") {
        ui.setMessage(elements.bankMessage,
            "Сохранённые банковские данные повреждены. Счета не перезаписаны, операции заблокированы.",
            true);
    } else if (!bankResult.ok && bankResult.reason === "storage") {
        ui.setMessage(elements.bankMessage, "Не удалось создать учебные счета. Проверьте localStorage.", true);
    }

    refreshCart();
    refreshAccount();
    refreshOrders();
    refreshBank();
    navigateToView("account");
}

// #4 / #5 / #6: выход из профиля
function leaveUser(message) {
    ui.disableGoogleAutoSelect();
    resetAdminUi();
    store.logout();
    refreshCart();
    elements.registerForm.reset();
    elements.loginForm.reset();
    refreshAccount();
    refreshOrders();
    refreshBank();
    navigateToView("account");
    ui.setMessage(elements.accountMessage, message, false);
}

// #1–3 / #4 / #6: регистрация профиля
function handleRegister(event) {
    event.preventDefault();
    ui.setMessage(elements.registerMessage, "", true);

    let state = store.getState();
    let result = registerAccount({
        name: elements.registerName.value,
        email: elements.registerEmail.value,
        emailValid: elements.registerEmail.checkValidity(),
        savedProfile: state.savedProfile,
        profileLoadError: state.profileLoadError
    });

    if (!result.ok) {
        if (result.fillLoginEmail) {
            elements.loginEmail.value = result.fillLoginEmail;
        }

        ui.setMessage(elements.registerMessage, result.message, true);
        return;
    }

    if (!store.commitProfile(result.profile).ok) {
        ui.setMessage(elements.registerMessage, "Не удалось сохранить профиль. Попробуйте ещё раз.", true);
        return;
    }

    completeLogin(result.profile);
    ui.setMessage(elements.accountMessage, result.message, false);
}

// #1–3 / #4 / #6: вход по email
function handleLogin(event) {
    event.preventDefault();
    ui.setMessage(elements.loginMessage, "", true);

    let state = store.getState();
    let result = loginAccount({
        email: elements.loginEmail.value,
        savedProfile: state.savedProfile,
        profileLoadError: state.profileLoadError
    });

    if (!result.ok) {
        ui.setMessage(elements.loginMessage, result.message, true);
        return;
    }

    completeLogin(result.profile);
    ui.setMessage(elements.accountMessage, result.message, false);
}

// #4 / #6: вход через Google
function handleGoogleCredential(response) {
    ui.setMessage(elements.loginMessage, "", true);

    let state = store.getState();
    let result = googleAccount({
        response: response,
        clientId: GOOGLE_CLIENT_ID,
        allowedEmail: GOOGLE_ALLOWED_EMAIL,
        savedProfile: state.savedProfile,
        profileLoadError: state.profileLoadError
    });

    if (!result.ok) {
        ui.setMessage(elements.loginMessage, result.message, true);
        return;
    }

    if (result.isNewProfile) {
        if (!store.commitProfile(result.profile).ok) {
            ui.setMessage(elements.loginMessage, "Не удалось сохранить профиль Google. Попробуйте ещё раз.", true);
            return;
        }
    }

    completeLogin(result.profile);
    ui.setMessage(elements.accountMessage, result.message, false);
}

// #1–3 / #4: выход из профиля
function handleLogout() {
    leaveUser("Вы вышли из учебного профиля. Каталог и корзина доступны без входа.");
}

// ---------------------------------------------------------------------------
// Банк: действия
// ---------------------------------------------------------------------------

function mapBankCommitError(commitResult, storageMessage) {
    if (commitResult.reason === "invalid") {
        return "Операция отклонена: нарушена целостность счетов.";
    }

    if (commitResult.reason === "owner") {
        return "Операция отклонена: счета не принадлежат текущему профилю.";
    }

    return storageMessage;
}

// #4: пополнение Debit
function handleTopUp(event) {
    event.preventDefault();

    let access = checkBankAccess(getBankAccessInput());

    if (!access.ok) {
        ui.setMessage(elements.topupMessage, access.message, true);
        return;
    }

    let amountResult = readAmount(elements.topupAmount.value);

    if (!amountResult.ok) {
        ui.setMessage(elements.topupMessage, amountResult.message, true);
        return;
    }

    let operation = topUpOperation(store.getState().bank, amountResult.amount);

    if (!operation.ok) {
        ui.setMessage(elements.topupMessage, operation.message, true);
        return;
    }

    let saved = store.commitBank(operation.nextState);

    if (!saved.ok) {
        ui.setMessage(elements.topupMessage,
            mapBankCommitError(saved, "Не удалось сохранить операцию. Баланс не изменён."),
            true);
        return;
    }

    refreshAfterBankChange();
    elements.topupForm.reset();
    ui.setMessage(elements.topupMessage, operation.message, false);
}

// #4: перевод Credit → Debit с процентами
function handleCreditToDebit(event) {
    event.preventDefault();

    let access = checkBankAccess(getBankAccessInput());

    if (!access.ok) {
        ui.setMessage(elements.creditToDebitMessage, access.message, true);
        return;
    }

    let amountResult = readAmount(elements.creditToDebitAmount.value);

    if (!amountResult.ok) {
        ui.setMessage(elements.creditToDebitMessage, amountResult.message, true);
        return;
    }

    let operation = creditToDebitOperation(store.getState().bank, amountResult.amount);

    if (!operation.ok) {
        ui.setMessage(elements.creditToDebitMessage, operation.message, true);
        return;
    }

    let saved = store.commitBank(operation.nextState);

    if (!saved.ok) {
        ui.setMessage(elements.creditToDebitMessage,
            mapBankCommitError(saved, "Не удалось сохранить операцию. Счета не изменены."),
            true);
        return;
    }

    refreshAfterBankChange();
    elements.creditToDebitForm.reset();
    ui.setMessage(elements.creditToDebitMessage, operation.message, false);
}

// #4: погашение Debit → Credit
function handleDebitToCredit(event) {
    event.preventDefault();

    let access = checkBankAccess(getBankAccessInput());

    if (!access.ok) {
        ui.setMessage(elements.debitToCreditMessage, access.message, true);
        return;
    }

    let amountResult = readAmount(elements.debitToCreditAmount.value);

    if (!amountResult.ok) {
        ui.setMessage(elements.debitToCreditMessage, amountResult.message, true);
        return;
    }

    let operation = debitToCreditOperation(store.getState().bank, amountResult.amount);

    if (!operation.ok) {
        ui.setMessage(elements.debitToCreditMessage, operation.message, true);
        return;
    }

    let saved = store.commitBank(operation.nextState);

    if (!saved.ok) {
        ui.setMessage(elements.debitToCreditMessage,
            mapBankCommitError(saved, "Не удалось сохранить операцию. Счета не изменены."),
            true);
        return;
    }

    refreshAfterBankChange();
    elements.debitToCreditForm.reset();
    ui.setMessage(elements.debitToCreditMessage, operation.message, false);
}

// #4 / #5: оплата заказа Debit или Credit
function payOrderHandler(orderId) {
    let state = store.getState();
    let order = findOrderById(state.orders, orderId);

    if (order === null) {
        ui.setMessage(elements.ordersMessage, "Заказ не найден.", true);
        return;
    }

    let operation = payOrderOperation({
        order: order,
        bank: state.bank,
        isLoggedIn: state.isLoggedIn,
        profile: state.profile,
        bankLoadError: state.bankLoadError
    });

    if (!operation.ok) {
        ui.setMessage(elements.ordersMessage, operation.message, true);
        return;
    }

    let saved = store.commitBank(operation.nextState);

    if (!saved.ok) {
        ui.setMessage(elements.ordersMessage,
            mapBankCommitError(saved, "Не удалось сохранить оплату. Счета и заказ не изменены."),
            true);
        return;
    }

    refreshAfterBankChange();
    refreshOrders();
    ui.setMessage(elements.ordersMessage, operation.message, false);
}

// ---------------------------------------------------------------------------
// Администрирование: действия
// ---------------------------------------------------------------------------

// #5: проверка прав администратора для действия
function requireAdmin(messageElement) {
    let state = store.getState();

    if (!state.isLoggedIn || state.profile === null) {
        ui.setMessage(messageElement, "Действие доступно только после учебного входа.", true);
        return false;
    }

    if (!state.isAdmin) {
        ui.setMessage(messageElement, "Действие доступно только в режиме администратора.", true);
        return false;
    }

    return true;
}

// #5: подтверждённое сохранение каталога с сообщениями об ошибке
function saveCatalog(nextCatalog, messageElement, failureMessage) {
    let result = store.commitCatalog(nextCatalog);

    if (!result.ok) {
        if (result.reason === "invalid") {
            ui.setMessage(elements.productsMessage, "Не удалось сохранить каталог: нарушена целостность данных.", true);
            ui.setMessage(messageElement, failureMessage, true);
        } else {
            ui.setMessage(elements.productsMessage, "Не удалось сохранить каталог в localStorage. Данные не изменены.", true);
            ui.setMessage(messageElement, failureMessage, true);
        }

        return false;
    }

    refreshAfterCatalogChange();
    return true;
}

// #5: включение режима администратора
function enableAdminMode() {
    let state = store.getState();

    if (!state.isLoggedIn || state.profile === null) {
        ui.setMessage(elements.accountMessage, "Режим администратора доступен только после учебного входа.", true);
        return;
    }

    store.setAdminMode(true);
    elements.adminNav.hidden = false;
    elements.adminBar.hidden = false;
    ui.setMessage(elements.adminModeMessage, "Выберите раздел: товары, категории, заказы или аналитика.", false);
    ui.resetProductForm(store.getState().catalog.categories);
    refreshProductsTable();
    refreshCategories();
    refreshAdminOrders();
    refreshAnalytics();
    navigateToView("admin-products");
}

// #5: выход из режима администратора
function exitAdminMode() {
    resetAdminUi();
    navigateToView("account");
    ui.setMessage(elements.accountMessage, "Режим администратора выключен. Для возврата включите его снова.", false);
}

// #5: загрузка товара в форму редактирования
function startProductEdit(id) {
    let state = store.getState();

    if (state.catalogLoadError) {
        ui.setMessage(elements.productsMessage, "Каталог повреждён: редактирование недоступно.", true);
        ui.setMessage(elements.productMessage, "Каталог повреждён: редактирование недоступно.", true);
        return;
    }

    let product = findProductById(state.catalog.products, id);

    if (product === null) {
        ui.setMessage(elements.productsMessage,
            "Товар с ID " + id + " не найден. Изменение невозможно, данные не изменены.",
            true);
        ui.setMessage(elements.productMessage,
            "Товар с ID " + id + " не найден. Данные не изменены.",
            true);
        return;
    }

    ui.setMessage(elements.productsMessage, "", true);
    ui.fillProductForm(product, state.catalog.categories);
}

// #5: добавление или изменение товара
function handleProductSubmit(event) {
    event.preventDefault();

    if (!requireAdmin(elements.productMessage)) {
        return;
    }

    let state = store.getState();

    if (state.catalogLoadError) {
        ui.setMessage(elements.productMessage, "Каталог повреждён: изменения недоступны.", true);
        return;
    }

    let draft = validateProductDraft({
        name: elements.productName.value,
        category: elements.productCategory.value,
        priceText: elements.productPrice.value
    }, state.catalog);

    if (!draft.ok) {
        ui.setMessage(elements.productMessage, draft.message, true);
        return;
    }

    let editText = elements.productEditId.value.trim();
    let editId = null;

    if (editText !== "") {
        editId = readPositiveId(editText);

        if (editId === null) {
            ui.setMessage(elements.productMessage, "Некорректный ID редактируемого товара.", true);
            return;
        }
    }

    if (editId === null) {
        let added = addProductToCatalog(state.catalog, draft);

        if (!saveCatalog(added.nextCatalog, elements.productMessage, "Не удалось сохранить каталог. Товар не добавлен.")) {
            return;
        }

        ui.resetProductForm(store.getState().catalog.categories);
        ui.setMessage(elements.productMessage, "Товар «" + draft.name + "» добавлен с ID " + added.newId + ".", false);
        return;
    }

    let inCart = findCartIndex(state.cart, editId) !== -1;
    let updated = updateProductInCatalog(state.catalog, editId, draft);

    if (!updated.ok) {
        ui.setMessage(elements.productMessage, updated.message, true);
        return;
    }

    if (!saveCatalog(updated.nextCatalog, elements.productMessage, "Не удалось сохранить каталог. Изменения не применены.")) {
        return;
    }

    ui.resetProductForm(store.getState().catalog.categories);
    let message = "Товар ID " + editId + " сохранён.";

    if (updated.oldPrice !== draft.price) {
        message += " Цена изменена: " + formatPrice(updated.oldPrice) + " → " + formatPrice(draft.price) + ".";

        if (inCart) {
            message += " Сумма в корзине пересчитана по новой цене.";
        }
    }

    ui.setMessage(elements.productMessage, message, false);
}

// #5: перевод товара в архив и обратно
function toggleProductArchiveHandler(id) {
    if (!requireAdmin(elements.productsMessage)) {
        return;
    }

    let state = store.getState();

    if (state.catalogLoadError) {
        ui.setMessage(elements.productsMessage, "Каталог повреждён: изменения недоступны.", true);
        return;
    }

    let result = buildArchiveCatalog(state.catalog, id);

    if (!result.ok) {
        ui.setMessage(elements.productsMessage, result.message, true);
        return;
    }

    if (!saveCatalog(result.nextCatalog, elements.productsMessage,
        "Не удалось сохранить каталог. Состояние товара не изменено.")) {
        return;
    }

    if (store.getState().selectedProductId === id) {
        showDetails(id);
    }

    if (elements.productEditId.value.trim() === String(id)) {
        ui.resetProductForm(store.getState().catalog.categories);
    }

    let message = result.wasArchived
        ? "Товар ID " + id + " «" + result.product.name + "» восстановлен."
        : "Товар ID " + id + " «" + result.product.name + "» переведён в архив.";

    if (!result.wasArchived && findCartIndex(store.getState().cart, id) !== -1) {
        message += " Позиция в корзине помечена как недоступная.";
    }

    ui.setMessage(elements.productsMessage, message, false);
}

// #5: удаление товара навсегда
function deleteProductHandler(id) {
    if (!requireAdmin(elements.productsMessage)) {
        return;
    }

    let state = store.getState();

    if (state.catalogLoadError) {
        ui.setMessage(elements.productsMessage, "Каталог повреждён: изменения недоступны.", true);
        return;
    }

    let product = findProductById(state.catalog.products, id);

    if (product === null) {
        ui.setMessage(elements.productsMessage, "Товар с ID " + id + " не найден.", true);
        return;
    }

    if (state.ordersLoadError) {
        ui.setMessage(elements.productsMessage,
            "Нельзя удалить товар ID " + id + ": история заказов (os_orders) не прочитана. Данные не изменены.",
            true);
        return;
    }

    if (productUsedInOrders(state.orders, id)) {
        ui.setMessage(elements.productsMessage,
            "Нельзя удалить товар ID " + id + ": он входит в заказы. Используйте архивирование.",
            true);
        return;
    }

    if (productUsedInCart(state.cart, id)) {
        ui.setMessage(elements.productsMessage,
            "Нельзя удалить товар ID " + id + ": он есть в корзине. Сначала удалите позицию из корзины.",
            true);
        return;
    }

    if (!window.confirm("Удалить товар ID " + id + " «" + product.name + "» навсегда? Этот ID больше не будет использоваться.")) {
        ui.setMessage(elements.productsMessage, "Удаление товара ID " + id + " отменено.", false);
        return;
    }

    let removed = removeProductFromCatalog(state.catalog, id);

    if (!removed.ok) {
        ui.setMessage(elements.productsMessage, removed.message, true);
        return;
    }

    if (!saveCatalog(removed.nextCatalog, elements.productsMessage, "Не удалось сохранить каталог. Товар не удалён.")) {
        return;
    }

    if (elements.productEditId.value.trim() === String(id)) {
        ui.resetProductForm(store.getState().catalog.categories);
    }

    if (store.getState().selectedProductId === id) {
        clearSelectedProduct();
    }

    ui.setMessage(elements.productsMessage, "Товар ID " + id + " «" + product.name + "» удалён навсегда.", false);
}

// #5: добавление категории
function handleCategorySubmit(event) {
    event.preventDefault();

    if (!requireAdmin(elements.categoriesMessage)) {
        return;
    }

    let state = store.getState();

    if (state.catalogLoadError) {
        ui.setMessage(elements.categoriesMessage, "Каталог повреждён: изменения недоступны.", true);
        return;
    }

    let validation = validateNewCategory(state.catalog, elements.newCategoryName.value);

    if (!validation.ok) {
        ui.setMessage(elements.categoriesMessage, validation.message, true);
        return;
    }

    let result = addCategoryToCatalog(state.catalog, validation.name);

    if (!saveCatalog(result.nextCatalog, elements.categoriesMessage, "Не удалось сохранить категорию. Данные не изменены.")) {
        return;
    }

    elements.newCategoryName.value = "";
    ui.setMessage(elements.categoriesMessage, "Категория «" + validation.name + "» добавлена.", false);
}

// #5: переименование категории у всех товаров
function renameCategoryHandler(oldName, rawValue) {
    if (!requireAdmin(elements.categoriesMessage)) {
        return;
    }

    let state = store.getState();

    if (state.catalogLoadError) {
        ui.setMessage(elements.categoriesMessage, "Каталог повреждён: изменения недоступны.", true);
        return;
    }

    let result = renameCategoryInCatalog(state.catalog, oldName, rawValue);

    if (!result.ok) {
        ui.setMessage(elements.categoriesMessage, result.message, true);
        return;
    }

    if (result.unchanged) {
        ui.setMessage(elements.categoriesMessage, "Название категории не изменилось.", false);
        return;
    }

    let previousSelected = state.selectedCategory;

    if (state.selectedCategory === oldName) {
        store.setSelectedCategory(result.newName);
    }

    if (!saveCatalog(result.nextCatalog, elements.categoriesMessage, "Не удалось сохранить категорию. Данные не изменены.")) {
        store.setSelectedCategory(previousSelected);
        return;
    }

    ui.setMessage(elements.categoriesMessage,
        "Категория «" + oldName + "» переименована в «" + result.newName + "». Обновлено товаров: " + result.changed + ".",
        false);
}

// #5: удаление пустой категории
function deleteCategoryHandler(name) {
    if (!requireAdmin(elements.categoriesMessage)) {
        return;
    }

    let state = store.getState();

    if (state.catalogLoadError) {
        ui.setMessage(elements.categoriesMessage, "Каталог повреждён: изменения недоступны.", true);
        return;
    }

    let result = removeCategoryFromCatalog(state.catalog, name);

    if (!result.ok) {
        ui.setMessage(elements.categoriesMessage, result.message, true);
        return;
    }

    let previousSelected = state.selectedCategory;

    if (state.selectedCategory === name) {
        store.setSelectedCategory("all");
    }

    if (!saveCatalog(result.nextCatalog, elements.categoriesMessage, "Не удалось сохранить изменения. Категория не удалена.")) {
        store.setSelectedCategory(previousSelected);
        return;
    }

    ui.setMessage(elements.categoriesMessage, "Категория «" + name + "» удалена.", false);
}

// #5: смена стадии обработки заказа
function applyOrderStageHandler(orderId, newStatus) {
    let state = store.getState();
    let order = findOrderById(state.orders, orderId);

    if (order === null) {
        ui.setMessage(elements.adminOrdersMessage, "Заказ не найден.", true);
        return;
    }

    let result = changeOrderStage({
        orderAdmin: state.orderAdmin,
        order: order,
        newStatus: newStatus,
        isLoggedIn: state.isLoggedIn,
        profile: state.profile,
        isAdmin: state.isAdmin,
        orderAdminLoadError: state.orderAdminLoadError,
        ordersLoadError: state.ordersLoadError,
        bankLoadError: state.bankLoadError,
        bank: state.bank
    });

    if (!result.ok) {
        ui.setMessage(elements.adminOrdersMessage, result.message, result.isError);
        return;
    }

    let saved = store.commitOrderAdmin(result.nextOrderAdmin);

    if (!saved.ok) {
        ui.setMessage(elements.adminOrdersMessage,
            "Не удалось сохранить стадию в localStorage. Изменения не применены.",
            true);
        return;
    }

    refreshAdminOrders();
    refreshOrders();
    ui.setMessage(elements.adminOrdersMessage, result.message, false);
}

// #5: поиск товара по ID в форме редактирования
function handleProductLookup(event) {
    event.preventDefault();

    if (!requireAdmin(elements.productsMessage)) {
        return;
    }

    let id = readPositiveId(elements.productLookupId.value);

    if (id === null) {
        ui.setMessage(elements.productsMessage, "Введите корректный ID товара (целое число больше 0).", true);
        ui.setMessage(elements.productMessage, "Введите корректный ID товара (целое число больше 0).", true);
        return;
    }

    startProductEdit(id);
}

// ---------------------------------------------------------------------------
// Подключение действий и событий (один раз при запуске)
// ---------------------------------------------------------------------------

function bindEvents() {
    let sortButtons = document.querySelectorAll(".sort-btn");

    for (let i = 0; i < sortButtons.length; i++) {
        sortButtons[i].addEventListener("click", function () {
            store.setSortDirection(this.getAttribute("data-sort"));
            ui.markActiveSortButton(this);
            refreshCatalog();
        });
    }

    let navButtons = document.querySelectorAll(".nav-btn");

    for (let i = 0; i < navButtons.length; i++) {
        navButtons[i].addEventListener("click", function () {
            navigateToView(this.getAttribute("data-view"));
        });
    }

    document.querySelector("#apply-filters").addEventListener("click", applyFilters);
    document.querySelector("#reset-filters").addEventListener("click", resetFilters);

    elements.searchInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            applyFilters();
        }
    });

    document.querySelector("#show-details").addEventListener("click", showDetailsFromInput);

    elements.detailsInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            document.querySelector("#show-details").click();
        }
    });

    document.querySelector("#add-to-cart").addEventListener("click", addToCartFromDetails);
    document.querySelector("#clear-cart").addEventListener("click", clearCart);
    document.querySelector("#checkout-start").addEventListener("click", openCheckout);
    document.querySelector("#checkout-back").addEventListener("click", backToCart);
    elements.checkoutForm.addEventListener("submit", handleCheckoutSubmit);

    document.querySelector("#cart-plus").addEventListener("click", function () {
        let id = readCartActionId();

        if (id !== null) {
            handleQuantityChange(id, 1);
        }
    });

    document.querySelector("#cart-minus").addEventListener("click", function () {
        let id = readCartActionId();

        if (id !== null) {
            handleQuantityChange(id, -1);
        }
    });

    document.querySelector("#cart-remove").addEventListener("click", function () {
        let id = readCartActionId();

        if (id !== null) {
            handleRemoveFromCart(id);
        }
    });

    // #4: профиль, банк и Google
    elements.registerForm.addEventListener("submit", handleRegister);
    elements.loginForm.addEventListener("submit", handleLogin);
    elements.topupForm.addEventListener("submit", handleTopUp);
    elements.creditToDebitForm.addEventListener("submit", handleCreditToDebit);
    elements.debitToCreditForm.addEventListener("submit", handleDebitToCredit);
    document.querySelector("#logout").addEventListener("click", handleLogout);
    document.querySelector("#go-bank").addEventListener("click", function () {
        navigateToView("bank");
    });
    document.querySelector("#go-orders").addEventListener("click", function () {
        navigateToView("orders");
    });

    // #5: админ-панель
    document.querySelector("#admin-mode").addEventListener("click", enableAdminMode);
    document.querySelector("#admin-exit").addEventListener("click", exitAdminMode);
    document.querySelector("#admin-exit-2").addEventListener("click", exitAdminMode);
    elements.productLookupForm.addEventListener("submit", handleProductLookup);
    elements.productForm.addEventListener("submit", handleProductSubmit);
    elements.productCancel.addEventListener("click", function () {
        ui.resetProductForm(store.getState().catalog.categories);
        ui.setMessage(elements.productMessage, "Редактирование отменено. Форма очищена.", false);
    });
    elements.categoryForm.addEventListener("submit", handleCategorySubmit);
    elements.ordersPaidFilter.addEventListener("change", refreshAdminOrders);
    elements.ordersStageFilter.addEventListener("change", refreshAdminOrders);

    // #5: переходы из верхней панели
    document.querySelector("#top-cart-btn").addEventListener("click", function () {
        navigateToView("cart");
    });
    document.querySelector("#top-account-btn").addEventListener("click", function () {
        navigateToView("account");
    });
    document.querySelector("#logo-home").addEventListener("click", function () {
        navigateToView("catalog");
    });
}

function registerUiActions() {
    ui.configureActions({
        selectCategory: function (name) {
            selectCategory(name);
        },
        addProductToCart: function (productId) {
            handleAddToCart(productId, elements.filterMessage);
        },
        showDetails: function (id) {
            elements.detailsInput.value = id;
            showDetails(id);
            elements.details.scrollIntoView({ block: "center" });
        },
        removeFromCart: function (productId) {
            handleRemoveFromCart(productId);
        },
        payOrder: function (orderId) {
            payOrderHandler(orderId);
        },
        startProductEdit: function (id) {
            startProductEdit(id);
        },
        toggleProductArchive: function (id) {
            toggleProductArchiveHandler(id);
        },
        deleteProduct: function (id) {
            deleteProductHandler(id);
        },
        renameCategory: function (oldName, rawValue) {
            renameCategoryHandler(oldName, rawValue);
        },
        deleteCategory: function (name) {
            deleteCategoryHandler(name);
        },
        applyOrderStage: function (orderId, newStatus) {
            applyOrderStageHandler(orderId, newStatus);
        }
    });
}

// #1–3 / #4 / #5 / #6: запуск приложения
// Порядок: подключить обработчики один раз → восстановить и проверить данные → отрисовать интерфейс.
async function init() {
    registerUiActions();
    bindEvents();

    // #6: разовая миграция старых ключей перед загрузкой данных
    let storageMessages = [];
    let migrationWarning = store.migrateLegacyStorage();

    if (migrationWarning !== "") {
        storageMessages.push(migrationWarning);
    }

    let seed = null;

    if (!store.hasStoredCatalog()) {
        let seedResult = await loadSeedProducts();
        seed = seedResult.seed;

        if (seedResult.message !== "") {
            ui.setMessage(elements.filterMessage, seedResult.message, true);
        }
    }

    let catalogResult = store.loadCatalog(seed);

    if (catalogResult.ok) {
        ui.setMessage(elements.filterMessage, "", true);
    } else {
        storageMessages.push(catalogResult.message);
    }

    let savedMessages = store.loadSavedData();

    for (let i = 0; i < savedMessages.length; i++) {
        storageMessages.push(savedMessages[i]);
    }

    let orderAdminMessage = store.loadOrderAdmin();

    if (orderAdminMessage !== "") {
        storageMessages.push(orderAdminMessage);
    }

    if (storageMessages.length > 0) {
        ui.setStorageMessage(storageMessages[storageMessages.length - 1], true);
    } else {
        ui.setStorageMessage("", true);
    }

    refreshCategoryButtons();
    refreshProductCategoryOptions();
    ui.initGoogleSignIn(GOOGLE_CLIENT_ID, handleGoogleCredential);
    refreshAccount();
    refreshBank();
    refreshOrders();
    refreshCatalog();
    refreshCart();

    // #6: как и в v6.0, корзина сохраняется в os_cart при запуске (если ключ не повреждён)
    if (!store.getState().cartLoadError) {
        store.commitCart(store.getState().cart);
    }

    refreshProductsTable();
    refreshCategories();
    refreshAdminOrders();
    refreshAnalytics();
}

init();
