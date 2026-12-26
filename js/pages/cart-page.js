// cart-page.js (ТЗ №9) — экран корзины: позиции CartItem, сводка CartSummary,
// блок ID-действий и панель оформления CheckoutPage.
// Суммы и количество приходят из calculateCart; страница ничего не сохраняет.

import { formatPrice } from "../format.js";
import { productEmoji } from "../presentation.js";
import { createButton } from "../components/button.js";
import { createCartItem } from "../components/cart-item.js";
import { createCartSummary, updateCartSummary } from "../components/cart-summary.js";
import { createEmptyState } from "../components/empty-state.js";
import { createFormField } from "../components/form-field.js";
import { createNotification, updateNotification } from "../components/notification.js";
import { createCheckoutPage } from "./checkout-page.js";


export function createCartPage(actions) {
    let root = document.createElement("div");
    root.id = "view-cart";
    root.className = "view";

    let panel = document.createElement("section");
    panel.className = "panel card";

    let title = document.createElement("h2");
    title.textContent = "Корзина";
    panel.appendChild(title);

    let cartList = document.createElement("div");
    cartList.id = "cart-list";
    cartList.className = "cart-list";
    panel.appendChild(cartList);

    let cartWarning = createNotification({
        id: "cart-warning",
        text: "",
        tone: "error"
    });
    panel.appendChild(cartWarning);

    let summary = createCartSummary({
        positions: 0,
        units: 0,
        total: 0,
        checkoutAllowed: false,
        onCheckout: function () {
            actions.openCheckout();
        }
    });
    panel.appendChild(summary);

    let summaryButtons = document.createElement("div");
    summaryButtons.className = "buttons";
    summaryButtons.appendChild(createButton({
        id: "clear-cart",
        text: "Очистить корзину",
        variant: "danger",
        onClick: function () {
            actions.clearCart();
        }
    }));
    panel.appendChild(summaryButtons);

    let actionFields = document.createElement("div");
    actionFields.className = "fields cart-actions";
    actionFields.appendChild(createFormField({
        id: "cart-action-id",
        label: "ID позиции",
        type: "number",
        min: 1,
        placeholder: "7"
    }));
    actionFields.appendChild(createButton({
        id: "cart-minus",
        text: "−",
        variant: "secondary",
        className: "btn-icon",
        title: "Уменьшить количество",
        ariaLabel: "Уменьшить количество товара по ID",
        onClick: function () {
            actions.cartMinus();
        }
    }));
    actionFields.appendChild(createButton({
        id: "cart-plus",
        text: "+",
        variant: "secondary",
        className: "btn-icon",
        title: "Увеличить количество",
        ariaLabel: "Увеличить количество товара по ID",
        onClick: function () {
            actions.cartPlus();
        }
    }));
    actionFields.appendChild(createButton({
        id: "cart-remove",
        text: "Удалить",
        variant: "danger",
        onClick: function () {
            actions.cartRemove();
        }
    }));
    panel.appendChild(actionFields);

    let cartMessage = createNotification({
        id: "cart-message",
        text: "",
        tone: "error"
    });
    panel.appendChild(cartMessage);

    let checkout = createCheckoutPage(actions);
    panel.appendChild(checkout.element);

    let checkoutSuccess = document.createElement("div");
    checkoutSuccess.id = "checkout-success";
    checkoutSuccess.className = "success";
    checkoutSuccess.hidden = true;
    panel.appendChild(checkoutSuccess);

    root.appendChild(panel);

    function renderCart(view) {
        if (view.cartLoadError) {
            cartList.replaceChildren(createNotification({
                text: "Сохранённая корзина (os_cart) повреждена. Данные не перезаписаны.",
                tone: "error"
            }));
            updateCartSummary(summary, {
                positionsText: "—",
                unitsText: "—",
                totalText: "—",
                checkoutAllowed: false
            });
            updateNotification(cartWarning, "Корзина недоступна: исправьте или очистите os_cart вручную.", true);
            return "—";
        }

        let data = view.data;

        if (data.lines.length === 0) {
            cartList.replaceChildren(createEmptyState({ text: "Корзина пуста" }));
        } else {
            let rows = [];

            for (let i = 0; i < data.lines.length; i++) {
                let line = data.lines[i];
                let product = line.product;

                rows.push(createCartItem({
                    productId: line.productId,
                    name: product === null ? null : product.name,
                    category: product === null ? "" : product.category,
                    price: product === null ? 0 : product.price,
                    quantity: line.quantity,
                    unavailable: line.unavailable === true,
                    isArchived: product !== null && product.isArchived === true,
                    missing: product === null,
                    emoji: product === null ? "❔" : productEmoji(product),
                    lineTotal: line.lineTotal,
                    lineTotalText: line.unavailable ? "недоступно" : formatPrice(line.lineTotal),
                    onDecreaseQuantity: function (productId) {
                        actions.changeQuantity(productId, -1);
                    },
                    onIncreaseQuantity: function (productId) {
                        actions.changeQuantity(productId, 1);
                    },
                    onRemove: function (productId) {
                        actions.removeFromCart(productId);
                    }
                }));
            }

            cartList.replaceChildren(...rows);
        }

        updateCartSummary(summary, {
            positions: data.positions,
            units: data.units,
            total: data.total,
            checkoutAllowed: data.lines.length > 0 && data.unavailableCount === 0
        });

        if (data.unavailableCount > 0) {
            updateNotification(cartWarning,
                "В корзине есть недоступные товары (" + data.unavailableCount + "). Удалите их или восстановите товар в админ-панели — оформление заказа заблокировано.",
                true);
        } else {
            updateNotification(cartWarning, "", true);
        }

        return data.units;
    }

    function showCheckoutSuccess(text) {
        checkoutSuccess.textContent = text;
        checkoutSuccess.hidden = false;
        checkoutSuccess.scrollIntoView({ block: "center" });
    }

    function hideCheckoutSuccess() {
        checkoutSuccess.hidden = true;
    }

    return {
        element: root,
        cartList: cartList,
        cartWarning: cartWarning,
        cartMessage: cartMessage,
        cartActionId: actionFields.querySelector("#cart-action-id"),
        summary: summary,
        checkout: checkout,
        checkoutSuccess: checkoutSuccess,
        renderCart: renderCart,
        renderCheckoutPreview: checkout.renderPreview,
        showCheckoutPanel: checkout.show,
        hideCheckoutPanel: checkout.hide,
        resetCheckoutForm: checkout.reset,
        uncheckPaymentRadios: checkout.uncheckPaymentRadios,
        getCheckedPaymentValue: checkout.getCheckedPaymentValue,
        showCheckoutSuccess: showCheckoutSuccess,
        hideCheckoutSuccess: hideCheckoutSuccess
    };
}
