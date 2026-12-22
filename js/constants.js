// #7 / #6: константы приложения Online Shopping (Frontend v7.0)
// Здесь только данные и правила: ключи хранения, статусы, тарифы и стартовые параметры.

// #6: шесть ключей localStorage (единая модель данных)
export const STORAGE_PROFILE = "os_profile";
export const STORAGE_CART = "os_cart";
export const STORAGE_ORDERS = "os_orders";
export const STORAGE_BANK = "os_bank";
export const STORAGE_CATALOG = "os_catalog";
export const STORAGE_ORDER_ADMIN = "os_order_admin";
export const LEGACY_KEYS = ["os_profiles", "os_carts", "os_banks"];

// #6: статусы чтения ключа localStorage
export const READ_OK = "ok";
export const READ_MISSING = "missing";
export const READ_ERROR = "error";

// #4: параметры учебного банка
export const DEBIT_START = 10000;
export const CREDIT_LIMIT = 30000;
export const CREDIT_RATE = 0.10;

// #4: способы оплаты и типы банковских операций
export const PAYMENT_METHOD_DEBIT = "Debit";
export const PAYMENT_METHOD_CREDIT = "Credit";
export const PAYMENT_METHODS = [PAYMENT_METHOD_DEBIT, PAYMENT_METHOD_CREDIT];

export const TX_TOP_UP = "TOP_UP";
export const TX_CREDIT_TO_DEBIT = "CREDIT_TO_DEBIT";
export const TX_DEBIT_TO_CREDIT = "DEBIT_TO_CREDIT";
export const TX_PAYMENT_DEBIT = "PAYMENT_DEBIT";
export const TX_PAYMENT_CREDIT = "PAYMENT_CREDIT";
export const TRANSACTION_TYPES = [
    TX_TOP_UP,
    TX_CREDIT_TO_DEBIT,
    TX_DEBIT_TO_CREDIT,
    TX_PAYMENT_DEBIT,
    TX_PAYMENT_CREDIT
];
export const PAYMENT_TRANSACTION_TYPES = [TX_PAYMENT_DEBIT, TX_PAYMENT_CREDIT];

// #5: стадии обработки заказа
export const FULFILLMENT_NEW = "NEW";
export const FULFILLMENT_PROCESSING = "PROCESSING";
export const FULFILLMENT_SHIPPED = "SHIPPED";
export const FULFILLMENT_COMPLETED = "COMPLETED";
export const FULFILLMENT_STATUSES = [
    FULFILLMENT_NEW,
    FULFILLMENT_PROCESSING,
    FULFILLMENT_SHIPPED,
    FULFILLMENT_COMPLETED
];
export const FULFILLMENT_NEXT = {
    NEW: ["PROCESSING"],
    PROCESSING: ["SHIPPED"],
    SHIPPED: ["COMPLETED"],
    COMPLETED: []
};

// #6: статусы заказа в снимке данных (оплата хранится в банковских операциях)
export const ORDER_STATUS_CREATED = "DEMO_CREATED";
export const ORDER_STATUS_PAID = "DEMO_PAID";

// #4: допустимые издатели Google-токена
export const GOOGLE_ISSUERS = ["accounts.google.com", "https://accounts.google.com"];

// #1–3: стартовое значение nextProductId до загрузки каталога
export const INITIAL_NEXT_PRODUCT_ID = 10;
