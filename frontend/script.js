const uploadInput = document.getElementById('image-upload');
const previewDiv = document.getElementById('image-preview');
const extractBtn = document.getElementById('extract-btn');
const form = document.getElementById('upload-form');
const resultContainer = document.getElementById('result-container');
const ocrResult = document.getElementById('ocr-result');
const btnText = extractBtn.querySelector('.btn-text');
const loader = extractBtn.querySelector('.loader');

let selectedFile = null;

uploadInput.addEventListener('change', function() {
    const file = this.files[0];
    if (file) {
        selectedFile = file;
        const reader = new FileReader();
        reader.onload = function(e) {
            previewDiv.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
            previewDiv.classList.remove('hidden');
        };
        reader.readAsDataURL(file);
        extractBtn.disabled = false;
        resultContainer.classList.add('hidden');
        ocrResult.innerHTML = '';
    } else {
        previewDiv.classList.add('hidden');
        extractBtn.disabled = true;
    }
});

form.addEventListener('submit', async function(e) {
    e.preventDefault();
    if (!selectedFile) return;
    extractBtn.disabled = true;
    btnText.classList.add('hidden');
    loader.classList.remove('hidden');
    ocrResult.innerHTML = '';
    resultContainer.classList.add('hidden');

    const formData = new FormData();
    formData.append('image', selectedFile);

    try {
        const response = await fetch('http://localhost:5000/ocr', {
            method: 'POST',
            body: formData
        });
        const data = await response.json();
        if (data.result) {
            ocrResult.innerHTML = marked.parse(data.result);
            resultContainer.classList.remove('hidden');
            resultContainer.classList.add('pop-in');
            setTimeout(() => resultContainer.classList.remove('pop-in'), 700);
        } else {
            ocrResult.innerHTML = `<span style="color: #e74c3c;">${data.error || 'Unknown error.'}</span>`;
            resultContainer.classList.remove('hidden');
        }
    } catch (err) {
        ocrResult.innerHTML = `<span style="color: #e74c3c;">Failed to connect to server.</span>`;
        resultContainer.classList.remove('hidden');
    } finally {
        extractBtn.disabled = false;
        btnText.classList.remove('hidden');
        loader.classList.add('hidden');
    }
});

// Subtle pop-in animation for result
const style = document.createElement('style');
style.innerHTML = `
@keyframes popIn { 0% { transform: scale(0.95); opacity: 0.5; } 100% { transform: scale(1); opacity: 1; } }
.result-container.pop-in { animation: popIn 0.7s cubic-bezier(.4,0,.2,1); }
`;
document.head.appendChild(style);

// Load Marked.js for Markdown rendering
const script = document.createElement('script');
script.src = 'https://cdn.jsdelivr.net/npm/marked/marked.min.js';
document.body.appendChild(script);

// Dark mode toggle logic
const darkToggle = document.getElementById('dark-toggle');
const body = document.body;

function setDarkMode(enabled) {
    if (enabled) {
        body.classList.add('dark');
        localStorage.setItem('theme', 'dark');
    } else {
        body.classList.remove('dark');
        localStorage.setItem('theme', 'light');
    }
}

darkToggle.addEventListener('click', () => {
    setDarkMode(!body.classList.contains('dark'));
});

// On load, set theme from localStorage or system preference
(function() {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        setDarkMode(true);
    } else {
        setDarkMode(false);
    }
})(); 