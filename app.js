const defaultSettings = {
    theme: "light",
    notifications: true,
    layout: "grid",
    dashboard: {
        widgets: ["sales", "traffic"],
        refreshRate: 60
    },
    security: {
        twoFactor: false,
        sessionTimeout: 30
    }
};

const userOverrides = {
    theme: "dark",
    dashboard: {
        refreshRate: 15,
        layout: "list"
    },
    security: {
        twoFactor: true
    }
};

const defaultInput = document.getElementById('default-settings');
const userInput = document.getElementById('user-settings');
const mergeBtn = document.getElementById('merge-btn');
const resetBtn = document.getElementById('reset-btn');
const copyBtn = document.getElementById('copy-btn');
const mergedOutput = document.getElementById('merged-output');

function initializeInputs() {
    defaultInput.value = JSON.stringify(defaultSettings, null, 2);
    userInput.value = JSON.stringify(userOverrides, null, 2);
    mergedOutput.innerHTML = '';
}

initializeInputs();

function mergeSettings(defaults, overrides) {
    return {
        ...defaults,
        ...overrides,
        dashboard: {
            ...defaults.dashboard,
            ...(overrides.dashboard || {})
        },
        security: {
            ...defaults.security,
            ...(overrides.security || {})
        }
    };
}

function highlightDiff(mergedObj, overrideObj) {
    let jsonString = JSON.stringify(mergedObj, null, 2);
    
    const processKeys = (obj) => {
        Object.keys(obj).forEach(key => {
            if (typeof obj[key] !== 'object' || Array.isArray(obj[key])) {
                const regex = new RegExp(`("${key}":\\s*)([^,\\n{}]+)`, 'g');
                jsonString = jsonString.replace(regex, `$1<span class="highlight-new">$2</span>`);
            } else {
                processKeys(obj[key]);
            }
        });
    };

    processKeys(overrideObj);
    return jsonString;
}

mergeBtn.addEventListener('click', () => {
    try {
        const defaults = JSON.parse(defaultInput.value);
        const overrides = JSON.parse(userInput.value);
        
        const result = mergeSettings(defaults, overrides);
        mergedOutput.innerHTML = highlightDiff(result, overrides);
    } catch (error) {
        mergedOutput.innerHTML = `<span class="error-text">Invalid JSON Format! Please check your inputs.</span>`;
    }
});

resetBtn.addEventListener('click', initializeInputs);

copyBtn.addEventListener('click', () => {
    const textToCopy = mergedOutput.innerText;
    if (textToCopy.trim() !== '') {
        navigator.clipboard.writeText(textToCopy);
        
        const originalText = copyBtn.textContent;
        copyBtn.textContent = "Copied!";
        copyBtn.style.background = "#10b981";
        
        setTimeout(() => {
            copyBtn.textContent = originalText;
            copyBtn.style.background = "";
        }, 2000);
    }
});