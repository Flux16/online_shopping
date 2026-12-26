// ui.js (ТЗ №9) — оболочка приложения и отрисовка экранов из компонентов.
// Собирает Header, Navigation, Footer и девять страниц (js/pages) один раз,
// хранит только ссылки на DOM-узлы и делегирует отрисовку компонентам.
// Данные и действия приходят от main.js; ui.js не пишет в localStorage.

import { createButton } from "./components/button.js";
import { createFooter } from "./components/footer.js";
import { createHeader, updateHeader } from "./components/header.js";
import { createNavigation, updateNavigation } from "./components/navigation.js";
import { createNotification, updateNotification } from "./components/notification.js";
import { createStatusBadge } from "./components/status-badge.js";
import { productEmoji } from "./presentation.js";
import { createCatalogPage } from "./pages/catalog-page.js";
import { createCartPage } from "./pages/cart-page.js";
import { createAccountPage } from "./pages/account-page.js";
import { createOrdersPage } from "./pages/orders-page.js";
import { createBankPage } from "./pages/bank-page.js";
import { createAdminProductsPage } from "./pages/admin-products-page.js";
import { createAdminCategoriesPage } from "./pages/admin-categories-page.js";
import { createAdminOrdersPage } from "./pages/admin-orders-page.js";
import { createAdminAnalyticsPage } from "./pages/admin-analytics-page.js";


export { productEmoji };


const pageActions = {};
const pages = {};

let header = null;
let navUsual = null;
let navAdmin = null;
let adminBar = null;
let viewRoot = null;
let mounted = false;


export const elements = {};


function bindElement(name, selector) {
    Object.defineProperty(elements, name, {
        enumerable: true,
        configurable: true,
        get: function () {
            return document.querySelector(selector);
        }
    });
}


function bindElements() {
    bindElement("catalog", "#catalog");
    bindElement("counter", "#counter");
    bindElement("categoryButtons", "#category-buttons");
    bindElement("searchInput", "#search-input");
    bindElement("minPriceInput", "#min-price");
    bindElement("maxPriceInput", "#max-price");
    bindElement("filterMessage", "#filter-message");
    bindElement("detailsInput", "#details-id");
    bindElement("detailsMessage", "#details-message");
    bindElement("details", "#product-details");

    bindElement("cartList", "#cart-list");
    bindElement("cartWarning", "#cart-warning");
    bindElement("positionsCount", "#positions-count");
    bindElement("unitsCount", "#units-count");
    bindElement("cartTotal", "#cart-total");
    bindElement("cartMessage", "#cart-message");
    bindElement("cartActionId", "#cart-action-id");
    bindElement("storageMessage", "#storage-message");

    bindElement("topCartCount", "#top-cart-count");
    bindElement("topUser", "#top-user");

    bindElement("checkoutPanel", "#checkout-panel");
    bindElement("checkoutPreview", "#checkout-preview");
    bindElement("checkoutForm", "#checkout-form");
    bindElement("checkoutName", "#checkout-name");
    bindElement("checkoutAddress", "#checkout-address");
    bindElement("checkoutMessage", "#checkout-message");
    bindElement("checkoutSuccess", "#checkout-success");

    bindElement("accountGuest", "#account-guest");
    bindElement("accountUser", "#account-user");
    bindElement("accountMessage", "#account-message");
    bindElement("accountTitle", "#account-title");
    bindElement("accountEmail", "#account-email");
    bindElement("accountAvatar", "#account-avatar");
    bindElement("ordersCount", "#orders-count");
    bindElement("accountEmpty", "#account-empty");
    bindElement("savedProfileHint", "#saved-profile-hint");

    bindElement("registerForm", "#register-form");
    bindElement("registerName", "#register-name");
    bindElement("registerEmail", "#register-email");
    bindElement("registerMessage", "#register-message");

    bindElement("loginForm", "#login-form");
    bindElement("loginEmail", "#login-email");
    bindElement("loginMessage", "#login-message");
    bindElement("googleSignIn", "#google-signin");
    bindElement("googleSignInNote", "#google-signin-note");

    bindElement("ordersMessage", "#orders-message");
    bindElement("ordersList", "#orders-list");
    bindElement("navOrdersButton", "#nav-orders");
    bindElement("navBankButton", "#nav-bank");

    bindElement("bankMessage", "#bank-message");
    bindElement("debitBalance", "#debit-balance");
    bindElement("creditLimit", "#credit-limit");
    bindElement("creditDebt", "#credit-debt");
    bindElement("creditAvailable", "#credit-available");
    bindElement("topupForm", "#topup-form");
    bindElement("topupAmount", "#topup-amount");
    bindElement("topupMessage", "#topup-message");
    bindElement("creditToDebitForm", "#credit-to-debit-form");
    bindElement("creditToDebitAmount", "#credit-to-debit-amount");
    bindElement("creditToDebitMessage", "#credit-to-debit-message");
    bindElement("debitToCreditForm", "#debit-to-credit-form");
    bindElement("debitToCreditAmount", "#debit-to-credit-amount");
    bindElement("debitToCreditMessage", "#debit-to-credit-message");
    bindElement("transactionsList", "#transactions-list");
    bindElement("transactionsEmpty", "#transactions-empty");

    bindElement("adminNav", "#admin-nav");
    bindElement("adminBar", "#admin-bar");
    bindElement("adminModeMessage", "#admin-mode-message");
    bindElement("productsCount", "#products-count");
    bindElement("productsMessage", "#products-message");
    bindElement("productsTbody", "#products-tbody");
    bindElement("productFormTitle", "#product-form-title");
    bindElement("productLookupForm", "#product-lookup-form");
    bindElement("productLookupId", "#product-lookup-id");
    bindElement("productForm", "#product-form");
    bindElement("productEditId", "#product-edit-id");
    bindElement("productName", "#product-name");
    bindElement("productCategory", "#product-category");
    bindElement("productPrice", "#product-price");
    bindElement("productSave", "#product-save");
    bindElement("productCancel", "#product-cancel");
    bindElement("productMessage", "#product-message");
    bindElement("categoriesMessage", "#categories-message");
    bindElement("categoryForm", "#category-form");
    bindElement("newCategoryName", "#new-category-name");
    bindElement("categoriesList", "#categories-list");
    bindElement("ordersPaidFilter", "#orders-paid-filter");
    bindElement("ordersStageFilter", "#orders-stage-filter");
    bindElement("adminOrdersMessage", "#admin-orders-message");
    bindElement("adminOrdersList", "#admin-orders-list");
    bindElement("analyticsMessage", "#analytics-message");
    bindElement("statActiveProducts", "#stat-active-products");
    bindElement("statArchivedProducts", "#stat-archived-products");
    bindElement("statTotalOrders", "#stat-total-orders");
    bindElement("statPaidOrders", "#stat-paid-orders");
    bindElement("statUnpaidOrders", "#stat-unpaid-orders");
    bindElement("statSales", "#stat-sales");
    bindElement("statAverage", "#stat-average");
    bindElement("statUnits", "#stat-units");
    bindElement("topProductsEmpty", "#top-products-empty");
    bindElement("topProductsList", "#top-products-list");
}


export function configureActions(handlers) {
    let source = handlers || {};
    let keys = Object.keys(source);

    for (let i = 0; i < keys.length; i++) {
        pageActions[keys[i]] = source[keys[i]];
    }
}


// Сборка постоянной оболочки: Header, два Navigation, админ-бар, девять страниц и Footer.
export function mount() {
    if (mounted) {
        return elements;
    }

    mounted = true;

    navUsual = createNavigation({
        className: "nav",
        ariaLabel: "Разделы сайта",
        items: [
            { view: "catalog", text: "Каталог", active: true },
            { view: "cart", text: "Корзина" },
            { view: "account", text: "Личный кабинет" },
            { view: "bank", text: "Банк", id: "nav-bank", disabled: true },
            { view: "orders", text: "История заказов", id: "nav-orders", disabled: true }
        ],
        onNavigate: function (view) {
            pageActions.navigate(view);
        }
    });

    let adminExit = createButton({
        id: "admin-exit",
        text: "Выйти из режима",
        variant: "admin",
        className: "admin-exit",
        onClick: function () {
            pageActions.exitAdmin();
        }
    });

    navAdmin = createNavigation({
        className: "nav admin-nav",
        id: "admin-nav",
        ariaLabel: "Админ-панель",
        label: "Админ-панель",
        hidden: true,
        items: [
            { view: "admin-products", text: "Товары", className: "nav-btn admin-nav-btn" },
            { view: "admin-categories", text: "Категории", className: "nav-btn admin-nav-btn" },
            { view: "admin-orders", text: "Заказы", className: "nav-btn admin-nav-btn" },
            { view: "admin-analytics", text: "Аналитика", className: "nav-btn admin-nav-btn" }
        ],
        extra: [adminExit],
        onNavigate: function (view) {
            pageActions.navigate(view);
        }
    });

    header = createHeader({
        storeName: "Online Shopping",
        logoMark: "OS",
        tagline: "Frontend v9.0 • Компонентная архитектура",
        userName: "Гость",
        cartCount: 0,
        navigation: [navUsual, navAdmin],
        onHome: function () {
            pageActions.navigate("catalog");
        },
        onCart: function () {
            pageActions.navigate("cart");
        },
        onAccount: function () {
            pageActions.navigate("account");
        }
    });

    adminBar = document.createElement("div");
    adminBar.id = "admin-bar";
    adminBar.className = "admin-bar";
    adminBar.hidden = true;

    let adminBarTitle = document.createElement("span");
    adminBarTitle.className = "admin-bar-title";
    adminBarTitle.textContent = "Режим администратора включён";
    adminBar.appendChild(adminBarTitle);

    let adminBarHint = document.createElement("span");
    adminBarHint.className = "admin-bar-hint";
    adminBarHint.textContent = "Изменения сохраняются в localStorage и видны покупателю сразу.";
    adminBar.appendChild(adminBarHint);

    adminBar.appendChild(createButton({
        id: "admin-exit-2",
        text: "Выйти из режима",
        variant: "admin",
        className: "admin-exit",
        onClick: function () {
            pageActions.exitAdmin();
        }
    }));

    adminBar.appendChild(createNotification({
        id: "admin-mode-message",
        text: "",
        tone: "error"
    }));

    let storageMessage = createNotification({
        id: "storage-message",
        text: "",
        tone: "error"
    });

    viewRoot = document.createElement("div");
    viewRoot.className = "container";
    viewRoot.appendChild(adminBar);
    viewRoot.appendChild(storageMessage);

    pages.catalog = createCatalogPage(pageActions);
    pages.cart = createCartPage(pageActions);
    pages.account = createAccountPage(pageActions);
    pages.bank = createBankPage(pageActions);
    pages.orders = createOrdersPage(pageActions);
    pages.adminProducts = createAdminProductsPage(pageActions);
    pages.adminCategories = createAdminCategoriesPage(pageActions);
    pages.adminOrders = createAdminOrdersPage(pageActions);
    pages.adminAnalytics = createAdminAnalyticsPage();

    viewRoot.appendChild(pages.catalog.element);
    viewRoot.appendChild(pages.cart.element);
    viewRoot.appendChild(pages.account.element);
    viewRoot.appendChild(pages.bank.element);
    viewRoot.appendChild(pages.orders.element);
    viewRoot.appendChild(pages.adminProducts.element);
    viewRoot.appendChild(pages.adminCategories.element);
    viewRoot.appendChild(pages.adminOrders.element);
    viewRoot.appendChild(pages.adminAnalytics.element);

    let footer = createFooter({});

    let app = document.getElementById("app");

    if (app === null) {
        app = document.createElement("div");
        app.id = "app";
        document.body.appendChild(app);
    }

    app.replaceChildren(header, viewRoot, footer);
    bindElements();
    return elements;
}


export function setMessage(element, text, isError) {
    if (element === null || element === undefined) {
        return;
    }

    if (text !== "" && !element.classList.contains("message")) {
        element.classList.add("message");
    }

    updateNotification(element, text, isError);
}


export function setStorageMessage(text, isError) {
    setMessage(elements.storageMessage, text, isError);
}


export function createStageBadge(stage) {
    return createStatusBadge({
        text: stage === null ? "Н/Д" : String(stage),
        className: "stage-badge",
        baseClass: "status-badge",
        tone: "stage-" + (stage === null ? "unknown" : String(stage).toLowerCase())
    });
}


export function renderCategoryButtons(categories, selectedCategory) {
    pages.catalog.renderCategoryButtons(categories, selectedCategory);
}


export function renderProducts(list, options) {
    pages.catalog.renderProducts(list, options);
}


export function clearProductDetails() {
    pages.catalog.clearProductDetails();
}


export function renderProductDetails(product) {
    pages.catalog.renderProductDetails(product);
}


export function renderCart(view) {
    let units = pages.cart.renderCart(view);
    updateHeader(header, { cartCount: units });
}


export function renderCheckoutPreview(data) {
    pages.cart.renderCheckoutPreview(data);
}


function syncNavDisabled() {
    if (navUsual === null) {
        return;
    }

    updateNavigation(navUsual, {
        disabled: {
            bank: elements.navBankButton === null ? true : elements.navBankButton.disabled,
            orders: elements.navOrdersButton === null ? true : elements.navOrdersButton.disabled
        }
    });
}


export function renderAccount(view) {
    pages.account.renderAccount(view);
    let name = view.isLoggedIn && view.profile !== null ? view.profile.name : "Гость";
    updateHeader(header, { userName: name });
    syncNavDisabled();
}


export function renderOrders(view) {
    pages.orders.renderOrders(view);
}


export function renderBank(view) {
    pages.bank.renderBank(view);
    elements.navBankButton.disabled = view.navDisabled;
    syncNavDisabled();
}


export function renderProductCategoryOptions(categories, preferredValue) {
    pages.adminProducts.renderProductCategoryOptions(categories, preferredValue);
}


export function resetProductForm(categories) {
    pages.adminProducts.resetProductForm(categories);
}


export function fillProductForm(product, categories) {
    pages.adminProducts.fillProductForm(product, categories);
}


export function renderProductsTable(view) {
    pages.adminProducts.renderProductsTable(view);
}


export function renderCategories(view) {
    pages.adminCategories.renderCategories(view);
}


export function renderAdminOrders(view) {
    pages.adminOrders.renderAdminOrders(view);
}


export function renderAnalytics(view) {
    pages.adminAnalytics.renderAnalytics(view);
}


export function showView(name) {
    let views = document.querySelectorAll(".view");

    for (let i = 0; i < views.length; i++) {
        views[i].classList.toggle("active", views[i].id === "view-" + name);
    }

    updateNavigation(navUsual, { activeView: name });
    updateNavigation(navAdmin, { activeView: name });
    window.scrollTo(0, 0);
}


export function setAdminChrome(visible) {
    updateNavigation(navAdmin, { hidden: !visible });

    if (adminBar !== null) {
        adminBar.hidden = !visible;
    }
}


export function markActiveSortButton(activeButton) {
    pages.catalog.markActiveSort(activeButton);
}


export function clearActiveSortButtons() {
    pages.catalog.markActiveSort(null);
}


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


export function disableGoogleAutoSelect() {
    if (window.google && google.accounts && google.accounts.id) {
        google.accounts.id.disableAutoSelect();
    }
}


export function uncheckPaymentRadios() {
    pages.cart.uncheckPaymentRadios();
}


export function getCheckedPaymentValue() {
    return pages.cart.getCheckedPaymentValue();
}


export function resetCheckoutForm() {
    pages.cart.resetCheckoutForm();
}


export function showCheckoutPanel(profileName, data) {
    pages.cart.showCheckoutPanel(profileName, data);
}


export function hideCheckoutPanel() {
    pages.cart.hideCheckoutPanel();
}


export function showCheckoutSuccess(text) {
    pages.cart.showCheckoutSuccess(text);
}


export function hideCheckoutSuccess() {
    pages.cart.hideCheckoutSuccess();
}


export function scrollFormIntoView() {
    elements.productForm.scrollIntoView({ block: "start" });
}
