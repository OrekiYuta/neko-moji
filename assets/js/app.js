const toast = document.getElementById('toast');
let toastTimer;
let allData = {};
let activeCategory = '全部';

function showToast(text) {
    toast.textContent = text;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 1500);
}

function copyToClipboard(text, card) {
    navigator.clipboard.writeText(text).then(() => {
        card.classList.add('copied');
        showToast(`✓ ${text}`);
        setTimeout(() => card.classList.remove('copied'), 800);
    });
}

function renderGallery(category) {
    activeCategory = category;
    const gallery = document.getElementById('gallery');
    gallery.innerHTML = '';

    const categoriesToRender = category === '全部'
        ? Object.keys(allData)
        : [category];

    let total = 0;
    categoriesToRender.forEach(cat => {
        const items = allData[cat];
        if (!items || !items.length) return;

        const container = document.createElement('div');
        container.className = 'container';
        gallery.appendChild(container);

        items.forEach(item => {
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <div class="card-art">${item.art}</div>
                <div class="card-name">${item.name}</div>
            `;
            card.addEventListener('click', () => copyToClipboard(item.art, card));
            container.appendChild(card);
            total++;
        });
    });

    document.getElementById('stats').textContent = `当前显示 ${total} 只猫猫`;
    updateBreadcrumb();
}

function updateBreadcrumb() {
    document.querySelectorAll('.breadcrumb-item').forEach(el => {
        el.classList.toggle('active', el.dataset.category === activeCategory);
    });
}

fetch('data/cats.yaml')
    .then(res => res.text())
    .then(text => {
        const data = jsyaml.load(text);
        const lines = text.split('\n');

        let lastComment = '';
        let catIdx = 0;
        for (const line of lines) {
            const m = line.match(/^  # =+ (.+?) =+/);
            if (m) lastComment = m[1];
            if (line.match(/^\s+- name:/)) {
                if (!allData[lastComment]) allData[lastComment] = [];
                allData[lastComment].push(data.cats[catIdx]);
                catIdx++;
            }
        }

        const breadcrumb = document.getElementById('breadcrumb');
        const allBtn = document.createElement('span');
        allBtn.className = 'breadcrumb-item active';
        allBtn.textContent = '全部';
        allBtn.dataset.category = '全部';
        allBtn.addEventListener('click', () => renderGallery('全部'));
        breadcrumb.appendChild(allBtn);

        Object.keys(allData).forEach(cat => {
            const btn = document.createElement('span');
            btn.className = 'breadcrumb-item';
            btn.textContent = cat;
            btn.dataset.category = cat;
            btn.addEventListener('click', () => renderGallery(cat));
            breadcrumb.appendChild(btn);
        });

        renderGallery('全部');
    })
    .catch(err => {
        document.getElementById('gallery').innerHTML =
            `<p style="color:#e74c3c;text-align:center;padding:40px;">
                加载失败: ${err.message}
            </p>`;
    });
