function isNotEmpty(value) {
    return value.trim() !== "";
}

function doPasswordsMatch(password, confirmPassword) {
    return password === confirmPassword;
}

function addToCart(currentCart, productId) {
    if (!productId) return currentCart;
    const newCart = [...currentCart];
    newCart.push(productId);
    return newCart;
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { isNotEmpty, doPasswordsMatch, addToCart };
}

document.addEventListener("DOMContentLoaded", () => {
    const API_BASE_URL = "http://127.0.0.1:5000/api";

    // --- DYNAMICZNA NAWIGACJA I WYLOGOWANIE ---
    async function updateNavigation() {
        const mainNav = document.querySelector(".main-nav");
        if (!mainNav) return;

        try {
            const response = await fetch(`${API_BASE_URL}/profile`, {
                method: "GET",
                credentials: "include"
            });

            if (response.ok) {
                // Użytkownik jest zalogowany – pokazujemy Panel klienta i Wyloguj się
                mainNav.innerHTML = `
                    <a href="Strona glowna.html">Sklep</a>
                    <a href="Koszyk.html">Koszyk</a>
                    <a href="Panel klienta.html">Panel klienta</a>
                    <a href="#" id="logout-btn">Wyloguj się</a>
                `;

                const logoutBtn = document.getElementById("logout-btn");
                if (logoutBtn) {
                    logoutBtn.addEventListener("click", async (event) => {
                        event.preventDefault();
                        try {
                            await fetch(`${API_BASE_URL}/logout`, {
                                method: "POST",
                                credentials: "include"
                            });
                        } catch (error) {
                            console.error("Błąd podczas wylogowywania:", error);
                        } finally {
                            window.location.href = "logowanie.html";
                        }
                    });
                }
            }
        } catch (error) {
            // Jeśli serwer nie odpowiada lub użytkownik nie jest zalogowany, zostawiamy domyślne menu
        }
    }

    updateNavigation();

    function normalizeImagePath(imageUrl) {
        if (!imageUrl) {
            return "./images/HoneyShopLogo.png";
        }
        const trimmed = imageUrl.trim();
        if (
            trimmed.startsWith("http://") ||
            trimmed.startsWith("https://") ||
            trimmed.startsWith("./") ||
            trimmed.startsWith("/")
        ) {
            return trimmed;
        }
        if (trimmed.startsWith("images/")) {
            return `./${trimmed}`;
        }
        return `./images/${trimmed}`;
    }

    document.addEventListener("click", (event) => {
        if (event.target.classList.contains("add-to-cart-btn")) {
            const productId = event.target.getAttribute("data-id");

            if (productId) {
                let currentCart = JSON.parse(localStorage.getItem("honeyShopCart")) || [];
                let updatedCart = addToCart(currentCart, productId);
                localStorage.setItem("honeyShopCart", JSON.stringify(updatedCart));
                alert("Dodano do koszyka!");
            }
        }
    });

    const productsList = document.getElementById("products-list");

    if (productsList) {
        fetchProducts();
    }

    async function fetchProducts() {
        try {
            const response = await fetch(`${API_BASE_URL}/products`);

            if (!response.ok) {
                throw new Error("Błąd sieci lub serwera");
            }

            const products = await response.json();

            productsList.innerHTML = "";

            products.forEach(product => {
                    const productCard = document.createElement("div");
                    productCard.className = "product";
                    const imageSrc = normalizeImagePath(product.image_url);

                    productCard.innerHTML = `
                        <a href="produkt.html?id=${product.id}" class="product-img-link">
                            <img src="${imageSrc}" alt="${product.name}" onerror="this.onerror=null;this.src='./images/HoneyShopLogo.png';">
                        </a>
                        <div class="product-info">
                            <h2><a href="produkt.html?id=${product.id}">${product.name}</a></h2>
                            <p>Cena: ${product.price.toFixed(2)} PLN</p>
                            <p>Dostępna ilość: ${product.stock_quantity} szt.</p>
                            <button class="order-btn add-to-cart-btn" data-id="${product.id}">Zamów</button>
                        </div>
                    `;

                    productsList.appendChild(productCard);
                });

        } catch (error) {
            productsList.innerHTML = "<p style='color: red;'>Nie udało się załadować produktów. Upewnij się, że serwer backendowy jest włączony.</p>";
        }
    }

    const productDetailContainer = document.getElementById("product-detail");

    if (productDetailContainer) {
        fetchProductDetail();
    }

    function getProductDescription(product) {
        const lowerName = product.name.toLowerCase();

        if (lowerName.includes("koszulka")) {
            return "<p>Stylowa koszulka z logiem naszej firmy. Teraz i Ty możesz zostać naszym fanem. Wybierz swój ulubiony kolor!</p>";
        }

        if (lowerName.includes("40ml")) {
            return `
                <p>Odkryj wyjątkowy smak i aromat naturalnego miodu zamkniętego w eleganckim słoiczku o pojemności 40ml. To doskonały wybór dla miłośników zdrowych, naturalnych produktów.</p>
                <p>Doskonale sprawdzi się jako dodatek do herbaty, deserów, śniadań czy kosmetyków pielęgnacyjnych. Mały słoiczek - wielkie właściwości!</p>
                <p>Produkt zawiera miód.</p>
            `;
        }

        if (lowerName.includes("100ml")) {
            return `
                <p>Odkryj wyjątkowy smak i aromat naturalnego miodu zamkniętego w eleganckim słoiczku o pojemności 100ml. To doskonały wybór dla miłośników zdrowych, naturalnych produktów.</p>
                <p>Doskonale sprawdzi się jako dodatek do herbaty, deserów, śniadań czy kosmetyków pielęgnacyjnych. Duży słoik - ogromne właściwości!</p>
                <p>Produkt zawiera miód.</p>
            `;
        }

        return `
            <p>Naturalny produkt z oferty HoneyShop. Dostępna ilość w magazynie: ${product.stock_quantity} szt.</p>
        `;
    }

    function renderColorOptions(product) {
        const lowerName = product.name.toLowerCase();
        if (!lowerName.includes("koszulka")) {
            return "";
        }

        const isBlack = lowerName.includes("czarna");

        return `
            <div class="color-options">
                <img src="./images/tshirt_white.png" alt="Biała" class="${!isBlack ? "active" : ""}" data-color="white" data-img="./images/tshirt_white.png">
                <img src="./images/tshirt_black.png" alt="Czarna" class="${isBlack ? "active" : ""}" data-color="black" data-img="./images/tshirt_black.png">
            </div>
        `;
    }

    async function fetchProductDetail() {
        const params = new URLSearchParams(window.location.search);
        const productId = params.get("id");

        if (!productId || !/^\d+$/.test(productId)) {
            productDetailContainer.innerHTML = "<p style='color: red;'>Nieprawidłowy identyfikator produktu.</p>";
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/products/${productId}`);

            if (response.status === 404) {
                productDetailContainer.innerHTML = "<p style='color: red;'>Produkt o podanym ID nie został znaleziony.</p>";
                return;
            }

            if (!response.ok) {
                throw new Error("Błąd pobierania szczegółów produktu");
            }

            const product = await response.json();
            document.title = `${product.name} - HoneyShop`;

            const formattedPrice = Number.isInteger(product.price)
                ? `${product.price} zł`
                : `${product.price.toFixed(2)} zł`;

            const mainImageSrc = normalizeImagePath(product.image_url);

            productDetailContainer.innerHTML = `
                <div class="product-image">
                    <img id="product-main-image" src="${mainImageSrc}" alt="${product.name}" onerror="this.onerror=null;this.src='./images/HoneyShopLogo.png';">
                </div>
                <div class="product-details">
                    <h1>${product.name}</h1>
                    ${getProductDescription(product)}
                    ${renderColorOptions(product)}
                    <div class="price">${formattedPrice}</div>
                    <button class="btn add-to-cart-btn" data-id="${product.id}" ${product.stock_quantity <= 0 ? "disabled" : ""}>
                        ${product.stock_quantity > 0 ? "Dodaj do koszyka" : "Brak w magazynie"}
                    </button>
                </div>
            `;

            const colorOptions = productDetailContainer.querySelectorAll(".color-options img");
            const mainImage = document.getElementById("product-main-image");

            colorOptions.forEach(option => {
                option.addEventListener("click", () => {
                    const targetSrc = option.getAttribute("data-img");
                    if (!mainImage || !targetSrc) return;

                    mainImage.style.opacity = 0;
                    setTimeout(() => {
                        mainImage.src = targetSrc;
                        mainImage.style.opacity = 1;
                    }, 300);

                    colorOptions.forEach(img => img.classList.remove("active"));
                    option.classList.add("active");
                });
            });
        } catch (error) {
            productDetailContainer.innerHTML = "<p style='color: red;'>Nie udało się załadować szczegółów produktu. Spróbuj ponownie później.</p>";
        }
    }

    const cartItemsContainer = document.getElementById("cart-items");
    const cartTotalElement = document.getElementById("cart-total");
    const checkoutBtn = document.getElementById("checkout-btn");
    const checkoutMessage = document.getElementById("checkout-message");

    if (cartItemsContainer && cartTotalElement) {
        let productsCatalog = [];

        async function initCart() {
            try {
                const response = await fetch(`${API_BASE_URL}/products`);
                if (!response.ok) {
                    throw new Error("Błąd pobierania listy produktów");
                }
                productsCatalog = await response.json();
                renderCart();
            } catch (error) {
                cartItemsContainer.innerHTML = `<tr><td colspan="5" style="color: red; text-align: center;">Nie udało się załadować danych produktów z serwera.</td></tr>`;
                cartTotalElement.textContent = "0.00";
            }
        }

        function renderCart() {
            const rawCart = JSON.parse(localStorage.getItem("honeyShopCart")) || [];

            if (rawCart.length === 0) {
                cartItemsContainer.innerHTML = `<tr><td colspan="5" style="text-align: center;">Twój koszyk jest pusty.</td></tr>`;
                cartTotalElement.textContent = "0.00";
                return;
            }

            const counts = {};
            rawCart.forEach(id => {
                const key = String(id);
                counts[key] = (counts[key] || 0) + 1;
            });

            cartItemsContainer.innerHTML = "";
            let totalSum = 0;

            Object.entries(counts).forEach(([id, quantity]) => {
                const product = productsCatalog.find(p => String(p.id) === id);
                if (!product) return;

                const itemTotal = product.price * quantity;
                totalSum += itemTotal;

                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td>${product.name}</td>
                    <td>${product.price.toFixed(2)} PLN</td>
                    <td>
                        <button class="qty-btn qty-decrease" data-id="${product.id}" ${quantity <= 1 ? "disabled" : ""}>-</button>
                        <span class="qty-value">${quantity}</span>
                        <button class="qty-btn qty-increase" data-id="${product.id}">+</button>
                    </td>
                    <td>${itemTotal.toFixed(2)} PLN</td>
                    <td><button class="remove-btn" data-id="${product.id}">Usuń</button></td>
                `;
                cartItemsContainer.appendChild(tr);
            });

            cartTotalElement.textContent = totalSum.toFixed(2);
        }

        cartItemsContainer.addEventListener("click", (event) => {
            const target = event.target;
            const productId = String(target.getAttribute("data-id"));

            if (target.classList.contains("remove-btn")) {
                const currentCart = JSON.parse(localStorage.getItem("honeyShopCart")) || [];
                const updatedCart = currentCart.filter(id => String(id) !== productId);
                localStorage.setItem("honeyShopCart", JSON.stringify(updatedCart));
                renderCart();
            }

            if (target.classList.contains("qty-increase")) {
                const currentCart = JSON.parse(localStorage.getItem("honeyShopCart")) || [];
                currentCart.push(productId);
                localStorage.setItem("honeyShopCart", JSON.stringify(currentCart));
                renderCart();
            }

            if (target.classList.contains("qty-decrease")) {
                const currentCart = JSON.parse(localStorage.getItem("honeyShopCart")) || [];
                const countOfProduct = currentCart.filter(id => String(id) === productId).length;

                if (countOfProduct > 1) {
                    const indexToRemove = currentCart.findIndex(id => String(id) === productId);
                    if (indexToRemove !== -1) {
                        currentCart.splice(indexToRemove, 1);
                        localStorage.setItem("honeyShopCart", JSON.stringify(currentCart));
                        renderCart();
                    }
                }
            }
        });

        if (checkoutBtn) {
            checkoutBtn.addEventListener("click", async () => {
                const currentCart = JSON.parse(localStorage.getItem("honeyShopCart")) || [];
                checkoutMessage.textContent = "";

                if (currentCart.length === 0) {
                    checkoutMessage.style.color = "red";
                    checkoutMessage.textContent = "Koszyk jest pusty. Dodaj produkty przed złożeniem zamówienia.";
                    return;
                }

                const productIds = currentCart.map(id => Number(id));

                try {
                    const response = await fetch(`${API_BASE_URL}/orders`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        credentials: "include",
                        body: JSON.stringify({ product_ids: productIds })
                    });

                    const data = await response.json();

                    if (response.status === 401) {
                        alert("Musisz być zalogowany, aby złożyć zamówienie.");
                        window.location.href = "logowanie.html";
                        return;
                    }

                    if (!response.ok) {
                        checkoutMessage.style.color = "red";
                        checkoutMessage.textContent = data.error || "Nie udało się złożyć zamówienia.";
                        return;
                    }

                    localStorage.removeItem("honeyShopCart");
                    renderCart();
                    checkoutMessage.style.color = "green";
                    checkoutMessage.textContent = `${data.message} (Nr zamówienia: #${data.order_id})`;
                } catch (error) {
                    checkoutMessage.style.color = "red";
                    checkoutMessage.textContent = "Wystąpił błąd podczas łączenia z serwerem.";
                }
            });
        }

        initCart();
    }

    const profileContainer = document.getElementById("profile-container");
    const ordersList = document.getElementById("orders-list");

    if (profileContainer && ordersList) {
        loadCustomerPanel();
    }

    async function loadCustomerPanel() {
        try {
            const profileResponse = await fetch(`${API_BASE_URL}/profile`, {
                method: 'GET',
                credentials: 'include'
            });

            if (profileResponse.status === 401) {
                window.location.href = "logowanie.html";
                return;
            }

            if (!profileResponse.ok) throw new Error("Błąd pobierania danych profilu");

            const profileData = await profileResponse.json();

            profileContainer.innerHTML = `
                <p><strong>Imię:</strong> ${profileData.first_name}</p>
                <p><strong>Nazwisko:</strong> ${profileData.last_name}</p>
                <p><strong>Email:</strong> ${profileData.email}</p>
                <p><strong>Adres:</strong> ${profileData.address}</p>
            `;

            const ordersResponse = await fetch(`${API_BASE_URL}/orders/history`, {
                method: 'GET',
                credentials: 'include'
            });

            if (!ordersResponse.ok) throw new Error("Błąd pobierania historii zamówień");

            const ordersData = await ordersResponse.json();

            ordersList.innerHTML = "";

            if (ordersData.length === 0) {
                ordersList.innerHTML = `<tr><td colspan="4" style="text-align: center;">Nie masz jeszcze żadnych zamówień.</td></tr>`;
            } else {
                ordersData.forEach(order => {
                    const itemsString = order.items.map(item => `${item.product_name} x${item.quantity}`).join("<br>");

                    const tr = document.createElement("tr");
                    tr.innerHTML = `
                        <td>${order.order_date}</td>
                        <td>${itemsString}</td>
                        <td>${order.total_amount.toFixed(2)} PLN</td>
                        <td>${order.status}</td>
                    `;
                    ordersList.appendChild(tr);
                });
            }

        } catch (error) {
            profileContainer.innerHTML = "<p style='color: red;'>Wystąpił błąd podczas komunikacji z serwerem.</p>";
            ordersList.innerHTML = `<tr><td colspan="4" style="color: red; text-align: center;">Błąd ładowania zamówień.</td></tr>`;
        }
    }

    function showError(input, message) {
        input.style.border = "2px solid red";
        let errorMsg = input.nextElementSibling;
        if (!errorMsg || !errorMsg.classList.contains("error-msg")) {
            errorMsg = document.createElement("div");
            errorMsg.className = "error-msg";
            errorMsg.style.color = "red";
            errorMsg.style.fontSize = "12px";
            errorMsg.style.textAlign = "left";
            errorMsg.style.marginBottom = "10px";
            errorMsg.style.marginTop = "-5px";
            input.parentNode.insertBefore(errorMsg, input.nextSibling);
        }
        errorMsg.innerText = message;
    }

    function showFormMessage(form, message, isSuccess = false) {
        let box = form.querySelector(".form-feedback");
        if (!box) {
            box = document.createElement("div");
            box.className = "form-feedback";
            box.style.marginTop = "10px";
            box.style.fontSize = "14px";
            box.style.fontWeight = "bold";
            form.appendChild(box);
        }
        box.style.color = isSuccess ? "green" : "red";
        box.innerText = message;
    }

    function clearErrors(form) {
        form.querySelectorAll("input").forEach(input => {
            input.style.border = "1px solid #ccc";
        });
        form.querySelectorAll(".error-msg").forEach(msg => msg.remove());
        const feedback = form.querySelector(".form-feedback");
        if (feedback) feedback.remove();
    }

    const loginForm = document.getElementById("login-form");
    if (loginForm) {
        loginForm.addEventListener("submit", async (event) => {
            event.preventDefault();
            clearErrors(loginForm);
            let isValid = true;

            const emailInput = loginForm.querySelector("input[name='email']");
            const passwordInput = loginForm.querySelector("input[name='password']");

            if (!isNotEmpty(emailInput.value)) {
                showError(emailInput, "E-mail nie może być pusty.");
                isValid = false;
            }
            if (!isNotEmpty(passwordInput.value)) {
                showError(passwordInput, "Hasło nie może być puste.");
                isValid = false;
            }

            if (!isValid) return;

            try {
                const response = await fetch(`${API_BASE_URL}/login`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    credentials: "include",
                    body: JSON.stringify({
                        email: emailInput.value.trim(),
                        password: passwordInput.value
                    })
                });

                const data = await response.json();

                if (!response.ok) {
                    showFormMessage(loginForm, data.error || "Nieprawidłowy e-mail lub hasło.", false);
                    return;
                }

                window.location.href = encodeURI("Panel klienta.html");
            } catch (error) {
                showFormMessage(loginForm, "Wystąpił błąd podczas łączenia z serwerem.", false);
            }
        });
    }

    const registerForm = document.getElementById("register-form");
    if (registerForm) {
        registerForm.addEventListener("submit", async (event) => {
            event.preventDefault();
            clearErrors(registerForm);
            let isValid = true;

            const inputs = registerForm.querySelectorAll("input");
            inputs.forEach(input => {
                if (!isNotEmpty(input.value)) {
                    showError(input, "To pole jest wymagane.");
                    isValid = false;
                }
            });

            const password = document.getElementById("reg-password");
            const confirmPassword = document.getElementById("reg-confirm-password");

            if (password && confirmPassword && isNotEmpty(confirmPassword.value) && !doPasswordsMatch(password.value, confirmPassword.value)) {
                showError(confirmPassword, "Podane hasła nie są identyczne.");
                isValid = false;
            }

            if (!isValid) return;

            const email = registerForm.querySelector("input[name='email']");
            const firstName = registerForm.querySelector("input[name='first_name']");
            const lastName = registerForm.querySelector("input[name='last_name']");
            const address = registerForm.querySelector("input[name='address']");

            try {
                const response = await fetch(`${API_BASE_URL}/register`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    credentials: "include",
                    body: JSON.stringify({
                        email: email ? email.value.trim() : "",
                        password: password ? password.value : "",
                        first_name: firstName ? firstName.value.trim() : "",
                        last_name: lastName ? lastName.value.trim() : "",
                        address: address ? address.value.trim() : ""
                    })
                });

                const data = await response.json();

                if (!response.ok) {
                    showFormMessage(registerForm, data.error || "Błąd rejestracji.", false);
                    return;
                }

                registerForm.reset();
                showFormMessage(registerForm, data.message || "Rejestracja przebiegła pomyślnie.", true);
            } catch (error) {
                showFormMessage(registerForm, "Nie udało się połączyć z serwerem.", false);
            }
        });
    }
});