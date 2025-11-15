
let currentUser = null;
let currentOrder = null;
let carsData = [];


// 1. Завантаження автомобілів при завантаженні сторінки
document.addEventListener('DOMContentLoaded', function() {
    loadCars();
});

// 2. Функції для завантаження та відображення автомобілів
async function loadCars() {
    try {
        const response = await fetch('/api/cars');
        carsData = await response.json();        
        displayCars(carsData);
    } catch (error) {
        console.error('Помилка завантаження автомобілів:', error);
        document.getElementById('carsContainer').innerHTML = 
            '<div class="alert alert-danger">Помилка завантаження даних</div>';
    }
}

// 3. Функція для відображення автомобілів на сторінці
function displayCars(cars) {
    console.log('-->',cars);

    const container = document.getElementById('carsContainer');
    
    if (cars.length === 0) {
        container.innerHTML = '<div class="alert alert-info">Автомобілів не знайдено</div>';
        return;
    }

    let htmlContentCars = '';
    cars.forEach(car => {
        //console.log('Car:', car);
        htmlContentCars += `
        <section class="model-car">
            <div class="model-car-name">
                <img src="static/foto/${car.image}" alt="${car.name}"> 
                <div class="model-car-info">
                    <h2 class="model-car-name">${car.name}</h2>
                    <p class="model-car-description">Оренда: ${car.rent_price}</p>
                    <p class="model-car-price">Ціна покупки: $${car.buy_price}</p>
                    <div class="button-css">
                        <button class="btn rent-button" onclick="startOrder(${car.id}, 'rent')">
                            Орендувати
                        </button>
                        <button class="btn buy-button" onclick="startOrder(${car.id}, 'buy')">
                            Купити
                        </button>
                    </div>
                </div>
            </div>
            <div class="model-car-text">
                <p>${car.car_text}</p>
            </div>
        </section>`
    });
    //console.log('Generated HTML:', htmlContent);
    container.innerHTML = htmlContentCars;


    /*container.innerHTML = cars.map(car => `
        <section class="model-car">
            <div class="model-car-name">
                <img src="{{ url_for('static', filename='foto/' + car.image) }}" alt="{{ car.name }}"> 
                <div class="model-car-info">
                    <h2 class="model-car-name">${car.name}</h2>
                    <p class="model-car-description">Оренда: ${car.rent_price}</p>
                    <p class="model-car-price">Ціна покупки: $${car.buy_price}</p>
                    <div class="button-css">
                        <button class="btn rent-button" onclick="startOrder(${car.id}, 'rent')">
                            Орендувати
                        </button>
                        <button class="btn buy-button" onclick="startOrder(${car.id}, 'buy')">
                            Купити
                        </button>
                    </div>
                </div>
            </div>
            <div class="model-car-text">
                <p>${car.car_text}</p>
            </div>
        </section>
    `).join('');*/
}


function startOrder(carId, actionType) {
    const car = carsData.find(c => c.id === carId);
    if (!car) return;

    currentOrder = {
        car: car,
        action: actionType
    };

    if (!currentUser) {
        showLoginForm();
    } else {
        showOrderConfirmation();
    }
}


function showLoginForm() {
    const modal = new bootstrap.Modal(document.getElementById('loginModal'));
    modal.show();
}


function showOrderConfirmation() {
    if (!currentOrder) return;

    const actionText = currentOrder.action === 'buy' ? 'покупки' : 'оренди';
    const price = currentOrder.action === 'buy' ? 
        `$${currentOrder.car.buy_price}` : 
        currentOrder.car.rent_price;

    document.getElementById('orderModalTitle').textContent = 
        `Підтвердження ${actionText}`;
    document.getElementById('orderModalText').innerHTML = `
        <strong>${currentOrder.car.name}</strong><br>
        Тип: ${actionText}<br>
        Ціна: ${price}<br>
        Користувач: ${currentUser}
    `;

    const modal = new bootstrap.Modal(document.getElementById('orderModal'));
    modal.show();
}


document.getElementById('loginForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;


    if (username && password) {
        currentUser = username;
        updateUserInfo();
        
        const modal = bootstrap.Modal.getInstance(document.getElementById('loginModal'));
        modal.hide();
        
        document.getElementById('loginMessage').innerHTML = 
            '<div class="alert alert-success">Успішний вхід!</div>';
        

        if (currentOrder) {
            setTimeout(showOrderConfirmation, 500);
        }
    } else {
        document.getElementById('loginMessage').innerHTML = 
            '<div class="alert alert-danger">Будь ласка, заповніть всі поля</div>';
    }
});


async function confirmOrder() {
    if (!currentOrder || !currentUser) return;

    try {
        const response = await fetch('/api/order', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                username: currentUser,
                car_name: currentOrder.car.name,
                action_type: currentOrder.action
            })
        });

        const result = await response.json();

        if (result.success) {
            document.getElementById('orderMessage').innerHTML = 
                '<div class="alert alert-success">Замовлення успішно оформлено!</div>';
            
            setTimeout(() => {
                const modal = bootstrap.Modal.getInstance(document.getElementById('orderModal'));
                modal.hide();
                currentOrder = null;
            }, 2000);
        }
    } catch (error) {
        console.error('Помилка оформлення замовлення:', error);
        document.getElementById('orderMessage').innerHTML = 
            '<div class="alert alert-danger">Помилка оформлення замовлення</div>';
    }
}


function updateUserInfo() {
    const userInfo = document.getElementById('userInfo');
    if (currentUser) {
        userInfo.innerHTML = `
            Привіт, <strong>${currentUser}</strong>! 
            <button class="btn btn-outline-light btn-sm ms-2" onclick="logout()">Вийти</button>
        `;
    } else {
        userInfo.innerHTML = `
            <button class="btn btn-outline-light btn-sm" onclick="showLoginForm()">Увійти</button>
        `;
    }
}


function logout() {
    currentUser = null;
    currentOrder = null;
    updateUserInfo();
}