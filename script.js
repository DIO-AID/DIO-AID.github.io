// =======================================
//  script.js — галерея с toggle "Показать ещё"/"Закрыть"
// =======================================

// ============== МОДАЛКИ (без изменений) ==============
const modal = document.getElementById('modal');
const openRegister = document.getElementById('open-register');
const openLogin = document.getElementById('open-login');
const closeBtn = document.getElementById('modal-close');
const tabRegister = document.getElementById('tab-register');
const tabLogin = document.getElementById('tab-login');
const registerForm = document.getElementById('register-form');
const loginForm = document.getElementById('login-form');
const agreeCheckbox = document.getElementById('agree');

if (openRegister) openRegister.addEventListener('click', () => {
    modal.style.display = 'flex';
    tabRegister.classList.add('active');
    registerForm.classList.add('active');
    tabLogin.classList.remove('active');
    loginForm.classList.remove('active');
});
if (openLogin) openLogin.addEventListener('click', () => {
    modal.style.display = 'flex';
    tabLogin.classList.add('active');
    loginForm.classList.add('active');
    tabRegister.classList.remove('active');
    registerForm.classList.remove('active');
});
if (closeBtn) closeBtn.addEventListener('click', () => modal.style.display = 'none');
if (modal) modal.addEventListener('click', e => { if (e.target === modal) modal.style.display = 'none' });

if (tabRegister) tabRegister.addEventListener('click', () => {
    tabRegister.classList.add('active');
    registerForm.classList.add('active');
    tabLogin.classList.remove('active');
    loginForm.classList.remove('active');
});
if (tabLogin) tabLogin.addEventListener('click', () => {
    tabLogin.classList.add('active');
    loginForm.classList.add('active');
    tabRegister.classList.remove('active');
    registerForm.classList.remove('active');
});

// регистрация: простая валидация
const inputs = document.querySelectorAll('.register-form input');
const regBtn = document.getElementById('regBtn');
function checkForm() {
    let ok = true;
    inputs.forEach(inp => { if (inp.value.trim() === '') ok = false });
    if (!agreeCheckbox.checked) ok = false;
    if (regBtn) {
        regBtn.disabled = !ok;
        ok ? regBtn.classList.add('active') : regBtn.classList.remove('active');
    }
}
inputs.forEach(i => i.addEventListener('input', checkForm));
if (agreeCheckbox) agreeCheckbox.addEventListener('change', checkForm);

if (registerForm) registerForm.addEventListener('submit', e => {
    e.preventDefault();
    if (registerForm.pass && registerForm.pass2 && registerForm.pass.value !== registerForm.pass2.value) {
        alert("Пароли не совпадают!");
        return;
    }
    modal.style.display = 'none';
});
if (loginForm) loginForm.addEventListener('submit', e => { e.preventDefault(); modal.style.display = 'none'; });


// ============== ГАЛЕРЕЯ С TOGGLE ==============
const addBtn = document.querySelector('.add-screenshot');
const uploadInput = document.getElementById('uploadScreenshot');
const cardsContainer = document.querySelector('.cards');
const showMoreBtn = document.querySelector('.show-more');

const VISIBLE_COUNT = 12; // сколько показываем по умолчанию

let images = [];           // список объектов {src, date}
let isExpanded = false;    // true — показаны все (прокрутка включена)

// --- localStorage key
const STORAGE_KEY = 'savedScreenshots_v1';

// загрузка существующих картинок из HTML (если в HTML есть .card .img)
function loadFromDOM() {
    if (!cardsContainer) return;
    const imgs = cardsContainer.querySelectorAll('.card img');
    imgs.forEach(img => {
        const dateEl = img.parentElement.querySelector('.card-date');
        images.push({
            src: img.src,
            date: dateEl ? dateEl.innerText : 'Добавлено ранее'
        });
    });
}

// загрузка сохранённых (base64) из localStorage — вставляем в начало чтобы новые были сверху
function loadFromStorage() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
        const arr = JSON.parse(raw); // ожидаем [{src,date},...]
        // добавляем в начало (новые сверху)
        images.unshift(...arr);
    } catch (err) {
        console.warn('Не удалось прочитать сохранённые изображения', err);
    }
}

// сохраняем только те, которые добавлены "Добавлено сейчас" (чтобы не сохранять исходные внешние src)
function saveToStorage() {
    try {
        const toSave = images.filter(i => i._saved !== true).map(i => ({ src: i.src, date: i.date }));
        // Пометим сохранённые, чтобы не дублировать в следующий раз
        toSave.forEach(s => s._saved = true);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch (err) {
        console.warn('Ошибка сохранения', err);
    }
}

// отрисовка: если limitHidden=true — скрываем элементы c индексом >= VISIBLE_COUNT
function renderGallery(limitHidden = true) {
    if (!cardsContainer) return;
    cardsContainer.innerHTML = '';

    images.forEach((item, idx) => {
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <img src="${item.src}" alt="">
            <div class="card-overlay">
                <p class="card-date">${item.date || ''}</p>
            </div>
        `;

        if (limitHidden && idx >= VISIBLE_COUNT) {
            card.classList.add('hidden');
        }

        cardsContainer.appendChild(card);
    });

    // Если expanded — добавляем класс scroll, иначе убираем
    if (isExpanded) {
        cardsContainer.classList.add('scroll');
    } else {
        cardsContainer.classList.remove('scroll');
    }

    // состояние кнопки: показать/скрыть зависимости от количества
    updateShowMoreButton();
}

// обновление кнопки: текст и видимость
function updateShowMoreButton() {
    if (!showMoreBtn) return;

    if (images.length > VISIBLE_COUNT) {
        showMoreBtn.style.display = 'flex';
        showMoreBtn.textContent = isExpanded ? 'Закрыть' : 'Показать ещё';
    } else {
        showMoreBtn.style.display = 'none';
    }
}

// переключатель showMore
function toggleShowMore() {
    isExpanded = !isExpanded;
    renderGallery(!isExpanded);
    // если закрываем — прокрутку возвращаем к верху
    if (!isExpanded && cardsContainer) cardsContainer.scrollTop = 0;
}

// добавление изображения (читаем файл и добавляем в начало массива)
function addImageFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
        const dataUrl = e.target.result;
        // вставляем в начало
        images.unshift({
            src: dataUrl,
            date: 'Добавлено сейчас'
        });

        // сохраняем в localStorage (в этом варианте — сохраняем все добавленные, можно оптимизировать)
        // Для избежания дублирования, просто сохраняем текущий массив
        try {
            // сохраняем только добавленные (base64) — т.е. элементы, у которых src начинается с "data:"
            const newOnes = images.filter(i => typeof i.src === 'string' && i.src.startsWith('data:'));
            localStorage.setItem(STORAGE_KEY, JSON.stringify(newOnes));
        } catch (err) {
            console.warn('Ошибка сохранения', err);
        }

        // если сейчас развёрнуто — рендерим все открытыми и сохраняем положение (не теряем прокрутку)
        // если свернуто — остаёмся в режиме свернутости, но кнопка должна оставаться доступна
        renderGallery(!isExpanded);

        // если пользователь сейчас открыл (isExpanded true), сохраним scrollTop примерно на текущей позиции:
        // (при prepend картинка вставляется сверху — чтобы не "прыгнуло" окно, прокрутим чуть вниз)
        if (isExpanded && cardsContainer) {
            // немного прокрутим вниз, чтобы пользователь остался в примерно той же видимой зоне
            // добавляем небольшую задержку чтобы DOM успел вставить
            setTimeout(() => {
                cardsContainer.scrollTop = 0; // остаёмся вверху — т.к. добавлена новая карточка сверху
            }, 50);
        }
    };
    reader.readAsDataURL(file);
}

// ИНИЦИАЛИЗАЦИЯ
loadFromDOM();
loadFromStorage();
renderGallery(true); // по-умолчанию скрываем лишние

// События
if (addBtn) addBtn.addEventListener('click', () => { if (uploadInput) uploadInput.click(); });

if (uploadInput) uploadInput.addEventListener('change', () => {
    const file = uploadInput.files && uploadInput.files[0];
    if (!file) return;
    addImageFile(file);
    // очистим поле чтобы тот же файл можно было загрузить повторно
    uploadInput.value = '';
});

// кнопка показать ещё / закрыть
if (showMoreBtn) {
    showMoreBtn.addEventListener('click', () => {
        toggleShowMore();
    });
}

// защита: если нет контейнера — лог в консоль
if (!cardsContainer) console.warn('Не найден .cards контейнер — галерея не отрисуется');

