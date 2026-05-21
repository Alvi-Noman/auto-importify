// libs/js/settings.js
document.addEventListener('DOMContentLoaded', function() {
  const apiKeyInput = document.getElementById('translation-api-key');
  const saveButton = document.getElementById('save-settings');
  const removeButton = document.getElementById('remove-api-key');
  const testButton = document.getElementById('test-api-key');
  const statusMessage = document.getElementById('status-message');
  const apiKeyInstructions = document.getElementById('api-key-instructions');
  const promptSection = document.getElementById('prompt-customization-section');
  const modelSelect = document.getElementById('openai-model-select');
  
  // Function to update UI based on API key presence
  const modelSection = document.getElementById('model-select-section');
  function updateUIForKey(apiKeyExists) {
      if (apiKeyExists) {
          if(apiKeyInstructions) apiKeyInstructions.classList.add('hidden');
          if(promptSection) promptSection.classList.remove('hidden');
          if(removeButton) removeButton.classList.remove('hidden');
          if(saveButton) saveButton.classList.add('hidden');
          if(apiKeyInput) apiKeyInput.disabled = true;
          if(modelSection) modelSection.style.display = '';
      } else {
          if(apiKeyInstructions) apiKeyInstructions.classList.remove('hidden');
          if(promptSection) promptSection.classList.add('hidden');
          if(removeButton) removeButton.classList.add('hidden');
          if(saveButton) saveButton.classList.remove('hidden');
          if(apiKeyInput) apiKeyInput.value = '';
          if(apiKeyInput) apiKeyInput.disabled = false;
          if(modelSection) modelSection.style.display = 'none';
      }
  }
  
  // Fetch available models from OpenAI API via background service worker
  function fetchOpenAIModels(apiKey) {
    if (!apiKey) return Promise.resolve(null);
    const refreshBtn = document.getElementById('refresh-models-btn');
    if (refreshBtn) {
      refreshBtn.disabled = true;
      refreshBtn.textContent = '⏳';
    }
    return new Promise(function(resolve) {
      chrome.runtime.sendMessage({
        action: 'fetchOpenAIModels',
        apiKey: apiKey
      }, function(response) {
        if (refreshBtn) {
          refreshBtn.disabled = false;
          refreshBtn.textContent = '↻ Refresh';
        }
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
  function populateModelDropdown(models, selectedModel) {
    if (!modelSelect) return;
    const currentVal = selectedModel || modelSelect.value || 'gpt-5.2';
    modelSelect.innerHTML = '';
    if (models && models.length > 0) {
      models.forEach(function(modelId) {
        var opt = document.createElement('option');
        opt.value = modelId;
        opt.textContent = modelId === 'gpt-5.2' ? 'gpt-5.2 (default)' : modelId;
        modelSelect.appendChild(opt);
      });
    } else {
      // No models fetched — show only the default placeholder
      var opt = document.createElement('option');
      opt.value = 'gpt-5.2';
      opt.textContent = 'gpt-5.2 (default)';
      modelSelect.appendChild(opt);
    }
    // Restore selected value
    if (currentVal) {
      // Check if value exists in options
      var optExists = Array.from(modelSelect.options).some(function(o) { return o.value === currentVal; });
      if (optExists) {
        modelSelect.value = currentVal;
      } else {
        // Add custom option if user had a model not in list
        var opt = document.createElement('option');
        opt.value = currentVal;
        opt.textContent = currentVal;
        modelSelect.appendChild(opt);
        modelSelect.value = currentVal;
      }
    }
  }

  // Load existing API key and update UI
  function loadSavedApiKey() {
    chrome.storage.local.get(['openaiApiKey', 'openaiModel', 'openaiModelsCache'], function(data) {
      if (chrome.runtime.lastError) {
        showStatus('Error loading API key: ' + chrome.runtime.lastError.message, false);
        updateUIForKey(false);
        return;
      }
      const apiKeyExists = !!data.openaiApiKey;
      if (apiKeyExists) {
        apiKeyInput.value = data.openaiApiKey;
      }
      // Populate from cache first, then fetch fresh
      var savedModel = data.openaiModel || 'gpt-5.2';
      if (data.openaiModelsCache && data.openaiModelsCache.length > 0) {
        populateModelDropdown(data.openaiModelsCache, savedModel);
      } else {
        populateModelDropdown(null, savedModel);
      }
      updateUIForKey(apiKeyExists);
      if (apiKeyExists && typeof loadPrompts === 'function') {
          loadPrompts();
      }
      // Auto-fetch models in background if API key exists
      if (apiKeyExists) {
        fetchOpenAIModels(data.openaiApiKey).then(function(models) {
          if (models) populateModelDropdown(models, savedModel);
        });
      }
    });
  }

  // Refresh models button
  var refreshBtn = document.getElementById('refresh-models-btn');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', function() {
      var apiKey = apiKeyInput.value.trim();
      if (!apiKey) {
        showStatus('Enter an API key first to fetch models', false);
        return;
      }
      showStatus('Fetching available models...', true);
      fetchOpenAIModels(apiKey).then(function(models) {
        if (models && models.length > 0) {
          populateModelDropdown(models);
          showStatus('Found ' + models.length + ' models', true);
        } else {
          showStatus('Could not fetch models. Check your API key.', false);
        }
      });
    });
  }

  // Load the API key and set UI state when the page loads
  loadSavedApiKey();
  
  // Function to show status message
  function showStatus(message, isSuccess) {
    statusMessage.textContent = message;
    statusMessage.className = `status-message ${isSuccess ? 'success' : 'error'}`;
    statusMessage.style.display = 'block';
    
    setTimeout(() => {
      statusMessage.style.display = 'none';
    }, 5000);
  }
  
  // Validate API key format
  function validateApiKey(apiKey) {
    if (!apiKey) {
      return 'Please enter an API key';
    }
    if (!apiKey.startsWith('sk-')) {
      return 'Invalid API key format. OpenAI API keys start with "sk-"';
    }
    return null;
  }
  
  // Save API key (validates with OpenAI first)
  saveButton.addEventListener('click', function() {
    const apiKey = apiKeyInput.value.trim();
    const selectedModel = modelSelect ? modelSelect.value : 'gpt-5.2';
    const validationError = validateApiKey(apiKey);

    if (validationError) {
      showStatus(validationError, false);
      return;
    }

    showStatus('Validating API key...', true);
    saveButton.disabled = true;

    chrome.runtime.sendMessage({
      action: 'testApiKey',
      apiKey: apiKey
    }, function(response) {
      saveButton.disabled = false;
      if (chrome.runtime.lastError) {
        showStatus('Error validating key: ' + chrome.runtime.lastError.message, false);
        return;
      }
      if (!response || !response.success) {
        showStatus('API key is invalid. ' + (response?.error || ''), false);
        return;
      }
      // Key is valid — save it
      chrome.storage.local.set({ openaiApiKey: apiKey, openaiModel: selectedModel }, function() {
        if (chrome.runtime.lastError) {
          showStatus('Error saving API key: ' + chrome.runtime.lastError.message, false);
          return;
        }
        showStatus('API key saved. Fetching available models...', true);
        updateUIForKey(true);
        if (typeof loadPrompts === 'function') {
            loadPrompts();
        }
        fetchOpenAIModels(apiKey).then(function(models) {
          if (models && models.length > 0) {
            populateModelDropdown(models, selectedModel);
            showStatus('API key saved! Found ' + models.length + ' models.', true);
          } else {
            showStatus('API key saved. Could not fetch models — use Refresh to try again.', true);
          }
        });
      });
    });
  });
  
  // Remove API Key
  if (removeButton) {
      removeButton.addEventListener('click', function() {
          if (confirm('Are you sure you want to remove the API key?')) { 
              chrome.storage.local.remove('openaiApiKey', function() {
                  if (chrome.runtime.lastError) {
                      showStatus('Error removing API key: ' + chrome.runtime.lastError.message, false);
                      return;
                  }
                  showStatus('API key removed successfully', true);
                  updateUIForKey(false);
              });
          }
      });
  }
  
  // Test API key
  testButton.addEventListener('click', function() {
    showStatus('Testing API key...', true); 

    chrome.runtime.sendMessage({ 
        action: 'testApiKey', 
        apiKey: apiKeyInput.value.trim()
    }, function(response) {
        if (chrome.runtime.lastError) {
            showStatus('Error testing key: ' + chrome.runtime.lastError.message, false);
            return;
        }
        if (response && response.success) {
            showStatus('API key is valid!', true);
        } else {
            showStatus('API key is invalid or connection failed. ' + (response?.error || ''), false);
        }
    });
  });

  if (modelSelect) {
    modelSelect.addEventListener('change', function() {
      const selectedModel = modelSelect.value;
      chrome.storage.local.set({ openaiModel: selectedModel }, function() {
        if (chrome.runtime.lastError) {
          showStatus('Error saving model: ' + chrome.runtime.lastError.message, false);
        } else {
          showStatus('Model selection saved!', true);
        }
      });
    });
  }
});