// checkout-page.js (ТЗ №9) — панель оформления заказа.
// Собирает форму с подписями, способ оплаты и сообщение через компоненты.
// Данные и действия приходят через параметры; сама страница ничего не сохраняет.

import { formatPrice } from "../format.js";
import { createButton } from "../components/button.js";
import { createFormField } from "../components/form-field.js";
import { createNotification } from "../components/notification.js";


export function createCheckoutPage(actions) {
    let panel = document.createElement("div");
    panel.id = "checkout-panel";
    panel.className = "checkout card";
    panel.hidden = true;

    let title = document.createElement("h3");
    title.textContent = "Оформление заказа";
    panel.appendChild(title);

    let preview = document.createElement("div");
    preview.id = "checkout-preview";
    preview.className = "details card";
    panel.appendChild(preview);

    let form = document.createElement("form");
    form.id = "checkout-form";
    form.noValidate = true;

    let fields = document.createElement("div");
    fields.className = "fields";
    fields.appendChild(createFormField({
        id: "checkout-name",
        label: "Имя получателя",
        type: "text",
        placeholder: "Алексей",
        autocomplete: "name"
    }));
    fields.appendChild(createFormField({
        id: "checkout-address",
        label: "Адрес доставки",
        type: "text",
        placeholder: "Учебная, 10",
        autocomplete: "street-address"
    }));
    form.appendChild(fields);

    let payment = document.createElement("fieldset");
    payment.className = "payment";
    let legend = document.createElement("legend");
    legend.textContent = "Способ оплаты";
    payment.appendChild(legend);

    let methods = ["Debit", "Credit"];

    for (let i = 0; i < methods.length; i++) {
        let label = document.createElement("label");
        let radio = document.createElement("input");
        radio.type = "radio";
        radio.name = "payment";
        radio.value = methods[i];
        label.appendChild(radio);
        label.appendChild(document.createTextNode(" " + methods[i]));
        payment.appendChild(label);
    }

    form.appendChild(payment);

    let buttons = document.createElement("div");
    buttons.className = "buttons";
    buttons.appendChild(createButton({
        type: "submit",
        text: "Подтвердить заказ",
        variant: "primary"
    }));
    buttons.appendChild(createButton({
        id: "checkout-back",
        type: "button",
        text: "Назад в корзину",
        variant: "secondary",
        onClick: function () {
            actions.backToCart();
        }
    }));
    form.appendChild(buttons);
    panel.appendChild(form);

    let message = createNotification({
        id: "checkout-message",
        text: "",
        tone: "error"
    });
    panel.appendChild(message);

    let checkoutName = form.querySelector("#checkout-name");
    let checkoutAddress = form.querySelector("#checkout-address");

    form.addEventListener("submit", function (event) {
        actions.submitCheckout(event);
    });

    function uncheckPaymentRadios() {
        let paymentRadios = form.querySelectorAll('input[name="payment"]');

        for (let i = 0; i < paymentRadios.length; i++) {
            paymentRadios[i].checked = false;
        }
    }

    function getCheckedPaymentValue() {
        let paymentInput = form.querySelector('input[name="payment"]:checked');
        return paymentInput === null ? null : paymentInput.value;
    }

    function resetCheckoutForm() {
        form.reset();
        uncheckPaymentRadios();
    }

    function renderCheckoutPreview(data) {
        let nodes = [];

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
            nodes.push(line);
        }

        let summary = document.createElement("p");
        summary.className = "checkout-total";
        summary.textContent = "Предварительный итог: " + formatPrice(data.total);
        nodes.push(summary);

        preview.replaceChildren(...nodes);
    }

    function show(profileName, data) {
        checkoutName.value = profileName;
        checkoutAddress.value = "";
        uncheckPaymentRadios();
        renderCheckoutPreview(data);
        panel.hidden = false;
        panel.scrollIntoView({ block: "start" });
    }

    function hide() {
        panel.hidden = true;
    }

    return {
        element: panel,
        form: form,
        preview: preview,
        message: message,
        renderPreview: renderCheckoutPreview,
        show: show,
        hide: hide,
        reset: resetCheckoutForm,
        uncheckPaymentRadios: uncheckPaymentRadios,
        getCheckedPaymentValue: getCheckedPaymentValue
    };
}
