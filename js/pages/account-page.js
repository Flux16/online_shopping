// account-page.js (ТЗ №9) — личный кабинет: формы регистрации и входа
// на FormField, карточка профиля и кнопки разделов. Данные приходят в renderAccount.

import { createButton } from "../components/button.js";
import { createEmptyState } from "../components/empty-state.js";
import { createFormField } from "../components/form-field.js";
import { createNotification, updateNotification } from "../components/notification.js";


export function createAccountPage(actions) {
    let root = document.createElement("div");
    root.id = "view-account";
    root.className = "view";

    let panel = document.createElement("section");
    panel.className = "panel card";

    let title = document.createElement("h2");
    title.textContent = "Личный кабинет";
    panel.appendChild(title);

    let accountMessage = createNotification({
        id: "account-message",
        text: "",
        tone: "error"
    });
    panel.appendChild(accountMessage);

    let accountGuest = document.createElement("div");
    accountGuest.id = "account-guest";

    let intro = document.createElement("p");
    intro.className = "hint";
    intro.textContent = "Один учебный профиль в одном браузере: регистрация без пароля, затем вход по email. Состояние входа временное, данные хранятся в localStorage.";
    accountGuest.appendChild(intro);

    let savedProfileHint = document.createElement("p");
    savedProfileHint.id = "saved-profile-hint";
    savedProfileHint.className = "hint";
    accountGuest.appendChild(savedProfileHint);

    let authGrid = document.createElement("div");
    authGrid.className = "auth-grid";

    let registerForm = document.createElement("form");
    registerForm.id = "register-form";
    registerForm.className = "auth-form card";
    registerForm.noValidate = true;

    let registerTitle = document.createElement("h3");
    registerTitle.textContent = "Регистрация";
    registerForm.appendChild(registerTitle);

    let registerNameField = createFormField({
        id: "register-name",
        label: "Имя",
        type: "text",
        placeholder: "Алексей"
    });
    registerForm.appendChild(registerNameField);

    let registerEmailField = createFormField({
        id: "register-email",
        label: "Email",
        type: "email",
        placeholder: "student@example.com"
    });
    registerForm.appendChild(registerEmailField);

    registerForm.appendChild(createButton({
        type: "submit",
        text: "Зарегистрироваться",
        variant: "primary"
    }));

    let registerMessage = createNotification({
        id: "register-message",
        text: "",
        tone: "error"
    });
    registerForm.appendChild(registerMessage);

    let loginForm = document.createElement("form");
    loginForm.id = "login-form";
    loginForm.className = "auth-form card";
    loginForm.noValidate = true;

    let loginTitle = document.createElement("h3");
    loginTitle.textContent = "Вход";
    loginForm.appendChild(loginTitle);

    let loginEmailField = createFormField({
        id: "login-email",
        label: "Email",
        type: "email",
        placeholder: "student@example.com"
    });
    loginForm.appendChild(loginEmailField);

    loginForm.appendChild(createButton({
        type: "submit",
        text: "Войти",
        variant: "primary"
    }));

    let googleSignIn = document.createElement("div");
    googleSignIn.id = "google-signin";
    googleSignIn.className = "google-signin";
    googleSignIn.hidden = true;
    loginForm.appendChild(googleSignIn);

    let googleSignInNote = document.createElement("p");
    googleSignInNote.id = "google-signin-note";
    googleSignInNote.className = "hint google-note";
    loginForm.appendChild(googleSignInNote);

    let loginMessage = createNotification({
        id: "login-message",
        text: "",
        tone: "error"
    });
    loginForm.appendChild(loginMessage);

    authGrid.appendChild(registerForm);
    authGrid.appendChild(loginForm);
    accountGuest.appendChild(authGrid);
    panel.appendChild(accountGuest);

    let accountUser = document.createElement("div");
    accountUser.id = "account-user";
    accountUser.hidden = true;

    let accountHead = document.createElement("div");
    accountHead.className = "account-head card";

    let accountAvatar = document.createElement("div");
    accountAvatar.id = "account-avatar";
    accountAvatar.className = "account-avatar";
    accountAvatar.textContent = "A";
    accountHead.appendChild(accountAvatar);

    let accountInfo = document.createElement("div");

    let accountTitle = document.createElement("h3");
    accountTitle.id = "account-title";
    accountInfo.appendChild(accountTitle);

    let accountEmailLine = document.createElement("p");
    accountEmailLine.className = "account-email";
    accountEmailLine.appendChild(document.createTextNode("Email: "));
    let accountEmail = document.createElement("span");
    accountEmail.id = "account-email";
    accountEmailLine.appendChild(accountEmail);
    accountInfo.appendChild(accountEmailLine);

    let ordersCount = document.createElement("p");
    ordersCount.id = "orders-count";
    accountInfo.appendChild(ordersCount);

    let accountEmpty = createEmptyState({
        id: "account-empty",
        className: "hint",
        text: ""
    });
    accountInfo.appendChild(accountEmpty);

    accountHead.appendChild(accountInfo);
    accountUser.appendChild(accountHead);

    let userButtons = document.createElement("div");
    userButtons.className = "buttons";
    userButtons.appendChild(createButton({
        id: "go-bank",
        text: "Банк",
        variant: "primary",
        onClick: function () {
            actions.goBank();
        }
    }));
    userButtons.appendChild(createButton({
        id: "go-orders",
        text: "История заказов",
        variant: "primary",
        onClick: function () {
            actions.goOrders();
        }
    }));
    userButtons.appendChild(createButton({
        id: "admin-mode",
        text: "Режим администратора",
        variant: "admin",
        className: "admin-btn",
        onClick: function () {
            actions.enableAdmin();
        }
    }));
    userButtons.appendChild(createButton({
        id: "logout",
        text: "Выйти",
        variant: "secondary",
        onClick: function () {
            actions.logout();
        }
    }));
    accountUser.appendChild(userButtons);

    let adminHint = document.createElement("p");
    adminHint.className = "hint";
    adminHint.textContent = "Режим администратора временный: он включается после учебного входа и сбрасывается при выходе или перезагрузке страницы.";
    accountUser.appendChild(adminHint);

    panel.appendChild(accountUser);
    root.appendChild(panel);

    let registerName = registerNameField.querySelector("#register-name");
    let registerEmail = registerEmailField.querySelector("#register-email");
    let loginEmail = loginEmailField.querySelector("#login-email");

    registerForm.addEventListener("submit", function (event) {
        actions.submitRegister(event);
    });

    loginForm.addEventListener("submit", function (event) {
        actions.submitLogin(event);
    });

    function renderAccount(view) {
        let navOrdersButton = document.getElementById("nav-orders");
        let navBankButton = document.getElementById("nav-bank");

        if (navOrdersButton !== null) {
            navOrdersButton.disabled = !view.isLoggedIn;
        }

        if (navBankButton !== null) {
            navBankButton.disabled = !view.isLoggedIn || view.profile === null;
        }

        if (!view.isLoggedIn || view.profile === null) {
            accountGuest.hidden = false;
            accountUser.hidden = true;
            ordersCount.textContent = "";
            accountEmpty.textContent = "";

            if (view.profileLoadError) {
                savedProfileHint.textContent = "Сохранённый профиль (os_profile) повреждён: регистрация и вход заблокированы, данные не перезаписаны.";
            } else if (view.savedProfile !== null) {
                savedProfileHint.textContent = "Сохранённый профиль: " + view.savedProfile.name + " — " + view.savedProfile.email + ". Введите этот email для входа.";
            } else {
                savedProfileHint.textContent = "Учебный профиль ещё не создан. Зарегистрируйтесь один раз, чтобы открыть банк, историю и Checkout.";
            }

            return;
        }

        let profile = view.profile;
        accountGuest.hidden = true;
        accountUser.hidden = false;
        accountTitle.textContent = "Кабинет: " + profile.name;
        accountEmail.textContent = profile.email;
        accountAvatar.textContent = profile.name.trim().charAt(0).toUpperCase();
        ordersCount.textContent = "Оформленных заказов: " + view.userOrdersCount;
        accountEmpty.textContent = view.userOrdersCount === 0 ? "У вас пока нет заказов" : "";
    }

    return {
        element: root,
        accountMessage: accountMessage,
        accountGuest: accountGuest,
        accountUser: accountUser,
        accountTitle: accountTitle,
        accountEmail: accountEmail,
        accountAvatar: accountAvatar,
        ordersCount: ordersCount,
        accountEmpty: accountEmpty,
        savedProfileHint: savedProfileHint,
        registerForm: registerForm,
        registerName: registerName,
        registerEmail: registerEmail,
        registerMessage: registerMessage,
        loginForm: loginForm,
        loginEmail: loginEmail,
        loginMessage: loginMessage,
        googleSignIn: googleSignIn,
        googleSignInNote: googleSignInNote,
        renderAccount: renderAccount
    };
}
