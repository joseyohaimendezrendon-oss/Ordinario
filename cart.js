function getCart() {
    try {
        const cart = localStorage.getItem('mangaCart');
        return cart ? JSON.parse(cart) : [];
    } catch (error) {
        console.error("Error al cargar el carrito de localStorage:", error);
        return [];
    }
}

function saveCart(cart) {
    try {
        localStorage.setItem('mangaCart', JSON.stringify(cart));
    } catch (error) {
        console.error("Error al guardar el carrito en localStorage:", error);
    }
}

function showCustomMessage(message, type, callback) {
    const existingModal = document.getElementById('custom-message-modal');
    if (existingModal) existingModal.remove();

    const modalHTML = `
        <style>
            .custom-modal-overlay {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background-color: rgba(0, 0, 0, 0.7);
                display: flex;
                justify-content: center;
                align-items: center;
                z-index: 1000;
                transition: opacity 0.3s ease;
            }
            .custom-modal-content {
                background-color: #ecf0f1;
                color: #0F1C3F;
                padding: 30px;
                border-radius: 10px;
                box-shadow: 0 5px 15px rgba(0, 0, 0, 0.5);
                text-align: center;
                max-width: 400px;
                width: 90%;
                transform: scale(0.95);
                opacity: 0;
                animation: modal-in 0.3s forwards;
            }
            @keyframes modal-in {
                to { transform: scale(1); opacity: 1; }
            }
            .custom-modal-content p {
                margin-bottom: 20px;
                font-size: 1.1em;
                font-weight: 500;
            }
            .custom-modal-buttons button {
                padding: 10px 20px;
                border: none;
                border-radius: 5px;
                cursor: pointer;
                font-weight: bold;
                margin: 0 10px;
                transition: background-color 0.2s;
            }
            .btn-modal-confirm {
                background-color: #2ecc71;
                color: white;
            }
            .btn-modal-confirm:hover {
                background-color: #27ae60;
            }
            .btn-modal-cancel {
                background-color: #e74c3c;
                color: white;
            }
            .btn-modal-cancel:hover {
                background-color: #c0392b;
            }
            .btn-modal-ok {
                background-color: #f39c12;
                color: #0F1C3F;
            }
            .btn-modal-ok:hover {
                background-color: #e67e22;
            }
        </style>
        <div id="custom-message-modal" class="custom-modal-overlay">
            <div class="custom-modal-content">
                <p>${message}</p>
                <div class="custom-modal-buttons">
                    ${type === 'confirm' ? 
                        `
                        <button class="btn-modal-confirm" id="modal-yes">Sí, Confirmar</button>
                        <button class="btn-modal-cancel" id="modal-no">Cancelar</button>
                        ` : 
                        `<button class="btn-modal-ok" id="modal-ok">OK</button>`
                    }
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    const modal = document.getElementById('custom-message-modal');

    if (type === 'confirm') {
        document.getElementById('modal-yes').onclick = () => {
            modal.remove();
            if (callback) callback(true);
        };
        document.getElementById('modal-no').onclick = () => {
            modal.remove();
            if (callback) callback(false);
        };
    } else {
        document.getElementById('modal-ok').onclick = () => {
            modal.remove();
            if (callback) callback(); // Llamada simple al callback sin argumento si es 'alert'
        };
    }
}

window.comprar = function(productName) {
    const cart = getCart();
    
    const productDetails = {
        'Vagabond Vol. 1': { price: 19.99, img: 'img/vaga.webp' },
        'Berserk Deluxe Vol. 1': { price: 49.99, img: 'img/seinen.webp' },
        'Monster Perfect Vol. 1': { price: 24.50, img: 'img/monster.webp' },
        'Death Note Black Vol. 1': { price: 16.00, img: 'img/deaht note.webp' },
        'Spy x Family Vol. 1': { price: 12.00, img: 'img/spy1.webp' },
        'Chainsaw Man Vol. 1': { price: 11.50, img: 'img/chainwa.webp' }
    };

    const product = productDetails[productName] || { 
        price: 9.99, 
        img: 'https://placehold.co/60x90/34495e/ecf0f1?text=MANGA',
        name: productName 
    };

    const existingItem = cart.find(item => item.name === productName);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            name: productName,
            price: product.price,
            img: product.img,
            quantity: 1
        });
    }

    saveCart(cart);
    
    showCustomMessage(`¡"${productName}" añadido al carrito!`, 'alert');
}

window.removeItem = function(productName) {
    let cart = getCart();
    cart = cart.filter(item => item.name !== productName);
    saveCart(cart);
    displayCart();
    showCustomMessage(`"${productName}" ha sido eliminado del carrito.`, 'alert');
};

window.updateQuantity = function(productName, inputElement) {
    let cart = getCart();
    const newQuantity = parseInt(inputElement.value);

    if (isNaN(newQuantity) || newQuantity <= 0) {
        const existingItem = cart.find(item => item.name === productName);
        if (existingItem && newQuantity !== 0) {
            inputElement.value = existingItem.quantity;
            showCustomMessage("La cantidad debe ser un número entero positivo.", 'alert');
        } else {
            removeItem(productName);
        }
        return;
    }

    const itemIndex = cart.findIndex(item => item.name === productName);
    if (itemIndex > -1) {
        cart[itemIndex].quantity = newQuantity;
        saveCart(cart);
        displayCart();
    }
};

function calculateTotal(cart) {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

// FUNCIÓN DISPLAY CART MODIFICADA PARA USAR UNA TABLA
function displayCart() {
    const cart = getCart();
    const container = document.getElementById('cart-items-container');
    
    if (!container) return;

    container.innerHTML = '';

    if (cart.length === 0) {
        container.innerHTML = `
            <div class="empty-message">
                <i class="fas fa-shopping-cart" style="font-size: 3em; margin-bottom: 10px; color: var(--color-accent);"></i><br>
                <span style="font-weight: bold; font-size: 1.2em;">Tu Carrito está vacío.</span>
                <p class="mt-1" style="margin-top: 5px;">¡Es hora de empezar tu colección de manga!</p>
            </div>
        `;
        return;
    }

    let tableRows = '';

    cart.forEach(item => {
        const subtotal = (item.price * item.quantity).toFixed(2);
        
        tableRows += `
            <tr>
                <td>
                    <div class="product-info-cell">
                        <img src="${item.img}" alt="${item.name}" 
                             onerror="this.onerror=null;this.src='https://placehold.co/60x90/0F1C3F/f39c12?text=MANGA';" />
                        <span class="product-name">${item.name}</span>
                    </div>
                </td>
                <td>$${item.price.toFixed(2)}</td>
                <td>
                    <input 
                        type="number" 
                        min="1" 
                        value="${item.quantity}" 
                        onchange="updateQuantity('${item.name}', this)"
                        class="quantity-input"
                    />
                </td>
                <td>$${subtotal}</td>
                <td>
                    <button onclick="removeItem('${item.name}')" class="btn-comprar btn-remove">
                        <i class="fas fa-trash"></i> Eliminar
                    </button>
                </td>
            </tr>
        `;
    });

    const total = calculateTotal(cart).toFixed(2);
    
    let html = `
        <div class="cart-wrapper">
            <table class="carrito-tabla">
                <thead>
                    <tr>
                        <th>Producto</th>
                        <th>Precio U.</th>
                        <th>Cantidad</th>
                        <th>Subtotal</th>
                        <th>Acción</th>
                    </tr>
                </thead>
                <tbody>
                    ${tableRows}
                </tbody>
            </table>

            <div class="total-resumen">
                Total a Pagar: <span class="total-amount">$${total} USD</span>
            </div>
            
            <div class="checkout-buttons">
                <button onclick="clearCart()" class="btn-comprar btn-clear-cart">
                    <i class="fas fa-trash-alt"></i> Vaciar Carrito
                </button>
                <button onclick="checkout()" class="btn-comprar btn-checkout">
                    <i class="fas fa-credit-card"></i> Finalizar Pedido
                </button>
            </div>
        </div>
    `;

    container.innerHTML = html;
}

window.clearCart = function() {
    showCustomMessage(
        "¿Estás seguro de que quieres vaciar completamente tu carrito?", 
        'confirm', 
        (confirmed) => {
            if (confirmed) {
                saveCart([]);
                displayCart();
                showCustomMessage("¡El carrito ha sido vaciado!", 'alert');
            }
        }
    );
};

// ⚠️ FUNCIÓN CHECKOUT ACTUALIZADA PARA REDIRIGIR A checkout.html
window.checkout = function() {
    const total = calculateTotal(getCart()).toFixed(2);
    
    if (total === "0.00") {
        showCustomMessage("El carrito está vacío. ¡Añade algunos mangas antes de pagar!", 'alert');
        return;
    }
    
    // Redirigir a la página de pago, pasando el total en la URL.
    window.location.href = `checkout.html?total=${total}`;
};

document.addEventListener('DOMContentLoaded', () => {
    // Solo llama a displayCart si el elemento existe (es decir, si estamos en carrito.html)
    if (document.getElementById('cart-items-container')) {
        displayCart();
    }
});