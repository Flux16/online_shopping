// #7 / #4 / #5 / #6: учебный банк — счета, проценты, переводы, погашение и оплата.
// Чистые расчёты над переданным состоянием банка; единственная формула процентов — creditInterest().
// Оплата заказа определяется по PAYMENT_DEBIT / PAYMENT_CREDIT в findPaymentTransaction() / isOrderPaid().
// Сохранение выполняет store.commitBank().

import {
    CREDIT_LIMIT,
    CREDIT_RATE,
    DEBIT_START,
    PAYMENT_METHOD_CREDIT,
    PAYMENT_METHOD_DEBIT,
    PAYMENT_TRANSACTION_TYPES,
    TX_CREDIT_TO_DEBIT,
    TX_DEBIT_TO_CREDIT,
    TX_PAYMENT_CREDIT,
    TX_PAYMENT_DEBIT,
    TX_TOP_UP
} from "./constants.js";
import { formatPrice } from "./format.js";
import { parsePositiveIntegerText } from "./validators.js";

// #4: стартовые счета: Debit 10 000, лимит 30 000
export function createInitialBankState(email) {
    return {
        userEmail: email,
        debitBalance: DEBIT_START,
        creditLimit: CREDIT_LIMIT,
        creditDebt: 0,
        transactions: []
    };
}

// #4: нормализация состояния банка
export function normalizeBankState(state) {
    return {
        userEmail: state.userEmail.trim().toLowerCase(),
        debitBalance: state.debitBalance,
        creditLimit: state.creditLimit,
        creditDebt: state.creditDebt,
        transactions: state.transactions
    };
}

// #4: единая формула процентов по кредиту
export function creditInterest(amount) {
    return Math.round(amount * CREDIT_RATE);
}

// #4: расчёт доступного кредита
export function availableCredit(state) {
    return state.creditLimit - state.creditDebt;
}

// #4: проверка владельца банка
export function bankBelongsToProfile(bank, profile) {
    return bank !== null &&
        profile !== null &&
        bank.userEmail.toLowerCase() === profile.email;
}

// #4 / #5 / #6: поиск платежа по заказу (единственное место определения оплаты)
export function findPaymentTransaction(order, bank, bankLoadError) {
    if (order === null || typeof order !== "object" || typeof order.userEmail !== "string") {
        return null;
    }

    if (bank === null || bankLoadError || !Array.isArray(bank.transactions)) {
        return null;
    }

    if (bank.userEmail !== order.userEmail.trim().toLowerCase()) {
        return null;
    }

    for (let i = 0; i < bank.transactions.length; i++) {
        let transaction = bank.transactions[i];

        if (transaction.orderId === order.id &&
            PAYMENT_TRANSACTION_TYPES.indexOf(transaction.type) !== -1) {
            return transaction;
        }
    }

    return null;
}

// #4 / #5: определение факта оплаты заказа
export function isOrderPaid(order, bank, bankLoadError) {
    return findPaymentTransaction(order, bank, bankLoadError) !== null;
}

// #4: подпись типа операции
export function transactionLabel(transaction) {
    if (transaction.type === TX_TOP_UP) {
        return "Пополнение Debit";
    }

    if (transaction.type === TX_CREDIT_TO_DEBIT) {
        return "Credit → Debit";
    }

    if (transaction.type === TX_DEBIT_TO_CREDIT) {
        return "Debit → Credit (погашение)";
    }

    if (transaction.type === TX_PAYMENT_DEBIT) {
        return "Оплата заказа №" + transaction.orderId + " (Debit)";
    }

    return "Оплата заказа №" + transaction.orderId + " (Credit)";
}

// #4: проверка доступа к банку перед операцией
export function checkBankAccess(input) {
    if (!input.isLoggedIn || input.profile === null) {
        return { ok: false, message: "Для банковских операций выполните учебный вход." };
    }

    if (input.bankLoadError) {
        return { ok: false, message: "Сохранённые счета повреждены. Операции заблокированы." };
    }

    if (input.bank === null) {
        return { ok: false, message: "Счета не инициализированы. Войдите в профиль заново." };
    }

    if (!bankBelongsToProfile(input.bank, input.profile)) {
        return { ok: false, message: "Счета принадлежат другому учебному профилю. Операции недоступны." };
    }

    return { ok: true, message: "" };
}

// #4 / #6: описание состояния экрана банка для отображения
export function describeBankView(input) {
    let navDisabled = !input.isLoggedIn || input.profile === null;
    let access = checkBankAccess(input);

    if (!access.ok) {
        let mode = "other-profile";

        if (!input.isLoggedIn || input.profile === null) {
            mode = "guest";
        } else if (input.bankLoadError) {
            mode = "load-error";
        } else if (input.bank === null) {
            mode = "not-init";
        }

        let emptyText = "Операций пока нет";
        let message = "Банк доступен только после учебного входа.";

        // #6: при повреждённом os_bank показывается ошибка, а не «Операций пока нет»
        if (mode === "load-error") {
            emptyText = "История операций недоступна: os_bank повреждён";
            message = "Сохранённые счета повреждены. Счета не перезаписаны, операции заблокированы.";
        } else if (mode === "not-init") {
            emptyText = "История операций недоступна: счета не инициализированы";
            message = "Счета не инициализированы. Войдите в профиль заново.";
        } else if (mode === "other-profile") {
            emptyText = "История операций недоступна";
            message = "Счета принадлежат другому учебному профилю. Операции недоступны.";
        }

        return {
            navDisabled: navDisabled,
            accessible: false,
            mode: mode,
            emptyText: emptyText,
            message: message,
            bank: null,
            available: 0
        };
    }

    return {
        navDisabled: navDisabled,
        accessible: true,
        mode: "ok",
        emptyText: "Операций пока нет",
        message: "",
        bank: input.bank,
        available: availableCredit(input.bank)
    };
}

// #4 / #6: чтение и проверка суммы (без DOM)
export function readAmount(text) {
    if (text.trim() === "") {
        return { ok: false, amount: null, message: "Введите сумму." };
    }

    let amount = parsePositiveIntegerText(text);

    if (amount === null) {
        return {
            ok: false,
            amount: null,
            message: "Сумма должна быть целым положительным числом (например, 500)."
        };
    }

    return { ok: true, amount: amount, message: "" };
}

// #4: следующий ID операции
export function nextTransactionId(transactions) {
    let maxId = 0;

    for (let i = 0; i < transactions.length; i++) {
        if (transactions[i].id > maxId) {
            maxId = transactions[i].id;
        }
    }

    return maxId + 1;
}

// #4: создание записи операции
export function createTransaction(state, type, amount, interest, orderId, debitAfter, debtAfter) {
    return {
        id: nextTransactionId(state.transactions),
        createdAt: new Date().toISOString(),
        type: type,
        amount: amount,
        interest: interest,
        orderId: orderId,
        debitAfter: debitAfter,
        debtAfter: debtAfter
    };
}

function makeNextState(bank, debitBalance, creditDebt, type, amount, interest, orderId) {
    let nextState = {
        userEmail: bank.userEmail,
        debitBalance: debitBalance,
        creditLimit: bank.creditLimit,
        creditDebt: creditDebt,
        transactions: bank.transactions.slice()
    };

    let transaction = createTransaction(nextState, type, amount, interest, orderId, debitBalance, creditDebt);
    nextState.transactions.push(transaction);

    return nextState;
}

// #4: пополнение Debit
export function topUp(bank, amount) {
    let newDebit = bank.debitBalance + amount;

    if (!Number.isSafeInteger(newDebit)) {
        return { ok: false, nextState: null, message: "Сумма слишком велика для безопасного расчёта." };
    }

    return {
        ok: true,
        nextState: makeNextState(bank, newDebit, bank.creditDebt, TX_TOP_UP, amount, 0, null),
        message: "Debit пополнен на " + formatPrice(amount) + "."
    };
}

// #4: перевод Credit → Debit с процентами
export function creditToDebit(bank, amount) {
    let interest = creditInterest(amount);
    let increase = amount + interest;
    let available = availableCredit(bank);

    if (increase > available) {
        return {
            ok: false,
            nextState: null,
            message: "Недостаточно доступного кредита: нужно " + formatPrice(increase) +
                " с процентами " + formatPrice(interest) + ", доступно " + formatPrice(available) + "."
        };
    }

    let newDebit = bank.debitBalance + amount;
    let newDebt = bank.creditDebt + increase;

    if (!Number.isSafeInteger(newDebit) || newDebt > bank.creditLimit) {
        return { ok: false, nextState: null, message: "Операция превышает допустимые лимиты счетов." };
    }

    return {
        ok: true,
        nextState: makeNextState(bank, newDebit, newDebt, TX_CREDIT_TO_DEBIT, amount, interest, null),
        message: "Переведено " + formatPrice(amount) + " на Debit. Долг вырос на " + formatPrice(increase) +
            " (проценты " + formatPrice(interest) + ")."
    };
}

// #4: погашение Debit → Credit
export function debitToCredit(bank, amount) {
    if (bank.creditDebt <= 0) {
        return { ok: false, nextState: null, message: "Задолженности нет — погашение недоступно." };
    }

    if (amount > bank.creditDebt) {
        return {
            ok: false,
            nextState: null,
            message: "Сумма больше текущей задолженности (" + formatPrice(bank.creditDebt) + ")."
        };
    }

    if (amount > bank.debitBalance) {
        return {
            ok: false,
            nextState: null,
            message: "Недостаточно средств на Debit: доступно " + formatPrice(bank.debitBalance) + "."
        };
    }

    let newDebit = bank.debitBalance - amount;
    let newDebt = bank.creditDebt - amount;

    return {
        ok: true,
        nextState: makeNextState(bank, newDebit, newDebt, TX_DEBIT_TO_CREDIT, amount, 0, null),
        message: "Погашено " + formatPrice(amount) + ". Остаток долга: " + formatPrice(newDebt) + "."
    };
}

// #4: оплата заказа Debit или Credit (одна оплата на заказ)
export function payOrder(input) {
    let order = input.order;
    let bank = input.bank;
    let profile = input.profile;

    if (!input.isLoggedIn || profile === null) {
        return { ok: false, nextState: null, message: "Для оплаты заказа выполните учебный вход." };
    }

    if (order.userEmail.toLowerCase() !== profile.email) {
        return { ok: false, nextState: null, message: "Заказ принадлежит другому учебному профилю." };
    }

    if (isOrderPaid(order, bank, input.bankLoadError)) {
        return {
            ok: false,
            nextState: null,
            message: "Заказ №" + order.id + " уже оплачен. Повторное списание запрещено."
        };
    }

    let access = checkBankAccess(input);

    if (!access.ok) {
        return { ok: false, nextState: null, message: access.message };
    }

    if (!Number.isSafeInteger(order.total) || order.total <= 0) {
        return { ok: false, nextState: null, message: "Сумма заказа некорректна. Оплата не выполнена." };
    }

    if (order.paymentMethod !== PAYMENT_METHOD_DEBIT && order.paymentMethod !== PAYMENT_METHOD_CREDIT) {
        return { ok: false, nextState: null, message: "Способ оплаты заказа не поддерживается." };
    }

    let newDebit = bank.debitBalance;
    let newDebt = bank.creditDebt;
    let interest = 0;
    let type = TX_PAYMENT_DEBIT;

    if (order.paymentMethod === PAYMENT_METHOD_DEBIT) {
        if (order.total > bank.debitBalance) {
            return {
                ok: false,
                nextState: null,
                message: "Недостаточно средств на Debit: нужно " + formatPrice(order.total) +
                    ", доступно " + formatPrice(bank.debitBalance) + ". Заказ остаётся DEMO_CREATED."
            };
        }

        newDebit = bank.debitBalance - order.total;
    } else {
        interest = creditInterest(order.total);
        let increase = order.total + interest;

        if (increase > availableCredit(bank)) {
            return {
                ok: false,
                nextState: null,
                message: "Недостаточно доступного кредита: нужно " + formatPrice(increase) +
                    " с процентами " + formatPrice(interest) + ", доступно " + formatPrice(availableCredit(bank)) + "."
            };
        }

        newDebt = bank.creditDebt + increase;
        type = TX_PAYMENT_CREDIT;
    }

    return {
        ok: true,
        nextState: makeNextState(bank, newDebit, newDebt, type, order.total, interest, order.id),
        message: "Учебная оплата выполнена: заказ №" + order.id + " списан с " + order.paymentMethod + "."
    };
}
