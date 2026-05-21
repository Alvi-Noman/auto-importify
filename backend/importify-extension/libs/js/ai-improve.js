// Simple debug function to ensure the script is loaded


// Global flag to track initialization
let isInitialized = false;

// --- Undo State Management ---
// Stores a snapshot of title + description before any AI operation
var importifyAiUndoState = null;

function importifySaveAiState() {
    var titleEl = document.getElementById('nameAll');
    var descContent = '';
    try {
        if (typeof $ !== 'undefined' && $.fn.trumbowyg && $("#shadow #description").data('trumbowyg')) {
            descContent = $("#shadow #description").trumbowyg('html');
        } else {
            var descEl = document.querySelector('#shadow #description') || document.getElementById('description');
            descContent = descEl ? descEl.value : '';
        }
    } catch(e) {
        var descEl = document.querySelector('#shadow #description') || document.getElementById('description');
        descContent = descEl ? descEl.value : '';
    }
    importifyAiUndoState = {
        title: titleEl ? titleEl.value : '',
        description: descContent
    };
}

function importifyRestoreAiState() {
    if (!importifyAiUndoState) return;
    var titleEl = document.getElementById('nameAll');
    if (titleEl) titleEl.value = importifyAiUndoState.title;
    // Sync the Description tab title field on undo
    var descTabTitleEl = document.getElementById('descTabTitle');
    if (descTabTitleEl) descTabTitleEl.value = importifyAiUndoState.title;
    try {
        if (typeof $ !== 'undefined' && $.fn.trumbowyg && $("#shadow #description").data('trumbowyg')) {
            $("#shadow #description").trumbowyg('html', importifyAiUndoState.description);
        } else {
            var descEl = document.querySelector('#shadow #description') || document.getElementById('description');
            if (descEl) descEl.value = importifyAiUndoState.description;
        }
    } catch(e) {
        var descEl = document.querySelector('#shadow #description') || document.getElementById('description');
        if (descEl) descEl.value = importifyAiUndoState.description;
    }
    importifyAiUndoState = null;
    importifyHideUndoBar();
}

function importifyShowUndoBar() {
    var existing = document.getElementById('importify-ai-undo-bar');
    if (existing) existing.remove();
    var bar = document.createElement('div');
    bar.id = 'importify-ai-undo-bar';
    bar.style.cssText = 'position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#1e1e36;color:#fff;padding:10px 20px;border-radius:8px;border:1px solid #3a3a52;display:flex;align-items:center;gap:12px;z-index:999999;box-shadow:0 4px 12px rgba(0,0,0,0.3);font-family:system-ui,sans-serif;font-size:14px;';
    bar.innerHTML = '<span>AI changes applied</span>' +
        '<button id="importify-ai-undo-btn" style="background:linear-gradient(135deg,#FF8C42,#F44336);color:#fff;border:none;padding:6px 16px;border-radius:6px;cursor:pointer;font-size:13px;font-weight:600;">Undo</button>' +
        '<button id="importify-ai-undo-dismiss" style="background:none;border:none;color:#9ca3af;cursor:pointer;font-size:18px;padding:0 4px;">&#10005;</button>';
    // Insert into the shadow container if it exists, otherwise body
    var container = document.getElementById('shadow') || document.body;
    container.appendChild(bar);
    document.getElementById('importify-ai-undo-btn').addEventListener('click', function() {
        importifyRestoreAiState();
    });
    document.getElementById('importify-ai-undo-dismiss').addEventListener('click', function() {
        importifyHideUndoBar();
        importifyAiUndoState = null;
    });
    // Auto-dismiss after 30 seconds
    setTimeout(function() {
        importifyHideUndoBar();
    }, 30000);
}

function importifyHideUndoBar() {
    var bar = document.getElementById('importify-ai-undo-bar');
    if (bar) bar.remove();
}

// Helper function to check if CKEditor is initialized
function isCKEditorInitialized() {
    try {
        return typeof window.CKEDITOR !== 'undefined' &&
            window.CKEDITOR.instances &&
            window.CKEDITOR.instances.description &&
            typeof window.CKEDITOR.instances.description.getData === 'function';
    } catch (e) {
        
        return false;
    }
}

// Helper function to get description content
function getDescriptionContent() {
    try {
        
        
        if (isCKEditorInitialized()) {
            
            try {
                const content = window.CKEDITOR.instances.description.getData();
                return content;
            } catch (e) {
                
                // Fall through to textarea check
            }
        }
        
        // Try textarea as fallback
        
        const textarea = document.getElementById('description');
        if (textarea) {
            const content = textarea.value || '';
            
            return content;
        } else {
            
            return '';
        }
    } catch (e) {
        
        return '';
    }
}

// Function to save the OpenAI API key from the modal
function saveApiKey() {
    
    const apiKeyInput = document.getElementById('apiKeyInput'); // Use the new ID
    const apiKeyModal = document.getElementById('api-key-modal');

    if (apiKeyInput && apiKeyInput.value.trim()) {
        const keyToSave = apiKeyInput.value.trim();
        chrome.storage.local.set({ 'openaiApiKey': keyToSave }, function() {
            if (chrome.runtime.lastError) {
                
                alert("Error saving API key: " + chrome.runtime.lastError.message);
            } else {
                
                if (apiKeyModal) {
                    apiKeyModal.style.display = 'none';
                }
                 // Optional: Notify user
                 alert("API Key saved successfully! You can now use the AI features.");
            }
        });
    } else {
        
        alert("Please enter a valid API key.");
    }
}

// Function to check for OpenAI API key
async function checkOpenAIKey() {
    
    
    return new Promise((resolve) => {
        chrome.storage.local.get('openaiApiKey', (data) => {
            if (data.openaiApiKey) {
                
                resolve(true);
            } else {
                
                
                const apiKeyModal = document.getElementById('api-key-modal');
                if (apiKeyModal) {
                    apiKeyModal.style.display = 'flex';
                    
                    // Close button
                    const closeButton = document.getElementById('api-key-modal-close');
                    if (closeButton && !closeButton.hasAttribute('data-click-handler-attached')) {
                        closeButton.onclick = function() {
                            apiKeyModal.style.display = 'none';
                            resolve(false);
                        };
                         closeButton.setAttribute('data-click-handler-attached', 'true'); // Mark as attached
                    }
                    
                    // Add Save button handler programmatically only if not already attached
                    const saveButton = document.getElementById('save-api-key');
                    if (saveButton && !saveButton.hasAttribute('data-click-handler-attached')) {
                         
                         saveButton.addEventListener('click', async () => { // Make handler async
                            const apiKeyInput = document.getElementById('apiKeyInput');
                            const apiKeyToTest = apiKeyInput ? apiKeyInput.value.trim() : null;
                            
                            if (!apiKeyToTest) {
                                alert("Please enter an API key.");
                                return;
                            }
                            
                            // Disable button while testing
                            saveButton.disabled = true;
                            saveButton.textContent = 'Validating...';

                            try {
                                // Send message to background to test the key
                                const response = await new Promise((resolve, reject) => {
                                    chrome.runtime.sendMessage({ action: 'testApiKey', apiKey: apiKeyToTest }, (response) => {
                                        if (chrome.runtime.lastError) {
                                            reject(chrome.runtime.lastError);
                                        } else {
                                            resolve(response);
                                        }
                                    });
                                });

                                if (response && response.success) {
                                    
                                    // Key is valid, now save it
                                    chrome.storage.local.set({ 'openaiApiKey': apiKeyToTest }, function() {
                                        if (chrome.runtime.lastError) {
                                            
                                            alert("API Key validated, but failed to save: " + chrome.runtime.lastError.message);
                            } else {
                                            
                                            alert("API Key validated and saved successfully!");
                                            const apiKeyModal = document.getElementById('api-key-modal');
                                            if (apiKeyModal) apiKeyModal.style.display = 'none';
                                            resolve(true); // Resolve the outer checkOpenAIKey promise (though it might have already resolved false)
                                        }
                                    });
                                } else {
                                    // Key is invalid
                                    
                                    alert("API Key validation failed: " + (response && response.error ? response.error : "Please check the key and try again."));
                                    resolve(false); // Ensure outer promise resolves false if validation fails here
                                }

                            } catch (error) {
                                
                                alert("An error occurred while validating the API key: " + error.message);
                                resolve(false); // Ensure outer promise resolves false on error
                            } finally {
                                // Re-enable button
                                saveButton.disabled = false;
                                saveButton.textContent = 'Save';
                            }
                         });
                         saveButton.setAttribute('data-click-handler-attached', 'true'); // Mark as attached
                    }
                    
                    // Resolve false immediately as the key was missing *at the time of check*
                    // The user needs to save the key and retry the action.
                    resolve(false); 
                } else {
                    
                    alert("The OpenAI API key modal was not found. Please set your API key in the extension settings.");
                    resolve(false);
                }
            }
        });
    });
}

// Helper to get improved title text (returns promise)
async function getImprovedTitle(options) {
    
    const titleInput = document.getElementById('nameAll');
    const text = titleInput ? titleInput.value.trim() : null;
    if (!text) throw new Error("Title input not found or empty.");

    // Always include the selected model
    const optsWithModel = { ...(options || {}) };
    const model = await new Promise(resolve => {
        chrome.storage.local.get('openaiModel', data => resolve(data.openaiModel || 'gpt-5.2'));
    });
    optsWithModel.model = model;
   

    return new Promise((resolve, reject) => {
        chrome.runtime.sendMessage({
            action: "improveTextRequest",
            text: text,
            type: 'title',
            options: optsWithModel
        }, (response) => {
            if (chrome.runtime.lastError) reject(chrome.runtime.lastError);
            else if (response && response.error) reject(new Error(response.error));
            else if (response && response.improvedText !== undefined) resolve(response.improvedText);
            else reject(new Error('Unexpected response for title improvement'));
        });
    });
}

// Helper to get improved description HTML (returns promise)
async function getImprovedDescription(options) {

    const text = getDescriptionFromDOM();
    if (!text || !text.trim()) throw new Error("Description content not found or empty.");

    // Extract media and table elements before sending to AI
    let videoElements = [];
    let otherMediaElements = [];
    let tableElements = [];
    let textForAI = text.trim();

    if (/<[a-z][\s\S]*>/i.test(textForAI)) {
        try {
            var parser = new DOMParser();
            var doc = parser.parseFromString(
                '<!DOCTYPE html><html><body>' + textForAI + '</body></html>',
                'text/html'
            );
            var body = doc.body;

            // Extract tables first (size charts, spec tables) — AI tends to strip or restructure them
            body.querySelectorAll('table').forEach(function(el) {
                tableElements.push(el.outerHTML);
                el.parentNode.removeChild(el);
            });

            // Extract and remove media elements, storing their outerHTML
            // Separate videos (go on top) from other media (go at bottom)
            ['img', 'video', 'iframe', 'picture'].forEach(function(tag) {
                body.querySelectorAll(tag).forEach(function(el) {
                    if (tag === 'video' || (tag === 'iframe' && el.src && /youtube|vimeo|dailymotion/i.test(el.src))) {
                        videoElements.push(el.outerHTML);
                    } else {
                        otherMediaElements.push(el.outerHTML);
                    }
                    el.parentNode.removeChild(el);
                });
            });

            // Get the cleaned HTML (without media) for AI
            textForAI = body.innerHTML;
        } catch (e) {
            // If parsing fails, send original text
            textForAI = text.trim();
        }
    }

    let processedText = textForAI.replace(/\n+/g, '<br><br>');

    // Always include the selected model
    const optsWithModel = { ...(options || {}) };
    const model = await new Promise(resolve => {
        chrome.storage.local.get('openaiModel', data => resolve(data.openaiModel || 'gpt-5.2'));
    });
    optsWithModel.model = model;


    return new Promise(async (resolve, reject) => {
        try {
            const response = await new Promise((res, rej) => {
                 chrome.runtime.sendMessage({
                    action: "improveTextRequest",
                    text: processedText,
                    type: 'description',
                    options: optsWithModel
                }, (r) => {
                    if (chrome.runtime.lastError) rej(chrome.runtime.lastError);
                    else if (r && r.error) rej(new Error(r.error));
                    else if (r && r.improvedText !== undefined) res(r);
                    else rej(new Error('Unexpected response for description improvement'));
                });
            });

            // Post-process the HTML
            let rawHtml = response.improvedText;
            let processedHtml = rawHtml.trim().replace(/<\/p>\s*<p>/gi, '<br><br>');
            if (processedHtml.startsWith('<p>')) processedHtml = processedHtml.substring(3);
            if (processedHtml.endsWith('</p>')) processedHtml = processedHtml.slice(0, -4);
            processedHtml = processedHtml.replace(/\s*<br\s*\/?><br\s*\/?>(\s*)/gi, '<br><br>').trim();

            // Re-insert extracted media: videos on top, other media at bottom, tables at end
            var videoHtml = '';
            if (videoElements.length > 0) {
                videoHtml = videoElements.join('<br>') + '<br><br>';
            }
            var otherMediaHtml = '';
            if (otherMediaElements.length > 0) {
                otherMediaHtml = '<br><br>' + otherMediaElements.join('<br>');
            }
            var tableHtml = '';
            if (tableElements.length > 0) {
                tableHtml = '<br><br>' + tableElements.join('<br><br>');
            }

            const finalHtml = '<p>' + videoHtml + processedHtml + otherMediaHtml + tableHtml + '</p>';
            resolve(finalHtml);
        } catch (error) {
            reject(error);
        }
    });
}

// Stream improved title via port-based messaging
function streamImprovedTitle(options, onChunk) {
    return new Promise(async (resolve, reject) => {
        try {
            const titleInput = document.getElementById('nameAll');
            const text = titleInput ? titleInput.value.trim() : null;
            if (!text) { reject(new Error("Title input not found or empty.")); return; }

            const optsWithModel = { ...(options || {}) };
            const model = await new Promise(res => {
                chrome.storage.local.get('openaiModel', data => res(data.openaiModel || 'gpt-5.2'));
            });
            optsWithModel.model = model;

            const port = chrome.runtime.connect({ name: 'ai-stream' });
            let fullText = '';

            port.onMessage.addListener(function(msg) {
                if (msg.error) {
                    port.disconnect();
                    reject(new Error(msg.error));
                } else if (msg.aborted) {
                    port.disconnect();
                    resolve(fullText); // Resolve with partial text on abort
                } else if (msg.done) {
                    fullText = msg.fullText;
                    port.disconnect();
                    resolve(fullText);
                } else if (msg.chunk) {
                    fullText += msg.chunk;
                    if (onChunk) onChunk(msg.chunk, fullText);
                }
            });

            port.postMessage({ type: 'title', text: text, options: optsWithModel });

            // Store port reference for abort capability
            if (window._aiStreamPorts) window._aiStreamPorts.push(port);
        } catch (e) {
            reject(e);
        }
    });
}

// Stream improved description via port-based messaging
function streamImprovedDescription(options, onChunk) {
    return new Promise(async (resolve, reject) => {
        try {
            const text = getDescriptionFromDOM();
            if (!text || !text.trim()) { reject(new Error("Description content not found or empty.")); return; }

            // Extract media and table elements before sending to AI
            let videoElements = [];
            let otherMediaElements = [];
            let tableElements = [];
            let textForAI = text.trim();

            if (/<[a-z][\s\S]*>/i.test(textForAI)) {
                try {
                    var parser = new DOMParser();
                    var doc = parser.parseFromString(
                        '<!DOCTYPE html><html><body>' + textForAI + '</body></html>', 'text/html'
                    );
                    var body = doc.body;
                    // Extract tables first (size charts, spec tables) — AI tends to strip or restructure them
                    body.querySelectorAll('table').forEach(function(el) {
                        tableElements.push(el.outerHTML);
                        el.parentNode.removeChild(el);
                    });
                    ['img', 'video', 'iframe', 'picture'].forEach(function(tag) {
                        body.querySelectorAll(tag).forEach(function(el) {
                            if (tag === 'video' || (tag === 'iframe' && el.src && /youtube|vimeo|dailymotion/i.test(el.src))) {
                                videoElements.push(el.outerHTML);
                            } else {
                                otherMediaElements.push(el.outerHTML);
                            }
                            el.parentNode.removeChild(el);
                        });
                    });
                    textForAI = body.innerHTML;
                } catch (e) {
                    textForAI = text.trim();
                }
            }

            let processedText = textForAI.replace(/\n+/g, '<br><br>');

            const optsWithModel = { ...(options || {}) };
            const model = await new Promise(res => {
                chrome.storage.local.get('openaiModel', data => res(data.openaiModel || 'gpt-5.2'));
            });
            optsWithModel.model = model;

            const port = chrome.runtime.connect({ name: 'ai-stream' });
            let fullText = '';

            port.onMessage.addListener(function(msg) {
                if (msg.error) {
                    port.disconnect();
                    reject(new Error(msg.error));
                } else if (msg.aborted) {
                    port.disconnect();
                    // Post-process partial text with media and tables
                    const finalHtml = postProcessDescription(fullText, videoElements, otherMediaElements, tableElements);
                    resolve(finalHtml);
                } else if (msg.done) {
                    fullText = msg.fullText;
                    port.disconnect();
                    // Post-process with media and table reinsertion
                    const finalHtml = postProcessDescription(fullText, videoElements, otherMediaElements, tableElements);
                    resolve(finalHtml);
                } else if (msg.chunk) {
                    fullText += msg.chunk;
                    if (onChunk) onChunk(msg.chunk, fullText);
                }
            });

            port.postMessage({ type: 'description', text: processedText, options: optsWithModel });

            if (window._aiStreamPorts) window._aiStreamPorts.push(port);
        } catch (e) {
            reject(e);
        }
    });
}

// Sanitize partial HTML from streaming — close unclosed tags, remove fragments
function sanitizeStreamedHtml(html) {
    if (!html) return '';
    // Remove trailing incomplete tag (e.g., "<str" or "<p class=")
    html = html.replace(/<[^>]*$/, '');
    // Close any unclosed tags using a DOM parser
    try {
        var doc = new DOMParser().parseFromString('<div>' + html + '</div>', 'text/html');
        html = doc.body.firstChild.innerHTML;
    } catch(e) { /* fallback: return as-is */ }
    return html;
}

// Post-process description HTML and reinsert media elements
function postProcessDescription(rawHtml, videoElements, otherMediaElements, tableElements) {
    let processedHtml = sanitizeStreamedHtml(rawHtml.trim());
    processedHtml = processedHtml.replace(/<\/p>\s*<p>/gi, '<br><br>');
    if (processedHtml.startsWith('<p>')) processedHtml = processedHtml.substring(3);
    if (processedHtml.endsWith('</p>')) processedHtml = processedHtml.slice(0, -4);
    processedHtml = processedHtml.replace(/\s*<br\s*\/?><br\s*\/?>(\s*)/gi, '<br><br>').trim();

    var videoHtml = '';
    if (videoElements && videoElements.length > 0) {
        videoHtml = videoElements.join('<br>') + '<br><br>';
    }
    var otherMediaHtml = '';
    if (otherMediaElements && otherMediaElements.length > 0) {
        otherMediaHtml = '<br><br>' + otherMediaElements.join('<br>');
    }
    // Re-insert preserved table elements (size charts, spec tables) at the end
    var tableHtml = '';
    if (tableElements && tableElements.length > 0) {
        tableHtml = '<br><br>' + tableElements.join('<br><br>');
    }

    return '<p>' + videoHtml + processedHtml + otherMediaHtml + tableHtml + '</p>';
}

// Abort all active AI stream ports
function abortAIStreams() {
    if (window._aiStreamPorts) {
        window._aiStreamPorts.forEach(function(port) {
            try { port.disconnect(); } catch(e) {}
        });
        window._aiStreamPorts = [];
    }
}

// Modified function to display the confirmation modal
function showConfirmationModal(content, type, aiOptions = {}) {
    // Save state before replacement for undo capability
    importifySaveAiState();
    // Type can be 'title', 'description', or 'both'
    const titleInput = document.getElementById('nameAll');

    // --- Get Modal Elements ---
    const modal = document.getElementById('ai-result-confirm-modal');
    const titlePreview = document.getElementById('ai-result-preview-title');
    const descPreview = document.getElementById('ai-result-preview-desc');
    const replaceButton = document.getElementById('ai-confirm-replace');
    const cancelButtonX = document.getElementById('ai-confirm-cancel-x');
    const cancelButtonFooter = document.getElementById('ai-confirm-cancel');

    if (!modal || !titlePreview || !descPreview || !replaceButton || !cancelButtonX || !cancelButtonFooter) {
        
        // Fallback: Update directly if modal elements are missing
        if (type === 'title' && titleInput) titleInput.value = content;
        else if (type === 'description') { let u = updateRichEditor(content); if (!u) updateTextarea(content); }
        else if (type === 'both') {
             if (titleInput) titleInput.value = content.title;
             let ud = updateRichEditor(content.description); if (!ud) updateTextarea(content.description);
        }
                    return;
                }
                
    // --- Set Directionality (RTL/LTR) based on language BEFORE populating content ---
    const language = aiOptions.outputLanguage || 'en'; // Default to 'en' if not provided
    
    if (language === 'he' || language === 'ar') {
        titlePreview.dir = 'rtl';
        titlePreview.style.textAlign = 'right';
        descPreview.dir = 'rtl';
        descPreview.style.textAlign = 'right';
        
                } else {
        titlePreview.dir = 'ltr';
        titlePreview.style.textAlign = 'left';
        descPreview.dir = 'ltr';
        descPreview.style.textAlign = 'left';
        
    }

    // --- Prepare modal content based on type ---
            if (type === 'title') {
        titlePreview.value = content;
        titlePreview.parentElement.style.display = 'block'; // Show title field
        descPreview.parentElement.style.display = 'none'; // Hide description field
    } else if (type === 'description') {
        descPreview.innerHTML = content;
        titlePreview.parentElement.style.display = 'none'; // Hide title field
        descPreview.parentElement.style.display = 'block'; // Show description field
    } else if (type === 'both') {
        titlePreview.value = content.title;
        descPreview.innerHTML = content.description;
        titlePreview.parentElement.style.display = 'block'; // Show title field
        descPreview.parentElement.style.display = 'block'; // Show description field
    }

    modal.style.display = 'flex'; // Show the modal

    // --- Define handlers ---
    const handleReplace = () => {
        let finalTitle = titlePreview.value;
        let finalDescription = descPreview.innerHTML;
        let notificationMessage = "";

        if (type === 'title' || type === 'both') {
             if (titleInput) titleInput.value = finalTitle;
             // Sync the Description tab title field
             var descTabTitleEl = document.getElementById('descTabTitle');
             if (descTabTitleEl) descTabTitleEl.value = finalTitle;
             notificationMessage = "Title replaced successfully!";
        }
        if (type === 'description' || type === 'both') {
            let updated = updateRichEditor(finalDescription);
            if (!updated) updateTextarea(finalDescription);
            // --- Shein-specific: Also update Trumbowyg if on Shein page ---
            if (window.location.href.includes('.shein.')) {
                try {
                    if (typeof $ !== 'undefined' && $.fn.trumbowyg && $("#shadow #description").data('trumbowyg')) {
                        $("#shadow #description").trumbowyg('html', finalDescription);
                        
                    }
                } catch (e) {
                    
                }
            }
            notificationMessage = (type === 'both') ? "Title & Description replaced successfully!" : "Description replaced successfully!";
        }
        
        modal.style.display = 'none';
        cleanUpListeners();
        chrome.runtime.sendMessage({ action: 'showNotification', message: notificationMessage });
        // Show undo bar so user can revert the replacement
        importifyShowUndoBar();

        // Close the AI Product Optimizer and switch to Description tab
        // so the user can see the updated title and description
        try {
            var descTabBtn = document.getElementById('description_tab_button');
            if (descTabBtn) descTabBtn.click();
        } catch (e) { /* ignore */ }
    };

    const handleCancel = () => {
        modal.style.display = 'none';
        cleanUpListeners();
        // Clear undo state since user cancelled
        importifyAiUndoState = null;
    };
    
    const cleanUpListeners = () => {
        // Get fresh references to the buttons *inside* this function
        const currentReplaceButton = document.getElementById('ai-confirm-replace');
        const currentCancelButtonX = document.getElementById('ai-confirm-cancel-x');
        const currentCancelButtonFooter = document.getElementById('ai-confirm-cancel');

        // Remove previous listeners by replacing the elements with clones
        if (currentReplaceButton && currentReplaceButton.parentNode) {
            const oldReplaceButton = currentReplaceButton.cloneNode(true);
            currentReplaceButton.parentNode.replaceChild(oldReplaceButton, currentReplaceButton);
        } else {
            
        }
        
        if (currentCancelButtonX && currentCancelButtonX.parentNode) {
            const oldCancelButtonX = currentCancelButtonX.cloneNode(true);
            currentCancelButtonX.parentNode.replaceChild(oldCancelButtonX, currentCancelButtonX);
        } else {
            
        }

        if (currentCancelButtonFooter && currentCancelButtonFooter.parentNode) {
            const oldCancelButtonFooter = currentCancelButtonFooter.cloneNode(true);
            currentCancelButtonFooter.parentNode.replaceChild(oldCancelButtonFooter, currentCancelButtonFooter);
        } else {
            
        }
    }

    // Clean up potential old listeners before adding new ones
    cleanUpListeners(); 

    // --- Attach listeners ---
    // Use the newly cloned buttons to attach listeners
    document.getElementById('ai-confirm-replace').addEventListener('click', handleReplace);
    document.getElementById('ai-confirm-cancel-x').addEventListener('click', handleCancel);
    document.getElementById('ai-confirm-cancel').addEventListener('click', handleCancel);
}

// Main function to improve text with AI - Simplified for single calls
// Pass aiOptions to showConfirmationModal
async function improveText(type, options = {}) {
    
    try {
        const improvedContent = await getImprovedTitle(options);
        showConfirmationModal(improvedContent, 'title', options); // Pass options
    } catch (error) {
        // Get AI options for RTL support
        const aiOptions = await getAIOptions().catch(() => ({}));
        handleAIError(error, aiOptions);
    }
}

// Function to improve description with AI - Simplified for single calls
// Pass aiOptions to showConfirmationModal
async function _internalImproveDescriptionWithAI(options = {}) {
    
    try {
        const improvedContent = await getImprovedDescription(options);
        showConfirmationModal(improvedContent, 'description', options); // Pass options
    } catch (error) {
        
        alert("Error improving description: " + (error.message || 'Unknown error'));
    }
}

// NEW function to handle the AI generation button click
window.runAiImprovement = async function() {


    const hasKey = await checkOpenAIKey();
    if (!hasKey) return;

    if($("#currency_conversion_toggle").hasClass('limited_options'))
    {
        createMenu('upgrade','This option is available only on the premium and gold plan');
        return false;
    }

    // One-time personalization gate
    if (window.ImportifyAISettings) {
        var personalized = await new Promise(function(resolve) {
            ImportifyAISettings.ensurePersonalized({ showLanguage: true }, function() { resolve(true); });
        });
    }

    // Get all AI options using the function that includes null checking
    const aiOptions = await getAIOptions();
    
    const selectedAction = aiOptions.actionType; // Use the already validated action type
    if (!selectedAction) {
        alert("Please select what you would like to do.");
                    return;
                }

    const generateButton = document.getElementById('ai-generate-button');
    const buttonText = generateButton ? generateButton.querySelector('.button-text') : null;
    const loader = generateButton ? generateButton.querySelector('.gradient-action-loader') : null;
    let originalButtonText = buttonText ? buttonText.textContent : 'Generate'; // Store original text

    if (generateButton && buttonText && loader) {
        buttonText.style.display = 'inline-block'; 
        loader.style.display = 'inline-block';
        generateButton.disabled = true;
    } else if (generateButton) { // Fallback if specific text/loader elements not found
        originalButtonText = generateButton.textContent;
        generateButton.textContent = 'Loading...'; // Simple text change as fallback
        generateButton.disabled = true;
    }

    try {
        switch (selectedAction) {
            case 'optimize':
                try {
                    // Save undo state upfront
                    importifySaveAiState();

                    // Initialize streaming ports array
                    window._aiStreamPorts = [];

                    const generateFaq = aiOptions.generateFaq;
                    const generateGuarantee = aiOptions.generateGuarantee;

                    // --- Prepare the modal/UI for streaming ---
                    const modal = document.getElementById('ai-result-confirm-modal');
                    const titlePreview = document.getElementById('ai-result-preview-title');
                    const descPreview = document.getElementById('ai-result-preview-desc');
                    const replaceButton = document.getElementById('ai-confirm-replace');
                    const stopButton = document.getElementById('ai-stream-stop-btn');
                    const streamingIndicator = document.getElementById('ai-streaming-indicator');

                    if (modal && titlePreview && descPreview) {
                        // Set directionality
                        const language = aiOptions.outputLanguage || 'en';
                        if (language === 'he' || language === 'ar') {
                            titlePreview.dir = 'rtl'; titlePreview.style.textAlign = 'right';
                            descPreview.dir = 'rtl'; descPreview.style.textAlign = 'right';
                        } else {
                            titlePreview.dir = 'ltr'; titlePreview.style.textAlign = 'left';
                            descPreview.dir = 'ltr'; descPreview.style.textAlign = 'left';
                        }

                        // Open modal immediately with empty content
                        titlePreview.value = '';
                        titlePreview.placeholder = 'Generating title...';
                        titlePreview.parentElement.style.display = 'block';
                        descPreview.innerHTML = '<span class="ai-streaming-placeholder">Waiting for description...</span>';
                        descPreview.parentElement.style.display = 'block';
                        modal.style.display = 'flex';

                        // Show streaming UI, disable Replace with spinner
                        if (replaceButton) {
                            replaceButton.disabled = true;
                            replaceButton.innerHTML = '<span class="ai-btn-spinner"></span>Generating\u2026';
                        }
                        if (stopButton) stopButton.style.display = 'inline-flex';
                        if (streamingIndicator) streamingIndicator.style.display = 'inline-flex';
                    }

                    let streamAborted = false;

                    // Stop button handler
                    const handleStop = function() {
                        streamAborted = true;
                        abortAIStreams();
                        if (stopButton) stopButton.style.display = 'none';
                        if (streamingIndicator) streamingIndicator.style.display = 'none';
                        if (replaceButton) {
                            replaceButton.disabled = false;
                            replaceButton.textContent = 'Replace Content';
                        }
                    };
                    if (stopButton) {
                        const newStop = stopButton.cloneNode(true);
                        stopButton.parentNode.replaceChild(newStop, stopButton);
                        newStop.addEventListener('click', handleStop);
                    }

                    // --- Step 1: Stream title ---
                    let improvedTitle = '';
                    try {
                        improvedTitle = await streamImprovedTitle(aiOptions, function(chunk, fullText) {
                            if (titlePreview) {
                                titlePreview.value = fullText;
                            }
                        });
                    } catch (titleError) {
                        if (!streamAborted) {
                            handleAIError(titleError, aiOptions);
                            // Clean up modal if it was opened
                            if (modal) modal.style.display = 'none';
                            break;
                        }
                    }

                    if (streamAborted) {
                        break;
                    }

                    // --- Step 2: Stream description ---
                    if (descPreview) {
                        descPreview.innerHTML = '';
                    }
                    if (streamingIndicator) {
                        var indicatorText = streamingIndicator.querySelector('.ai-streaming-text');
                        if (indicatorText) indicatorText.textContent = 'Generating description';
                    }

                    let improvedDescription = '';
                    try {
                        improvedDescription = await streamImprovedDescription(aiOptions, function(chunk, fullText) {
                            if (descPreview) {
                                // Append raw chunks — will be post-processed on completion
                                descPreview.innerHTML = fullText;
                                // Use requestAnimationFrame to ensure browser has reflowed content before scrolling
                                requestAnimationFrame(function() {
                                    descPreview.scrollTop = descPreview.scrollHeight;
                                });
                            }
                        });
                    } catch (descError) {
                        if (!streamAborted) {
                            handleAIError(descError, aiOptions);
                            if (modal) modal.style.display = 'none';
                            break;
                        }
                    }

                    if (streamAborted) {
                        break;
                    }

                    // --- Step 3: FAQ/Guarantee (non-streaming) ---
                    if (generateFaq || generateGuarantee) {
                        if (streamingIndicator) {
                            var indicatorText2 = streamingIndicator.querySelector('.ai-streaming-text');
                            if (indicatorText2) indicatorText2.textContent = 'Generating FAQ';
                        }

                        let faqGuaranteeContent = '';
                        try {
                            const faqPayload = {
                                actionType: "faq",
                                outputLanguage: aiOptions.outputLanguage || 'en',
                                brandVoice: aiOptions.brandVoice || 'honest',
                                style: aiOptions.style || 'trendy',
                                targetAudience: aiOptions.targetAudience || 'tech',
                                numQuestions: parseInt(aiOptions.numQuestions || '5'),
                                faqTopics: aiOptions.faqTopics || ['Product Usage', 'Technical Specifications'],
                                guaranteeType: aiOptions.guaranteeType || 'Satisfaction Guarantee',
                                refundPolicyPeriod: aiOptions.refundPolicyPeriod || '14 Days',
                                refundProcessingTimeline: aiOptions.refundProcessingTimeline || 'Within 24 Hours',
                                shippingTime: aiOptions.shippingTime || '2–3 Business Days',
                                policyComponents: aiOptions.policyComponents || ['Return Process', 'Refund Timeline'],
                                includeEmojis: aiOptions.includeEmojis,
                                phoneticBrands: aiOptions.phoneticBrands,
                                titleText: improvedTitle,
                                descriptionText: improvedDescription,
                                generateFaq: generateFaq,
                                generateGuarantee: generateGuarantee,
                                skipDescriptionInOutput: true,
                                formatInstructions: `
STRICT CONTENT AND FORMATTING REQUIREMENTS:

### 🔐 1. USE ONLY PROVIDED INFORMATION
* Only use facts explicitly mentioned in:
  * Product description
  * Product title
  * User-selected options (guarantee type, refund period, etc.)
* Do NOT use general product knowledge or assumptions, even if they seem common sense

### 🛑 2. DO NOT INVENT PRODUCT DETAILS
Never guess or fabricate details about:
* Product dimensions, weight, size, or measurements
* Cleaning or maintenance instructions
* Battery/power specifications or usage
* Remote control, USB ports, app functionality, buttons
* Materials, components, or ingredients not explicitly listed
* Certifications, compliance standards, or brand claims
* Age recommendations, compatibility, or safety warnings
* Warranty specifics (unless explicitly selected by user)

### 🟡 3. MISSING INFORMATION HANDLING
If information needed for a question/section is unavailable:
* Skip the question entirely, OR
* Provide a safe, general fallback response such as:
  "Please refer to product packaging or contact the seller for specific details."

### 🌐 4. OUTPUT LANGUAGE
* Generate ALL content in the specified output language: ${aiOptions.outputLanguage || 'en'}
* This includes ALL section titles, headings, and content - NOTHING should remain in English
* If output language is Hebrew (he) or Arabic (ar):
  * CRITICAL: Wrap ALL content in <div dir="rtl" style="text-align: right;">...</div>
  * Ensure text alignment is right-to-left
${aiOptions.phoneticBrands && (aiOptions.outputLanguage === 'he' || aiOptions.outputLanguage === 'ar') ? '  * CRITICAL PHONETIC RULES: Transliterate pure English words and letter-only acronyms to phonetic target script (e.g., "Nike" → "נייקי", "GPS" → "ג\u0027י פי אס", "AMOLED" → "אמולד", "Pro" → "פרו", "Smart" → "סמארט"). Keep as-is: model identifiers (M99, S23), numbers/specs (4G, 128GB, 720x720), size codes (XL, L), mixed codes (SC8541E, USB-C).\n' : ''}
### 🎨 5. EXACT HTML STRUCTURE REQUIREMENTS
* IMPORTANT: DO NOT INCLUDE THE PRODUCT DESCRIPTION IN YOUR RESPONSE
* Only generate the FAQ and/or guarantee sections as requested
* Structure your response like this:
  \`\`\`html
  ${aiOptions.outputLanguage === 'he' || aiOptions.outputLanguage === 'ar' ? '<div dir="rtl" style="text-align: right;">' : ''}
  <div class="faq-section">
    <h3>[TRANSLATE: Frequently Asked Questions]</h3>
    <strong>[Question in selected language]</strong>
    <p>[Answer in selected language]</p>
  </div>

  <hr class="section-divider" />

  <div class="guarantee-section">
    <h3>[TRANSLATE: Our Guarantee]</h3>
    <p>[Guarantee content in selected language]</p>
  </div>
  ${aiOptions.outputLanguage === 'he' || aiOptions.outputLanguage === 'ar' ? '</div>' : ''}
  \`\`\`

### 🔍 6. USER SPECIFIED CUSTOM VALUES
* IMPORTANT: The user has provided the following custom values:
  * Refund Policy Period: "${aiOptions.refundPolicyPeriod}"
  * Refund Processing Timeline: "${aiOptions.refundProcessingTimeline}"
  * Shipping Time: "${aiOptions.shippingTime}"
  * Make sure to incorporate these EXACT values in your response

* CRITICAL HTML RULES:
  * Place <h3> tags ONLY as direct children of section divs, never inside <p> tags
  * Add <hr class="section-divider" /> between major sections
  * Use <strong> for questions, followed by <p> for answers
  * Never nest <p> tags inside other <p> tags
  * Strip all unnecessary data attributes (like data-spm-anchor-id)
`
                            };

                            const response = await chrome.runtime.sendMessage({
                                command: 'api_request',
                                ...faqPayload
                            });

                            if (response && response.improvedText) {
                                faqGuaranteeContent = response.improvedText;
                            }
                        } catch (faqError) {
                        }

                        // Combine description with FAQ/Guarantee
                        let combinedDescription = improvedDescription;

                        function cleanDataAttributes(html) {
                            return html.replace(/\s+data-[a-zA-Z0-9_-]+(="[^"]*")?/g, '');
                        }

                        if (faqGuaranteeContent) {
                            if (!combinedDescription.includes('<div class="product-description">')) {
                                if (combinedDescription.trim().startsWith('<p>') && combinedDescription.trim().endsWith('</p>')) {
                                    combinedDescription = `<div class="product-description">${combinedDescription}</div>`;
                                } else if (!combinedDescription.trim().startsWith('<')) {
                                    combinedDescription = `<div class="product-description"><p>${combinedDescription}</p></div>`;
                                } else {
                                    combinedDescription = `<div class="product-description">${combinedDescription}</div>`;
                                }
                            }

                            combinedDescription = cleanDataAttributes(combinedDescription);
                            faqGuaranteeContent = cleanDataAttributes(faqGuaranteeContent);

                            const outputLanguage = aiOptions.outputLanguage || 'en';
                            const isRtlLanguage = outputLanguage === 'he' || outputLanguage === 'ar';

                            if (isRtlLanguage) {
                                if (!combinedDescription.includes('dir="rtl"')) {
                                    combinedDescription = `<div dir="rtl" style="text-align: right;">${combinedDescription}</div>`;
                                }
                                if (!faqGuaranteeContent.includes('dir="rtl"')) {
                                    faqGuaranteeContent = `<div dir="rtl" style="text-align: right;">${faqGuaranteeContent}</div>`;
                                }
                            }

                            if (!combinedDescription.endsWith('<hr class="section-divider" />') &&
                                !faqGuaranteeContent.startsWith('<hr class="section-divider" />')) {
                                combinedDescription = `${combinedDescription}<hr class="section-divider" />${faqGuaranteeContent}`;
                            } else {
                                combinedDescription = `${combinedDescription}${faqGuaranteeContent}`;
                            }
                        } else if (!combinedDescription.includes('<div class="product-description">')) {
                            if (combinedDescription.trim().startsWith('<p>') && combinedDescription.trim().endsWith('</p>')) {
                                combinedDescription = `<div class="product-description">${combinedDescription}</div>`;
                            } else if (!combinedDescription.trim().startsWith('<')) {
                                combinedDescription = `<div class="product-description"><p>${combinedDescription}</p></div>`;
                            } else {
                                combinedDescription = `<div class="product-description">${combinedDescription}</div>`;
                            }
                            const outputLanguage = aiOptions.outputLanguage || 'en';
                            if ((outputLanguage === 'he' || outputLanguage === 'ar') && !combinedDescription.includes('dir="rtl"')) {
                                combinedDescription = `<div dir="rtl" style="text-align: right;">${combinedDescription}</div>`;
                            }
                            combinedDescription = cleanDataAttributes(combinedDescription);
                        }

                        improvedDescription = combinedDescription;
                    }

                    // --- Step 4: Finalize ---
                    // Hide streaming UI
                    var stopBtnFinal = document.getElementById('ai-stream-stop-btn');
                    if (stopBtnFinal) stopBtnFinal.style.display = 'none';
                    var indicatorFinal = document.getElementById('ai-streaming-indicator');
                    if (indicatorFinal) indicatorFinal.style.display = 'none';

                    // Update modal with final processed content
                    if (descPreview) descPreview.innerHTML = improvedDescription;
                    if (replaceButton) {
                        replaceButton.disabled = false;
                        replaceButton.textContent = 'Replace Content';
                    }

                    // Set up Replace/Cancel handlers on the modal
                    await new Promise(function(resolveModal) {
                        var confirmReplace = document.getElementById('ai-confirm-replace');
                        var confirmCancelX = document.getElementById('ai-confirm-cancel-x');
                        var confirmCancel = document.getElementById('ai-confirm-cancel');

                        function cleanUpListeners() {
                            [confirmReplace, confirmCancelX, confirmCancel].forEach(function(btn) {
                                if (btn && btn.parentNode) {
                                    var clone = btn.cloneNode(true);
                                    btn.parentNode.replaceChild(clone, btn);
                                }
                            });
                        }

                        function handleReplace() {
                            var finalTitle = document.getElementById('ai-result-preview-title').value;
                            var finalDescription = document.getElementById('ai-result-preview-desc').innerHTML;

                            var nameInput = document.getElementById('nameAll');
                            if (nameInput) nameInput.value = finalTitle;
                            var descTabTitleEl = document.getElementById('descTabTitle');
                            if (descTabTitleEl) descTabTitleEl.value = finalTitle;

                            var updated = updateRichEditor(finalDescription);
                            if (!updated) updateTextarea(finalDescription);

                            if (window.location.href.includes('.shein.')) {
                                try {
                                    if (typeof $ !== 'undefined' && $.fn.trumbowyg && $("#shadow #description").data('trumbowyg')) {
                                        $("#shadow #description").trumbowyg('html', finalDescription);
                                    }
                                } catch (e) {}
                            }

                            modal.style.display = 'none';
                            cleanUpListeners();
                            chrome.runtime.sendMessage({ action: 'showNotification', message: 'Title & Description replaced successfully!' });
                            importifyShowUndoBar();

                            try {
                                var descTabBtn = document.getElementById('description_tab_button');
                                if (descTabBtn) descTabBtn.click();
                            } catch (e) {}

                            resolveModal();
                        }

                        function handleCancel() {
                            modal.style.display = 'none';
                            cleanUpListeners();
                            importifyAiUndoState = null;
                            resolveModal();
                        }

                        cleanUpListeners();
                        document.getElementById('ai-confirm-replace').addEventListener('click', handleReplace);
                        document.getElementById('ai-confirm-cancel-x').addEventListener('click', handleCancel);
                        document.getElementById('ai-confirm-cancel').addEventListener('click', handleCancel);
                    });
                } catch (error) {
                    // Hide streaming UI on error
                    var stopBtnErr = document.getElementById('ai-stream-stop-btn');
                    if (stopBtnErr) stopBtnErr.style.display = 'none';
                    var indicatorErr = document.getElementById('ai-streaming-indicator');
                    if (indicatorErr) indicatorErr.style.display = 'none';
                    var modalErr = document.getElementById('ai-result-confirm-modal');
                    if (modalErr) modalErr.style.display = 'none';
                    handleAIError(error, aiOptions);
                }
                break;
            case 'translate':
                try {
                    if (typeof streamTranslateTitle !== 'function' || typeof streamTranslateDescription !== 'function') {
                        alert("Translation streaming functionality is not available.");
                        break;
                    }

                    // Save undo state
                    importifySaveAiState();

                    // Initialize streaming ports array
                    window._aiStreamPorts = [];

                    var targetLang = aiOptions.outputLanguage;

                    // --- Prepare the modal/UI for streaming ---
                    var modalT = document.getElementById('ai-result-confirm-modal');
                    var titlePreviewT = document.getElementById('ai-result-preview-title');
                    var descPreviewT = document.getElementById('ai-result-preview-desc');
                    var replaceBtnT = document.getElementById('ai-confirm-replace');
                    var stopBtnT = document.getElementById('ai-stream-stop-btn');
                    var streamIndicatorT = document.getElementById('ai-streaming-indicator');

                    if (modalT && titlePreviewT && descPreviewT) {
                        // Set RTL directionality for Hebrew/Arabic
                        var langT = targetLang || 'en';
                        if (langT === 'he' || langT === 'ar') {
                            titlePreviewT.dir = 'rtl'; titlePreviewT.style.textAlign = 'right';
                            descPreviewT.dir = 'rtl'; descPreviewT.style.textAlign = 'right';
                        } else {
                            titlePreviewT.dir = 'ltr'; titlePreviewT.style.textAlign = 'left';
                            descPreviewT.dir = 'ltr'; descPreviewT.style.textAlign = 'left';
                        }

                        // Open modal with empty content
                        titlePreviewT.value = '';
                        titlePreviewT.placeholder = 'Translating title...';
                        titlePreviewT.parentElement.style.display = 'block';
                        descPreviewT.innerHTML = '<span class="ai-streaming-placeholder">Waiting for description...</span>';
                        descPreviewT.parentElement.style.display = 'block';
                        modalT.style.display = 'flex';

                        // Show streaming UI, disable Replace with spinner
                        if (replaceBtnT) {
                            replaceBtnT.disabled = true;
                            replaceBtnT.innerHTML = '<span class="ai-btn-spinner"></span>Generating\u2026';
                        }
                        if (stopBtnT) stopBtnT.style.display = 'inline-flex';
                        if (streamIndicatorT) streamIndicatorT.style.display = 'inline-flex';
                        var indTextT = streamIndicatorT ? streamIndicatorT.querySelector('.ai-streaming-text') : null;
                        if (indTextT) indTextT.textContent = 'Translating title';
                    }

                    var streamAbortedT = false;

                    // Stop button handler
                    var handleStopT = function() {
                        streamAbortedT = true;
                        abortAIStreams();
                        if (stopBtnT) stopBtnT.style.display = 'none';
                        if (streamIndicatorT) streamIndicatorT.style.display = 'none';
                        if (replaceBtnT) {
                            replaceBtnT.disabled = false;
                            replaceBtnT.textContent = 'Replace Content';
                        }
                    };
                    if (stopBtnT) {
                        var newStopT = stopBtnT.cloneNode(true);
                        stopBtnT.parentNode.replaceChild(newStopT, stopBtnT);
                        newStopT.addEventListener('click', handleStopT);
                        stopBtnT = newStopT;
                    }

                    // --- Step 1: Stream translate title ---
                    var translatedTitle = '';
                    try {
                        translatedTitle = await streamTranslateTitle(targetLang, aiOptions.phoneticBrands, function(chunk, fullText) {
                            if (titlePreviewT) {
                                titlePreviewT.value = fullText;
                            }
                        });
                    } catch (titleErrT) {
                        if (!streamAbortedT) {
                            handleAIError(titleErrT, aiOptions);
                            if (modalT) modalT.style.display = 'none';
                            break;
                        }
                    }

                    if (streamAbortedT) {
                        break;
                    }

                    // Sync descTabTitle
                    if (translatedTitle) {
                        var descTabTitleT = document.getElementById('descTabTitle');
                        if (descTabTitleT) descTabTitleT.value = translatedTitle;
                    }

                    // --- Step 2: Stream translate description ---
                    if (descPreviewT) {
                        descPreviewT.innerHTML = '';
                    }
                    if (streamIndicatorT) {
                        var indText2T = streamIndicatorT.querySelector('.ai-streaming-text');
                        if (indText2T) indText2T.textContent = 'Translating description';
                    }

                    var translatedDescription = '';
                    try {
                        translatedDescription = await streamTranslateDescription(targetLang, aiOptions.phoneticBrands, function(chunk, fullText) {
                            if (descPreviewT) {
                                descPreviewT.innerHTML = typeof sanitizeStreamedHtml === 'function'
                                    ? sanitizeStreamedHtml(fullText)
                                    : fullText;
                                // Use requestAnimationFrame to ensure browser has reflowed content before scrolling
                                requestAnimationFrame(function() {
                                    descPreviewT.scrollTop = descPreviewT.scrollHeight;
                                });
                            }
                        });
                    } catch (descErrT) {
                        if (!streamAbortedT) {
                            handleAIError(descErrT, aiOptions);
                            if (modalT) modalT.style.display = 'none';
                            break;
                        }
                    }

                    if (streamAbortedT) {
                        break;
                    }

                    // --- Step 3: Translate variants (non-streaming) ---
                    var variantsPromise = null;
                    if (typeof translateVariantsNew === 'function') {
                        // Show variant progress in streaming indicator
                        if (streamIndicatorT) {
                            var indText3T = streamIndicatorT.querySelector('.ai-streaming-text');
                            if (indText3T) indText3T.textContent = 'Translating variants';
                        }
                        variantsPromise = translateVariantsNew(targetLang, aiOptions.phoneticBrands);
                    }

                    // --- Step 4: Finalize ---
                    // Hide streaming UI
                    var stopBtnFinalT = document.getElementById('ai-stream-stop-btn');
                    if (stopBtnFinalT) stopBtnFinalT.style.display = 'none';
                    var indicatorFinalT = document.getElementById('ai-streaming-indicator');
                    if (indicatorFinalT) indicatorFinalT.style.display = 'none';

                    // Update modal with final post-processed content
                    if (descPreviewT) descPreviewT.innerHTML = translatedDescription;
                    if (replaceBtnT) {
                        replaceBtnT.disabled = false;
                        replaceBtnT.textContent = 'Replace Content';
                    }

                    // Set up Replace/Cancel handlers on the modal
                    await new Promise(function(resolveModalT) {
                        var confirmReplaceT = document.getElementById('ai-confirm-replace');
                        var confirmCancelXT = document.getElementById('ai-confirm-cancel-x');
                        var confirmCancelT = document.getElementById('ai-confirm-cancel');

                        function cleanUpListenersT() {
                            [confirmReplaceT, confirmCancelXT, confirmCancelT].forEach(function(btn) {
                                if (btn && btn.parentNode) {
                                    var clone = btn.cloneNode(true);
                                    btn.parentNode.replaceChild(clone, btn);
                                }
                            });
                        }

                        function handleReplaceT() {
                            var finalTitleT = document.getElementById('ai-result-preview-title').value;
                            var finalDescT = document.getElementById('ai-result-preview-desc').innerHTML;

                            var nameInputT = document.getElementById('nameAll');
                            if (nameInputT) nameInputT.value = finalTitleT;
                            var dttEl = document.getElementById('descTabTitle');
                            if (dttEl) dttEl.value = finalTitleT;

                            var updatedT = updateRichEditor(finalDescT);
                            if (!updatedT) updateTextarea(finalDescT);

                            if (window.location.href.includes('.shein.')) {
                                try {
                                    if (typeof $ !== 'undefined' && $.fn.trumbowyg && $("#shadow #description").data('trumbowyg')) {
                                        $("#shadow #description").trumbowyg('html', finalDescT);
                                    }
                                } catch (e) {}
                            }

                            modalT.style.display = 'none';
                            cleanUpListenersT();

                            // Wait for variants then notify
                            (async function() {
                                if (variantsPromise) await variantsPromise;
                                chrome.runtime.sendMessage({ action: 'showNotification', message: 'Content translation finished.' });
                                importifyShowUndoBar();
                            })();

                            try {
                                var descTabBtnT = document.getElementById('description_tab_button');
                                if (descTabBtnT) descTabBtnT.click();
                            } catch (e) {}

                            resolveModalT();
                        }

                        function handleCancelT() {
                            modalT.style.display = 'none';
                            cleanUpListenersT();
                            importifyAiUndoState = null;
                            resolveModalT();
                        }

                        cleanUpListenersT();
                        document.getElementById('ai-confirm-replace').addEventListener('click', handleReplaceT);
                        document.getElementById('ai-confirm-cancel-x').addEventListener('click', handleCancelT);
                        document.getElementById('ai-confirm-cancel').addEventListener('click', handleCancelT);
                    });
                } catch (error) {
                    // Hide streaming UI on error
                    var stopBtnErrT = document.getElementById('ai-stream-stop-btn');
                    if (stopBtnErrT) stopBtnErrT.style.display = 'none';
                    var indicatorErrT = document.getElementById('ai-streaming-indicator');
                    if (indicatorErrT) indicatorErrT.style.display = 'none';
                    var modalErrT = document.getElementById('ai-result-confirm-modal');
                    if (modalErrT) modalErrT.style.display = 'none';
                    handleAIError(error, aiOptions);
                }
                break;
            default:
                alert(`Unknown action: ${selectedAction}`);
        }
    } catch (error) {
        // Get AI options for RTL support
        const aiOptions = await getAIOptions().catch(() => ({}));
        handleAIError(error, aiOptions);
    } finally {
         if (generateButton && buttonText && loader) {
            buttonText.style.display = 'inline-block';
            loader.style.display = 'none';
            generateButton.disabled = false;
         } else if (generateButton) { // Fallback for cleanup
            generateButton.textContent = originalButtonText;
            generateButton.disabled = false;
         } 
    }
}

// Add this helper function to more aggressively update the textarea
function updateTextarea(text) {
    
    // Try multiple description field selectors
    const selectors = ['#shadow #description', 'textarea[name="description"]', '.description-textarea'];
    let textarea = null;
    
    // Try each selector until we find a matching element
    for (const selector of selectors) {
        const element = document.querySelector(selector);
        if (element) {
            textarea = element;
            
            break;
        }
    }
    
    if (!textarea) {
        // Last resort - try to find any textarea
        const allTextareas = document.querySelectorAll('textarea');
        for (const ta of allTextareas) {
            if (ta.id?.includes('description') || 
                ta.name?.includes('description') || 
                ta.className?.includes('description')) {
                textarea = ta;
                
                break;
            }
        }
    }
    
    if (!textarea) {
        
        throw new Error("Description textarea element not found");
    }
    
    // Pass HTML through as-is — rich text editors (Trumbowyg, CKEditor) expect HTML input.
    // Images and formatting must be preserved.
    let textToSet = text;
    
    

    // Method 1: Direct value assignment
    textarea.value = textToSet; // Use potentially stripped text
    
    try{
        $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
    }
    catch(e)
    {
    }
    
    // Method 2: Event dispatch
    try {
        const inputEvent = new Event('input', { bubbles: true });
        textarea.dispatchEvent(inputEvent);
       
    } catch (e) {
        
    }
    
    // Method 3: More events
    try {
        textarea.dispatchEvent(new Event('change', { bubbles: true }));
        
    } catch (e) {
    }
    
    // Method 4: Focus and blur
    try {
        textarea.focus();
        textarea.blur();
        
    } catch (e) {
    }
    
    // Method 5: Direct DOM manipulation as last resort
    try {
        // Some frameworks use internal properties
        if (textarea._value !== undefined) textarea._value = textToSet;
        if (textarea.__value !== undefined) textarea.__value = textToSet;
        
        // Try property descriptor approach
        Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set?.call(textarea, textToSet);
    } catch (e) {
    }
    
    // Method 6: Check and verify
    setTimeout(() => {
        if (textarea.value !== textToSet) {
            
            textarea.value = textToSet;
            
            // Create and dispatch a custom event that the framework might be listening for
            const event = new CustomEvent('valueChanged', { 
                bubbles: true, 
                detail: { value: textToSet } 
            });
            textarea.dispatchEvent(event);
        }
    }, 300);

    // --- Shein-specific: Also update Trumbowyg if on Shein page ---
    if (window.location.href.includes('.shein.')) {
        try {
            if (typeof $ !== 'undefined' && $.fn.trumbowyg && $(textarea).data('trumbowyg')) {
                $(textarea).trumbowyg('html', text);
                
            }
        } catch (e) {
            }
    }
}

// Directly assign the click handlers to the window object
window.improveWithAI = function() {
    
    improveTitle();
};

// This is the function that's being called from the HTML
window.improveDescriptionWithAI = function(options = {}) {
    
    // Call the RENAMED internal function
    _internalImproveDescriptionWithAI(options); 
};

// Initialize the button click handlers
function initializeButtons() {
    
    
    // Title button
    const titleButton = document.getElementById('improve-with-ai');
    if (titleButton && !titleButton.hasAttribute('data-improve-initialized')) {
        
        titleButton.addEventListener('click', function(e) {
            
            e.preventDefault();
            improveTitle();
        });
        titleButton.setAttribute('data-improve-initialized', 'true');
    } else if (titleButton) {
       
    } else {
        
    }
    
    // Description button
    const descButton = document.getElementById('improve-description-ai');
    if (descButton && !descButton.hasAttribute('data-improve-initialized')) {
        
        
        // Remove any existing event listeners to prevent duplicates
        const oldClickHandler = descButton.onclick;
        if (oldClickHandler) {
            descButton.onclick = null;
            
        }
        
        // Create a new handler
        const handler = async function(e) {
            e.preventDefault();
            // Set loading state — keep button visible with spinner
            descButton.classList.add('improve-ai-loading');
            descButton.disabled = true;
            // Find and check the 'Optimize' radio button (improves both title + description)
            const optimizeRadio = document.querySelector('input[name="ai_action"][value="optimize"]');
            if (optimizeRadio) optimizeRadio.checked = true;
            try {
                await runAiImprovement();
            } finally {
                descButton.classList.remove('improve-ai-loading');
                descButton.disabled = false;
            }
        };
        
        // Add the event listener and mark as initialized
        descButton.addEventListener('click', handler);
        descButton.setAttribute('data-improve-initialized', 'true');
        
    } else if (descButton) {
    } else {
    }
    
    // if(window.location.href.indexOf("etsy.") > -1)
    // {
        const generateButton = document.getElementById('ai-generate-button');
        // Check if the button already has a handler to prevent duplicates
        if (generateButton && !generateButton.hasAttribute('data-generate-initialized')) {
            generateButton.addEventListener("click",
                function()
                {
                    runAiImprovement();
                }
            );
            generateButton.setAttribute('data-generate-initialized', 'true');
        } else if (generateButton) {
        }

        // AI Generate Tags button
        var tagsBtn = document.getElementById('ai-generate-tags-btn');
        if (tagsBtn && !tagsBtn.hasAttribute('data-ai-initialized')) {
            tagsBtn.addEventListener('click', function() { generateTags(); });
            tagsBtn.setAttribute('data-ai-initialized', 'true');
        }

        // AI Generate Product Type button
        var typeBtn = document.getElementById('ai-generate-type-btn');
        if (typeBtn && !typeBtn.hasAttribute('data-ai-initialized')) {
            typeBtn.addEventListener('click', function() { generateProductType(); });
            typeBtn.setAttribute('data-ai-initialized', 'true');
        }

        // AI Generate Meta Description button
        var metaDescBtn = document.getElementById('ai-generate-meta-desc-btn');
        if (metaDescBtn && !metaDescBtn.hasAttribute('data-ai-initialized')) {
            metaDescBtn.addEventListener('click', function() { generateMetaDescription(); });
            metaDescBtn.setAttribute('data-ai-initialized', 'true');
        }

        // AI Translate Variants button — shows language picker
        var variantAiBtn = document.getElementById('ai-translate-variants-btn');
        if (variantAiBtn && !variantAiBtn.hasAttribute('data-ai-initialized')) {
            variantAiBtn.addEventListener('click', async function(e) {
                e.stopPropagation();
                if ($("#currency_conversion_toggle").hasClass('limited_options')) {
                    createMenu('upgrade', 'This option is available only on the premium and gold plan');
                    return;
                }
                var hasKey = await checkOpenAIKey();
                if (!hasKey) return;
                // One-time personalization gate
                if (window.ImportifyAISettings) {
                    await new Promise(function(resolve) {
                        ImportifyAISettings.ensurePersonalized({ showLanguage: true }, function() { resolve(); });
                    });
                }
                showVariantLangPicker(variantAiBtn);
            });
            variantAiBtn.setAttribute('data-ai-initialized', 'true');
        }
    // }
    
    if ((titleButton && titleButton.hasAttribute('data-improve-initialized')) ||
        (descButton && descButton.hasAttribute('data-improve-initialized'))) {
        isInitialized = true;
    } else if (!titleButton && !descButton) {

        // setTimeout(initializeButtons, 1000);
    }

    // Inject quick action buttons into the trumbowyg toolbar
    // Use observer since trumbowyg may not be initialized yet when initializeButtons() runs
    observeAndInjectQuickActions();
}

// Watch for the trumbowyg toolbar to appear, then inject quick action buttons
function observeAndInjectQuickActions() {
    // Try immediately in case trumbowyg is already initialized
    if (injectQuickActionButtons()) return;

    // Otherwise watch for the toolbar to appear
    var shadowEl = document.getElementById('shadow');
    if (!shadowEl) return;

    var observer = new MutationObserver(function(mutations) {
        if (injectQuickActionButtons()) {
            observer.disconnect();
        }
    });
    observer.observe(shadowEl, { childList: true, subtree: true });

    // Safety: disconnect after 30 seconds to avoid memory leaks
    setTimeout(function() { observer.disconnect(); }, 30000);
}

// Language list for the picker popup (matches gui.html dropdowns + Swedish)
var IMPORTIFY_LANGUAGES = [
    { code: 'en', name: 'English', native: 'English' },
    { code: 'ar', name: 'Arabic', native: 'العربية' },
    { code: 'bg', name: 'Bulgarian', native: 'Български' },
    { code: 'zh-CN', name: 'Chinese (Simplified)', native: '简体中文' },
    { code: 'cs', name: 'Czech', native: 'Čeština' },
    { code: 'nl', name: 'Dutch', native: 'Nederlands' },
    { code: 'fr', name: 'French', native: 'Français' },
    { code: 'de', name: 'German', native: 'Deutsch' },
    { code: 'he', name: 'Hebrew', native: 'עברית' },
    { code: 'hi', name: 'Hindi', native: 'हिन्दी' },
    { code: 'hu', name: 'Hungarian', native: 'Magyar' },
    { code: 'id', name: 'Indonesian', native: 'Bahasa Indonesia' },
    { code: 'it', name: 'Italian', native: 'Italiano' },
    { code: 'ja', name: 'Japanese', native: '日本語' },
    { code: 'ko', name: 'Korean', native: '한국어' },
    { code: 'pl', name: 'Polish', native: 'Polski' },
    { code: 'pt', name: 'Portuguese', native: 'Português' },
    { code: 'ro', name: 'Romanian', native: 'Română' },
    { code: 'ru', name: 'Russian', native: 'Русский' },
    { code: 'es', name: 'Spanish', native: 'Español' },
    { code: 'sv', name: 'Swedish', native: 'Svenska' },
    { code: 'th', name: 'Thai', native: 'ไทย' },
    { code: 'tr', name: 'Turkish', native: 'Türkçe' },
    { code: 'uk', name: 'Ukrainian', native: 'Українська' },
    { code: 'vi', name: 'Vietnamese', native: 'Tiếng Việt' }
];

// Track which action triggered the language picker: 'translate' or 'improve'
var _langPickerAction = null;

// Create the language picker popup DOM element
function createLangPickerPopup() {
    var existing = document.getElementById('importify-lang-picker');
    if (existing) return existing;

    var popup = document.createElement('div');
    popup.id = 'importify-lang-picker';

    // Search wrapper
    var searchWrap = document.createElement('div');
    searchWrap.id = 'importify-lang-search-wrap';
    searchWrap.style.position = 'relative';

    var searchIcon = '<svg width="14" height="14" viewBox="0 0 24 24" fill="#6b7280"><path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>';
    searchWrap.innerHTML = searchIcon;

    var searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.id = 'importify-lang-search';
    searchInput.placeholder = 'Search language...';
    searchInput.autocomplete = 'off';
    searchWrap.appendChild(searchInput);

    // Language list
    var langList = document.createElement('div');
    langList.id = 'importify-lang-list';

    var currentLang = localStorage.getItem('importifyAiLanguage') || 'en';

    IMPORTIFY_LANGUAGES.forEach(function(lang) {
        var item = document.createElement('div');
        item.className = 'importify-lang-item' + (lang.code === currentLang ? ' active' : '');
        item.setAttribute('data-lang', lang.code);
        item.innerHTML =
            '<span class="lang-name">' + lang.name + '</span>' +
            '<span class="lang-native">' + lang.native + '</span>' +
            '<svg class="lang-check" width="16" height="16" viewBox="0 0 24 24" fill="#FF6B35"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/></svg>';

        item.addEventListener('click', function() {
            onLangPickerSelect(lang.code);
        });

        langList.appendChild(item);
    });

    popup.appendChild(searchWrap);
    popup.appendChild(langList);

    // Search filtering
    searchInput.addEventListener('input', function() {
        var query = this.value.toLowerCase();
        var items = langList.querySelectorAll('.importify-lang-item');
        items.forEach(function(item) {
            var name = item.querySelector('.lang-name').textContent.toLowerCase();
            var native = item.getAttribute('data-lang');
            item.style.display = (name.indexOf(query) > -1 || native.indexOf(query) > -1) ? '' : 'none';
        });
    });

    // Prevent clicks inside popup from bubbling (so it doesn't close itself)
    popup.addEventListener('click', function(e) {
        e.stopPropagation();
    });

    return popup;
}

// Show the language picker popup positioned relative to the triggering button
// action: 'translate' or 'improve'
function showLangPicker(triggerBtn, action) {
    _langPickerAction = action || 'translate';
    var popup = document.getElementById('importify-lang-picker');
    if (!popup) {
        popup = createLangPickerPopup();
    }
    // Always re-parent popup to the trumbowyg button pane (it may have been moved by variant picker)
    var buttonPane = triggerBtn.closest('.trumbowyg-button-pane');
    if (buttonPane) {
        buttonPane.style.position = 'relative';
        buttonPane.appendChild(popup);
    } else {
        triggerBtn.parentElement.appendChild(popup);
    }

    // Update active state based on current language
    var currentLang = localStorage.getItem('importifyAiLanguage') || 'en';
    popup.querySelectorAll('.importify-lang-item').forEach(function(item) {
        item.classList.toggle('active', item.getAttribute('data-lang') === currentLang);
    });

    // Clear search
    var searchInput = popup.querySelector('#importify-lang-search');
    if (searchInput) {
        searchInput.value = '';
        // Show all items
        popup.querySelectorAll('.importify-lang-item').forEach(function(item) {
            item.style.display = '';
        });
    }

    // Position it below and right-aligned to the triggering button
    var btnRect = triggerBtn.getBoundingClientRect();
    var paneRect = popup.parentElement.getBoundingClientRect();
    popup.style.top = (btnRect.bottom - paneRect.top + 4) + 'px';
    popup.style.right = '0px';
    popup.style.left = 'auto';

    popup.classList.add('visible');

    // Focus search input
    setTimeout(function() {
        if (searchInput) searchInput.focus();
    }, 50);

    // Close on click outside — use setTimeout so the current click doesn't trigger it
    setTimeout(function() {
        document.addEventListener('click', closeLangPickerOnClickOutside);
    }, 0);
}

function closeLangPickerOnClickOutside(e) {
    var popup = document.getElementById('importify-lang-picker');
    if (popup && !popup.contains(e.target)) {
        hideLangPicker();
    }
}

function hideLangPicker() {
    var popup = document.getElementById('importify-lang-picker');
    if (popup) {
        popup.classList.remove('visible');
    }
    document.removeEventListener('click', closeLangPickerOnClickOutside);
}

// Show language picker for variant translation — positioned relative to the variant AI button
function showVariantLangPicker(triggerBtn) {
    _langPickerAction = 'translate_variants';
    var popup = document.getElementById('importify-lang-picker');
    if (!popup) {
        popup = createLangPickerPopup();
    }

    // Move popup into the variant toolbar (so position: absolute works)
    var toolbar = triggerBtn.closest('.variant-toolbar');
    if (toolbar) {
        toolbar.appendChild(popup);
    } else {
        triggerBtn.parentElement.appendChild(popup);
    }

    // Update active state based on current language
    var currentLang = localStorage.getItem('importifyAiLanguage') || 'en';
    popup.querySelectorAll('.importify-lang-item').forEach(function(item) {
        item.classList.toggle('active', item.getAttribute('data-lang') === currentLang);
    });

    // Clear search
    var searchInput = popup.querySelector('#importify-lang-search');
    if (searchInput) {
        searchInput.value = '';
        popup.querySelectorAll('.importify-lang-item').forEach(function(item) {
            item.style.display = '';
        });
    }

    // Position below the trigger button
    var btnRect = triggerBtn.getBoundingClientRect();
    var parentRect = popup.parentElement.getBoundingClientRect();
    popup.style.top = (btnRect.bottom - parentRect.top + 6) + 'px';
    popup.style.left = (btnRect.left - parentRect.left) + 'px';
    popup.style.right = 'auto';

    popup.classList.add('visible');

    // Focus search input
    setTimeout(function() {
        if (searchInput) searchInput.focus();
    }, 50);

    // Close on click outside
    setTimeout(function() {
        document.addEventListener('click', closeLangPickerOnClickOutside);
    }, 0);
}

// Called when a language is selected from the picker — dispatches to translate or improve
async function onLangPickerSelect(langCode) {
    // Save language preference
    localStorage.setItem('importifyAiLanguage', langCode);

    // Also persist to chrome.storage.sync so getAIOptions() picks it up
    if (window.ImportifyAISettings) {
        ImportifyAISettings.load(function(data) {
            data.outputLanguage = langCode;
            ImportifyAISettings.save(data);
        });
    }

    // Sync with existing language selects in the GUI
    var selects = ['ai-translate-language-select', 'ai-output-language'];
    selects.forEach(function(id) {
        var sel = document.getElementById(id);
        if (sel) sel.value = langCode;
    });

    // Hide popup
    hideLangPicker();

    var action = _langPickerAction;
    _langPickerAction = null;

    if (action === 'improve') {
        // Run AI improvement with selected output language
        var improveBtn = document.getElementById('importify-quick-improve');
        if (improveBtn) {
            improveBtn.classList.add('importify-quick-loading');
            improveBtn.disabled = true;
        }
        // Ensure the optimize radio is selected (improves both title + description)
        var optimizeRadio = document.querySelector('input[name="ai_action"][value="optimize"]');
        if (optimizeRadio) optimizeRadio.checked = true;
        try {
            await runAiImprovement();
        } finally {
            if (improveBtn) {
                improveBtn.classList.remove('importify-quick-loading');
                improveBtn.disabled = false;
            }
        }
    } else if (action === 'translate_variants') {
        // Translate variant option names only
        var hasKeyV = await checkOpenAIKey();
        if (!hasKeyV) return;

        var variantBtn = document.getElementById('ai-translate-variants-btn');
        if (variantBtn) { variantBtn.classList.add('translating'); variantBtn.disabled = true; }
        try {
            if (typeof translateVariantsNew === 'function') {
                await translateVariantsNew(langCode, false);
            }
        } catch (err) {
            console.warn('Importify: variant translation error', err);
        } finally {
            if (variantBtn) { variantBtn.classList.remove('translating'); variantBtn.disabled = false; }
        }
    } else {
        // Translate: use the streaming flow with preview modal (same as Improve)
        var translateBtn = document.getElementById('importify-quick-translate');
        if (translateBtn) {
            translateBtn.classList.add('importify-quick-loading');
            translateBtn.disabled = true;
        }
        // Set the translate radio so runAiImprovement() enters the 'translate' case
        var translateRadio = document.querySelector('input[name="ai_action"][value="translate"]');
        if (translateRadio) translateRadio.checked = true;
        try {
            await runAiImprovement();
        } finally {
            if (translateBtn) {
                translateBtn.classList.remove('importify-quick-loading');
                translateBtn.disabled = false;
            }
        }
    }
}

// Inject AI Improve and Translate quick action buttons into the Trumbowyg toolbar
// Returns true if buttons were injected successfully
function injectQuickActionButtons() {
    var buttonPane = document.querySelector('#shadow .trumbowyg-button-pane');
    if (!buttonPane) return false;

    // Don't inject twice
    if (document.getElementById('importify-ai-quick-actions')) return true;

    var container = document.createElement('div');
    container.id = 'importify-ai-quick-actions';

    // Improve button with triple sparkle icon
    var improveBtn = document.createElement('button');
    improveBtn.id = 'importify-quick-improve';
    improveBtn.type = 'button';
    improveBtn.title = 'AI Improve Description';
    improveBtn.innerHTML =
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">' +
            '<path d="M8 2l1.5 4.5L14 8l-4.5 1.5L8 14l-1.5-4.5L2 8l4.5-1.5L8 2z"/>' +
            '<path d="M18 8l1 3 3 1-3 1-1 3-1-3-3-1 3-1 1-3z"/>' +
            '<path d="M15 16l.75 2.25L18 19l-2.25.75L15 22l-.75-2.25L12 19l2.25-.75L15 16z"/>' +
        '</svg>' +
        '<span style="margin-left:4px">Improve</span>';

    improveBtn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        // Show language picker as output language selector, then run AI improve
        var popup = document.getElementById('importify-lang-picker');
        if (popup && popup.classList.contains('visible')) {
            hideLangPicker();
        } else {
            showLangPicker(improveBtn, 'improve');
        }
    });

    // Translate button with translate icon
    var translateBtn = document.createElement('button');
    translateBtn.id = 'importify-quick-translate';
    translateBtn.type = 'button';
    translateBtn.title = 'Translate Content';
    translateBtn.innerHTML =
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">' +
            '<path d="M12.87 15.07l-2.54-2.51.03-.03A17.52 17.52 0 0014.07 6H17V4h-7V2H8v2H1v2h11.17C11.5 7.92 10.44 9.75 9 11.35 8.07 10.32 7.3 9.19 6.69 8h-2c.73 1.63 1.73 3.17 2.98 4.56l-5.09 5.02L4 19l5-5 3.11 3.11.76-2.04zM18.5 10h-2L12 22h2l1.12-3h4.75L21 22h2l-4.5-12zm-2.62 7l1.62-4.33L19.12 17h-3.24z"/>' +
        '</svg>' +
        '<span style="margin-left:4px">Translate</span>';

    translateBtn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        // Toggle the language picker popup
        var popup = document.getElementById('importify-lang-picker');
        if (popup && popup.classList.contains('visible')) {
            hideLangPicker();
        } else {
            showLangPicker(translateBtn);
        }
    });

    container.appendChild(improveBtn);
    container.appendChild(translateBtn);
    buttonPane.appendChild(container);
    return true;
}

// We need to run this when the description tab is clicked too
// document.addEventListener('DOMContentLoaded', function() {
//     console.log("DEBUG: DOMContentLoaded event");
//     initializeButtons();
    
//     // Add event listener for the description tab button
//     const descTabButton = document.getElementById('description_tab_button');
//     if (descTabButton) {
//         console.log("DEBUG: Found description tab button, adding click handler");
//         descTabButton.addEventListener('click', function() {
//             console.log("DEBUG: Description tab clicked, re-initializing buttons");
//             // Re-initialize buttons when description tab is clicked
//             setTimeout(function() {
//                 initializeButtons();
//             }, 500);
//         });
//     }
// });

// Also run immediately in case DOM is already loaded
// if (document.readyState !== 'loading') {
//     console.log("DEBUG: Document already loaded");
//     initializeButtons();
// }

// Add tab click event listener
// document.querySelectorAll('.accordion-tab').forEach(function(tab) {
//     tab.addEventListener('click', function() {
//         console.log("DEBUG: Tab clicked, re-initializing buttons");
//         setTimeout(initializeButtons, 500);
//     });
// });

// Helper function to find description content in the DOM
function getDescriptionFromDOM() {

    let text = '';

    // Try Trumbowyg first to get HTML with images
    // Use #shadow #description to avoid conflicts with page elements that share id="description"
    try {
        if (typeof $ !== 'undefined' && $.fn.trumbowyg && $("#shadow #description").data('trumbowyg')) {
            text = $("#shadow #description").trumbowyg('html');
            if (text && text.trim()) return text;
        }
    } catch (e) { /* fall through to textarea fallback */ }

    // Try Trumbowyg contenteditable div directly — the textarea value can be stale
    // when a supplier page has a conflicting #description element
    try {
        const trumbowygEditor = document.querySelector('#shadow .trumbowyg-editor');
        if (trumbowygEditor) {
            text = trumbowygEditor.innerHTML;
            if (text && text.trim()) return text;
        }
    } catch (e) { /* fall through to textarea fallback */ }

    // Try multiple description field selectors
    const selectors = ['#shadow #description', 'textarea[name="description"]', '.description-textarea'];
    let textarea = null;

    // Try each selector until we find a matching element
    for (const selector of selectors) {
        const element = document.querySelector(selector);
        if (element) {
            textarea = element;

            break;
        }
    }

    if (!textarea) {
        // Last resort - try to find any textarea
        const allTextareas = document.querySelectorAll('textarea');
        for (const ta of allTextareas) {
            if (ta.id?.includes('description') ||
                ta.name?.includes('description') ||
                ta.className?.includes('description')) {
                textarea = ta;

                break;
            }
        }
    }

    if (textarea) {
        text = textarea.value;

    } else {
        // Try to find description in any contenteditable element
        const contentEditables = document.querySelectorAll('[contenteditable="true"]');
        for (const editable of contentEditables) {
            if (editable.id?.includes('description') ||
                editable.className?.includes('description')) {
                text = editable.innerHTML;

                break;
            }
        }
    }

    // If we still haven't found anything, try more generic approaches
    if (!text) {
        // Try common editor frameworks
        if (typeof window.tinymce !== 'undefined' && window.tinymce.activeEditor) {
            text = window.tinymce.activeEditor.getContent();

        } else if (document.querySelector('.CodeMirror')) {
            const cm = document.querySelector('.CodeMirror').CodeMirror;
            if (cm) {
                text = cm.getValue();

            }
        }
    }

    return text;
}

// Function to update rich text editor content with HTML
function updateRichEditor(html) {
    
    let updated = false;
    
    // Try CKEditor first
    try {
        if (typeof window.CKEDITOR !== 'undefined') {
            // Try the standard instance
            if (window.CKEDITOR.instances.description) {
                window.CKEDITOR.instances.description.setData(html);
                
                updated = true;
            } else {
                // Try all instances
                
                for (const key in window.CKEDITOR.instances) {
                    const editor = window.CKEDITOR.instances[key];
                    if (editor && typeof editor.setData === 'function') {
                        editor.setData(html);
                        
                        updated = true;
                        break;
                    }
                }
            }
        }
    } catch (e) {
    }
    
    // Try Trumbowyg next — use #shadow #description to avoid conflicts with page elements
    if (!updated) {
        try {
            if (typeof $ !== 'undefined' && $.fn.trumbowyg && $("#shadow #description").data('trumbowyg')) {
                $("#shadow #description").trumbowyg("html", html);

                updated = true;
            }
        } catch (e) {
        }
    }
    
    // Try TinyMCE
    if (!updated) {
        try {
            if (typeof window.tinymce !== 'undefined') {
                if (window.tinymce.activeEditor) {
                    window.tinymce.activeEditor.setContent(html);
                    
                    updated = true;
                } else if (window.tinymce.editors && window.tinymce.editors.length > 0) {
                    // Try to find a description editor
                    for (const editor of window.tinymce.editors) {
                        if (editor.id && (editor.id.includes('description') || editor.id.includes('content'))) {
                            editor.setContent(html);
                            
                            updated = true;
                            break;
                        }
                    }
                    
                    // If no description editor found, just use the first one
                    if (!updated && window.tinymce.editors.length > 0) {
                        window.tinymce.editors[0].setContent(html);
                       
                        updated = true;
                    }
                }
            }
        } catch (e) {
        }
    }
    
    // Try CodeMirror
    if (!updated) {
        try {
            const cmElement = document.querySelector('.CodeMirror');
            if (cmElement && cmElement.CodeMirror) {
                cmElement.CodeMirror.setValue(html);
                
                updated = true;
            }
        } catch (e) {
        }
    }
    
    // Try contenteditable elements
    if (!updated) {
        try {
            const editables = document.querySelectorAll('[contenteditable="true"]');
            for (const editable of editables) {
                if (editable.id?.includes('description') || editable.className?.includes('description')) {
                    editable.innerHTML = html;
                    updated = true;
                    break;
                }
            }
        } catch (e) {
        }
    }
    
    return updated;
}

// Event listener initialization function
function initializeAiToolsListener() {
   
    const shadowHost = document.getElementById('shadow'); // Or document.body if #shadow might not exist yet
    
    if (!shadowHost) {
        
        // Optional: Could retry later or rely on observer
            return;
        }
        
    // Check if listener already attached to prevent duplicates
    if (shadowHost.dataset.aiToolsListenerAttached === 'true') {
        
                        return;
                    }
                    
    
    shadowHost.addEventListener('click', function(event) {
        // Use closest() to handle clicks on elements inside the button
        // COMMENTED OUT: Generate button is already handled in initializeButtons()
        // const button = event.target.closest('#ai-generate-button');
        // if (button) {
        //     
        //     // No need for window. prefix here as we are calling it from within the script's scope
        //     runAiImprovement(); 
        // }
        
        // Handle "Replace my current OpenAI key" button click
        const replaceKeyButton = event.target.closest('#replace-openai-key-btn');
        if (replaceKeyButton) {
            // Show the API key modal
            const apiKeyModal = document.getElementById('api-key-modal');
            if (apiKeyModal) {
                apiKeyModal.style.display = 'flex';
                
                // Clear the existing API key input to allow entering a new one
                const apiKeyInput = document.getElementById('apiKeyInput');
                if (apiKeyInput) {
                    apiKeyInput.value = '';
                    apiKeyInput.focus(); // Focus on the input for better UX
                }
                
                // Set up close button functionality if not already attached
                const closeButton = document.getElementById('api-key-modal-close');
                if (closeButton && !closeButton.hasAttribute('data-replace-close-handler-attached')) {
                    closeButton.addEventListener('click', function() {
                        apiKeyModal.style.display = 'none';
                    });
                    closeButton.setAttribute('data-replace-close-handler-attached', 'true');
                }
                
                // Set up click outside to close functionality if not already attached
                if (!apiKeyModal.hasAttribute('data-outside-click-handler-attached')) {
                    apiKeyModal.addEventListener('click', function(e) {
                        // Close modal if clicking on the backdrop (not the modal content)
                        if (e.target === apiKeyModal) {
                            apiKeyModal.style.display = 'none';
                        }
                    });
                    apiKeyModal.setAttribute('data-outside-click-handler-attached', 'true');
                }
                
                // Set up save button functionality if not already attached
                const saveButton = document.getElementById('save-api-key');
                if (saveButton && !saveButton.hasAttribute('data-replace-save-handler-attached')) {
                    saveButton.addEventListener('click', async function() {
                        const apiKeyToTest = apiKeyInput ? apiKeyInput.value.trim() : null;
                        
                        if (!apiKeyToTest) {
                            alert("Please enter an API key.");
                            return;
                        }
                        
                        // Disable button while testing
                        saveButton.disabled = true;
                        saveButton.textContent = 'Validating...';

                        try {
                            // Send message to background to test the key
                            const response = await new Promise((resolve, reject) => {
                                chrome.runtime.sendMessage({ action: 'testApiKey', apiKey: apiKeyToTest }, (response) => {
                                    if (chrome.runtime.lastError) {
                                        reject(chrome.runtime.lastError);
                                    } else {
                                        resolve(response);
                                    }
                                });
                            });

                            if (response && response.success) {
                                // Key is valid, now save it
                                chrome.storage.local.set({ 'openaiApiKey': apiKeyToTest }, function() {
                                    if (chrome.runtime.lastError) {
                                        alert("API Key validated, but failed to save: " + chrome.runtime.lastError.message);
                                    } else {
                                        alert("API Key validated and saved successfully!");
                                        apiKeyModal.style.display = 'none';
                                    }
                                });
                            } else {
                                // Key is invalid
                                alert("API Key validation failed: " + (response && response.error ? response.error : "Please check the key and try again."));
                            }

                        } catch (error) {
                            alert("An error occurred while validating the API key: " + error.message);
                        } finally {
                            // Re-enable button
                            saveButton.disabled = false;
                            saveButton.textContent = 'Save';
                        }
                    });
                    saveButton.setAttribute('data-replace-save-handler-attached', 'true');
                }
                
            } else {
                alert('API key modal not found. Please refresh the page and try again.');
            }
        }
    });
    shadowHost.dataset.aiToolsListenerAttached = 'true';
    
}

// Initialize AI tools listener when the script loads
(function() {
    // Initialize immediately if DOM is ready
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
        initializeAiToolsListener();
    } else {
        // Wait for DOM to be ready
        document.addEventListener('DOMContentLoaded', function() {
            initializeAiToolsListener();
        });
    }
    
    // Also use a MutationObserver to catch dynamically loaded content
    const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
            if (mutation.type === 'childList') {
                // Check if the shadow element exists and listener isn't attached yet
                const shadowHost = document.getElementById('shadow');
                if (shadowHost && shadowHost.dataset.aiToolsListenerAttached !== 'true') {
                    initializeAiToolsListener();
                }
            }
        });
    });
    
    // Start observing
    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
    
})();

// Function to generate FAQ + Guarantee content
async function generateFAQGuarantee(options = {}) {
    try {
        // Safely check which sections are enabled
        const generateFaq = options.generateFaq || safeGetCheckboxValue('ai-generate-faq', false);
        const generateGuarantee = options.generateGuarantee || safeGetCheckboxValue('ai-generate-guarantee', false);
        
        if (!generateFaq && !generateGuarantee) {
            return;
        }
        
        // Get the FAQ settings with safe getters
        const numQuestions = safeGetSelectValue('faq-num-questions', '5');
        const faqTopics = safeGetCheckedValues('faq-topics', ['productUsage', 'technicalSpecifications']);
        
        // Get guarantee settings with safe getters - use safeGetSelectValue for custom fields
        const guaranteeType = safeGetSelectValue('guarantee-type', 'Satisfaction Guarantee');
        const refundPolicyPeriod = safeGetSelectValue('refund-policy-period', '14 Days');
        const refundProcessingTimeline = safeGetSelectValue('refund-processing-timeline', 'Within 24 Hours');
        const shippingTime = safeGetSelectValue('shipping-time', '2–3 Business Days');
        const policyComponents = safeGetCheckedValues('policy-components', ['Return Process', 'Refund Timeline']);
        
        // Get product info with safe getters
        const titleElement = safeGetElement('nameAll');
        const titleText = titleElement && titleElement.value ? titleElement.value : '';
        const descriptionText = getDescriptionFromDOM() || '';
        
        // Safely check emoji checkbox
        const includeEmojis = safeGetCheckboxValue('ai-include-emojis', false);
        const phoneticBrands = safeGetCheckboxValue('ai-phonetic-brands', false);

        // Construct the request payload
        const payload = {
            actionType: "faq",
            outputLanguage: options.outputLanguage || 'en',
            brandVoice: options.brandVoice || 'honest',
            style: options.style || 'trendy',
            targetAudience: options.targetAudience || 'tech',
            numQuestions: parseInt(numQuestions),
            faqTopics: faqTopics,
            guaranteeType: guaranteeType,
            refundPolicyPeriod: refundPolicyPeriod,
            refundProcessingTimeline: refundProcessingTimeline,
            shippingTime: shippingTime,
            policyComponents: policyComponents,
            includeEmojis: includeEmojis,
            phoneticBrands: phoneticBrands,
            titleText: titleText,
            descriptionText: descriptionText,
            generateFaq: generateFaq,
            generateGuarantee: generateGuarantee,
            skipDescriptionInOutput: true,
            // Add specific HTML formatting instructions
            formatInstructions: `
STRICT CONTENT AND FORMATTING REQUIREMENTS:

### 🔐 1. USE ONLY PROVIDED INFORMATION
* Only use facts explicitly mentioned in:
  * Product description
  * Product title
  * User-selected options (guarantee type, refund period, etc.)
* Do NOT use general product knowledge or assumptions, even if they seem common sense

### 🛑 2. DO NOT INVENT PRODUCT DETAILS
Never guess or fabricate details about:
* Product dimensions, weight, size, or measurements
* Cleaning or maintenance instructions
* Battery/power specifications or usage
* Remote control, USB ports, app functionality, buttons
* Materials, components, or ingredients not explicitly listed
* Certifications, compliance standards, or brand claims
* Age recommendations, compatibility, or safety warnings
* Warranty specifics (unless explicitly selected by user)

### 🟡 3. MISSING INFORMATION HANDLING
If information needed for a question/section is unavailable:
* Skip the question entirely, OR
* Provide a safe, general fallback response such as:
  "Please refer to product packaging or contact the seller for specific details."

### 🌐 4. OUTPUT LANGUAGE
* Generate ALL content in the specified output language: ${options.outputLanguage || 'en'}
* This includes ALL section titles, headings, and content - NOTHING should remain in English
* If output language is Hebrew (he) or Arabic (ar):
  * CRITICAL: Wrap ALL content in <div dir="rtl" style="text-align: right;">...</div>
  * Ensure text alignment is right-to-left
  * Format numbers and punctuation according to RTL conventions
  * All section titles, questions, and answers must follow RTL formatting
${phoneticBrands && (options.outputLanguage === 'he' || options.outputLanguage === 'ar') ? '  * CRITICAL PHONETIC RULES: Transliterate pure English words and letter-only acronyms to phonetic target script (e.g., "Nike" → "נייקי", "GPS" → "ג\u0027י פי אס", "AMOLED" → "אמולד", "Pro" → "פרו", "Smart" → "סמארט"). Keep as-is: model identifiers (M99, S23), numbers/specs (4G, 128GB, 720x720), size codes (XL, L), mixed codes (SC8541E, USB-C).\n' : ''}
### 🎨 5. EXACT HTML STRUCTURE REQUIREMENTS
* IMPORTANT: DO NOT INCLUDE THE PRODUCT DESCRIPTION IN YOUR RESPONSE
* Only generate the FAQ and/or guarantee sections as requested
* Structure your response like this:
  \`\`\`html
  ${options.outputLanguage === 'he' || options.outputLanguage === 'ar' ? '<div dir="rtl" style="text-align: right;">' : ''}
  <div class="faq-section">
    <h3>[TRANSLATE: Frequently Asked Questions]</h3>
    <strong>[Question in selected language]</strong>
    <p>[Answer in selected language]</p>
    <!-- More Q&A pairs -->
  </div>
  
  <hr class="section-divider" />
  
  <div class="guarantee-section">
    <h3>[TRANSLATE: Our Guarantee]</h3>
    <p>[Guarantee content in selected language]</p>
  </div>
  ${options.outputLanguage === 'he' || options.outputLanguage === 'ar' ? '</div>' : ''}
  \`\`\`

### 🔍 6. USER SPECIFIED CUSTOM VALUES
* IMPORTANT: The user has provided the following custom values:
  * Refund Policy Period: "${refundPolicyPeriod}"
  * Refund Processing Timeline: "${refundProcessingTimeline}"
  * Shipping Time: "${shippingTime}"
  * Make sure to incorporate these EXACT values in your response

* CRITICAL HTML RULES:
  * Place <h3> tags ONLY as direct children of section divs, never inside <p> tags
  * Add <hr class="section-divider" /> between major sections
  * Use <strong> for questions, followed by <p> for answers
  * Never nest <p> tags inside other <p> tags
  * Strip all unnecessary data attributes (like data-spm-anchor-id)
`
        };
        
        // Set loading state
        const generateButton = safeGetElement('ai-generate-button');
        if (generateButton) {
            generateButton.classList.add('loading');
            generateButton.disabled = true;
        }
        
        try {
            // Make the API request
            const response = await chrome.runtime.sendMessage({ 
                command: 'api_request', 
                ...payload
            });
            
            if (response && response.improvedText) {
                // Show confirmation modal
                await showConfirmationModal(response.improvedText, 'description', options);
            } else if (response && response.error) {
                alert(`Error generating content: ${response.error}`);
            } else {
                alert('No response received from the AI service');
            }
        } catch (error) {
            alert(`Error generating content: ${error.message || 'Unknown error'}`);
        } finally {
            // Reset loading state
            if (generateButton) {
                generateButton.classList.remove('loading');
                generateButton.disabled = false;
            }
        }
    } catch (error) {
        alert(`Error generating content: ${error.message || 'Unknown error'}`);
    }
} 

async function getAIOptions() {
    const selectedActionElement = document.querySelector('input[name="ai_action"]:checked');
    const selectedAction = selectedActionElement ? selectedActionElement.value : 'optimize';

    // Load unified AI settings from shared component
    const settings = await new Promise(function(resolve) {
        if (window.ImportifyAISettings) {
            ImportifyAISettings.load(function(data) { resolve(data); });
        } else {
            resolve({});
        }
    });

    // Derive style from brandVoice
    var brandVoice = settings.brandVoice || 'friendly';
    var style = (window.ImportifyAISettings && ImportifyAISettings.VOICE_TO_STYLE[brandVoice]) || 'professional';
    if (brandVoice === 'custom') {
        brandVoice = settings.brandVoiceCustom || 'friendly';
    }

    var targetAudience = settings.audience || 'general';
    if (targetAudience === 'custom') {
        targetAudience = settings.audienceCustom || 'general consumers';
    }

    var niche = settings.niche || 'General';
    if (niche === 'Custom') niche = settings.nicheCustom || 'General';

    // FAQ and Guarantee specific options (still from DOM)
    const generateFaq = safeGetCheckboxValue('ai-generate-faq', false);
    const numQuestions = generateFaq ? safeGetElementValue('faq-num-questions', '5') : '5';
    const faqTopics = generateFaq ? Array.from(document.querySelectorAll('input[name="faq-topics"]:checked')).map(el => el.value) : [];

    const generateGuarantee = safeGetCheckboxValue('ai-generate-guarantee', false);
    const guaranteeType = generateGuarantee ? safeGetElementValue('guarantee-type', 'Satisfaction Guarantee') : 'Satisfaction Guarantee';

    let refundPolicyPeriod = generateGuarantee ? safeGetSelectValue('refund-policy-period', '14 Days') : '14 Days';
    let refundProcessingTimeline = generateGuarantee ? safeGetSelectValue('refund-processing-timeline', 'Within 24 Hours') : 'Within 24 Hours';
    let shippingTime = generateGuarantee ? safeGetSelectValue('shipping-time', '2–3 Business Days') : '2–3 Business Days';

    const policyComponents = generateGuarantee ? Array.from(document.querySelectorAll('input[name="policy-components"]:checked')).map(el => el.value) : [];

    return {
        actionType: selectedAction,
        outputLanguage: localStorage.getItem('importifyAiLanguage') || settings.outputLanguage || 'en',
        style: style,
        targetAudience: targetAudience,
        brandVoice: brandVoice,
        brandName: settings.brandName || '',
        niche: niche,
        targetMarket: settings.targetMarket || 'US',
        includeEmojis: !!settings.includeEmojis,
        phoneticBrands: !!settings.phoneticBrands,
        descriptionLength: 'auto',
        generateFaq,
        numQuestions,
        faqTopics,
        generateGuarantee,
        guaranteeType,
        refundPolicyPeriod,
        refundProcessingTimeline,
        shippingTime,
        policyComponents
    };
} 

// Helper function to safely get a DOM element
function safeGetElement(id) {
    return document.getElementById(id) || null;
}

// Helper function to safely get a checkbox value
function safeGetCheckboxValue(id, defaultValue = false) {
    const checkbox = safeGetElement(id);
    return checkbox ? checkbox.checked : defaultValue;
}

// Helper function to safely get an element's value
function safeGetElementValue(id, defaultValue = '') {
    const element = safeGetElement(id);
    return element ? (element.value || defaultValue) : defaultValue;
}

// Helper function to safely get a select element's value
function safeGetSelectValue(id, defaultValue = '') {
    const element = safeGetElement(id);
    if (!element) return defaultValue;
    
    // If Custom is selected and we have a custom input, use its value
    if (element.value === 'Custom') {
        const customInput = document.getElementById(`${id}-custom`);
        if (customInput && customInput.value) {
            // Return the custom input value with proper formatting
            return customInput.value.trim();
        }
    }
    
    return element.value || defaultValue;
}

// Helper function to safely get values from checked checkboxes
function safeGetCheckedValues(name, defaultValues = []) {
    try {
        const elements = document.querySelectorAll(`input[name="${name}"]:checked`);
        if (elements && elements.length > 0) {
            return Array.from(elements).map(el => el.value);
        }
    } catch (e) {
    }
    return defaultValues;
} 

async function generateAIContent(productData, apiKey) {
    // Show loader immediately
    const generateButton = document.getElementById('ai-generate-button');
    const buttonText = generateButton.querySelector('.button-text');
    const loader = generateButton.querySelector('.gradient-action-loader');

    if (buttonText && loader) {
        // Keep button text visible, show loader next to it
        buttonText.style.display = 'inline-block'; 
        loader.style.display = 'inline-block';
        generateButton.disabled = true; // Disable button while loading
    }
    // Removed showFullPageLoader(...);

    try {
        const aiOptions = await getAIOptions();
        // Note: AI content generation is handled via background script message passing
        // (action: "generateAIContent" in background.js). This stub is not used.
        return { title: '', description: '' };
    } catch (error) {
        throw error; // Re-throw to be caught by the caller for UI updates
    } finally {
        // Hide loader
        if (buttonText && loader) {
            buttonText.style.display = 'inline-block'; // Ensure text is visible
            loader.style.display = 'none';
            generateButton.disabled = false; // Re-enable button
        }
        // Removed hideFullPageLoader();
    }
} 

// Function to show quota exceeded modal
function showQuotaExceededModal(aiOptions = {}) {
    const modal = document.getElementById('quota-exceeded-modal');
    if (!modal) {
        return;
    }
    
    // Set RTL/LTR direction if needed
    const language = aiOptions.outputLanguage || 'en';
    if (language === 'he' || language === 'ar') {
        modal.setAttribute('dir', 'rtl');
    } else {
        modal.removeAttribute('dir');
    }
    
    // Show the modal
    modal.style.display = 'flex';
    
    // Add close button functionality
    const closeButton = document.getElementById('quota-exceeded-modal-close');
    if (closeButton) {
        const handleClose = () => {
            modal.style.display = 'none';
            closeButton.removeEventListener('click', handleClose);
        };
        closeButton.addEventListener('click', handleClose);
    }
    
    // Close modal when clicking outside
    const handleOutsideClick = (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
            modal.removeEventListener('click', handleOutsideClick);
        }
    };
    modal.addEventListener('click', handleOutsideClick);
}

// Function to check if error is quota exceeded
function isQuotaExceededError(error) {
    if (!error) return false;
    
    const errorMessage = typeof error === 'string' ? error : error.message || '';

    // Check for the specific quota exceeded message
    return errorMessage.toLowerCase().includes('you exceeded your current quota') ||
           errorMessage.toLowerCase().includes('quota exceeded') ||
           errorMessage.toLowerCase().includes('exceeded your current quota');
}

// Function to show missing product information modal
function showMissingProductInfoModal(aiOptions = {}) {
    const modal = document.getElementById('missing-product-info-modal');
    if (!modal) {
        return;
    }
    
    // Set RTL/LTR direction if needed
    const language = aiOptions.outputLanguage || 'en';
    if (language === 'he' || language === 'ar') {
        modal.setAttribute('dir', 'rtl');
    } else {
        modal.removeAttribute('dir');
    }
    
    // Show the modal
    modal.style.display = 'flex';
    
    // Add close button functionality
    const closeButton = document.getElementById('missing-product-info-modal-close');
    if (closeButton) {
        const handleClose = () => {
            modal.style.display = 'none';
            closeButton.removeEventListener('click', handleClose);
        };
        closeButton.addEventListener('click', handleClose);
    }
    
    // Close modal when clicking outside
    const handleOutsideClick = (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
            modal.removeEventListener('click', handleOutsideClick);
        }
    };
    modal.addEventListener('click', handleOutsideClick);
}

// Function to check if error is missing product information
function isMissingProductInfoError(error) {
    if (!error) return false;
    
    const errorMessage = typeof error === 'string' ? error : error.message || '';
    // Check for the specific missing product info messages
    return errorMessage.toLowerCase().includes('description content not found or empty') ||
           errorMessage.toLowerCase().includes('title input not found or empty') ||
           errorMessage.toLowerCase().includes('content not found or empty') ||
           // Also catch translate errors related to missing content
           (errorMessage.toLowerCase().includes('translate action') && 
            errorMessage.toLowerCase().includes("cannot read properties of undefined (reading 'trim')")) ||
           // Catch the trim error even without translate action prefix
           errorMessage.toLowerCase().includes("cannot read properties of undefined (reading 'trim')");
}

// Enhanced error handler that shows appropriate modal
function handleAIError(error, aiOptions = {}) {
    var errMsg = typeof error === 'string' ? error : (error && error.message) || '';
    if (isQuotaExceededError(error)) {
        showQuotaExceededModal(aiOptions);
        return; // Don't show the generic alert
    }

    if (isMissingProductInfoError(error)) {
        showMissingProductInfoModal(aiOptions);
        return; // Don't show the generic alert
    }
    
    // For other errors, show the generic alert
    const errorMessage = typeof error === 'string' ? error : error.message || 'An unknown error occurred';
    alert("Error improving content: " + errorMessage);
}

// ========== AI-Generated Tags ==========
async function generateTags() {
    const hasKey = await checkOpenAIKey();
    if (!hasKey) return;

    if ($("#currency_conversion_toggle").hasClass('limited_options')) {
        createMenu('upgrade', 'This option is available only on the premium and gold plan');
        return;
    }

    // One-time personalization gate
    if (window.ImportifyAISettings) {
        await new Promise(function(resolve) {
            ImportifyAISettings.ensurePersonalized({ showLanguage: true }, function() { resolve(); });
        });
    }

    var titleEl = document.getElementById('nameAll');
    var titleText = titleEl ? titleEl.value.trim() : '';
    var descriptionText = '';
    try { descriptionText = getDescriptionFromDOM() || ''; } catch(e) {}

    if (!titleText && !descriptionText) {
        alert('Please add a product title or description first.');
        return;
    }

    var btn = document.getElementById('ai-generate-tags-btn');
    var originalText = btn ? btn.textContent : '✨';
    if (btn) { btn.textContent = '⏳'; btn.disabled = true; }

    // Load personalization settings for context
    var tagSettings = await new Promise(function(resolve) {
        if (window.ImportifyAISettings) {
            ImportifyAISettings.load(function(data) { resolve(data); });
        } else { resolve({}); }
    });
    var tagNiche = tagSettings.niche || 'General';
    if (tagNiche === 'Custom') tagNiche = tagSettings.nicheCustom || 'General';
    var tagAudience = tagSettings.audience || 'general';
    if (tagAudience === 'custom') tagAudience = tagSettings.audienceCustom || 'general consumers';

    try {
        var result = await new Promise(function(resolve, reject) {
            chrome.runtime.sendMessage({
                action: 'generateTags',
                titleText: titleText,
                descriptionText: descriptionText,
                wizardNiches: tagNiche !== 'General' ? [tagNiche] : [],
                wizardTargetMarket: tagSettings.targetMarket || '',
                targetAudience: tagAudience
            }, function(response) {
                if (chrome.runtime.lastError) {
                    reject(new Error(chrome.runtime.lastError.message));
                    return;
                }
                if (response && response.error) {
                    reject(new Error(response.error));
                    return;
                }
                resolve(response && response.tags ? response.tags : '');
            });
        });

        var tagInput = document.getElementById('tagIn');
        if (tagInput && result) {
            tagInput.value = result;
            tagInput.dispatchEvent(new Event('input', { bubbles: true }));
        }
    } catch (error) {
        alert('Error generating tags: ' + (error.message || 'Unknown error'));
    } finally {
        if (btn) { btn.textContent = originalText; btn.disabled = false; }
    }
}

// ========== AI-Generated Product Type ==========
async function generateProductType() {
    const hasKey = await checkOpenAIKey();
    if (!hasKey) return;

    if ($("#currency_conversion_toggle").hasClass('limited_options')) {
        createMenu('upgrade', 'This option is available only on the premium and gold plan');
        return;
    }

    // One-time personalization gate
    if (window.ImportifyAISettings) {
        await new Promise(function(resolve) {
            ImportifyAISettings.ensurePersonalized({ showLanguage: true }, function() { resolve(); });
        });
    }

    var titleEl = document.getElementById('nameAll');
    var titleText = titleEl ? titleEl.value.trim() : '';
    var descriptionText = '';
    try { descriptionText = getDescriptionFromDOM() || ''; } catch(e) {}

    if (!titleText && !descriptionText) {
        alert('Please add a product title or description first.');
        return;
    }

    var btn = document.getElementById('ai-generate-type-btn');
    var originalText = btn ? btn.textContent : '✨';
    if (btn) { btn.textContent = '⏳'; btn.disabled = true; }

    // Load personalization settings for context
    var ptSettings = await new Promise(function(resolve) {
        if (window.ImportifyAISettings) {
            ImportifyAISettings.load(function(data) { resolve(data); });
        } else { resolve({}); }
    });
    var ptNiche = ptSettings.niche || 'General';
    if (ptNiche === 'Custom') ptNiche = ptSettings.nicheCustom || 'General';
    var ptAudience = ptSettings.audience || 'general';
    if (ptAudience === 'custom') ptAudience = ptSettings.audienceCustom || 'general consumers';

    try {
        var result = await new Promise(function(resolve, reject) {
            chrome.runtime.sendMessage({
                action: 'generateProductType',
                titleText: titleText,
                descriptionText: descriptionText,
                wizardNiches: ptNiche !== 'General' ? [ptNiche] : [],
                targetAudience: ptAudience
            }, function(response) {
                if (chrome.runtime.lastError) {
                    reject(new Error(chrome.runtime.lastError.message));
                    return;
                }
                if (response && response.error) {
                    reject(new Error(response.error));
                    return;
                }
                resolve(response && response.productType ? response.productType : '');
            });
        });

        var typeInput = document.getElementById('typeIn');
        if (typeInput && result) {
            typeInput.value = result;
            typeInput.dispatchEvent(new Event('input', { bubbles: true }));
        }
    } catch (error) {
        alert('Error generating product type: ' + (error.message || 'Unknown error'));
    } finally {
        if (btn) { btn.textContent = originalText; btn.disabled = false; }
    }
}

// ========== AI-Generated Meta Description ==========
async function generateMetaDescription() {
    const hasKey = await checkOpenAIKey();
    if (!hasKey) return;

    if ($("#currency_conversion_toggle").hasClass('limited_options')) {
        createMenu('upgrade', 'This option is available only on the premium and gold plan');
        return;
    }

    var titleEl = document.getElementById('nameAll');
    var titleText = titleEl ? titleEl.value.trim() : '';
    var descriptionText = '';
    try { descriptionText = getDescriptionFromDOM() || ''; } catch(e) {}

    if (!titleText && !descriptionText) {
        alert('Please add a product title or description first.');
        return;
    }

    var btn = document.getElementById('ai-generate-meta-desc-btn');
    var originalText = btn ? btn.textContent : '✨';
    if (btn) { btn.textContent = '⏳'; btn.disabled = true; }

    // Load personalization settings for context
    var mdSettings = await new Promise(function(resolve) {
        if (window.ImportifyAISettings) {
            ImportifyAISettings.load(function(data) { resolve(data); });
        } else { resolve({}); }
    });
    var mdNiche = mdSettings.niche || 'General';
    if (mdNiche === 'Custom') mdNiche = mdSettings.nicheCustom || 'General';
    var mdAudience = mdSettings.audience || 'general';
    if (mdAudience === 'custom') mdAudience = mdSettings.audienceCustom || 'general consumers';

    try {
        var result = await new Promise(function(resolve, reject) {
            chrome.runtime.sendMessage({
                action: 'generateMetaDescription',
                titleText: titleText,
                descriptionText: descriptionText,
                wizardNiches: mdNiche !== 'General' ? [mdNiche] : [],
                wizardTargetMarket: mdSettings.targetMarket || '',
                targetAudience: mdAudience
            }, function(response) {
                if (chrome.runtime.lastError) {
                    reject(new Error(chrome.runtime.lastError.message));
                    return;
                }
                if (response && response.error) {
                    reject(new Error(response.error));
                    return;
                }
                resolve(response && response.metaDescription ? response.metaDescription : '');
            });
        });

        var metaInput = document.getElementById('gui-meta-description');
        if (metaInput && result) {
            metaInput.value = result;
            metaInput.dispatchEvent(new Event('input', { bubbles: true }));
        }
    } catch (error) {
        alert('Error generating meta description: ' + (error.message || 'Unknown error'));
    } finally {
        if (btn) { btn.textContent = originalText; btn.disabled = false; }
    }
}