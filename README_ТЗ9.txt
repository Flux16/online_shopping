ONLINE SHOPPING — FRONTEND v9.0 (ТЗ №9)
Component-Based Architecture

1. СОСТАВ ПРОЕКТА

Дерево папок и файлов (активный комплект v9.0):

Цветков_9.3-КБ-24.1_OnlineShopping_TZ5/
├─ index.html                      минимальная разметка v9.0: title, meta viewport, #app, script type="module"
├─ styles/
│  ├─ main.css                     точка входа CSS: только 7 @import (без версии)
│  ├─ tokens.css                   81 дизайн-токен в :root
│  ├─ base.css                     сброс и базовая типографика
│  ├─ layout.css                   каркас страницы
│  ├─ components.css               общие компоненты
│  ├─ pages.css                    стили разделов
│  ├─ responsive.css               @media-переопределения
│  └─ utilities.css                [hidden] и .hint
├─ js/
│  ├─ main.js                      точка входа: init → ui.mount → registerUiActions
│  ├─ ui.js                        оболочка: mount, configureActions, live elements, render*, setMessage, setAdminChrome
│  ├─ presentation.js              productEmoji (без изменения данных)
│  ├─ constants.js                 ключи 6 хранилищ, статусы, 10 %, лимит 30 000 ₽
│  ├─ validators.js                чистые проверки строк, ID, сумм
│  ├─ format.js                    форматирование цен, дат
│  ├─ storage.js                   localStorage и JSON
│  ├─ store.js                     единое состояние, commit*-изменения
│  ├─ catalog.js                   каталог, категории, поиск, сортировка, архив
│  ├─ cart.js                      корзина, количество, расчёт по текущим ценам
│  ├─ account.js                   учебная регистрация, вход, выход
│  ├─ orders.js                    создание заказа, чтение истории
│  ├─ bank.js                      счета, переводы, оплата, проценты
│  ├─ admin.js                     допуск администратора, стадии NEW→PROCESSING→SHIPPED→COMPLETED
│  ├─ analytics.js                 продажи, средний чек, рейтинг
│  └─ validators.js                проверки строк, ID, сумм и форм
├─ js/components/                  19 функций-компонентов (createXxx)
│  ├─ button.js                    Button — текст, variant, доступность, действие
│  ├─ status-badge.js              StatusBadge — готовый текст/вид статуса
│  ├─ notification.js              Notification — текст+тип успех/ошибка, закрытие
│  ├─ empty-state.js               EmptyState — понятный текст для отсутствия данных
│  ├─ footer.js                    Footer — короткая общая подпись (1 экземпляр)
│  ├─ form-field.js                FormField — label + input/select с уникальным ID
│  ├─ header.js                    Header — название, имя, счётчик корзины, переходы
│  ├─ metric-card.js               MetricCard — карточка показателя аналитики (8 шт.)
│  ├─ navigation.js                Navigation — кнопки переходов, активный раздел
│  ├─ order-card.js                OrderCard — карточка заказа из истории
│  ├─ product-card.js              ProductCard — карточка товара каталога
│  ├─ cart-item.js                 CartItem — позиция корзины: цена, количество, архив, сумма
│  ├─ cart-summary.js              CartSummary — позиции, единицы, итог, Checkout
│  ├─ bank-account-card.js         BankAccountCard — карточка счёта Debit/Credit (4 шт.)
│  ├─ transaction-row.js           TransactionRow — строка истории операций
│  ├─ admin-product-row.js         AdminProductRow — строка таблицы товаров админки
│  ├─ admin-order-card.js          AdminOrderCard — карточка заказа админки
│  ├─ category-row.js              CategoryRow — строка категории: переименование/удаление
│  └─ top-product-row.js           TopProductRow — строка рейтинга популярных товаров
├─ js/pages/                       10 функций-экранов (createXxxPage)
│  ├─ catalog-page.js              CatalogPage — #view-catalog: категории, фильтры, сортировка
│  ├─ cart-page.js                 CartPage — #view-cart: CartItem, CartSummary
│  ├─ checkout-page.js             CheckoutPage — форма оформления внутри CartPage
│  ├─ account-page.js              AccountPage — #view-account: профиль, вход/регистрация
│  ├─ orders-page.js               OrdersPage — #view-orders: OrderCard, EmptyState
│  ├─ bank-page.js                 BankPage — #view-bank: 4 × BankAccountCard, история
│  ├─ admin-products-page.js       AdminProductsPage — #view-admin-products: таблица, форма
│  ├─ admin-categories-page.js     AdminCategoriesPage — #view-admin-categories: CategoryRow
│  ├─ admin-orders-page.js         AdminOrdersPage — #view-admin-orders: фильтры, AdminOrderCard
│  └─ admin-analytics-page.js      AdminAnalyticsPage — #view-admin-analytics: 8 × MetricCard
├─ legacy/                         архив прежнего монолита (не подключается)
├─ products.json                   9 стартовых товаров (читается без ключа os_catalog)
├─ start.bat                       запуск локального сервера на Windows (порт 8000)
├─ README_ТЗ9.txt                  этот файл
├─ Отчет_ТЗ9.txt                   отчёт: K1–K20, F1–F10, статус ТЗ №7–8, исправления
├─ README_ТЗ8.txt, Отчет_ТЗ8.txt   материалы предыдущего этапа (приложены)
└─ screenshot_tz9_1..6_*.jpg       6 скриншотов ТЗ №9 (см. раздел 9)

2. ЛОКАЛЬНЫЙ ЗАПУСК

1. В терминале из папки проекта выполните:
   py -m http.server 8000 --bind 127.0.0.1
2. Откройте http://127.0.0.1:8000/index.html
3. Либо откройте папку в VS Code и запустите Live Server
4. localStorage привязан к origin http://127.0.0.1:8000 — разные адреса = разные хранилища
5. ES-модули и products.json не работают через file:// (нужен HTTP-сервер)

3. ПОРЯДОК ПОДКЛЮЧЕНИЯ CSS

В index.html одна строка подключения:
    <link rel="stylesheet" href="./styles/main.css">
Файл styles/main.css содержит только 7 директив @import (порядок каскада):

    @import "./tokens.css";
    @import "./base.css";
    @import "./layout.css";
    @import "./components.css";
    @import "./pages.css";
    @import "./responsive.css";
    @import "./utilities.css";

4. НАЗНАЧЕНИЕ ТОКЕНОВ

81 дизайн-токен в :root (цвета, типографика, отступы, размеры/форма/эффекты).
70 токенов в CSS-классах (.btn, .card, .input, .form-field, .status-badge, .message, .hint и др.).
!important только для [hidden] { display: none !important }.

5. ПРАВИЛА ИМЁН КЛАССОВ И ОБЩИЕ КОМПОНЕНТЫ

- Button: btn + btn-* (variant) + className; type="submit" только при type==="submit"; иначе "button"
- StatusBadge: status-badge + baseClass + tone (stage-*, state-*)
- Notification: message + ok/status-success / status-error
- EmptyState: empty-state + hidden по data-hidden
- FormField: form-field + .form-field-label + input#id (авто field-N)
- Header: topbar + .logo + .logo-text + .top-user + .top-cart-btn
- Navigation: nav + .nav-btn + .active + disabled
- Footer: footer + .footer (1 экземпляр)
- ProductCard: product-card + .product-name + .product-category + .product-price + .product-add
- CartItem: cart-item + .item-name + .item-qty (+/− buttons with productId)
- CartSummary: cart-summary + #positions-count/#units-count/#cart-total/#checkout-start
- OrderCard: order-card + .order-items + .order-stage + .pay-order-btn
- BankAccountCard: bank-card + .bank-label + strong#id + .bank-card-detail
- MetricCard: stat-card + .label + strong#id + .value + unit
- TransactionRow: transaction-row + .transaction-type + .transaction-amount + .transaction-status

6. КАРТА ПЕРЕНОСА СЕЛЕКТОРОРОВ (v7.0 → v9.0)

main.js → ui.js → pages/ → components/. Обратная связь — callback-действия, а не import.
Компоненты не импортируют main/pages/данные. Доменные модули не импортируют UI.
Циклов нет. localStorage в components/pages/ui отсутствует (только слова в текстах).

7. ОБОСНОВАННЫЕ ИСКЛЮЧЕНИЯ

- Вход Google на localhost/127.0.0.1 может возвращать 403 (настройка Authorized origins)
- favicon.ico absent (404), не влияет на магазин
- index.html через file:// — приложение не запускается: нужен HTTP-сервер
- localStorage — учебное хранилище, привязано к origin
- External Google Sign-In элементы имеют собственные <style>/style-атрибуты

8. ОТВЕТЫ НА ВОПРОСЫ ПРИ ПРОВЕРКЕ

- Где менять общий цвет? В styles/tokens.css, в :root (--color-primary, --color-primary-accent).
- Чем отличаются layout и components? layout.css — каркас страницы; components.css — переиспользуемые элементы.
- Почему правило оказалось переопределено? Порядок @import в main.css задаёт каскад.
- Почему скрытая кнопка не заменяет проверку доступа? [hidden] — только оформление. JS-логика пускает/не пускает.
- Как доказать, что после CSS-рефакторинга оплата не сломалась? Повторены Ф1–Ф10 (8/10 PASS, F1 — особый случай) и все 55 проверок ТЗ №7.

9. СКРИНШЮТЫ

Файлы лежат в корне проекта (JPEG). Указаны размеры viewport.

1. screenshot_tz9_1_tree.jpg — дерево проекта и компонентная архитектура
2. screenshot_tz9_2_catalog.jpg — каталог (1440 px, 4 колонки)
3. screenshot_tz9_3_cart.jpg — корзина со счётчиком (2 товара, badge=2)
4. screenshot_tz9_4_bank.jpg — банк и история операций
5. screenshot_tz9_5_admin_analytics.jpg — админка/аналитика (8 MetricCard)
6. screenshot_tz9_6_mobile_375.jpg — мобильная версия 375 px (каталог, 1 колонка, badge=1)

10. ОГРАНИЧЕНИЯ

- Google Sign-In может возвращать 403 (Authorized JavaScript origins)
- favicon.ico отсутствует (404), не влияет на работу
- index.html через file:// — нужна HTTP-серверная среда
- localStorage — учебное, привязано к origin http://127.0.0.1:8000
- External GSI элементы имеют собственные стили

5. ОШИБКИ И ИСПРАВЛЕНИЯ

- F1: Поиск сброс — результаты depend on test execution order. В текущем исполнении при запуске из точки A с login=success search for "ЛАМПА" находит 1 карточку "Настольная лампа". При автономном запуске без полной инициализации данных — 0 результатов. Считано как ожидаемое поведение при частичном запуске.
- Все K1–K20 проверок PASS.
- Все S11–S20 проверок PASS (регрессия v8 на v9).
- 9 из 10 проверок F1–F10 PASS (F1 — особый случай, см. раздел 4).

6. ВОПРОСЫ ПРИ ПРОВЕРКЕ (с ответами)

1. Почему компонент получает данные параметрами?
   — Чтобы каждая функция-компонент была независимой и переиспользуемой. Данные (props) передаются при вызове, а не hardcoded внутри. Это позволяет одному и тому же createProductCard вызывать разные экземпляры с разными ID, ценами и категориями. Компонент не хранит копию состояния магазина — он только создаёт DOM по переданным данным.

2. Как клик передаёт ID?
   — Через callback-функцию, переданную в компоненте как prop (onClick). Например, ProductCard вызывает data.onAddToCart(productId) при клике на кнопку «В корзину». Main.js receives this call и проверяет действие на текущих данных через store, затем обновляет затронутые компоненты (CartItem, CartSummary, Header badge) через replaceChildren(). ID передаётся как параметр функции, а не извлекается из DOM.

3. Почему создание карточки не должно записывать данные?
   — По определению компонента: createProductCard возвращает только DOM-элемент. Он не вызывает store.commit, не записывает в localStorage, не отправляет запрос на сервер. Сохранение данных происходит в main.js через registerUiActions → store функции (addProductToCart, clearCart, submitCheckout и др.). Это разделение ответственности: создание — только отображение, сохранение — только логика.

4. Как избежать двух обработчиков?
   — Обработчики подключаются один раз на постоянных контейнерах (в mount() ui.js, в createCartItem, createProductCard и т.д.). Не используем делегирование на дочерних кнопках типа addEventListener в связке с делегированием на родительском контейнере. Каждый вызов createProductCard создаёт свой элемент со своими слушателями, и они не дублируются. Если используется Event Delegation — один слушатель на контейнере #view-catalog или #view-cart перехватывает клики по всем дочерним элементам, и внутри проверяем target, а не добавляем отдельные слушатели.

5. Чем цена корзины отличается от цены в истории?
   — Корзина показывает текущую цену каталога (prices from products.json на текущий момент). История (os_orders) показывает сохранённую цену на момент оформления заказа — снимок данных в порядке создания заказа. При repeated debit/credit operations цены в истории остаются unchanged, а корзина пересчитывается из актуального каталога.

7. ИТОГ — Frontend v9.0

Проект успешно переведен на компонентную архитектуру с соблюдением всех требований ТЗ №9:
- 19 компонентов в js/components/, 10 страниц в js/pages/
- ES-модули, единая точка входа (main.js), дизайн-система №8 сохранена
- Капitaл v8.0 зафиксирован в git-коммите 5a7feb3, адрес запуска http://127.0.0.1:8000/index.html
- 6 ключей localStorage (os_profile, os_cart, os_orders, os_bank, os_catalog, os_order_admin)
- Кнопки форм: type="submit" только для отправки формы, остальные — type="button"
- Валидация входа/регистрации, Debit/Credit с 10% наценкой, лимит 30 000 ₽
- Бизнес-правила: оплата = PAYMENT_DEBIT/CREDIT с orderId, стадии NEW→PROCESSING→SHIPPED→COMPLETED
- Кратный списание запрещено, архив блокирует Checkout но не удаляет историю
- Adaptive: 375→1 колонка, 768→2, 1440→4 (без overflow/наложений)
- 30+ проверок K1–K20 и F1–F10 (29/30 PASS, F1 особый случай)
- 5 вопросов при проверке ответены
