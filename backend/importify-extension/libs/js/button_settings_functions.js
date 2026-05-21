// Apply theme to the popup page (and optionally to content script via message)
function applyImportifyTheme(theme) {
    // Apply to popup document
    document.documentElement.setAttribute('data-importify-theme', theme);
    const container = document.getElementById('importify-container');
    if (container) container.setAttribute('data-importify-theme', theme);

    // Update toggle UI
    const pills = document.querySelectorAll('.importify-theme-pill');
    pills.forEach(function(pill) {
        if (pill.getAttribute('data-theme') === theme) {
            pill.classList.add('active');
        } else {
            pill.classList.remove('active');
        }
    });
}

// Load and apply saved theme (call early, before settings init)
function loadImportifyTheme() {
    chrome.storage.sync.get(['importifyTheme'], function(result) {
        var theme = result.importifyTheme || 'dark';
        applyImportifyTheme(theme);
    });
}

// Initialize theme immediately when script loads
loadImportifyTheme();

function initButtonSettings() {
    const addButton = document.getElementById('importify-button-addButton');
    const buttonColor = document.getElementById('importify-button-buttonColor');
    const textColor = document.getElementById('importify-button-textColor');
    const buttonText = document.getElementById('importify-button-buttonText');
    const transparency = document.getElementById('importify-button-transparency');
    const transparencyValue = document.getElementById('importify-button-transparencyValue');
    const cornerRadius = document.getElementById('importify-button-cornerRadius');
    const cornerRadiusValue = document.getElementById('importify-button-cornerRadiusValue');
    const buttonSize = document.getElementById('importify-button-buttonSize');
    const buttonSizeValue = document.getElementById('importify-button-buttonSizeValue');
    const buttonPosition = document.getElementById('importify-button-buttonPosition');
    const showPlusIcon = document.getElementById('importify-button-showPlusIcon');
    const isSticky = document.getElementById('importify-button-isSticky');
    const buttonTextSpan = document.querySelector('.importify-add-button span');
    
    // Function to save settings
    function saveSettings() {
        var currentTheme = document.documentElement.getAttribute('data-importify-theme') || 'dark';
        chrome.storage.sync.set({
            buttonColor: buttonColor.value,
            textColor: textColor.value,
            buttonText: buttonText.value,
            transparency: transparency.value,
            cornerRadius: cornerRadius.value,
            buttonSize: buttonSize.value,
            buttonPosition: buttonPosition.value,
            showPlusIcon: showPlusIcon.checked,
            isSticky: isSticky.checked,
            importifyTheme: currentTheme
        }, function() {
            // Display save notification
            showSaveNotification();
            
            // Update button on active tab
            updateActiveTab();
        });
    }
    
    // Function to display save notification
    function showSaveNotification(message = 'Settings saved!') {
        const existingNotification = document.querySelector('.save-notification');
        if (existingNotification) {
            // Reset the timer if notification already exists
            clearTimeout(existingNotification.timer);
            existingNotification.textContent = message;
            existingNotification.timer = setTimeout(() => {
                existingNotification.remove();
            }, 1200);
            return;
        }
        
        const notification = document.createElement('div');
        notification.className = 'save-notification';
        notification.textContent = message;
        notification.style.position = 'absolute';
        notification.style.bottom = '10px';
        notification.style.right = '10px';
        notification.style.backgroundColor = 'rgba(76, 175, 80, 0.9)';
        notification.style.color = 'white';
        notification.style.padding = '8px 12px';
        notification.style.borderRadius = '4px';
        notification.style.fontSize = '12px';
        notification.style.fontWeight = 'bold';
        notification.style.boxShadow = '0 2px 4px rgba(0,0,0,0.2)';
        notification.style.transition = 'opacity 0.3s ease-in-out';
        
        document.getElementById("importifyButtonSettingsContainer").appendChild(notification);
        
        // Remove notification after 1.2 seconds
        notification.timer = setTimeout(() => {
            notification.remove();
        }, 1200);
    }
    
    // Function to update button on active tab
    function updateActiveTab() 
    {
        if($(".popup_settings_board").length > 0)
        {
            chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
                if(typeof(tabs[0]) !== "undefined")
                {
                    var currentTheme = document.documentElement.getAttribute('data-importify-theme') || 'dark';
                    chrome.tabs.sendMessage(tabs[0].id,
                        {
                            action: 'updateButton',
                            settings: {
                                buttonColor: buttonColor.value,
                                textColor: textColor.value,
                                buttonText: buttonText.value,
                                transparency: transparency.value,
                                cornerRadius: cornerRadius.value,
                                buttonSize: buttonSize.value,
                                buttonPosition: buttonPosition.value,
                                showPlusIcon: showPlusIcon.checked,
                                isSticky: isSticky.checked,
                                importifyTheme: currentTheme
                        }
                    });
                }
            });
        }
        else
        {
            importifyUpdateAddButton();
        }
    }
    
    // Load saved settings
    chrome.storage.sync.get([
        'buttonColor',
        'textColor',
        'buttonText',
        'transparency',
        'cornerRadius',
        'buttonSize',
        'buttonPosition',
        'showPlusIcon',
        'isSticky',
        'importifyTheme'
    ], function(result) {
        // Apply theme if saved
        if (result.importifyTheme) {
            applyImportifyTheme(result.importifyTheme);
        }
        if (result.buttonColor) {
            buttonColor.value = result.buttonColor;
            addButton.style.backgroundColor = result.buttonColor;
        }
        
        if (result.textColor) {
            textColor.value = result.textColor;
            addButton.style.color = result.textColor;
        }
        
        if (result.buttonText) {
            buttonText.value = result.buttonText;
            buttonTextSpan.textContent = result.buttonText;
        }
        
        if (result.transparency) {
            transparency.value = result.transparency;
            transparencyValue.textContent = result.transparency + '%';
            addButton.style.opacity = result.transparency / 100;
        }
        
        if (result.cornerRadius) {
            cornerRadius.value = result.cornerRadius;
            cornerRadiusValue.textContent = result.cornerRadius + 'px';
            addButton.style.borderRadius = result.cornerRadius + 'px';
        }
        
        if (result.buttonSize) {
            buttonSize.value = result.buttonSize;
            buttonSizeValue.textContent = result.buttonSize + '%';
            addButton.style.transform = `scale(${result.buttonSize / 100})`;
        }
        
        if (result.buttonPosition) {
            buttonPosition.value = result.buttonPosition;
        }
        
        if (result.showPlusIcon !== undefined) {
            showPlusIcon.checked = result.showPlusIcon;
            const iconContainer = addButton.querySelector('.importify-icon');
            iconContainer.style.display = result.showPlusIcon ? 'flex' : 'none';
        }
        
        // Handle sticky setting
        if (result.isSticky !== undefined) {
            isSticky.checked = result.isSticky;
            updateButtonPreview();
        }
    });
    
    // Add event listeners with auto-save functionality
    
    // Update button color
    buttonColor.addEventListener('input', function() {
        addButton.style.backgroundColor = this.value;
        saveSettings();
    });
    
    // Update text color
    textColor.addEventListener('input', function() {
        addButton.style.color = this.value;
        saveSettings();
    });
    
    // Update button text
    buttonText.addEventListener('input', function() {
        buttonTextSpan.textContent = this.value;
        saveSettings();
    });
    
    // Add a small delay for text input to avoid saving on every keystroke
    buttonText.addEventListener('keyup', debounce(function() {
        saveSettings();
    }, 500));
    
    // Update transparency
    transparency.addEventListener('input', function() {
        const opacityValue = this.value / 100;
        addButton.style.opacity = opacityValue;
        transparencyValue.textContent = this.value + '%';
    });
    
    transparency.addEventListener('change', function() {
        saveSettings();
    });
    
    // Update corner radius
    cornerRadius.addEventListener('input', function() {
        addButton.style.borderRadius = this.value + 'px';
        cornerRadiusValue.textContent = this.value + 'px';
    });
    
    cornerRadius.addEventListener('change', function() {
        saveSettings();
    });
    
    // Update button size
    buttonSize.addEventListener('input', function() {
        const scale = this.value / 100;
        addButton.style.transform = `scale(${scale})`;
        buttonSizeValue.textContent = this.value + '%';
    });
    
    buttonSize.addEventListener('change', function() {
        saveSettings();
    });
    
    // Toggle plus icon
    showPlusIcon.addEventListener('change', function() {
        const iconContainer = addButton.querySelector('.importify-icon');
        iconContainer.style.display = this.checked ? 'flex' : 'none';
        saveSettings();
    });
    
    // Toggle sticky mode
    isSticky.addEventListener('change', function() {
        updateButtonPreview();
        saveSettings();
    });
    
    // Update button position
    buttonPosition.addEventListener('change', function() {
        updateButtonPreview();
        saveSettings();
    });
    
    // Reset to defaults
    const resetDefaults = document.getElementById('importify-button-resetDefaults');
    resetDefaults.addEventListener('click', function() {
        // Default settings
        const defaultSettings = {
            buttonColor: '#f44343',
            textColor: '#ffffff',
            buttonText: 'Add',
            transparency: '100',
            cornerRadius: '4',
            buttonSize: '130',
            buttonPosition: 'original',
            showPlusIcon: true,
            isSticky: false,
            importifyTheme: 'dark'
        };
        
        // Update UI with default values
        buttonColor.value = defaultSettings.buttonColor;
        addButton.style.backgroundColor = defaultSettings.buttonColor;
        
        textColor.value = defaultSettings.textColor;
        addButton.style.color = defaultSettings.textColor;
        
        buttonText.value = defaultSettings.buttonText;
        buttonTextSpan.textContent = defaultSettings.buttonText;
        
        transparency.value = defaultSettings.transparency;
        transparencyValue.textContent = defaultSettings.transparency + '%';
        addButton.style.opacity = defaultSettings.transparency / 100;
        
        cornerRadius.value = defaultSettings.cornerRadius;
        cornerRadiusValue.textContent = defaultSettings.cornerRadius + 'px';
        addButton.style.borderRadius = defaultSettings.cornerRadius + 'px';
        
        buttonSize.value = defaultSettings.buttonSize;
        buttonSizeValue.textContent = defaultSettings.buttonSize + '%';
        addButton.style.transform = `scale(${defaultSettings.buttonSize / 100})`;
        
        buttonPosition.value = defaultSettings.buttonPosition;
        
        showPlusIcon.checked = defaultSettings.showPlusIcon;
        const iconContainer = addButton.querySelector('.importify-icon');
        iconContainer.style.display = defaultSettings.showPlusIcon ? 'flex' : 'none';
        
        isSticky.checked = defaultSettings.isSticky;
        updateButtonPreview();

        // Reset theme to dark
        applyImportifyTheme(defaultSettings.importifyTheme);

        // Save default settings
        saveSettings();
        
        // Show confirmation
        showSaveNotification('Reset to defaults');
    });
    
    // Function to update button preview based on position and sticky settings
    function updateButtonPreview() {
        // Remove any existing sticky classes
        addButton.classList.remove('sticky');
        
        // Apply sticky class if checked
        if (isSticky.checked) {
            addButton.classList.add('sticky');
        }
    }
    
    // Theme toggle handler
    var themeToggle = document.getElementById('importify-theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', function(e) {
            var pill = e.target.closest('.importify-theme-pill');
            if (!pill) return;
            var theme = pill.getAttribute('data-theme');
            if (!theme) return;
            applyImportifyTheme(theme);
            saveSettings();
            showSaveNotification('Theme changed to ' + theme);
        });
    }

    // Debounce function to limit how often a function is called
    function debounce(func, wait) {
        let timeout;
        return function() {
            const context = this;
            const args = arguments;
            clearTimeout(timeout);
            timeout = setTimeout(function() {
                func.apply(context, args);
            }, wait);
        };
    }
};

// Initialize settings in the main GUI Settings tab (content script context)
function initGuiSettings() {
    var container = document.querySelector('.gui-settings-container');
    if (!container) return;

    // --- Sub-tab switching ---
    var subtabToggle = container.querySelector('.gui-settings-subtabs-toggle');
    if (subtabToggle) {
        subtabToggle.addEventListener('click', function(e) {
            var pill = e.target.closest('.gui-settings-subtab-pill');
            if (!pill) return;
            var targetId = pill.getAttribute('data-settings-tab');
            subtabToggle.querySelectorAll('.gui-settings-subtab-pill').forEach(function(p) {
                p.classList.remove('active');
            });
            pill.classList.add('active');
            container.querySelectorAll('.gui-settings-subtab-panel').forEach(function(panel) {
                panel.classList.remove('active');
            });
            var target = container.querySelector('#' + targetId);
            if (target) target.classList.add('active');
        });
    }

    // --- General Settings ---
    // Load saved General settings
    chrome.storage.sync.get(['importifyDefaultDescType', 'importifyDefaultProductStatus'], function(result) {
        if (result.importifyDefaultDescType) {
            var descToggle = document.getElementById('importify-default-desc-type-toggle');
            if (descToggle) {
                descToggle.querySelectorAll('.gui-general-pill').forEach(function(p) {
                    p.classList.remove('selected');
                    if (p.getAttribute('data-value') === result.importifyDefaultDescType) {
                        p.classList.add('selected');
                    }
                });
            }
        }
        if (result.importifyDefaultProductStatus !== undefined) {
            var statusToggle = document.getElementById('importify-default-status-toggle');
            if (statusToggle) {
                statusToggle.querySelectorAll('.gui-general-pill').forEach(function(p) {
                    p.classList.remove('selected');
                    if (p.getAttribute('data-value') === result.importifyDefaultProductStatus) {
                        p.classList.add('selected');
                    }
                });
            }
        }
    });

    // Description type pill click handler
    var descTypeToggle = document.getElementById('importify-default-desc-type-toggle');
    if (descTypeToggle) {
        descTypeToggle.addEventListener('click', function(e) {
            var pill = e.target.closest('.gui-general-pill');
            if (!pill) return;
            descTypeToggle.querySelectorAll('.gui-general-pill').forEach(function(p) {
                p.classList.remove('selected');
            });
            pill.classList.add('selected');
            var descValue = pill.getAttribute('data-value');
            chrome.storage.sync.set({ importifyDefaultDescType: descValue });
            // Sync to localStorage so all supplier scrapers pick up the new default
            localStorage.setItem("importify_selected_custom_description", JSON.stringify({ id: descValue }));
        });
    }

    // Product status pill click handler
    var statusToggle = document.getElementById('importify-default-status-toggle');
    if (statusToggle) {
        statusToggle.addEventListener('click', function(e) {
            var pill = e.target.closest('.gui-general-pill');
            if (!pill) return;
            statusToggle.querySelectorAll('.gui-general-pill').forEach(function(p) {
                p.classList.remove('selected');
            });
            pill.classList.add('selected');
            chrome.storage.sync.set({ importifyDefaultProductStatus: pill.getAttribute('data-value') });
        });
    }

    // --- Load store info ---
    function _renderStoreInfo(result) {
        var urlEl = document.getElementById('gui-store-url');
        var platformEl = document.getElementById('gui-store-platform');
        var planEl = document.getElementById('gui-store-plan');
        var statusEl = document.getElementById('gui-store-status');

        var storeUrl = result.store || localStorage.getItem('StoreUrl') || '';
        if (urlEl) urlEl.textContent = storeUrl || '—';
        if (platformEl) {
            var platformNames = { '0': 'Shopify', '1': 'WooCommerce', '2': 'Jumpseller', '4': 'Wix' };
            var pVal = String(result.store_platform || '');
            platformEl.textContent = platformNames[pVal] || (storeUrl.indexOf('myshopify') > -1 ? 'Shopify' : '—');
        }
        if (planEl) {
            var planNames = { 0: 'Basic', 1: 'Premium', 2: 'Gold' };
            planEl.textContent = planNames[result.plan] !== undefined ? planNames[result.plan] : (result.plan || '—');
            // Show upgrade link unless on Gold plan
            var upgradeEl = document.getElementById('gui-store-upgrade');
            if (upgradeEl) {
                upgradeEl.style.display = (result.plan == 2) ? 'none' : 'inline-block';
            }
        }
        if (statusEl) {
            var isActive = result.store_status == 1 || result.store_status === 'active';
            statusEl.textContent = isActive ? 'Connected' : 'Not Connected';
            statusEl.className = 'gui-store-status-badge ' + (isActive ? 'active' : 'inactive');
        }
    }

    function loadStoreInfo() {
        // Show cached data immediately, then refresh from backend
        chrome.storage.sync.get(['store', 'store_platform', 'plan', 'store_status'], function(cached) {
            _renderStoreInfo(cached);
        });
        // Fetch fresh data from backend so plan changes are reflected
        chrome.runtime.sendMessage({ command: 'updateStoreData' }, function(fresh) {
            if (chrome.runtime.lastError || !fresh || fresh.error) return;
            // Re-read from storage after sync to get store_platform too
            chrome.storage.sync.get(['store', 'store_platform', 'plan', 'store_status'], function(updated) {
                _renderStoreInfo(updated);
            });
        });
    }
    loadStoreInfo();

    // Load saved theme and sync pills UI
    chrome.storage.sync.get(['importifyTheme'], function(result) {
        if (result.importifyTheme) {
            var pills = container.querySelectorAll('.gui-settings-theme-pill');
            pills.forEach(function(pill) {
                if (pill.getAttribute('data-theme') === result.importifyTheme) {
                    pill.classList.add('active');
                } else {
                    pill.classList.remove('active');
                }
            });
        }
    });

    // Theme toggle handler
    var themeToggle = document.getElementById('gui-settings-theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', function(e) {
            var pill = e.target.closest('.gui-settings-theme-pill');
            if (!pill) return;
            var theme = pill.getAttribute('data-theme');
            if (!theme) return;

            // Update pills UI
            var pills = container.querySelectorAll('.gui-settings-theme-pill');
            pills.forEach(function(p) {
                if (p.getAttribute('data-theme') === theme) {
                    p.classList.add('active');
                } else {
                    p.classList.remove('active');
                }
            });

            // Apply theme and save
            applyImportifyTheme(theme);
            chrome.storage.sync.set({ importifyTheme: theme });
        });
    }

    // ===== AI SETTINGS =====
    var aiApiKeyInput = document.getElementById('gui-ai-apiKey');
    var aiSaveBtn = document.getElementById('gui-ai-save');
    var aiRemoveBtn = document.getElementById('gui-ai-remove');
    var aiTestBtn = document.getElementById('gui-ai-test');
    var aiModelSection = document.getElementById('gui-ai-model-section');
    var aiModelSelect = document.getElementById('gui-ai-model-select');
    var aiRefreshBtn = document.getElementById('gui-ai-refresh-models');
    var aiStatusDiv = document.getElementById('gui-ai-status');
    var aiInstructions = document.getElementById('gui-ai-instructions');

    if (!aiApiKeyInput || !aiSaveBtn) return; // AI elements not found

    // Show status message
    function guiShowAiStatus(message, type) {
        // type: 'success', 'error', 'testing'
        aiStatusDiv.textContent = message;
        aiStatusDiv.className = 'gui-ai-status ' + type;
        aiStatusDiv.style.display = 'block';
        clearTimeout(aiStatusDiv._hideTimer);
        aiStatusDiv._hideTimer = setTimeout(function() {
            aiStatusDiv.style.display = 'none';
        }, 5000);
    }

    // Update UI based on key presence
    function guiUpdateAiUI(keyExists) {
        if (keyExists) {
            if (aiInstructions) aiInstructions.classList.add('hidden');
            if (aiRemoveBtn) aiRemoveBtn.classList.remove('hidden');
            if (aiSaveBtn) aiSaveBtn.classList.add('hidden');
            if (aiApiKeyInput) aiApiKeyInput.disabled = true;
            if (aiModelSection) aiModelSection.style.display = '';
        } else {
            if (aiInstructions) aiInstructions.classList.remove('hidden');
            if (aiRemoveBtn) aiRemoveBtn.classList.add('hidden');
            if (aiSaveBtn) aiSaveBtn.classList.remove('hidden');
            if (aiApiKeyInput) { aiApiKeyInput.value = ''; aiApiKeyInput.disabled = false; }
            if (aiModelSection) aiModelSection.style.display = 'none';
        }
    }

    // Fetch models from OpenAI via background script
    function guiFetchModels(apiKey) {
        if (!apiKey) return Promise.resolve(null);
        if (aiRefreshBtn) { aiRefreshBtn.disabled = true; aiRefreshBtn.textContent = '\u23F3'; }
        return new Promise(function(resolve) {
            chrome.runtime.sendMessage({
                action: 'fetchOpenAIModels',
                apiKey: apiKey
            }, function(response) {
                if (aiRefreshBtn) { aiRefreshBtn.disabled = false; aiRefreshBtn.textContent = '\u21BB Refresh'; }
                if (chrome.runtime.lastError) {
                    resolve(null);
                    return;
                }
                if (response && response.success && response.models) {
                    resolve(response.models);
                } else {
                    resolve(null);
                }
            });
        });
    }

    // Populate model dropdown
    function guiPopulateModels(models, selectedModel) {
        if (!aiModelSelect) return;
        var currentVal = selectedModel || aiModelSelect.value || 'gpt-5.2';
        aiModelSelect.innerHTML = '';
        if (models && models.length > 0) {
            models.forEach(function(modelId) {
                var opt = document.createElement('option');
                opt.value = modelId;
                opt.textContent = modelId === 'gpt-5.2' ? 'gpt-5.2 (default)' : modelId;
                aiModelSelect.appendChild(opt);
            });
        } else {
            var opt = document.createElement('option');
            opt.value = 'gpt-5.2';
            opt.textContent = 'gpt-5.2 (default)';
            aiModelSelect.appendChild(opt);
        }
        // Restore selection
        var optExists = Array.from(aiModelSelect.options).some(function(o) { return o.value === currentVal; });
        if (optExists) {
            aiModelSelect.value = currentVal;
        } else {
            var opt = document.createElement('option');
            opt.value = currentVal;
            opt.textContent = currentVal;
            aiModelSelect.appendChild(opt);
            aiModelSelect.value = currentVal;
        }
    }

    // Load saved API key and update UI
    function guiLoadApiKey() {
        chrome.storage.local.get(['openaiApiKey', 'openaiModel', 'openaiModelsCache'], function(data) {
            if (chrome.runtime.lastError) {
                guiShowAiStatus('Error loading API key: ' + chrome.runtime.lastError.message, 'error');
                guiUpdateAiUI(false);
                return;
            }
            var keyExists = !!data.openaiApiKey;
            if (keyExists) {
                aiApiKeyInput.value = data.openaiApiKey;
            }
            var savedModel = data.openaiModel || 'gpt-5.2';
            if (data.openaiModelsCache && data.openaiModelsCache.length > 0) {
                guiPopulateModels(data.openaiModelsCache, savedModel);
            } else {
                guiPopulateModels(null, savedModel);
            }
            guiUpdateAiUI(keyExists);
            // Auto-fetch models in background if key exists
            if (keyExists) {
                guiFetchModels(data.openaiApiKey).then(function(models) {
                    if (models) guiPopulateModels(models, savedModel);
                });
            }
        });
    }

    // Initialize AI state
    guiLoadApiKey();

    // Listen for API key changes from other contexts (e.g. popup, modal)
    chrome.storage.onChanged.addListener(function(changes, area) {
        if (area === 'local' && (changes.openaiApiKey || changes.openaiModel)) {
            guiLoadApiKey();
        }
    });

    // Save API Key (validates with OpenAI first)
    aiSaveBtn.addEventListener('click', function() {
        var apiKey = aiApiKeyInput.value.trim();
        if (!apiKey) {
            guiShowAiStatus('Please enter an API key', 'error');
            return;
        }
        if (!apiKey.startsWith('sk-')) {
            guiShowAiStatus('Invalid API key format. Keys start with "sk-"', 'error');
            return;
        }
        guiShowAiStatus('Validating API key...', 'testing');
        aiSaveBtn.disabled = true;
        var selectedModel = aiModelSelect ? aiModelSelect.value : 'gpt-5.2';

        chrome.runtime.sendMessage({
            action: 'testApiKey',
            apiKey: apiKey
        }, function(response) {
            aiSaveBtn.disabled = false;
            if (chrome.runtime.lastError) {
                guiShowAiStatus('Error validating key: ' + chrome.runtime.lastError.message, 'error');
                return;
            }
            if (!response || !response.success) {
                guiShowAiStatus('API key is invalid. ' + (response && response.error ? response.error : ''), 'error');
                return;
            }
            // Key is valid — save it
            chrome.storage.local.set({ openaiApiKey: apiKey, openaiModel: selectedModel }, function() {
                if (chrome.runtime.lastError) {
                    guiShowAiStatus('Error saving API key: ' + chrome.runtime.lastError.message, 'error');
                    return;
                }
                guiShowAiStatus('API key saved. Fetching models...', 'success');
                guiUpdateAiUI(true);
                guiFetchModels(apiKey).then(function(models) {
                    if (models && models.length > 0) {
                        guiPopulateModels(models, selectedModel);
                        guiShowAiStatus('API key saved! Found ' + models.length + ' models.', 'success');
                    } else {
                        guiShowAiStatus('API key saved. Use Refresh to fetch models.', 'success');
                    }
                });
            });
        });
    });

    // Remove API Key
    if (aiRemoveBtn) {
        aiRemoveBtn.addEventListener('click', function() {
            if (confirm('Are you sure you want to remove the API key?')) {
                chrome.storage.local.remove('openaiApiKey', function() {
                    if (chrome.runtime.lastError) {
                        guiShowAiStatus('Error removing API key: ' + chrome.runtime.lastError.message, 'error');
                        return;
                    }
                    guiShowAiStatus('API key removed successfully', 'success');
                    guiUpdateAiUI(false);
                });
            }
        });
    }

    // Test API Key
    if (aiTestBtn) {
        aiTestBtn.addEventListener('click', function() {
            guiShowAiStatus('Testing API key...', 'testing');
            chrome.runtime.sendMessage({
                action: 'testApiKey',
                apiKey: aiApiKeyInput.value.trim()
            }, function(response) {
                if (chrome.runtime.lastError) {
                    guiShowAiStatus('Error testing key: ' + chrome.runtime.lastError.message, 'error');
                    return;
                }
                if (response && response.success) {
                    guiShowAiStatus('API key is valid!', 'success');
                } else {
                    guiShowAiStatus('API key is invalid or connection failed. ' + (response && response.error ? response.error : ''), 'error');
                }
            });
        });
    }

    // Refresh Models
    if (aiRefreshBtn) {
        aiRefreshBtn.addEventListener('click', function() {
            var apiKey = aiApiKeyInput.value.trim();
            if (!apiKey) {
                guiShowAiStatus('Enter an API key first to fetch models', 'error');
                return;
            }
            guiShowAiStatus('Fetching available models...', 'testing');
            guiFetchModels(apiKey).then(function(models) {
                if (models && models.length > 0) {
                    guiPopulateModels(models);
                    guiShowAiStatus('Found ' + models.length + ' models', 'success');
                } else {
                    guiShowAiStatus('Could not fetch models. Check your API key.', 'error');
                }
            });
        });
    }

    // Model selection change
    if (aiModelSelect) {
        aiModelSelect.addEventListener('change', function() {
            var selectedModel = aiModelSelect.value;
            chrome.storage.local.set({ openaiModel: selectedModel }, function() {
                if (chrome.runtime.lastError) {
                    guiShowAiStatus('Error saving model: ' + chrome.runtime.lastError.message, 'error');
                } else {
                    guiShowAiStatus('Model selection saved!', 'success');
                }
            });
        });
    }
}

$(document).ready(
    function()
    {
        if($(".popup_settings_board").length > 0 )
        {
            initButtonSettings()
        }
    }
);

// Settings tab switching (works in both popup and content script contexts)
$(document).on("click", ".importify-settings-tabs li", function() {
    $(".importify-settings-tabs li.active").removeClass("active");
    $(this).addClass("active");
    $(".importify-settings-tab-content-active").removeClass("importify-settings-tab-content-active");
    $("." + $(this).attr("data-target")).addClass("importify-settings-tab-content-active");
});

// CSV Import button (works in both popup and content script contexts)
$(document).on("click", "#importify-open-csv-import", function() {
    chrome.runtime.sendMessage({ command: 'open_csv_import' });
});