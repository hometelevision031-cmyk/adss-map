// Проверка авторизации
if (!localStorage.getItem("currentUser")) {
    window.location.href = "index.html";
}

const currentUser = localStorage.getItem("currentUser");

// Приветствие
const welcome = document.getElementById("welcome");
if (welcome) {
    welcome.innerText = "👋 " + currentUser;
}

// Инициализация карты
const map = L.map('map').setView([43.238949, 76.889709], 12);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap'
}).addTo(map);

let ads = JSON.parse(localStorage.getItem("ads")) || [];
let markers = [];
let editIndex = null;

// Выход
function logout() {
    localStorage.removeItem("currentUser");
    window.location.href = "index.html";
}

// Сохранение
function saveAds() {
    localStorage.setItem("ads", JSON.stringify(ads));
}

// Очистка формы
function clearForm() {
    document.getElementById("title").value = "";
    document.getElementById("desc").value = "";
    document.getElementById("lat").value = "";
    document.getElementById("lng").value = "";
    document.getElementById("image").value = "";
}

// Добавление или редактирование объявления
function addAd() {
    const title = document.getElementById("title").value;
    const desc = document.getElementById("desc").value;
    const lat = parseFloat(document.getElementById("lat").value);
    const lng = parseFloat(document.getElementById("lng").value);
    const file = document.getElementById("image").files[0];

    if (!title || !desc || !lat || !lng) {
        alert("Заполните все поля!");
        return;
    }

    function saveAd(imageData) {
        const ad = {
            title,
            desc,
            lat,
            lng,
            image: imageData,
            user: currentUser
        };

        if (editIndex !== null) {
            ads[editIndex] = ad;
            editIndex = null;
        } else {
            ads.push(ad);
        }

        saveAds();
        renderAds();
        clearForm();
    }

    if (file) {
        const reader = new FileReader();
        reader.onload = e => saveAd(e.target.result);
        reader.readAsDataURL(file);
    } else {
        saveAd("https://via.placeholder.com/300");
    }
}

// Отображение объявлений
function renderAds(data = ads) {
    const list = document.getElementById("list");
    list.innerHTML = "";

    markers.forEach(marker => map.removeLayer(marker));
    markers = [];

    data.forEach((ad, index) => {
        const marker = L.marker([ad.lat, ad.lng])
            .addTo(map)
            .bindPopup(`<b>${ad.title}</b><br>${ad.desc}`);
        markers.push(marker);

        const div = document.createElement("div");
        div.className = "ad";
        div.innerHTML = `
            <b>${ad.title}</b><br>
            ${ad.desc}<br>
            <img src="${ad.image}">
            <div class="ad-buttons">
                <button onclick="editAd(${index})">✏️</button>
                <button onclick="deleteAd(${index})">🗑️</button>
            </div>
        `;

        div.onclick = () => {
            map.setView([ad.lat, ad.lng], 15);
            marker.openPopup();
        };

        list.appendChild(div);
    });
}

// Удаление объявления
function deleteAd(index) {
    if (confirm("Удалить объявление?")) {
        ads.splice(index, 1);
        saveAds();
        renderAds();
    }
}

// Редактирование объявления
function editAd(index) {
    const ad = ads[index];
    document.getElementById("title").value = ad.title;
    document.getElementById("desc").value = ad.desc;
    document.getElementById("lat").value = ad.lat;
    document.getElementById("lng").value = ad.lng;
    editIndex = index;
}

// Поиск
function searchAds() {
    const value = document.getElementById("search").value.toLowerCase();
    const filtered = ads.filter(ad =>
        ad.title.toLowerCase().includes(value)
    );
    renderAds(filtered);
}

// Мои объявления
function showMyAds() {
    const myAds = ads.filter(ad => ad.user === currentUser);
    renderAds(myAds);
}

// Все объявления
function showAllAds() {
    renderAds(ads);
}

// Геолокация
function getLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(position => {
            document.getElementById("lat").value = position.coords.latitude;
            document.getElementById("lng").value = position.coords.longitude;
            map.setView(
                [position.coords.latitude, position.coords.longitude],
                14
            );
        });
    } else {
        alert("Геолокация не поддерживается браузером.");
    }
}

// Переключение темы
function toggleTheme() {
    document.body.classList.toggle("light-theme");
}

// Первичная загрузка
renderAds();
