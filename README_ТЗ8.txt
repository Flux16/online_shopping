ONLINE SHOPPING — FRONTEND v8.0 (ТЗ №8)
CSS Refactoring & Design System — продолжение ТЗ №1–7

1. СОСТАВ ПРОЕКТА

Дерево папок и файлов (активный комплект v8.0):

Цветков_9.3-КБ-24.1_OnlineShopping_TZ5/
├─ index.html                      разметка v8.0; 1 ссылка на CSS и 1 модульный script
├─ styles/
│  ├─ main.css                     точка входа CSS: только 7 @import (176 Б, 7 строк)
│  ├─ tokens.css                   81 дизайн-токен в :root (2 964 Б, 83 строки)
│  ├─ base.css                     сброс и базовая типографика (1 061 Б, 77 строк)
│  ├─ layout.css                   каркас страницы (6 239 Б, 304 строки)
│  ├─ components.css               общие компоненты (9 991 Б, 459 строк)
│  ├─ pages.css                    стили разделов (15 859 Б, 803 строки)
│  ├─ responsive.css               @media-переопределения (2 313 Б, 142 строки)
│  └─ utilities.css                [hidden] и .hint (121 Б, 8 строк)
├─ js/
│  ├─ main.js                      точка входа (53 058 Б)
│  ├─ constants.js                 ключи, статусы, учебные параметры (2 065 Б)
│  ├─ validators.js                чистые проверки (6 522 Б)
│  ├─ format.js                    форматирование (594 Б)
│  ├─ storage.js                   localStorage и JSON (1 280 Б)
│  ├─ store.js                     единое состояние (16 598 Б)
│  ├─ catalog.js                   каталог (13 167 Б)
│  ├─ cart.js                      корзина (5 583 Б)
│  ├─ account.js                   учебный вход/регистрация (6 877 Б)
│  ├─ orders.js                    заказы (3 367 Б)
│  ├─ bank.js                      банк (13 005 Б)
│  ├─ admin.js                     стадии и допуск админа (7 489 Б)
│  ├─ analytics.js                 аналитика (3 484 Б)
│  └─ ui.js                        отрисовка DOM и динамические шаблоны (46 795 Б)
├─ legacy/
│  ├─ style.v7.css                 архив style.css v7.0 (28 056 Б, 1 588 строк), не подключён
│  ├─ script.v6.js                 архив монолита v6.0 (145 199 Б), не подключён
│  └─ index.v6.html                архив разметки v6.0, не подключён
├─ products.json                   9 стартовых товаров (читается только без ключа os_catalog)
├─ start.bat                       запуск локального сервера на Windows (порт 8000)
├─ README_ТЗ8.txt                  этот файл
├─ Отчет_ТЗ8.txt                   отчёт: С1–С20, Ф1–Ф10, статус ТЗ №7, исправления
├─ README_ТЗ7.txt, Отчет_ТЗ7.txt   материалы предыдущего этапа (приложены, не изменялись)
└─ screenshot_tz8_1..6_*.jpg       6 скриншотов ТЗ №8 (см. раздел 9)

- index.html — разметка приложения v8.0: «Каталог», «Корзина», «Личный кабинет»,
  «Банк», «История заказов» и админ-панель («Товары», «Категории», «Заказы»,
  «Аналитика»). В <head> единственное подключение CSS:
      <link rel="stylesheet" href="./styles/main.css?v=8.0.0">
  В конце body единственное подключение JavaScript:
      <script type="module" src="./js/main.js"></script>
  Блоков <style>, атрибутов style= и inline-обработчиков onclick/onchange/
  onsubmit нет. ID, data-*, классы для querySelector/classList/обработчиков
  сохранены; добавлены только общие классы ролей (btn btn-*, card, input,
  form-field, status-badge, table-wrap). Старый style.css в корне отсутствует:
  он перенесён в legacy/style.v7.css и не загружается.
- styles/ — 8 файлов CSS (см. разделы 3–4). Подключается только main.css,
  остальные 7 файлов подтягиваются его @import.
- js/ — 14 нативных ES-модулей (без сборщиков, npm, Sass, TypeScript,
  фреймворков). Логика, расчёты, шесть ключей localStorage и форматы данных
  v7.0 не изменялись. В js/ui.js динамические шаблоны (карточка товара, строка
  корзины, заказ, стадии, таблица админки, сообщения) переведены на общие
  классы; в первых двух строках каждого модуля — заголовок-назначение.
- legacy/style.v7.css — прежний монолит style.css v7.0 (перенесён через
  git mv, в index.html не подключается и в Network не загружается).
- legacy/script.v6.js, legacy/index.v6.html — архив этапа ТЗ №7.
- products.json — стартовый каталог; start.bat — запуск сервера.
- README_ТЗ7.txt и Отчет_ТЗ7.txt — приложенные материалы ТЗ №7 (статус 55
  проверок сохранён, см. Отчет_ТЗ8.txt, раздел 4).
- Прежние материалы ТЗ №5–6 (README_ТЗ5/6.txt, Отчет_ТЗ5/6.txt, старые
  скриншоты и ZIP) остались в папке; в комплект ТЗ №8 они не входят.

2. ЛОКАЛЬНЫЙ ЗАПУСК

1. На Windows дважды щёлкните start.bat: он запустит py -m http.server 8000
   и откроет http://localhost:8000.
2. Либо в терминале из папки проекта выполните:
       py -m http.server 8000 --bind 127.0.0.1
   и откройте http://127.0.0.1:8000/index.html (или http://localhost:8000).
3. Либо откройте папку в VS Code и запустите Live Server.
4. Открывайте проект только по локальному HTTP: ES-модули и products.json
   не работают через file:// (браузер блокирует загрузку).
5. localStorage привязан к origin (схема + хост + порт): http://localhost:8000
   и http://127.0.0.1:8000 — разные хранилища. Работайте по одному адресу.
6. Параметр ?v=8.0.0 в ссылке на main.css сбрасывает кэш браузера после
   рефакторинга; если браузер всё же показывает старую страницу — Ctrl+F5.
7. Данные v6.0/v7.0 открываются без миграции: имена и форматы шести ключей
   os_profile, os_cart, os_orders, os_bank, os_catalog, os_order_admin
   сохранены; разовая миграция старых ключей os_profiles/os_carts/os_banks
   также сохранена.
8. Опубликованная версия (GitHub Pages):
       https://flux16.github.io/online_shopping/
   Репозиторий: https://github.com/Flux16/online_shopping

3. ПОРЯДОК ПОДКЛЮЧЕНИЯ CSS

В index.html одна строка подключения:
    <link rel="stylesheet" href="./styles/main.css?v=8.0.0">
Файл styles/main.css содержит только 7 директив @import (и больше ничего):

    @import "./tokens.css";
    @import "./base.css";
    @import "./layout.css";
    @import "./components.css";
    @import "./pages.css";
    @import "./responsive.css";
    @import "./utilities.css";

Правило @import должно стоять в начале таблицы стилей, поэтому main.css —
единственное место, где перечислены файлы. Порядок @import = порядок каскада:
при равной специфичности побеждает правило из файла, подключённого позже.

№  Файл             Строк  Блоков  Байт   Назначение и содержимое
1  tokens.css          83      1    2 964  :root — 81 дизайн-токен (цвета, типографика, отступы, размеры/форма/эффекты); правил с селекторами нет.
2  base.css            77     14    1 061  Сброс: *, *::before, *::after (box-sizing), html (text-size-adjust), body, h1–h3, p, img, button/input/select/textarea (шрифт), button (cursor), button:disabled, fieldset, :focus-visible (3px, offset 2px).
3  layout.css         304     42    6 239  Каркас: .topbar, .topbar-inner, .logo*, .topbar-tagline, .topbar-actions, .top-user, .nav + .nav-btn, .admin-nav, .admin-bar, .admin-exit, .container, .hero*, .view/.view.active + @keyframes view-in, .footer.
4  components.css     459     63    9 991  Переиспользуемые компоненты: .card, .panel, .section-head, .btn + .btn-primary/secondary/danger/danger-soft/success/ghost/soft/admin/sm/icon, .buttons, .form-field, .input, .fields, .inline-form, .payment, .message (+ .status-error/.ok/.status-success, тёмный .admin-bar), .success, .status-badge + .stage-*/.state-*/.status-*, .badge, .table-wrap, .admin-table, .small-btn.
5  pages.css          803    117   15 859  Разделы: .filters-panel, каталог (.catalog, .product-card, .product-thumb, .product-add…), подробности (.details…), корзина (.cart-list, .cart-item, .cart-summary…), .auth-grid/.auth-form, .account-head, банк (.bank-cards, .bank-card, .bank-grid, .bank-operation, .transaction-row…), заказы (.orders-list, .order-card, .order-paid/.order-unpaid, .stage-row…), админка (.category-row, .admin-order-card, .stats-grid, .stat-card, .top-row…).
6  responsive.css     142     38    2 313  Только @media: min-width 560/640/768/860/900/960/1024/1100/1360 и max-width 639. Каталог: 1 колонка по умолчанию, 2 — с 640 px, 3 — с 1024 px, 4 — с 1360 px. Банк/аналитика: 2 колонки с 560 px, 4 — с 1100 px. .auth-grid: 2 колонки с 860 px. .bank-grid: 3 колонки с 900 px.
7  utilities.css       8      2      121  [hidden] { display: none !important; } и .hint { color: var(--color-muted); font-size: var(--font-size-sm); }. Подключается последним, чтобы [hidden] перекрывал любые display.

Почему порядок именно такой:
- tokens → base: переменные должны быть объявлены раньше правил, которые их
  используют через var().
- base → layout → components → pages: от общего к частному. .btn (components)
  задаёт градиент, .btn-primary (components, ниже .btn) — акцентную тень;
  .category-btn (pages, ниже components, та же специфичность 0,1,0)
  переопределяет фон на белый у неактивной категории, а .category-btn.active
  возвращает градиент. Если перенести pages.css выше components.css, белый фон
  категории проиграет .btn — оформление сломается.
- layout → components: .admin-nav .nav-btn (layout, специфичность 0,2,0)
  и .admin-bar .admin-exit (layout) задают тёмную тему админки поверх базовых
  .btn/.nav-btn; .admin-bar .admin-exit имеет более высокую специфичность,
  чем .admin-nav .admin-exit, поэтому градиент в баре сохраняется.
- responsive → utilities: медиа-переопределения идут после основных файлов,
  чтобы при равной специфичности побеждали; [hidden] в utilities последний.

Чем отличаются файлы:
- tokens.css — значения (единственное место, где хранятся «сырые» цвета,
  размеры, радиусы, тени и градиенты).
- base.css — стили элементов без классов (сброс, типографика документа).
- layout.css — каркас страницы: шапка, навигация, контейнер, hero, админ-бар
  и переключатель разделов .view; не знает о кнопках форм и карточках товаров.
- components.css — самостоятельные переиспользуемые компоненты (кнопка,
  карточка, поле, сообщение, бейдж, таблица), пригодные в любом разделе.
- pages.css — конкретные разделы и их раскладки (.product-card, .cart-item,
  .bank-card, .admin-order-card…), которые используют компоненты.
- responsive.css — только @media-правила (переопределения сеток и отступов).
- utilities.css — служебное скрытие [hidden] и общий текст .hint.

4. НАЗНАЧЕНИЕ ТОКЕНОВ

В styles/tokens.css в правиле :root объявлена 81 переменная (CSS custom
properties). Группы: цвета — 45, типографика — 12, отступы — 5,
размеры/форма/эффекты — 19 (радиусы, ширина контейнера, высоты контролов,
тени, градиенты, переход).
Суммарно var(--…) вне tokens.css вызывается 441 раз. Токенов, не используемых
через var(): --color-primary-accent. --color-primary-accent (красный стоп) используется внутри
tokens.css в составе --gradient-primary, а градиент уже применяется через var().
Значения меняются в одном месте: например, замена --color-primary и
--color-primary-accent в :root меняет цвет шапки, логотипа, активной
навигации, primary-кнопок, бейджа корзины и фокусных рамок без правки
остальных файлов (проверка С5).

Токены цветов:

| Токен | Значение | var() | Назначение |
|---|---|---|---|
| `--color-primary` | `#ff5a1f` | 3 | Основной оранжевый акцент: линия topbar, активные пункты, .btn/.btn-primary, рамка фокуса поля |
| `--color-primary-strong` | `#d92d07` | 12 | Тёмный оранжевый: hover текста .btn-ghost/.nav-btn/.category-btn, цена в таблице, стоп градиента hero |
| `--color-primary-accent` | `#ff2d2d` | 0 (1 внутри tokens.css) | Красный стоп внутри --gradient-primary (вне tokens.css напрямую не используется — только через градиент) |
| `--color-primary-soft` | `#fff1e8` | 5 | Светло-оранжевый фон hover: .btn-ghost, .nav-btn, .category-btn, .btn-soft:hover |
| `--color-primary-border` | `#ffd9c4` | 11 | Тёплая рамка: .filters-panel, .top-user, .btn-soft, .payment, thead таблицы, .checkout, .stat-sales |
| `--color-on-primary` | `#ffffff` | 17 | Белый текст и иконки на цветном и тёмном фоне |
| `--color-focus` | `#2563eb` | 2 | Цвет обводки :focus-visible (3px, offset 2px) по всей странице |
| `--color-bg` | `#f4f6f9` | 1 | Фон страницы (body) |
| `--color-surface` | `#ffffff` | 7 | Белая поверхность: .card, .input, .table-wrap, .admin-table, .payment |
| `--color-surface-muted` | `#fafbfc` | 3 | Слабоконтрастный фон вложенных блоков: .details, #checkout-preview, .auth-form, .bank-operation |
| `--color-surface-hover` | `#eef0f3` | 2 | Серый фон вторичных кнопок (.btn-secondary, .sort-btn) и hover-строк |
| `--color-surface-hover-strong` | `#e3e6ea` | 2 | Более тёмный hover .btn-secondary и .sort-btn |
| `--color-surface-warm` | `#fff8f3` | 7 | Тёплый фон: .top-user, .btn-soft, thead, .cart-summary, .checkout, .account-head, hover строк таблицы |
| `--color-warm-ink` | `#7c2d12` | 3 | Тёмно-коричневый текст на тёплом фоне: .btn-soft, .top-user, thead таблицы |
| `--color-ink` | `#1f2328` | 11 | Основной цвет текста |
| `--color-ink-soft` | `#374151` | 12 | Вторичный текст: подписи, .btn-secondary, .btn-ghost, .form-field |
| `--color-muted` | `#667085` | 18 | Подсказки .hint, счётчики, placeholder, .cell-id |
| `--color-border` | `#e5e7eb` | 9 | Обычные рамки: .card, .input, таблица, .table-wrap, .btn-secondary (inset) |
| `--color-border-strong` | `#cfd5dd` | 1 | Рамка полей ввода .input |
| `--color-success` | `#15803d` | 7 | Успех/оплачено/активен: текст .message.ok и .order-paid, бейджи, фон .btn-success |
| `--color-success-strong` | `#0f8a44` | 1 | Hover .btn-success |
| `--color-success-bg` | `#e7f7ec` | 4 | Фон успешных сообщений, .order-paid, бейджей «оплачен/активен/выполнен», блока .success |
| `--color-success-surface` | `#f2fbf5` | 1 | Фон плитки «Оплачено» .stat-paid |
| `--color-success-border` | `#b7e4c7` | 2 | Рамка .success и плитки .stat-paid |
| `--color-danger` | `#d93025` | 5 | Опасность/ошибка/не оплачено: .btn-danger, .message.status-error, .order-unpaid, бейджи |
| `--color-danger-strong` | `#b9241b` | 3 | Текст ошибки .message.status-error, hover .btn-danger |
| `--color-danger-bg` | `#fdecec` | 4 | Фон .message.status-error, .status-unpaid, .order-unpaid, .btn-danger-soft |
| `--color-danger-bg-hover` | `#fbd9d9` | 1 | Hover .btn-danger-soft |
| `--color-danger-surface` | `#fff5f5` | 1 | Фон недоступной позиции корзины .cart-unavailable |
| `--color-danger-border` | `#ffc9c9` | 1 | Рамка недоступной позиции корзины .cart-unavailable |
| `--color-warning` | `#b45309` | 1 | Текст стадии PROCESSING |
| `--color-warning-bg` | `#fff4e0` | 1 | Фон стадии PROCESSING |
| `--color-info` | `#1d4ed8` | 1 | Текст стадии NEW |
| `--color-info-bg` | `#e8f1ff` | 1 | Фон стадии NEW |
| `--color-shipped` | `#0e7490` | 1 | Текст стадии SHIPPED |
| `--color-shipped-bg` | `#e6f7fb` | 1 | Фон стадии SHIPPED |
| `--color-neutral-bg` | `#eceff3` | 2 | Фон нейтральных бейджей (UNKNOWN, «В архиве», неизвестный статус) и .product-category |
| `--color-disabled-bg` | `#d7dbe0` | 1 | Фон отключённой кнопки .btn:disabled |
| `--color-disabled-ink` | `#76808c` | 2 | Текст отключённых .btn:disabled и .nav .nav-btn:disabled |
| `--color-admin-bg` | `#1f2328` | 3 | Тёмный фон админ-режима: .admin-nav, .admin-bar, .btn-admin |
| `--color-admin-surface` | `#2d323a` | 3 | Фон hover админ-кнопок и .btn-admin:hover |
| `--color-admin-hover` | `#3a3f47` | 1 | Фон кнопки выхода в .admin-nav .admin-exit |
| `--color-admin-ink` | `#e5e7eb` | 1 | Светлый текст кнопок .admin-nav |
| `--color-admin-muted` | `#cbd5e1` | 1 | Подсказка .admin-bar-hint в .admin-bar |
| `--color-admin-accent` | `#ffb38a` | 3 | Тёплый акцент админ-режима: подпись, заголовок, текст .btn-admin |

Токены типографики:

| Токен | Значение | var() | Назначение |
|---|---|---|---|
| `--font-family-base` | `"Segoe UI", Roboto, Arial, sans-serif` | 1 | Основной шрифт страницы и форм |
| `--font-size-xs` | `12px` | 14 | 12px: бейджи, thead, .btn-sm, подписи |
| `--font-size-sm` | `13px` | 20 | 13px: .hint, .message, .btn-soft, подписи полей, .top-user |
| `--font-size-base` | `15px` | 5 | 15px: базовый текст, .input, body, .hero p |
| `--font-size-md` | `17px` | 2 | 17px: заголовки h3, .cart-total |
| `--font-size-lg` | `20px` | 4 | 20px: заголовки h2, .logo-text, .hero-badge strong |
| `--font-size-xl` | `30px` | 2 | 30px: h1 и .hero h1 на широком экране |
| `--font-weight-regular` | `400` | 1 | 400: обычный текст |
| `--font-weight-semibold` | `600` | 24 | 600: кнопки, подписи, сообщения |
| `--font-weight-bold` | `700` | 14 | 700: бейджи, thead |
| `--font-weight-heavy` | `800` | 4 | 800: логотип, .hero h1, .product-price strong, .account-avatar |
| `--line-height-base` | `1.5` | 1 | 1.5: базовый межстрочный интервал body |

Токены отступов:

| Токен | Значение | var() | Назначение |
|---|---|---|---|
| `--space-1` | `4px` | 5 | 4px: минимальный шаг (зазоры, отступы подписей) |
| `--space-2` | `8px` | 27 | 8px: базовый шаг сеток, кнопок, сообщений |
| `--space-3` | `12px` | 29 | 12px: отступы форм, ячеек таблицы, .btn-icon |
| `--space-4` | `16px` | 21 | 16px: padding .card/.panel, gap .catalog, отступы секций |
| `--space-5` | `20px` | 3 | 20px: вертикальные отступы секций .panel и .container |

Токены размеров, формы и эффектов:

| Токен | Значение | var() | Назначение |
|---|---|---|---|
| `--radius-sm` | `8px` | 7 | 8px: .input, .btn-sm, .small-btn, .payment, .message, .item-remove |
| `--radius-md` | `12px` | 11 | 12px: .logo-mark, .admin-nav, .admin-bar, .success, .table-wrap, .details, .cart-item, .cart-summary, .category-row, .top-row |
| `--radius-lg` | `16px` | 9 | 16px: .card, .panel, .product-card, .checkout, .auth-form, .account-head, .bank-operation, .stat-card |
| `--radius-xl` | `18px` | 2 | 18px: .hero и .account-avatar |
| `--radius-pill` | `999px` | 12 | 999px: .btn, .badge, .status-badge, .nav-btn, .top-user |
| `--container-width` | `1180px` | 4 | 1180px: max-width .container, .topbar-inner, .nav, .admin-nav |
| `--control-height` | `42px` | 3 | 42px: min-height .btn и .input |
| `--control-height-sm` | `34px` | 2 | 34px: min-height .btn-sm |
| `--shadow-sm` | `0 4px 14px rgba(15, 23, 42, 0.05)` | 1 | Мягкая тень .card |
| `--shadow-md` | `0 10px 24px rgba(15, 23, 42, 0.1)` | 1 | Тень при наведении на карточку товара .product-card:hover |
| `--shadow-primary` | `0 4px 12px rgba(255, 80, 40, 0.25)` | 5 | Оранжевая тень .btn-primary, .logo-mark, активных .nav-btn/.category-btn, .account-avatar |
| `--gradient-primary` | `linear-gradient(135deg, var(--color-primary), var(--color-primary-accent))` | 11 | Основной градиент: .btn, .btn-primary, .logo-mark, .badge, активная навигация, .category-btn.active, .account-avatar, .top-rank, .bank-card-debit, .admin-bar .admin-exit |
| `--gradient-hero` | `linear-gradient(120deg, #ff7a18 0%, #ff3b30 62%, var(--color-primary-strong) 100%)` | 1 | Фон .hero |
| `--gradient-thumb` | `linear-gradient(135deg, #fff3e6 0%, #ffe4ec 100%)` | 3 | Фон обложки товара: .product-thumb, .details-thumb, .item-thumb |
| `--gradient-thumb-alt-1` | `linear-gradient(135deg, #e8f3ff 0%, #f0e8ff 100%)` | 1 | Фон обложки 2-й карточки ряда |
| `--gradient-thumb-alt-2` | `linear-gradient(135deg, #e9f9ef 0%, #fff4d6 100%)` | 1 | Фон обложки 3-й карточки ряда |
| `--gradient-thumb-alt-3` | `linear-gradient(135deg, #ffeef1 0%, #e8f7ff 100%)` | 1 | Фон обложки 4-й карточки ряда |
| `--gradient-sales` | `linear-gradient(135deg, #fff3ea, #ffe8e8)` | 1 | Фон плитки «Продажи» .stat-sales |
| `--transition-fast` | `0.15s ease` | 9 | Быстрый переход 0.15s ease для кнопок, полей, ссылок |

5. ПРАВИЛА ИМЁН КЛАССОВ И ОБЩИЕ КОМПОНЕНТЫ

Имена классов — по роли элемента, а не по внешнему виду: .btn-danger,
.message.status-error, .card, .hint, .status-badge. Блок — существительное
в единственном числе (.btn, .card, .input, .message); модификатор —
прилагательное/состояние через дефис (.btn-primary, .btn-sm, .status-success);
состояние-переключатель — отдельный класс .active. Служебные обёртки и
элементы раздела — с префиксом раздела (.cart-item, .order-card, .admin-table,
.stat-card). Глубина селекторов — не более 4 частей (максимум:
.admin-table tbody tr:last-child td в components.css).

Кнопки. База .btn (inline-flex, min-height 42px, pill, градиент, вес 600,
hover — filter: brightness(0.94), active — сдвиг на 1px, :disabled — серый).
Варианты-роли (components.css): .btn-primary (основное действие, градиент +
тень), .btn-secondary (серое вторичное), .btn-danger (опасное, красное),
.btn-danger-soft (мягкое опасное в строках, светло-красное), .btn-success
(оплата, зелёное), .btn-ghost (прозрачное для навигации), .btn-soft
(компактное тёплое в шапке), .btn-admin (тёмное включение админ-режима);
размеры .btn-sm (34px, 12px) и .btn-icon (квадратная). В разметке и шаблонах
JS кнопки собраны из базы и роли: class="btn btn-primary", "btn btn-danger",
"btn btn-secondary", "btn btn-success", "btn btn-ghost nav-btn",
"btn btn-soft topbar-btn", "btn btn-admin admin-btn", "btn btn-danger-soft btn-sm item-remove",
"btn btn-secondary btn-sm small-btn".
Hook-классы v7.0 сохранены ради HTML/JS-контракта (querySelector, classList,
идентификация в тестах): .topbar-btn, .category-btn, .sort-btn, .product-add,
.item-remove, .pay-order-btn, .small-btn, .admin-btn. Они не дублируют
оформление роли: .category-btn/.sort-btn в pages.css задают только
размер/белый фон/активное состояние, .product-add — ширину, .small-btn — те же
размеры, что .btn-sm. Каскад: .category-btn (pages.css) стоит после .btn
(components.css) и при равной специфичности переопределяет фон неактивной
категории; .sort-btn.active и .category-btn.active возвращают акцент.

Карточки. .card (components.css) — единая основа: min-width 0, padding
var(--space-4), рамка var(--color-border), радиус var(--radius-lg), фон
var(--color-surface), тень var(--shadow-sm). .panel — секция страницы
(верхний отступ, padding, радиус, тень; в разметке всегда вместе: class="panel card").
Карточки разделов наследуют .card и только уточняют раскладку:
.product-card, .cart-item, .order-card, .admin-order-card, .category-row,
.top-row, .stat-card, .bank-card, .auth-form, .account-head, .checkout,
.details. Собственные padding/radius у .order-card и .admin-order-card
удалены — они берутся из .card.

Формы и поля. .form-field — обёртка «подпись + поле» (flex-колонка, gap 5px,
вес 600, 13px). .input — единое поле input/select/textarea: width 190px,
max-width 100%, min-height var(--control-height), padding 10px 12px, рамка
var(--color-border-strong), радиус var(--radius-sm), фон var(--color-surface),
:focus-visible — обводка var(--color-focus) и тёплое кольцо. Локальные
уточнения ширины — .auth-form .form-field/.input, .bank-operation
.form-field/.input (pages.css) и .fields/.inline-form в responsive.css
(на ≤639px поля на всю ширину). Radio-переключатели Debit/Credit лежат в
.payment label (это не текстовое поле, .form-field им не нужен).

Сообщения и статусы. .message — общий текст сообщения (скрыт, пока пуст, через
.message:empty без !important). Состояния: .status-error (красный фон
var(--color-danger-bg), текст var(--color-danger-strong), левая линия
var(--color-danger)); .ok и .status-success (зелёный фон var(--color-success-bg),
текст var(--color-success), левая линия var(--color-success)). JS добавляет
.ok и .status-success вместе (исторический класс .ok сохранён), .status-error —
для ошибок. В тёмном .admin-bar сообщения получают прозрачный фон и светлый
текст (#fca5a5 / #86efac). .hint (utilities.css) — подсказка и пустое
состояние (цвет var(--color-muted), 13px). .success — блок успешного
оформления заказа. .badge — счётчик корзины. .status-badge — общий бейдж
(pill, 12px, вес 700): стадии .stage-new (синий), .stage-processing (жёлтый),
.stage-shipped (голубой), .stage-completed (зелёный), .stage-unknown (серый);
статусы товара .state-active (зелёный), .state-archived (серый); оплата
.status-paid (зелёный), .status-unpaid (красный), .status-unknown (серый).
В JS бейдж создаётся как "stage-badge status-badge stage-…" или
"state-badge status-badge state-…": первые два класса — хуки разметки,
оформление даёт .status-badge + модификатор. .order-paid/.order-unpaid —
отдельные текстовые метки оплаты в истории заказов, не путать с бейджами
.status-paid/.status-unpaid.

Таблицы. .table-wrap — обёртка широкой таблицы: max-width 100%,
overflow-x: auto, рамка, радиус; .admin-table — таблица (width 100%,
min-width 780px, 6 колонок: ID, Название, Категория, Цена, Состояние,
Действия), ячейки .cell-id/.cell-name/.cell-price, кнопки в .row-actions
(.btn.btn-sm + .btn-secondary/.btn-danger), бейдж .status-badge.state-*.
На 375 px страница не прокручивается по горизонтали — прокручивается только
.table-wrap (С15). Банк и заказы — карточки, а не таблицы.

Навигация и разделы. .view { display: none } и .view.active { display: block }
(layout.css) — виден ровно один раздел; .nav .nav-btn.active — градиент,
:disabled — серый текст и cursor: not-allowed; .admin-nav и .admin-bar
скрыты атрибутом hidden (utilities.css), доступ к разделам дополнительно
проверяет JS (navigateToView) — скрытая кнопка не заменяет проверку доступа.
:focus-visible — единая обводка 3px solid var(--color-focus) с offset 2px
(base.css) для всех интерактивных элементов; у .input — своя 2px + кольцо.

6. КАРТА ПЕРЕНОСА СЕЛЕКТОРОВ (v7.0 → v8.0)

Все 243 селекторных вхождения из legacy/style.v7.css (221 уникальный
селектор) перенесены: 202 — точное совпадение селектора, 41 — переименование/
объединение по роли (например, button → .btn, button.danger → .btn.btn-danger,
.nav-btn → .nav .nav-btn, .stage-badge → .status-badge, .empty → .hint,
.order-card → .card). Ни одного неперенесённого селектора нет.
Колонка «Новый файл»: если селектор переименован или объединён, после файла
указан новый селектор (файл → селектор). Строки с [max-width: …] — правила
v7.0 из @media; они перенесены в responsive.css (mobile-first min-width) или
сохранены как база. Принадлежность к файлу — по имени до «→».

| Селектор (v7.0) | Где используется (v8.0) | Назначение | Новый файл (v8.0) |
|---|---|---|---|
| `:root` | index.html (<html>) | Токены v7 (11 переменных) → заменены 81 токеном в tokens.css | tokens.css |
| `*` | все элементы страницы | Глобальный box-sizing: border-box | base.css |
| `[hidden]` | index.html/JS (атрибут hidden) | Скрытие элементов с hidden (единственный !important) | utilities.css |
| `body` | index.html (1 тегов <body>) | Базовые шрифт, фон и цвет страницы | base.css |
| `.topbar` | index.html (1) | Шапка сайта: фон, верхняя линия, тень | layout.css |
| `.topbar-inner` | index.html (1) | Flex-раскладка и отступы шапки | layout.css |
| `.logo` | index.html (1: #logo-home) | Кнопка-логотип без фона | layout.css |
| `.logo:hover` | index.html (1: #logo-home) | Hover логотипа без фильтра | layout.css |
| `.logo-mark` | index.html (1) | Оранжевый знак «OS» (градиент, тень) | layout.css |
| `.logo-text` | index.html (1) | Название магазина в шапке | layout.css |
| `.topbar-tagline` | index.html (1) | Подпись версии в шапке (скрыта <960px) | layout.css |
| `.topbar-actions` | index.html (1) | Группа кнопок пользователя и корзины | layout.css |
| `.top-user` | index.html (1: #top-user); js/ui.js (1) | Плашка имени пользователя | layout.css |
| `.topbar-btn` | index.html (2: #top-cart-btn, #top-account-btn) | Компактная кнопка шапки (роль .btn-soft) | components.css → .btn.btn-soft.topbar-btn (стили из .btn-soft; .topbar-btn — hook) |
| `.topbar-btn:hover` | index.html (2: #top-cart-btn, #top-account-btn) | Hover компактной кнопки шапки | components.css → .btn-soft:hover |
| `.badge` | index.html (1: #top-cart-count); js/ui.js (2) | Оранжевый счётчик товаров корзины | components.css |
| `.container` | index.html (1) | Центрированный контейнер max-width 1180px | layout.css |
| `.hero` | index.html (1) | Градиентный баннер-приветствие | layout.css |
| `.hero-text` | index.html (1) | Текстовая колонка hero | layout.css |
| `.hero h1` | index.html (1) | Заголовок hero | layout.css |
| `.hero p` | index.html (1) | Описание hero | layout.css |
| `.hero-badge` | index.html (1) | Плашка версии в hero | layout.css |
| `.hero-badge span` | index.html (1) | Подпись «ТЗ №…» в плашке | layout.css |
| `.hero-badge strong` | index.html (1) | Строка «Frontend v…» | layout.css |
| `.panel` | index.html (13) | Белая панель-секция с рамкой и тенью | components.css |
| `.filters-panel` | index.html (1) | Тёплый фон панели фильтров | pages.css |
| `h2` | index.html (13 тегов <h2>) | Заголовок раздела (20px) | base.css |
| `h3` | index.html (9 тегов <h3>); js/ui.js (createElement) | Подзаголовок (17px) | base.css |
| `.section-head` | index.html (2) | Шапка секции: заголовок и счётчик | components.css |
| `.section-head h2` | index.html (2) | Заголовок секции без отступа | components.css |
| `.section-head p` | index.html (2) | Счётчик/подпись справа в шапке секции | components.css |
| `button` | index.html (39: #top-cart-btn, #top-account-btn); js/ui.js (11) | Базовая кнопка интерфейса (в v8 — роль .btn; сброс шрифта и курсора — в base.css) | components.css → .btn (роль кнопки; сброс — button в base.css) |
| `button:hover` | index.html (39: #top-cart-btn, #top-account-btn); js/ui.js (11) | Hover базовой кнопки: затемнение filter: brightness(0.94) (→ .btn:hover) | components.css → .btn:hover |
| `button:active` | index.html (39: #top-cart-btn, #top-account-btn); js/ui.js (11) | Нажатие кнопки: сдвиг вниз на 1px (→ .btn:active) | components.css → .btn:active |
| `button:disabled` | index.html (39: #top-cart-btn, #top-account-btn); js/ui.js (11) | Отключённая кнопка: серый фон, cursor: not-allowed (→ .btn:disabled) | components.css → .btn:disabled, .btn[disabled] |
| `button.secondary` | index.html (7: #reset-filters, #cart-minus); js/ui.js (3) | Вторичная серая кнопка (→ .btn.btn-secondary) | components.css → .btn.btn-secondary |
| `button.secondary:hover` | index.html (7: #reset-filters, #cart-minus); js/ui.js (3) | Hover вторичной кнопки (→ .btn-secondary:hover) | components.css → .btn-secondary:hover |
| `button.danger` | index.html (2: #clear-cart, #cart-remove); js/ui.js (2) | Опасная красная кнопка (→ .btn.btn-danger) | components.css → .btn.btn-danger |
| `button.danger:hover` | index.html (2: #clear-cart, #cart-remove); js/ui.js (2) | Hover опасной кнопки (→ .btn-danger:hover) | components.css → .btn-danger:hover |
| `.nav` | index.html (2: #admin-nav) | Строка основной навигации: flex с переносом, отступы | layout.css |
| `.nav-btn` | index.html (9: #nav-bank, #nav-orders); js/main.js (1), js/ui.js (1) | Пункт навигации (pill-кнопка; → .nav .nav-btn) | layout.css → .nav .nav-btn |
| `.nav-btn:hover` | index.html (9: #nav-bank, #nav-orders); js/main.js (1), js/ui.js (1) | Пункт навигации (pill-кнопка; → .nav .nav-btn) — состояние наведения | layout.css → .nav .nav-btn:hover |
| `.nav-btn.active` | index.html (9: #nav-bank, #nav-orders); js/main.js (1), js/ui.js (1) | Пункт навигации (pill-кнопка; → .nav .nav-btn) — активное состояние | layout.css → .nav .nav-btn.active |
| `.nav-btn:disabled` | index.html (9: #nav-bank, #nav-orders); js/main.js (1), js/ui.js (1) | Пункт навигации (pill-кнопка; → .nav .nav-btn) — недоступное состояние | layout.css → .nav .nav-btn:disabled |
| `.admin-nav` | index.html (1: #admin-nav); js/ui.js (1) | Тёмная панель админ-навигации | layout.css |
| `.admin-nav[hidden]` | index.html (1: #admin-nav); js/ui.js (1) | Оформление .admin-nav[hidden] (перенесено без изменения смысла) | utilities.css → [hidden] (дубль удалён: единое правило) |
| `.admin-nav-label` | index.html (1) | Подпись «Админ-режим» в админ-навигации | layout.css |
| `.admin-nav .nav-btn` | index.html (10: #admin-nav, #nav-bank); js/ui.js (1) | Пункт админ-навигации: светлый текст на тёмном фоне | layout.css |
| `.admin-nav .nav-btn:hover` | index.html (10: #admin-nav, #nav-bank); js/ui.js (1) | Пункт админ-навигации: светлый текст на тёмном фоне — состояние наведения | layout.css |
| `.admin-nav .nav-btn.active` | index.html (12: #admin-nav, #nav-bank); js/ui.js (1) | Пункт админ-навигации: светлый текст на тёмном фоне — активное состояние | layout.css |
| `.admin-exit` | index.html (2: #admin-exit, #admin-exit-2); js/main.js (1) | Кнопка выхода из админ-режима (общая форма для двух мест) | layout.css → .admin-nav .admin-exit, .admin-bar .admin-exit |
| `.admin-exit:hover` | index.html (2: #admin-exit, #admin-exit-2); js/main.js (1) | Кнопка выхода из админ-режима (общая форма для двух мест) — состояние наведения | layout.css → .admin-nav .admin-exit:hover, .admin-bar .admin-exit:hover |
| `.admin-bar` | index.html (1: #admin-bar); js/ui.js (1) | Тёмная полоса статуса админ-режима | layout.css |
| `.admin-bar-title` | index.html (1) | Заголовок админ-бара | layout.css |
| `.admin-bar-hint` | index.html (1) | Подсказка в админ-баре | layout.css |
| `.admin-bar .admin-exit` | index.html (3: #admin-bar, #admin-exit); js/ui.js (1) | Кнопка выхода в админ-баре (градиент) | layout.css |
| `.admin-bar .message` | index.html (20: #admin-bar, #admin-mode-message); js/ui.js (1) | Сообщение в тёмном админ-баре: прозрачный фон, светлый текст | components.css |
| `.admin-bar .message.ok` | index.html (20: #admin-bar, #admin-mode-message); js/ui.js (1) | Успешное сообщение в тёмном админ-баре: зелёный текст | components.css |
| `.buttons` | index.html (6) | Группа кнопок действий | components.css |
| `.fields` | index.html (6) | Ряд полей фильтров | components.css |
| `.fields label` | index.html (6) | Ряд полей фильтров — вложенный элемент label | components.css → .form-field |
| `.auth-form label` | index.html (2: #register-form, #login-form) | Поле формы ЛК (→ .form-field) | components.css (+ pages.css) → .form-field (база) + .auth-form .form-field (отступ) |
| `.bank-operation label` | index.html (3) | Карточка банковской операции — вложенный элемент label | components.css (+ pages.css) → .form-field (база) + .bank-operation .form-field |
| `.inline-form label` | index.html (2: #product-lookup-form, #category-form) | Строка формы «ID товара + кнопка» — вложенный элемент label | components.css → .form-field |
| `input` | index.html (20: #search-input, #min-price); js/ui.js (4) | Текстовое поле ввода (в v8 — роль .input) | components.css → .input (роль поля; сброс — input в base.css) |
| `select` | index.html (20: #search-input, #min-price); js/ui.js (4) | Выпадающий список (в v8 — роль .input) | components.css → .input (роль поля; сброс — select в base.css) |
| `input:focus` | index.html (20: #search-input, #min-price); js/ui.js (4) | Фокус поля ввода (в v8 — .input:focus-visible) | components.css → .input:focus-visible |
| `select:focus` | index.html (20: #search-input, #min-price); js/ui.js (4) | Фокус выпадающего списка (в v8 — .input:focus-visible) | components.css → .input:focus-visible |
| `input[type="radio"]` | index.html (20 тегов <input>); js/ui.js (createElement) | Радиопереключатель способа оплаты Debit/Credit | components.css |
| `.chips` | index.html (1: #category-buttons) | Ряд кнопок категорий | pages.css |
| `.category-btn` | js/ui.js (2) | Кнопка категории (белая, pill) | pages.css |
| `.category-btn:hover` | js/ui.js (2) | Hover категории | pages.css |
| `.category-btn.active` | index.html (2: #view-catalog); js/ui.js (2) | Активная категория (градиент) | pages.css |
| `.sort-btn` | index.html (2); js/main.js (1), js/ui.js (1) | Кнопка сортировки (серая) | pages.css |
| `.sort-btn:hover` | index.html (2); js/main.js (1), js/ui.js (1) | Hover сортировки | pages.css |
| `.sort-btn.active` | index.html (4: #view-catalog); js/main.js (1), js/ui.js (1) | Активная сортировка (тёплый акцент, обводка) | pages.css |
| `.message` | index.html (19: #admin-mode-message, #storage-message) | Текст сообщения формы/действия (ошибка по умолчанию); JS добавляет .status-error / .ok.status-success | components.css |
| `.message.ok` | index.html (19: #admin-mode-message, #storage-message); js/ui.js (2) | Успешное сообщение (зелёный текст; → .message.ok, .message.status-success) | components.css |
| `.hint` | index.html (15: #saved-profile-hint, #google-signin-note); js/ui.js (2) | Подсказка/пустое состояние (muted) | utilities.css |
| `.catalog` | index.html (1: #catalog); js/ui.js (1) | Сетка карточек каталога | pages.css |
| `.product-card` | js/ui.js (1) | Карточка товара (＋ .card) | pages.css |
| `.product-card:hover` | js/ui.js (1) | Hover карточки товара (подъём, тень) | pages.css |
| `.product-thumb` | js/ui.js (1) | Обложка товара (градиент, эмодзи) | pages.css |
| `.product-card:nth-child(4n + 2) .product-thumb` | js/ui.js (1) | Градиент обложки для 2-й карточки ряда | pages.css |
| `.product-card:nth-child(4n + 3) .product-thumb` | js/ui.js (1) | Градиент обложки для 3-й карточки ряда | pages.css |
| `.product-card:nth-child(4n + 4) .product-thumb` | js/ui.js (1) | Градиент обложки для 4-й карточки ряда | pages.css |
| `.thumb-badge` | js/ui.js (1) | Бейдж ID на обложке | pages.css |
| `.product-body` | js/ui.js (1) | Текстовый блок карточки | pages.css |
| `.product-name` | js/ui.js (2) | Название товара | pages.css |
| `.product-category` | js/ui.js (2) | Бейдж категории | pages.css |
| `.product-price` | js/ui.js (2) | Строка цены | pages.css |
| `.product-price strong` | js/ui.js (2) | Цена товара (20px, акцент) | pages.css |
| `.product-meta` | js/ui.js (1) | Строка «Продано: N шт.» | pages.css |
| `.product-add` | js/ui.js (1) | Кнопка «В корзину» на всю ширину карточки | pages.css |
| `.empty` | index.html (15: #saved-profile-hint, #google-signin-note); js/ui.js (2) | Текст пустого состояния (→ общий .hint) | components.css → .hint (общий текст пустого состояния) |
| `.details` | index.html (2: #product-details, #checkout-preview); js/ui.js (3) | Карточка подробностей товара | pages.css |
| `.product-details` | js/ui.js (2) | Flex-раскладка подробностей | pages.css |
| `.details-thumb` | js/ui.js (1) | Мини-обложка в подробностях | pages.css |
| `.details-info` | js/ui.js (1) | Текстовая колонка подробностей | pages.css |
| `.details-info h3` | js/ui.js (1) | Название товара в подробностях | pages.css |
| `.details-row` | js/ui.js (1) | Строка характеристики товара | pages.css |
| `.cart-list` | index.html (1: #cart-list); js/ui.js (1) | Список строк корзины | pages.css |
| `.cart-item` | js/ui.js (1) | Строка товара в корзине (＋ .card) | pages.css |
| `.cart-unavailable` | js/ui.js (1) | Красная рамка/фон недоступного товара | pages.css |
| `.item-thumb` | js/ui.js (1) | Мини-обложка позиции корзины | pages.css |
| `.item-info` | js/ui.js (1) | Текстовая информация позиции | pages.css |
| `.item-name` | js/ui.js (1) | Название позиции | pages.css |
| `.item-meta` | js/ui.js (1) | Цена и статус позиции | pages.css |
| `.item-qty` | js/ui.js (1) | Количество позиции | pages.css |
| `.item-total` | js/ui.js (1) | Сумма позиции | pages.css |
| `.item-remove` | js/ui.js (1) | Кнопка удаления позиции (роль .btn-danger-soft) | pages.css |
| `.item-remove:hover` | js/ui.js (1) | Hover удаления позиции | components.css → .btn-danger-soft:hover |
| `.cart-summary` | index.html (1) | Панель итога корзины | pages.css |
| `.cart-summary .cart-total` | index.html (2); js/ui.js (1) | Итог корзины справа | pages.css |
| `#cart-total` | — (класс v7; в v8 не используется) | Акцентная сумма итога | pages.css |
| `.cart-actions` | index.html (1) | Блок действий корзины (оформление, очистка) | pages.css |
| `.checkout` | index.html (1: #checkout-panel) | Панель оформления заказа | pages.css |
| `.checkout-line` | js/ui.js (1) | Строка состава заказа | pages.css |
| `.checkout-line-bad` | js/ui.js (1) | Строка недоступной позиции (красная) | pages.css |
| `.checkout-total` | js/ui.js (1) | Итоговая сумма в оформлении | pages.css |
| `.payment` | index.html (1); js/ui.js (2) | Блок выбора способа оплаты | components.css |
| `.payment legend` | index.html (1); js/ui.js (2) | Заголовок выбора оплаты | components.css |
| `.payment label` | index.html (1); js/ui.js (2) | Вариант оплаты (radio + текст) | components.css |
| `.success` | index.html (1: #checkout-success) | Блок успешного оформления заказа | components.css |
| `.view` | index.html (9: #view-catalog, #view-cart); js/ui.js (1) | Скрытый раздел (display:none) | layout.css |
| `.view.active` | index.html (11: #view-catalog, #view-cart); js/ui.js (1) | Активный раздел (display:block, анимация view-in) | layout.css |
| `.auth-grid` | index.html (1) | Сетка форм входа и регистрации | pages.css |
| `.auth-form` | index.html (2: #register-form, #login-form) | Карточка формы ЛК | pages.css |
| `.auth-form h3` | index.html (2: #register-form, #login-form) | Заголовок формы ЛК | pages.css |
| `.auth-form label` | index.html (2: #register-form, #login-form) | Поле формы ЛК (→ .form-field) | components.css (+ pages.css) → .form-field (база) + .auth-form .form-field (отступ) |
| `.auth-form input` | index.html (2: #register-form, #login-form) | Поле ввода формы ЛК (→ .input) | pages.css → .auth-form .input |
| `.auth-form .message` | index.html (21: #register-form, #login-form) | Сообщение формы ЛК | pages.css |
| `.google-signin` | index.html (1: #google-signin); js/ui.js (1) | Блок кнопки Google Sign-In | pages.css |
| `.google-signin iframe` | index.html (1: #google-signin); js/ui.js (1) | Ограничение ширины iframe Google | pages.css |
| `.google-note` | index.html (1: #google-signin-note) | Примечание о Google-входе | pages.css |
| `.account-head` | index.html (1) | Шапка профиля пользователя | pages.css |
| `.account-avatar` | index.html (1: #account-avatar); js/ui.js (1) | Аватар профиля | pages.css |
| `.account-head h3` | index.html (1) | Имя пользователя | pages.css |
| `.account-head p` | index.html (1) | Строка профиля | pages.css |
| `.account-email` | index.html (1); js/ui.js (1) | Email пользователя | pages.css |
| `.admin-btn` | index.html (1: #admin-mode) | Кнопка включения админ-режима (роль .btn-admin) | components.css → .btn.btn-admin (+ hook .admin-btn: font-weight в pages.css) |
| `.admin-btn:hover` | index.html (1: #admin-mode) | Hover кнопки админ-режима | components.css → .btn-admin:hover |
| `.bank-cards` | index.html (1) | Сетка карточек счетов | pages.css |
| `.bank-card` | index.html (4) | Карточка счёта | pages.css |
| `.bank-card span` | index.html (4) | Подпись счёта | pages.css |
| `.bank-card strong` | index.html (4) | Сумма счёта | pages.css |
| `.bank-card-debit` | index.html (1) | Градиентная карточка Debit | pages.css |
| `.bank-card-debit span` | index.html (1) | Подпись Debit | pages.css |
| `.bank-card-debit strong` | index.html (1) | Баланс Debit | pages.css |
| `.bank-grid` | index.html (1) | Сетка банковских операций | pages.css |
| `.bank-operation` | index.html (3) | Карточка банковской операции | pages.css |
| `.bank-operation form` | index.html (3) | Форма операции (колонка) | pages.css |
| `.bank-operation input` | index.html (3) | Поле суммы операции | pages.css → .bank-operation .input |
| `.bank-operation .hint` | index.html (18: #saved-profile-hint, #google-signin-note); js/ui.js (2) | Подсказка операции | pages.css |
| `.bank-operation .message` | index.html (22: #admin-mode-message, #storage-message) | Сообщение операции | pages.css |
| `.transactions-list` | index.html (1: #transactions-list); js/ui.js (1) | Список операций банка | pages.css |
| `.transaction-row` | js/ui.js (1) | Строка операции | pages.css |
| `.transaction-type` | js/ui.js (1) | Тип операции | pages.css |
| `.transaction-amount` | js/ui.js (1) | Сумма операции | pages.css |
| `.transaction-after` | js/ui.js (1) | Остаток после операции | pages.css |
| `.orders-list` | index.html (1: #orders-list); js/ui.js (1) | Список карточек заказов | pages.css |
| `.order-card` | js/ui.js (1) | Карточка заказа (→ общий .card) | components.css → .card (общая карточка; дубль padding/radius удалён) |
| `.order-card h3` | js/ui.js (1) | Заголовок заказа | pages.css |
| `.order-card p` | js/ui.js (1) | Строка карточки заказа | pages.css |
| `.order-items` | js/ui.js (2) | Состав заказа (pre-line) | pages.css |
| `.order-paid` | js/ui.js (1) | Текстовая метка DEMO_PAID (зелёная) | pages.css |
| `.order-unpaid` | js/ui.js (2) | Текстовая метка неоплаченного заказа | pages.css |
| `.order-stage` | js/ui.js (1) | Строка стадии обработки | pages.css |
| `.pay-order-btn` | js/ui.js (1) | Кнопка оплаты заказа (роль .btn-success) | pages.css |
| `.stage-badge` | js/ui.js (1) | Бейдж стадии (→ общий .status-badge) | components.css → .status-badge (общий бейдж) |
| `.stage-new` | — (класс v7; в v8 не используется) | Стадия NEW (синяя) | components.css |
| `.stage-processing` | — (класс v7; в v8 не используется) | Стадия PROCESSING (жёлтая) | components.css |
| `.stage-shipped` | — (класс v7; в v8 не используется) | Стадия SHIPPED (голубая) | components.css |
| `.stage-completed` | — (класс v7; в v8 не используется) | Стадия COMPLETED (зелёная) | components.css |
| `.stage-unknown` | — (класс v7; в v8 не используется) | Стадия UNKNOWN (серая) | components.css |
| `.table-wrap` | index.html (1) | Обёртка широкой таблицы: overflow-x:auto | components.css |
| `.admin-table` | index.html (1) | Административная таблица (min-width 780px) | components.css |
| `.admin-table th` | index.html (1) | Заголовки админ-таблицы | components.css |
| `.admin-table td` | index.html (1) | Ячейки админ-таблицы | components.css |
| `.admin-table tbody tr:last-child td` | index.html (1) | Убрать нижнюю границу последней строки | components.css |
| `.admin-table tbody tr:hover` | index.html (1) | Hover строки админ-таблицы | components.css |
| `.cell-name` | js/ui.js (1) | Ячейка названия товара | components.css |
| `.cell-price` | js/ui.js (1) | Ячейка цены товара | components.css |
| `.row-actions` | js/ui.js (1) | Группа кнопок действий в строке | components.css |
| `.small-btn` | js/ui.js (6) | Компактная кнопка админ-таблицы (＋ .btn.btn-sm) | components.css |
| `.small-btn.secondary` | js/ui.js (6) | Вторичная малая кнопка (→ .btn-secondary) | components.css → .btn.btn-secondary.btn-sm.small-btn (роль — .btn-secondary) |
| `.small-btn.danger` | js/ui.js (6) | Опасная малая кнопка (→ .btn-danger) | components.css → .btn.btn-danger.btn-sm.small-btn (роль — .btn-danger) |
| `.state-badge` | js/ui.js (1) | Бейдж статуса товара (→ .status-badge) | components.css → .status-badge (общий бейдж) |
| `.state-active` | js/ui.js (1) | Статус «Активен» | components.css |
| `.state-archived` | js/ui.js (1) | Статус «В архиве» | components.css |
| `.inline-form` | index.html (2: #product-lookup-form, #category-form) | Строка формы «ID товара + кнопка» | components.css |
| `.categories-list` | index.html (1: #categories-list); js/ui.js (1) | Список категорий | pages.css |
| `.category-row` | js/ui.js (1) | Строка категории (＋ .card) | pages.css |
| `.category-name-input` | js/ui.js (1) | Поле названия категории | pages.css |
| `.category-count` | js/ui.js (1) | Счётчик товаров категории | pages.css |
| `.admin-orders` | index.html (1: #admin-orders-list) | Список заказов администратора | pages.css |
| `.admin-order-card` | js/ui.js (1) | Карточка заказа админа (→ общий .card) | components.css → .card (общая карточка; дубль удалён) |
| `.admin-order-head` | js/ui.js (1) | Шапка карточки заказа админа | pages.css |
| `.admin-order-head h3` | js/ui.js (1) | Заголовок заказа админа | pages.css |
| `.admin-order-meta` | js/ui.js (1) | Метаданные заказа админа | pages.css |
| `.status-badge` | index.html (1: #top-cart-count); js/ui.js (5) | Общий бейдж статуса/стадии | components.css |
| `.status-paid` | js/ui.js (1) | Оплачен (зелёный) | components.css |
| `.status-unpaid` | js/ui.js (1) | Не оплачен (красный) | components.css |
| `.status-unknown` | js/ui.js (1) | Статус неизвестен (серый) | components.css |
| `.stage-row` | js/ui.js (1) | Строка смены стадии заказа | pages.css |
| `.stage-label` | js/ui.js (1) | Подпись «Стадия:» | pages.css |
| `.stage-select` | js/ui.js (1) | Select выбора стадии | pages.css |
| `.stats-grid` | index.html (1) | Сетка плиток аналитики | pages.css |
| `.stat-card` | index.html (8) | Плитка показателя | pages.css |
| `.stat-card span` | index.html (8) | Подпись показателя | pages.css |
| `.stat-card strong` | index.html (8) | Значение показателя | pages.css |
| `.stat-paid` | index.html (1) | Плитка оплаченных заказов | pages.css |
| `.stat-paid strong` | index.html (1) | Число оплаченных заказов | pages.css |
| `.stat-sales` | index.html (1); js/ui.js (1) | Плитка продаж (тёплый градиент) | pages.css |
| `.stat-sales strong` | index.html (1); js/ui.js (1) | Сумма продаж | pages.css |
| `.top-products` | index.html (1: #top-products-list) | Список рейтинга товаров | pages.css |
| `.top-row` | js/ui.js (1) | Строка рейтинга (＋ .card) | pages.css |
| `.top-rank` | js/ui.js (1) | Номер места в рейтинге | pages.css |
| `.top-name` | js/ui.js (1) | Название товара в рейтинге | pages.css |
| `.top-name small` | js/ui.js (1) | ID товара в рейтинге | pages.css |
| `.top-qty` | js/ui.js (1) | Продано штук в рейтинге | pages.css |
| `.footer` | index.html (1) | Подвал страницы | layout.css |
| `.bank-cards [(max-width: 900px)]` | index.html (1) | Адаптив ≤900px: Сетка карточек счетов | responsive.css → .bank-cards |
| `.bank-grid [(max-width: 900px)]` | index.html (1) | Адаптив ≤900px: Сетка банковских операций | responsive.css → .bank-grid |
| `.stats-grid [(max-width: 900px)]` | index.html (1) | Адаптив ≤900px: Сетка плиток аналитики | responsive.css → .stats-grid |
| `.auth-grid [(max-width: 900px)]` | index.html (1) | Адаптив ≤900px: Сетка форм входа и регистрации | responsive.css → .auth-grid |
| `.container [(max-width: 640px)]` | index.html (1) | Адаптив ≤640px: Центрированный контейнер max-width 1180px | responsive.css → .container |
| `.topbar-inner [(max-width: 640px)]` | index.html (1) | Адаптив ≤640px: Flex-раскладка и отступы шапки | responsive.css → .topbar-inner |
| `.topbar-tagline [(max-width: 640px)]` | index.html (1) | Адаптив ≤640px: Подпись версии в шапке (скрыта <960px) | responsive.css → .topbar-tagline |
| `.nav [(max-width: 640px)]` | index.html (2: #admin-nav) | Адаптив ≤640px: Строка основной навигации: flex с переносом, отступы | responsive.css → .nav |
| `.admin-nav [(max-width: 640px)]` | index.html (1: #admin-nav); js/ui.js (1) | Адаптив ≤640px: Тёмная панель админ-навигации | responsive.css → .admin-nav |
| `.hero [(max-width: 640px)]` | index.html (1) | Адаптив ≤640px: Градиентный баннер-приветствие | responsive.css → .hero |
| `.hero h1 [(max-width: 640px)]` | index.html (1) | Адаптив ≤640px: Заголовок hero | responsive.css → .hero h1 |
| `.panel [(max-width: 640px)]` | index.html (13) | Адаптив ≤640px: Белая панель-секция с рамкой и тенью | responsive.css → .panel |
| `.catalog [(max-width: 640px)]` | index.html (1: #catalog); js/ui.js (1) | Адаптив ≤640px: Сетка карточек каталога | responsive.css → .catalog |
| `.product-thumb [(max-width: 640px)]` | js/ui.js (1) | Адаптив ≤640px: Обложка товара (градиент, эмодзи) | responsive.css → .product-thumb |
| `.product-name [(max-width: 640px)]` | js/ui.js (2) | Адаптив ≤640px: Название товара | pages.css |
| `.cart-summary .cart-total [(max-width: 640px)]` | index.html (2); js/ui.js (1) | Адаптив ≤640px: Итог корзины справа | responsive.css → .cart-summary .cart-total |
| `.stats-grid [(max-width: 640px)]` | index.html (1) | Адаптив ≤640px: Сетка плиток аналитики | responsive.css → .stats-grid |
| `.admin-bar [(max-width: 640px)]` | index.html (1: #admin-bar); js/ui.js (1) | Адаптив ≤640px: Тёмная полоса статуса админ-режима | responsive.css → .admin-bar |
| `input [(max-width: 640px)]` | index.html (20: #search-input, #min-price); js/ui.js (4) | Адаптив ≤640px: Текстовое поле ввода (в v8 — роль .input) | components.css → .input (роль поля; сброс — input в base.css) |
| `select [(max-width: 640px)]` | index.html (20: #search-input, #min-price); js/ui.js (4) | Адаптив ≤640px: Выпадающий список (в v8 — роль .input) | components.css → .input (роль поля; сброс — select в base.css) |
| `.fields label [(max-width: 640px)]` | index.html (6) | Адаптив ≤640px: Поля фильтров на всю ширину на ≤640px (→ .fields .form-field) | responsive.css → .fields .form-field |

7. ОБОСНОВАННЫЕ ИСКЛЮЧЕНИЯ

Единственный !important (utilities.css):
    [hidden] { display: none !important; }
Это служебное правило скрытия: атрибут hidden выставляется JS и разметкой
(например, admin-nav, admin-bar, checkout-panel, пустые контейнеры), и он
обязан побеждать любые display-правила компонентов (.view, flex/grid и т. п.)
независимо от порядка файлов. Дубль v7.0 «.admin-nav[hidden] { display: none
!important; }» удалён. Других !important в styles/ нет (проверка С8).
Сообщение .message:empty скрывается через display: none без !important.

Inline-стили: в index.html нет <style> и атрибутов style=; JS не пишет
style/cssText/setAttribute('style'). Внешние элементы Google Sign-In (GSI)
вставляют собственные <style> и атрибуты style в свои узлы и iframe — это
код Google, а не приложения (см. Отчет_ТЗ8.txt, С8).

16 цветовых литералов вне tokens.css (осознанно оставлены локально):
- rgba(15, 23, 42, 0.04/0.08/0.18) — тени .panel, .topbar, .btn-admin;
- rgba(18, 161, 80, 0.22), rgba(255, 106, 0, 0.18) — цветные тени/кольцо
  .btn-success и .input:focus-visible;
- rgba(255, 80, 40, 0.24/0.25) — тени .hero и .bank-card-debit;
- rgba(255, 255, 255, 0.16/0.4/0.85/0.92) — полупрозрачные слои поверх
  градиента: .hero-badge, .hero p, .thumb-badge, .bank-card-debit span;
- #fff9f5 — фон .filters-panel, #fff1f1 — второй стоп градиента .account-head;
- #fca5a5, #86efac — цвета текста сообщений на тёмном .admin-bar.
Это локальные эффекты (прозрачность, тени, два фона и контраст на тёмном
баре), а не роли темы; их изменение не должно затрагивать остальные разделы.
Сами градиенты и «сырые» значения собраны в tokens.css.

Каскадные пары (не дубли, а намеренные переопределения):
- .nav .nav-btn / .admin-nav .nav-btn / .admin-nav .nav-btn.active — тёмная
  тема админ-навигации поверх общей кнопки;
- .admin-nav .admin-exit (серый фон var(--color-admin-hover)) и
  .admin-bar .admin-exit (градиент) — два разных места выхода из
  админ-режима, стили различаются осознанно;
- .order-paid, .order-unpaid — сначала общая форма (padding, radius, weight),
  затем отдельные цвета фона/текста;
- button, h1, h2, h3 в base.css — сброс/размеры по умолчанию и отдельные
  правила-продолжения (например, button:disabled);
- 15 пар «базовый файл → responsive.css» — медиа-переопределения.

Удалённые дубли и мёртвые правила v7.0: .btn-block (не использовался),
--space-6/--space-7 (не использовались), медиа-правило .topbar-tagline
{ display: none } (дублировало базовое скрытие до 960px), блок
«.order-card, .admin-order-card { padding…; border-radius… }» (дублировал
.card), .admin-nav[hidden] (дублировал [hidden]), .empty (заменён на .hint).

8. ОТВЕТЫ НА ВОПРОСЫ ПРИ ПРОВЕРКЕ

- Где менять общий цвет? В styles/tokens.css, в :root. Например, --color-primary
  и --color-primary-accent меняют шапку, логотип, активную навигацию,
  .btn-primary, .badge, .bank-card-debit, .stat-sales (проверено в С5).
- Чем отличаются layout и components? layout.css — каркас страницы (шапка,
  навигация, контейнер, hero, админ-бар, переключатель .view, подвал);
  components.css — переиспользуемые элементы (.btn, .card, .form-field/.input,
  .message, .status-badge, .table-wrap). Layout не содержит товарных
  карточек и форм, components не знает о конкретных разделах.
- Почему правило оказалось переопределено? Порядок @import в main.css задаёт
  каскад: при равной специфичности побеждает более поздний файл (.category-btn
  из pages.css перекрывает .btn из components.css), а при большей
  специфичности — более точный селектор (.admin-bar .admin-exit поверх
  .admin-nav .admin-exit). Это проверено в DevTools (С7).
- Почему скрытая кнопка не заменяет проверку доступа? Скрытие [hidden] —
  только оформление. JS (navigateToView в main.js + admin.checkAdminAccess /
  состояние account) сам не пускает гостя в «Банк», «Заказы» и админ-разделы
  и показывает сообщение; при выходе и ресайзах разделы остаются закрытыми
  (С10, Ф9).
- Как доказать, что после CSS-рефакторинга оплата не сломалась? Повторены
  Ф1–Ф10 на v8.0 (все PASS), включая Ф4 (оплата №1, повтор отклонён),
  Ф5 (пополнение +100 ₽), Ф10 (отказ при −100 ₽), и все 55 проверок ТЗ №7
  (30+5+20 PASS) — см. Отчет_ТЗ8.txt.

9. СКРИНШЮТЫ

Файлы лежат в корне проекта (JPEG). Ширина указана для области просмотра
(viewport); в desktop-режиме DevTools clientWidth = 1425 px из-за полосы
прокрутки 15 px.

1) screenshot_tz8_1_catalog_before.jpg — 1440×1000, ширина экрана 1440 px
   (desktop, clientWidth 1425). Каталог ДО рефакторинга: v7.0, монолитный
   style.css, 4 колонки.
2) screenshot_tz8_2_catalog_375.jpg — 375×1600, ширина 375 px (мобильная
   эмуляция, clientWidth 375). Каталог ПОСЛЕ: v8.0, 1 колонка, topbar
   переносится, фильтры на всю ширину, первая карточка с кнопкой «В корзину».
3) screenshot_tz8_3_catalog_768.jpg — 768×1200, ширина 768 px (мобильная
   эмуляция). Каталог ПОСЛЕ: 2 колонки, 4 карточки в кадре.
4) screenshot_tz8_4_catalog_1440.jpg — 1440×1000, ширина 1440 px (desktop,
   clientWidth 1425). Каталог ПОСЛЕ: hero, фильтры, 4 колонки, первый ряд.
5) screenshot_tz8_5_admin_table_375.jpg — 375×1500, ширина 375 px. Админ-
   таблица «Товары» на телефоне: .table-wrap прокручена вправо (scrollLeft
   230 из 469 px), видна обрезанная колонка и кнопки действий; страница по
   горизонтали не прокручивается (scrollWidth 375).
6) screenshot_tz8_6_css_js_tree.jpg — 1440×1000, ширина 1440 px. Дерево
   styles/ (8 файлов с размерами и числом правил), js/ (14 модулей с ролями),
   legacy/style.v7.css, строка единственного <link> и <script>.

10. ОГРАНИЧЕНИЯ

- Вход через Google на локальном localhost/127.0.0.1 может возвращать 403
  «origin is not allowed» (настройка Authorized JavaScript origins); внешние
  запросы GSI и предупреждения Tracking Prevention в Edge — не ошибки
  приложения, учебный вход по email работает.
- favicon.ico на локальном сервере отсутствует (404), на работу магазина
  не влияет.
- При открытии index.html через file:// приложение не запускается: нужен
  HTTP-сервер (ES-модули и products.json).
- localStorage — учебное хранилище без реальной защиты; данные привязаны
  к origin.
- Внешние элементы Google Sign-In имеют собственные <style>/style-атрибуты
  (код Google); в разметке и CSS приложения inline-стилей нет.
- Широкая таблица в приложении одна — административная («Товары»); банк и
  заказы свёрстаны карточками, поэтому на 375 px прокрутка требуется только
  внутри .table-wrap.
- Файлы проекта — UTF-8 без BOM; при перенаправлении вывода консоли
  PowerShell в файл используйте -Encoding UTF8.
