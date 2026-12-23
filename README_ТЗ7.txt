ONLINE SHOPPING — FRONTEND v7.0 (ТЗ №7)
Code Refactoring & ES Modules — продолжение ТЗ №1–6

1. СОСТАВ ПРОЕКТА
- index.html — разметка приложения v7.0: «Каталог», «Корзина», «Личный
  кабинет», «Банк», «История заказов» и админ-панель («Товары», «Категории»,
  «Заказы», «Аналитика»). В конце body единственное подключение JavaScript:
      <script type="module" src="./js/main.js"></script>   (строка 479)
  Inline-обработчиков onclick/onchange/onsubmit и т. п. нет. Старый
  script.js в корне проекта удалён (эталон лежит в legacy/ и не подключён).
- style.css — оформление (подключено как style.css?v=7.0.0, по смыслу не
  менялось).
- products.json — 9 стартовых товаров; читается только при первом запуске,
  когда ключа os_catalog ещё нет.
- start.bat — быстрый запуск локального сервера на Windows (порт 8000).
- js/ — 14 нативных ES-модулей (основной результат ТЗ №7):
      main.js, constants.js, validators.js, format.js, storage.js, store.js,
      catalog.js, cart.js, account.js, orders.js, bank.js, admin.js,
      analytics.js, ui.js.
- legacy/script.v6.js — сохранённый монолит v6.0 без комментариев
  (123 функции, 145 199 байт, SHA-256
  88023C2B0596EF0784C53583DF93FD3DA48AB528DB9FC4C956233C551D1F65B3).
  Исходный эталон с комментариями (154 571 байт) сохранён в истории git
  (коммит 35b3d80). legacy/index.v6.html — копия разметки v6.0 без
  комментариев. Папка legacy/ не подключена к рабочему index.html и не
  выполняется.
- README_ТЗ7.txt — этот файл: запуск, точка входа, назначение модулей,
  порядок запуска, карта переноса, import-зависимости.
- Отчет_ТЗ7.txt — отчёт: 30 обязательных + 5 собственных тестов ТЗ №6
  «до / после», проверки Р1–Р20 (всего 55), исправления и ограничения.
- Скриншоты ТЗ №7 (JPEG):
      screenshot_tz7_1_file_tree.jpg — дерево файлов проекта (js/, legacy/);
      screenshot_tz7_2_modules_load.jpg — загрузка ES-модулей (Network);
      screenshot_tz7_3_control_orders.jpg — контрольная точка A: заказы;
      screenshot_tz7_4_control_bank.jpg — контрольная точка A: банк;
      screenshot_tz7_5_control_analytics.jpg — контрольная точка A: аналитика.

2. ЛОКАЛЬНЫЙ ЗАПУСК
1. На Windows дважды щёлкните start.bat: он запустит py -m http.server 8000
   и откроет http://localhost:8000.
2. Либо в терминале из папки проекта выполните:
       py -m http.server 8000 --bind 127.0.0.1
   и откройте http://localhost:8000 (или http://127.0.0.1:8000).
3. Либо откройте папку в VS Code и запустите Live Server.
4. Открывайте проект только по локальному HTTP: ES-модули и products.json
   не работают через file:// (браузер блокирует загрузку).
5. localStorage привязан к origin (схема + хост + порт): http://localhost:8000
   и http://127.0.0.1:8000 — разные хранилища. Работайте по одному адресу.
6. Данные v6.0 открываются без миграции: имена и форматы шести ключей
   os_profile, os_cart, os_orders, os_bank, os_catalog, os_order_admin
   сохранены. Разовая миграция старых ключей os_profiles/os_carts/os_banks
   (ТЗ №6) также сохранена и выполняется один раз до загрузки данных.
7. Опубликованная версия (GitHub Pages):
       https://flux16.github.io/online_shopping/
   Репозиторий: https://github.com/Flux16/online_shopping

3. ТОЧКА ВХОДА И ПОРЯДОК ЗАПУСКА
Единственная точка входа — js/main.js, подключённая как <script type="module">.
Остальные 13 модулей загружаются браузером по статическим import из main.js
и из модулей разделов; HTML-тегов для них нет.

Порядок запуска (функция init() в main.js, строка 1655):
1. registerUiActions() — ui.configureActions(...) получает обработчики
   действий один раз (кнопки карточек, корзины, админ-таблиц).
2. bindEvents() — подписка на события форм и кнопок через addEventListener
   один раз; inline-обработчиков и window-функций магазина нет.
3. store.migrateLegacyStorage() — разовый перенос старых ключей
   os_profiles/os_carts/os_banks в шесть основных (если их нет).
4. Если ключа os_catalog нет — catalog.loadSeedProducts() читает products.json
   и catalog.buildInitialCatalog() строит стартовый каталог (9 товаров,
   nextProductId 10). Если os_catalog есть (в том числе с products: []),
   стартовые товары не подставляются.
5. store.loadCatalog(seed) — проверка и загрузка каталога; при повреждённом
   JSON фиксируется catalogLoadError, данные не перезаписываются.
6. store.loadSavedData() — явная загрузка os_profile, os_cart, os_orders,
   os_bank через storage.readStoredValue(); отсутствие ключа (missing)
   создаёт начальное значение по правилам v6.0 (профиль/корзина — пустые,
   банк — только при создании профиля), ошибка чтения (error: invalid-json
   или unavailable) блокирует затронутые операции и не подменяет данные.
7. store.loadOrderAdmin() — загрузка стадий обработки (os_order_admin;
   отсутствие ключа = все стадии NEW, как в v6.0).
8. ui.setStorageMessage(...) — сообщения о повреждённых ключах/миграции.
9. Первичная отрисовка: refreshCategoryButtons(), refreshProductCategoryOptions(),
   ui.initGoogleSignIn(), refreshAccount(), refreshBank(), refreshOrders(),
   refreshCatalog(), refreshCart(); если os_cart не повреждён, начальная
   корзина сохраняется (как в v6.0); refreshProductsTable(), refreshCategories(),
   refreshAdminOrders(), refreshAnalytics().

Чтение состояния не создаёт заказ или банковскую операцию. Любое изменение
идёт по схеме: подготовить и проверить новую версию данных в модуле раздела →
store.commit*(next) → storage.writeStoredJSON(key, next) → только после
успешной записи заменить часть состояния в памяти → main обновляет экран.
isLoggedIn и isAdmin хранятся только в состоянии store в памяти и сбрасываются
после перезагрузки.

4. НАЗНАЧЕНИЕ МОДУЛЕЙ
- js/constants.js — имена шести ключей localStorage (STORAGE_*), устаревшие
  ключи, статусы чтения ok/missing/error, учебные параметры банка
  (CREDIT_RATE = 0.10, DEBIT_START = 10000, CREDIT_LIMIT = 30000), способы
  оплаты, типы банковских операций (PAYMENT_DEBIT/PAYMENT_CREDIT и др.),
  статусы и стадии заказа (NEW → PROCESSING → SHIPPED → COMPLETED),
  INITIAL_NEXT_PRODUCT_ID = 10, допустимые издатели Google-токена.
  Импортов не имеет.
- js/validators.js — чистые проверки без DOM и записи: isValidSeedProduct,
  isValidCatalogProduct, isValidCatalog, isValidOrder, isValidEmailText,
  isValidTransaction, isValidBankState, isValidBankMap, isValidGooglePayload,
  isValidFulfillmentStatus; единая проверка целого положительного числа
  parsePositiveIntegerText (^\\d+$ после trim, безопасное целое > 0), её
  обёртки readPositiveId, parsePositivePriceText, parsePriceFilterText.
  Импортирует только constants.js.
- js/format.js — чистое форматирование: formatPrice («9 650 ₽»),
  formatAverage (средний чек), formatOrderDate (дата/время заказа).
  Импортов не имеет.
- js/storage.js — единственный модуль с непосредственными вызовами
  localStorage: readStoredValue(key) → { status: "ok" | "missing" | "error",
  value, reason? } (reason: "unavailable" | "invalid-json"), writeStoredJSON,
  removeStoredItem, hasStoredKey. Без DOM и расчётов магазина; импортирует
  только constants.js.
- js/store.js — единое состояние приложения: getState(), загрузка
  loadCatalog, loadProfileState, loadCartState, loadOrders, loadBankState,
  loadSavedData, loadOrderAdmin, ensureBankState, migrateLegacyStorage;
  подтверждённые изменения commitCatalog, commitCart, commitOrders,
  commitBank, commitOrderAdmin, commitProfile; временное состояние доступа
  login, logout, setAdminMode; локальные фильтры setSelectedCategory,
  setSortDirection, applyCatalogFilters, resetCatalogFilters,
  setSelectedProduct, defaultFulfillmentStatus. Импортирует storage,
  constants, validators и модули разделов; не импортирует ui/main.
- js/catalog.js — товары и категории: normalizeCatalog, copyProducts,
  buildInitialCatalog, loadSeedProducts, findProductById, filterProducts,
  sortProducts, selectVisibleProducts, categoryExists,
  countProductsInCategory, productUsedInOrders, productUsedInCart,
  validateProductDraft, addProduct, updateProduct, toggleProductArchive,
  removeProduct, validateNewCategory, addCategory, renameCategory,
  removeCategory. Чистые операции над переданными данными (без DOM и записи).
- js/cart.js — корзина: sanitizeCart, copyCart, findCartIndex, calculateCart
  (единый расчёт строк, позиций, единиц, итога по текущему каталогу и
  количества недоступных), cartHasUnavailable, addProductToCart,
  changeQuantity, removeFromCart, buildCheckoutItems (снимок позиций).
- js/account.js — учебная регистрация и вход: normalizeProfile, copyProfile,
  registerAccount, loginAccount, decodeGoogleCredential, googleAccount.
- js/orders.js — заказы: currentUserOrders, filterValidOrders,
  findOrderById, nextOrderId, validateCheckoutForm, buildOrder (снимок
  items/total/paymentMethod, статус DEMO_CREATED, уникальный ID).
- js/bank.js — счета и операции: createInitialBankState, normalizeBankState,
  creditInterest (единственная формула Math.round(amount * CREDIT_RATE)),
  availableCredit, bankBelongsToProfile, findPaymentTransaction, isOrderPaid
  (единое определение оплаты по PAYMENT_DEBIT/PAYMENT_CREDIT),
  transactionLabel, checkBankAccess, describeBankView, readAmount,
  nextTransactionId, createTransaction, makeNextState, topUp, creditToDebit,
  debitToCredit, payOrder.
- js/admin.js — администрирование: orderFulfillmentStatus, copyOrderAdmin,
  parseOrderAdmin, checkAdminAccess, changeOrderStage (только вперёд
  NEW → PROCESSING → SHIPPED → COMPLETED), describeAdminOrdersView,
  fulfillmentStatuses.
- js/analytics.js — аналитика по оплаченным заказам: countSoldUnits,
  computeAnalytics (продажи, средний чек, единицы, топ товаров),
  getAnalyticsErrors. Проценты, пополнения и погашения не считаются
  продажами.
- js/ui.js — отрисовка DOM и сообщений: elements (ссылки на элементы),
  configureActions, setMessage, setStorageMessage, productEmoji,
  createStageBadge, renderCategoryButtons, renderProducts,
  clearProductDetails, renderProductDetails, renderCart,
  renderCheckoutPreview, renderAccount, renderOrders, renderBank,
  renderProductCategoryOptions, resetProductForm, fillProductForm,
  renderProductsTable, renderCategories, renderAdminOrders,
  renderAnalytics, showView, markActiveSortButton, clearActiveSortButtons,
  loadGoogleIdentityScript, initGoogleSignIn, disableGoogleAutoSelect,
  uncheckPaymentRadios, getCheckedPaymentValue, resetCheckoutForm,
  showCheckoutPanel, hideCheckoutPanel, showCheckoutSuccess,
  scrollFormIntoView. Показывает переданные данные, не вызывает операции
  банка/заказов и не пишет в localStorage; импортирует constants, format.
- js/main.js — точка входа и связующий слой: запуск init(), подписка на
  события через addEventListener, короткие обработчики действий (получить
  ввод → вызвать логику/store → показать результат через ui), навигация
  navigateToView с проверкой доступа, refresh*-функции обновления разделов,
  регистрация обработчиков ui.configureActions. Сам расчёты не дублирует.

5. КАРТА «СТАРАЯ ФУНКЦИЯ → НОВЫЙ МОДУЛЬ»
Все 123 функции из legacy/script.v6.js распределены по ответственности.
Формат: №. старая функция → новый модуль (новое имя, если изменено).
  1. formatPrice → format.js: formatPrice
  2. formatAverage → format.js: formatAverage
  3. setMessage → ui.js: setMessage
  4. setStorageMessage → ui.js: setStorageMessage
  5. saveJSON → storage.js: writeStoredJSON (переименована)
  6. isValidSeedProduct → validators.js: isValidSeedProduct
  7. isValidCatalogProduct → validators.js: isValidCatalogProduct
  8. isValidCatalog → validators.js: isValidCatalog
  9. normalizeCatalog → catalog.js: normalizeCatalog
 10. copyProducts → catalog.js: copyProducts
 11. buildInitialCatalog → catalog.js: buildInitialCatalog
 12. loadSeedProducts → catalog.js: loadSeedProducts
 13. loadCatalog → store.js: loadCatalog
 14. findProductById → catalog.js: findProductById
 15. isValidOrder → validators.js: isValidOrder
 16. isValidEmailText → validators.js: isValidEmailText
 17. normalizeProfile → account.js: normalizeProfile
 18. copyProfile → account.js: copyProfile
 19. sanitizeCart → cart.js: sanitizeCart
 20. copyCart → cart.js: copyCart
 21. readStoredValue → storage.js: readStoredValue
 22. migrateLegacyStorage → store.js: migrateLegacyStorage
 23. loadProfileState → store.js: loadProfileState
 24. loadCartState → store.js: loadCartState
 25. loadOrders → store.js: loadOrders
 26. loadOrderAdmin → store.js: loadOrderAdmin
 27. loadSavedData → store.js: loadSavedData
 28. isValidTransaction → validators.js: isValidTransaction
 29. isValidBankState → validators.js: isValidBankState
 30. isValidBankMap → validators.js: isValidBankMap
 31. normalizeBankState → bank.js: normalizeBankState
 32. loadBankState → store.js: loadBankState
 33. createInitialBankState → bank.js: createInitialBankState
 34. ensureBankState → store.js: ensureBankState
 35. bankBelongsToProfile → bank.js: bankBelongsToProfile
 36. bankAccessible → bank.js: checkBankAccess
 37. availableCredit → bank.js: availableCredit
 38. requireBankAccess → bank.js: checkBankAccess + main.js: getBankAccessInput; сообщение выводит обработчик в main.js
 39. readAmount → bank.js: readAmount
 40. nextTransactionId → bank.js: nextTransactionId
 41. createTransaction → bank.js: createTransaction
 42. commitBankState → store.js: commitBank (проверка → запись → замена в памяти)
 43. findPaymentTransaction → bank.js: findPaymentTransaction
 44. isOrderPaid → bank.js: isOrderPaid
 45. transactionLabel → bank.js: transactionLabel
 46. renderBank → ui.js: renderBank + main.js: refreshBank; данные готовит bank.js: describeBankView
 47. handleTopUp → main.js: handleTopUp (обработчик) + bank.js: topUp (расчёт)
 48. handleCreditToDebit → main.js: handleCreditToDebit + bank.js: creditToDebit
 49. handleDebitToCredit → main.js: handleDebitToCredit + bank.js: debitToCredit
 50. payOrder → main.js: payOrderHandler + bank.js: payOrder
 51. loadGoogleIdentityScript → ui.js: loadGoogleIdentityScript
 52. decodeGoogleCredential → account.js: decodeGoogleCredential
 53. isValidGooglePayload → validators.js: isValidGooglePayload
 54. handleGoogleCredential → main.js: handleGoogleCredential + account.js: googleAccount
 55. initGoogleSignIn → ui.js: initGoogleSignIn
 56. disableGoogleAutoSelect → ui.js: disableGoogleAutoSelect
 57. productEmoji → ui.js: productEmoji
 58. countSoldUnits → analytics.js: countSoldUnits
 59. selectCategory → main.js: selectCategory + store.js: setSelectedCategory
 60. renderCategoryButtons → ui.js: renderCategoryButtons (вызывается через main.js: refreshCategoryButtons)
 61. showProducts → ui.js: renderProducts + catalog.js: selectVisibleProducts
 62. filterProducts → catalog.js: filterProducts
 63. sortProducts → catalog.js: sortProducts
 64. updateCatalog → main.js: refreshCatalog + catalog.js: selectVisibleProducts + ui.js: renderProducts
 65. clearSelectedProduct → main.js: clearSelectedProduct + store.js: setSelectedProduct + ui.js: clearProductDetails
 66. showDetails → main.js: showDetails + ui.js: renderProductDetails
 67. applyFilters → main.js: applyFilters + store.js: applyCatalogFilters
 68. resetFilters → main.js: resetFilters + store.js: resetCatalogFilters
 69. findCartIndex → cart.js: findCartIndex
 70. requireCartWritable → main.js: cartWritable
 71. addProductToCart → cart.js: addProductToCart (логика) + main.js: handleAddToCart (обработчик)
 72. addToCart → main.js: addToCartFromDetails
 73. cartHasUnavailable → cart.js: cartHasUnavailable
 74. calculateCart → cart.js: calculateCart
 75. updateCart → main.js: refreshCart + ui.js: renderCart, renderCheckoutPreview
 76. saveCartState → store.js: commitCart
 77. completeLogin → main.js: completeLogin + store.js: login
 78. leaveUser → main.js: leaveUser + store.js: logout
 79. changeQuantity → cart.js: changeQuantity (логика) + main.js: handleQuantityChange (обработчик)
 80. removeFromCart → cart.js: removeFromCart (логика) + main.js: handleRemoveFromCart (обработчик)
 81. clearCart → main.js: clearCart
 82. currentUserOrders → orders.js: currentUserOrders
 83. renderAccount → ui.js: renderAccount (вызывается через main.js: refreshAccount)
 84. handleRegister → main.js: handleRegister + account.js: registerAccount
 85. handleLogin → main.js: handleLogin + account.js: loginAccount
 86. handleLogout → main.js: handleLogout
 87. renderCheckoutPreview → ui.js: renderCheckoutPreview (вызывается через main.js: refreshCart)
 88. openCheckout → main.js: openCheckout + ui.js: showCheckoutPanel
 89. buildCheckoutItems → cart.js: buildCheckoutItems
 90. handleCheckoutSubmit → main.js: handleCheckoutSubmit + orders.js: validateCheckoutForm, buildOrder
 91. backToCart → main.js: backToCart + ui.js: hideCheckoutPanel
 92. formatOrderDate → format.js: formatOrderDate
 93. orderFulfillmentStatus → admin.js: orderFulfillmentStatus
 94. copyOrderAdmin → admin.js: copyOrderAdmin
 95. createStageBadge → ui.js: createStageBadge
 96. renderOrders → ui.js: renderOrders (вызывается через main.js: refreshOrders)
 97. resetAdminMode → main.js: resetAdminUi + store.js: setAdminMode(false)
 98. requireAdmin → main.js: requireAdmin + admin.js: checkAdminAccess
 99. enableAdminMode → main.js: enableAdminMode + store.js: setAdminMode
100. exitAdminMode → main.js: exitAdminMode + store.js: setAdminMode
101. saveCatalog → main.js: saveCatalog + store.js: commitCatalog
102. renderProductsTable → ui.js: renderProductsTable (вызывается через main.js: refreshProductsTable)
103. renderProductCategoryOptions → ui.js: renderProductCategoryOptions
104. resetProductForm → ui.js: resetProductForm
105. startProductEdit → main.js: startProductEdit + ui.js: fillProductForm
106. handleProductSubmit → main.js: handleProductSubmit + catalog.js: validateProductDraft, addProduct, updateProduct
107. toggleProductArchive → catalog.js: toggleProductArchive + main.js: toggleProductArchiveHandler
108. productUsedInOrders → catalog.js: productUsedInOrders
109. productUsedInCarts → catalog.js: productUsedInCart (переименована)
110. deleteProduct → catalog.js: removeProduct + main.js: deleteProductHandler
111. categoryExists → catalog.js: categoryExists
112. countProductsInCategory → catalog.js: countProductsInCategory
113. renderCategories → ui.js: renderCategories (вызывается через main.js: refreshCategories)
114. handleCategorySubmit → main.js: handleCategorySubmit + catalog.js: validateNewCategory, addCategory
115. renameCategory → catalog.js: renameCategory + main.js: renameCategoryHandler
116. deleteCategory → catalog.js: removeCategory + main.js: deleteCategoryHandler
117. renderAdminOrders → ui.js: renderAdminOrders (вызывается через main.js: refreshAdminOrders)
118. changeOrderStage → admin.js: changeOrderStage + main.js: applyOrderStageHandler + store.js: commitOrderAdmin
119. computeAnalytics → analytics.js: computeAnalytics
120. renderAnalytics → ui.js: renderAnalytics (вызывается через main.js: refreshAnalytics)
121. showView → main.js: navigateToView + ui.js: showView
122. readPositiveId → validators.js: readPositiveId
123. init → main.js: init

Выделенные из прежних обработчиков новые вспомогательные функции (поведение
не менялось, дублей нет): catalog.validateProductDraft, addProduct,
updateProduct, removeProduct, validateNewCategory, addCategory, removeCategory;
bank.creditInterest, makeNextState, topUp, creditToDebit, debitToCredit,
checkBankAccess, describeBankView; validators.parsePositiveIntegerText,
parsePositivePriceText, parsePriceFilterText, isValidFulfillmentStatus;
admin.parseOrderAdmin, describeAdminOrdersView, fulfillmentStatuses;
orders.filterValidOrders, findOrderById, nextOrderId; store.getState,
commit*, setSelectedCategory, setSortDirection, applyCatalogFilters,
resetCatalogFilters, setSelectedProduct, defaultFulfillmentStatus;
ui.configureActions, fillProductForm, markActiveSortButton и др.;
main.refresh*, handle*-обработчики, navigateToView, bindEvents,
registerUiActions, init. Дублей имён верхнего уровня нет (211 функций,
повторяющихся имён — 0).

6. СПИСОК IMPORT-ЗАВИСИМОСТЕЙ
Для каждого модуля js/ перечислены модули, которые он импортирует
(пути указываются относительными с расширением .js, например "./store.js"):
  constants.js   ← нет импортов
  validators.js  ← ./constants.js
  format.js      ← нет импортов
  storage.js     ← ./constants.js
  account.js     ← ./validators.js
  catalog.js     ← ./validators.js
  cart.js        ← ./catalog.js
  orders.js      ← ./constants.js, ./validators.js
  bank.js        ← ./constants.js, ./format.js, ./validators.js
  admin.js       ← ./constants.js, ./validators.js, ./bank.js
  analytics.js   ← ./bank.js
  store.js       ← ./constants.js, ./storage.js, ./validators.js, ./catalog.js, ./cart.js, ./account.js, ./orders.js, ./bank.js, ./admin.js
  ui.js          ← ./constants.js, ./format.js
  main.js        ← ./catalog.js, ./validators.js, ./format.js, ./cart.js, ./account.js, ./orders.js, ./bank.js, ./admin.js, ./analytics.js, ./store.js, ./ui.js

Проверка графа: отсутствующих export — 0, циклов — 0. Политика зависимостей:
- constants.js и validators.js не импортируют разделы магазина, store, ui,
  main (constants — без импортов; validators — только constants);
- storage.js импортирует только constants.js; не импортирует store, ui, банк;
- store.js импортирует constants, storage, validators и модули разделов;
  не импортирует ui и main;
- catalog, cart, account, orders, bank, admin, analytics не импортируют
  main, ui, store; связи между ними образуют ациклический граф
  (account → validators; cart → catalog; admin → constants, validators,
  bank; analytics → bank; bank → constants, format, validators;
  catalog → validators; orders → constants, validators);
- ui.js импортирует только constants.js и format.js; не вызывает напрямую
  банк/заказы и не пишет в storage;
- main.js импортирует catalog, validators, format, cart, account, orders,
  bank, admin, analytics, store, ui (constants напрямую не импортирует);
  другие модули main.js не импортируют.
Непосредственные вызовы localStorage (getItem/setItem/removeItem) есть
только в js/storage.js — 4 вызова; в остальных файлах слово localStorage
встречается лишь в текстах сообщений.

7. ПРАВИЛА РЕФАКТОРИНГА, КОТОРЫЕ СОБЛЮДЕНЫ
- Поведение, интерфейс, расчёты и правила ТЗ №1–6 сохранены; новых функций
  магазина нет.
- Шесть ключей и форматы данных не менялись; пустой сохранённый массив —
  это данные, а не отсутствие ключа; повреждённый JSON не заменяется
  стартовыми значениями; стартовые 10 000 ₽ повторно не выдаются.
- Одна реализация общих проверок и формул: parsePositiveIntegerText — для
  сумм, ID и цены товара; creditInterest — для 10 % (CREDIT_RATE = 0.10);
  findPaymentTransaction/isOrderPaid — для статуса оплаты; calculateCart —
  для итога корзины и Checkout; findProductById — для поиска товара.
- Метки происхождения #1–3, #4, #5, #6 использовались при переносе
  (добавлена метка #7 — границы рефакторинга). В HTML, CSS и legacy/
  комментарии удалены; в JS оставлены только краткие комментарии-заголовки
  с назначением каждого модуля по ТЗ №7.
- Импортированные имена не переназначаются; состояние меняется только
  через функции store (commit*), а не присваиванием импортированных переменных.
- Все обработчики подключены через addEventListener один раз; модули
  выполняют только объявления и не запускают побочных операций при импорте;
  запуск приложения — явный вызов init() в main.js.

8. ПРОВЕРКИ И СКРИНШЮТЫ
Итоговый отчёт — в файле Отчет_ТЗ7.txt: 30 обязательных и 5 собственных
тестов ТЗ №6 (колонки «до / после») + проверки рефакторинга Р1–Р20.
Итог: 55 PASS, 0 FAIL. Дополнительно проверены отмена confirm при удалении
товара, разовая миграция legacy-ключей и загрузка модулей в Network.
Скриншоты приложены отдельными файлами screenshot_tz7_1..5 (см. раздел 1).

9. ОГРАНИЧЕНИЯ
- Вход через Google на локальном localhost может возвращать 403 «origin is
  not allowed» (настройка Authorized JavaScript origins в Google Cloud);
  это не ошибка приложения, учебный вход по email работает.
- При открытии index.html через file:// приложение не запускается: нужен
  HTTP-сервер (ES-модули и fetch products.json).
- localStorage — учебное хранилище без реальной защиты и сервера; данные
  привязаны к origin.
- При повреждении пути import (Р18) браузер показывает ошибку загрузки
  модуля в консоли/Network и приложение не инициализируется; после
  исправления пути и обновления страницы сохранённые данные доступны.
  Отдельного экрана-заглушки для этой ситуации ТЗ №7 не требует.
- favicon.ico на локальном сервере отсутствует (404), на работу магазина
  не влияет.
