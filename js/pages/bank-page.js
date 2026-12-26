// bank-page.js (ТЗ №9) — учебный банк: карточки счетов BankAccountCard,
// три формы операций на FormField, история операций через TransactionRow.
// Суммы, доступность и тексты сообщений приходят готовыми; страница данные не хранит.

import { formatPrice } from "../format.js";
import { createBankAccountCard } from "../components/bank-account-card.js";
import { createButton } from "../components/button.js";
import { createEmptyState } from "../components/empty-state.js";
import { createFormField } from "../components/form-field.js";
import { createNotification, updateNotification } from "../components/notification.js";
import { createTransactionRow } from "../components/transaction-row.js";


export function createBankPage(actions) {
    let root = document.createElement("div");
    root.id = "view-bank";
    root.className = "view";

    let panel = document.createElement("section");
    panel.className = "panel card";

    let title = document.createElement("h2");
    title.textContent = "Банк";
    panel.appendChild(title);

    let intro = document.createElement("p");
    intro.className = "hint";
    intro.textContent = "Учебные счета. Реальные деньги, карты и платежи не используются.";
    panel.appendChild(intro);

    let bankMessage = createNotification({
        id: "bank-message",
        text: "",
        tone: "error"
    });
    panel.appendChild(bankMessage);

    let bankCards = document.createElement("div");
    bankCards.className = "bank-cards";

    let debitCard = createBankAccountCard({
        variant: "debit",
        label: "Debit",
        valueId: "debit-balance",
        valueText: "0 ₽"
    });
    let limitCard = createBankAccountCard({
        label: "Кредитный лимит",
        valueId: "credit-limit",
        valueText: "0 ₽"
    });
    let debtCard = createBankAccountCard({
        label: "Задолженность",
        valueId: "credit-debt",
        valueText: "0 ₽"
    });
    let availableCard = createBankAccountCard({
        label: "Доступный кредит",
        valueId: "credit-available",
        valueText: "0 ₽"
    });
    bankCards.appendChild(debitCard);
    bankCards.appendChild(limitCard);
    bankCards.appendChild(debtCard);
    bankCards.appendChild(availableCard);
    panel.appendChild(bankCards);

    let debitBalance = debitCard.querySelector("#debit-balance");
    let creditLimit = limitCard.querySelector("#credit-limit");
    let creditDebt = debtCard.querySelector("#credit-debt");
    let creditAvailable = availableCard.querySelector("#credit-available");

    let bankGrid = document.createElement("div");
    bankGrid.className = "bank-grid";

    // Пополнение Debit
    let topupBox = document.createElement("div");
    topupBox.className = "bank-operation card";
    let topupTitle = document.createElement("h3");
    topupTitle.textContent = "Пополнение Debit";
    topupBox.appendChild(topupTitle);

    let topupForm = document.createElement("form");
    topupForm.id = "topup-form";
    topupForm.noValidate = true;
    let topupField = createFormField({
        id: "topup-amount",
        label: "Сумма, ₽",
        type: "text",
        inputmode: "numeric",
        placeholder: "5000"
    });
    topupForm.appendChild(topupField);
    topupForm.appendChild(createButton({
        type: "submit",
        text: "Пополнить",
        variant: "primary"
    }));
    topupBox.appendChild(topupForm);
    let topupMessage = createNotification({
        id: "topup-message",
        text: "",
        tone: "error"
    });
    topupBox.appendChild(topupMessage);
    let topupAmount = topupField.querySelector("#topup-amount");
    bankGrid.appendChild(topupBox);

    // Credit -> Debit
    let creditToDebitBox = document.createElement("div");
    creditToDebitBox.className = "bank-operation card";
    let creditToDebitTitle = document.createElement("h3");
    creditToDebitTitle.textContent = "Credit → Debit";
    creditToDebitBox.appendChild(creditToDebitTitle);
    let creditToDebitHint = document.createElement("p");
    creditToDebitHint.className = "hint";
    creditToDebitHint.textContent = "Использование кредита с разовой надбавкой 10%.";
    creditToDebitBox.appendChild(creditToDebitHint);

    let creditToDebitForm = document.createElement("form");
    creditToDebitForm.id = "credit-to-debit-form";
    creditToDebitForm.noValidate = true;
    let creditToDebitField = createFormField({
        id: "credit-to-debit-amount",
        label: "Сумма перевода, ₽",
        type: "text",
        inputmode: "numeric",
        placeholder: "2000"
    });
    creditToDebitForm.appendChild(creditToDebitField);
    creditToDebitForm.appendChild(createButton({
        type: "submit",
        text: "Перевести",
        variant: "primary"
    }));
    creditToDebitBox.appendChild(creditToDebitForm);
    let creditToDebitMessage = createNotification({
        id: "credit-to-debit-message",
        text: "",
        tone: "error"
    });
    creditToDebitBox.appendChild(creditToDebitMessage);
    let creditToDebitAmount = creditToDebitField.querySelector("#credit-to-debit-amount");
    bankGrid.appendChild(creditToDebitBox);

    // Debit -> Credit
    let debitToCreditBox = document.createElement("div");
    debitToCreditBox.className = "bank-operation card";
    let debitToCreditTitle = document.createElement("h3");
    debitToCreditTitle.textContent = "Debit → Credit";
    debitToCreditBox.appendChild(debitToCreditTitle);
    let debitToCreditHint = document.createElement("p");
    debitToCreditHint.className = "hint";
    debitToCreditHint.textContent = "Погашение долга без начисления новых процентов.";
    debitToCreditBox.appendChild(debitToCreditHint);

    let debitToCreditForm = document.createElement("form");
    debitToCreditForm.id = "debit-to-credit-form";
    debitToCreditForm.noValidate = true;
    let debitToCreditField = createFormField({
        id: "debit-to-credit-amount",
        label: "Сумма погашения, ₽",
        type: "text",
        inputmode: "numeric",
        placeholder: "1000"
    });
    debitToCreditForm.appendChild(debitToCreditField);
    debitToCreditForm.appendChild(createButton({
        type: "submit",
        text: "Погасить",
        variant: "primary"
    }));
    debitToCreditBox.appendChild(debitToCreditForm);
    let debitToCreditMessage = createNotification({
        id: "debit-to-credit-message",
        text: "",
        tone: "error"
    });
    debitToCreditBox.appendChild(debitToCreditMessage);
    let debitToCreditAmount = debitToCreditField.querySelector("#debit-to-credit-amount");
    bankGrid.appendChild(debitToCreditBox);

    panel.appendChild(bankGrid);

    let historyTitle = document.createElement("h3");
    historyTitle.textContent = "История операций";
    panel.appendChild(historyTitle);

    let transactionsEmpty = createEmptyState({
        id: "transactions-empty",
        className: "hint",
        text: "Операций пока нет"
    });
    panel.appendChild(transactionsEmpty);

    let transactionsList = document.createElement("div");
    transactionsList.id = "transactions-list";
    transactionsList.className = "transactions-list";
    panel.appendChild(transactionsList);

    root.appendChild(panel);

    topupForm.addEventListener("submit", function (event) {
        actions.submitTopUp(event);
    });
    creditToDebitForm.addEventListener("submit", function (event) {
        actions.submitCreditToDebit(event);
    });
    debitToCreditForm.addEventListener("submit", function (event) {
        actions.submitDebitToCredit(event);
    });

    function renderBank(view) {
        if (!view.accessible) {
            debitBalance.textContent = "—";
            creditLimit.textContent = "—";
            creditDebt.textContent = "—";
            creditAvailable.textContent = "—";
            transactionsList.replaceChildren();
            transactionsEmpty.hidden = false;
            transactionsEmpty.textContent = view.emptyText;
            updateNotification(bankMessage, view.message, true);
            return;
        }

        updateNotification(bankMessage, "", true);
        debitBalance.textContent = formatPrice(view.bank.debitBalance);
        creditLimit.textContent = formatPrice(view.bank.creditLimit);
        creditDebt.textContent = formatPrice(view.bank.creditDebt);
        creditAvailable.textContent = formatPrice(view.available);

        transactionsEmpty.hidden = view.rows.length > 0;
        transactionsEmpty.textContent = "Операций пока нет";

        let rows = [];

        for (let i = 0; i < view.rows.length; i++) {
            let transaction = view.rows[i];
            rows.push(createTransactionRow({
                id: transaction.id,
                typeLabel: transaction.typeLabel,
                type: transaction.type,
                amount: transaction.amount,
                interest: transaction.interest,
                statusText: "Успешно",
                statusTone: "status-paid",
                debitAfter: transaction.debitAfter,
                debtAfter: transaction.debtAfter,
                createdAt: transaction.createdAt
            }));
        }

        transactionsList.replaceChildren(...rows);
    }

    return {
        element: root,
        bankMessage: bankMessage,
        debitBalance: debitBalance,
        creditLimit: creditLimit,
        creditDebt: creditDebt,
        creditAvailable: creditAvailable,
        topupForm: topupForm,
        topupAmount: topupAmount,
        topupMessage: topupMessage,
        creditToDebitForm: creditToDebitForm,
        creditToDebitAmount: creditToDebitAmount,
        creditToDebitMessage: creditToDebitMessage,
        debitToCreditForm: debitToCreditForm,
        debitToCreditAmount: debitToCreditAmount,
        debitToCreditMessage: debitToCreditMessage,
        transactionsList: transactionsList,
        transactionsEmpty: transactionsEmpty,
        renderBank: renderBank
    };
}
