/**
 * Importify - Custom Description Templates
 * 
 * This file handles the custom description templates functionality.
 * It provides a single modal for managing templates (list, create, edit, delete)
 * and applies selected templates to the product description.
 */

// Available tokens that can be inserted into templates
const AVAILABLE_TOKENS = [
  { name: "Title", token: "|title|" },
  { name: "Price", token: "|price|" },
  { name: "Compare at price", token: "|compare_at_price|" },
  { name: "Default description", token: "|description|" },
  { name: "Type", token: "|type|" },
  { name: "Weight", token: "|weight|" },
  { name: "Tags", token: "|tag|" },
  { name: "Vendor", token: "|vendor|" }
];

/**
 * TemplatesManager class
 * Handles all template management functionality
 */
class TemplatesManager {
  constructor() {
    this.templates = [];
    this.currentTemplateId = null;
    this.initialized = false;
    this.trumbowygInitialized = false;
  }

  /**
   * Initialize the templates manager
   */
  init() {
    if (this.initialized)
    {
      this.openModal();
      return true;
    }
    
    // Add modal and styles to the page
    $.get(chrome.runtime.getURL('/views/custom_description_modal.html'), function(data) {
        let data_content = data;
        $('body').append(data_content);
        window.templatesManager.showModal();
    });
    
  }

  showModal()
  {
    // Populate token selector
    this.populateTokenSelector();

    // Initialize Trumbowyg editor
    this.initializeEditor();

    // Bind event handlers
    this.bindEvents();

    // Sync AI settings from main optimizer (shared localStorage keys)
    this.syncAiSettings();

    // Load templates from server
    this.loadTemplates();

    this.initialized = true;

    this.openModal(false);
  }

  // Sync template AI dropdowns with main AI Product Optimizer settings
  syncAiSettings()
  {
    var lang = localStorage.getItem('importifyAiLanguage');
    var voice = localStorage.getItem('importifyAiBrandVoice');
    var style = localStorage.getItem('importifyAiStyle');
    var audience = localStorage.getItem('importifyAiAudience');
    var emojis = localStorage.getItem('importifyAiIncludeEmojis');

    if (lang) $('#template-ai-language').val(lang);
    if (voice) $('#template-ai-brand-voice').val(voice);
    if (style) $('#template-ai-style').val(style);
    if (audience) $('#template-ai-audience').val(audience);
    if (emojis === 'true') $('#template-ai-include-emojis').prop('checked', true);
  }
  
  /**
   * Initialize the rich text editor
   */
  initializeEditor() {
    if (this.trumbowygInitialized) return;
    
    try {
      // Initialize Trumbowyg if it exists
      if ($.trumbowyg) {
        $('#template-content').trumbowyg({
          btns: [
            ['formatting'],
            ['strong', 'em', 'del'],
            ['link'],
            ['unorderedList', 'orderedList'],
            ['justifyLeft', 'justifyCenter', 'justifyRight'],
            ['horizontalRule'],
            ['fullscreen']
          ],
          removeformatPasted: true,
          autogrow: true
        });
        
        this.trumbowygInitialized = true;
      }
    } catch (e) {
    }
  }
  
  /**
   * Populate the token selector with available tokens
   */
  populateTokenSelector() {
    const tokenSelector = $('#token-selector');
    tokenSelector.empty();
    
    AVAILABLE_TOKENS.forEach(token => {
      const tokenButton = $('<button>', {
        type: 'button',
        class: 'token-button',
        text: token.name,
        'data-token': token.token,
        click: (e) => {
          e.preventDefault();
          this.insertTokenAtCursor(token.token);
        }
      });
      
      tokenSelector.append(tokenButton);
    });
  }
  
  /**
   * Insert a token at the cursor position in the editor
   */
  insertTokenAtCursor(token) {
    // If using Trumbowyg
    if (this.trumbowygInitialized) {
      $('#template-content').trumbowyg('execCmd', {
        cmd: 'insertHTML',
        param: token,
        forceCss: false
      });
    } else {
      // Fallback for regular textarea
      const textarea = document.getElementById('template-content');
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const text = textarea.value;
      
      textarea.value = text.substring(0, start) + token + text.substring(end);
      
      // Set cursor position after the inserted token
      setTimeout(() => {
        textarea.focus();
        textarea.selectionStart = start + token.length;
        textarea.selectionEnd = start + token.length;
      }, 0);
    }
  }
  
  /**
   * Bind all event handlers
   */
  bindEvents() {
    // Tab switching
    $('.templates-tab').on('click', (e) => {
      const tab = $(e.currentTarget).data('tab');
      this.switchTab(tab);
    });
    
    // Add new template
    $('#add-new-template').on('click', () => {
      this.resetForm();
      this.switchTab('edit-view');
    });
    
    // Save template
    $('#save-template').on('click', () => {
      this.saveTemplate();
    });
    
    // Cancel editing
    $('#cancel-template').on('click', () => {
      this.switchTab('list-view');
    });
    
    // Modal close button
    $('#templates-modal-close').on('click', () => {
      this.closeModal();
    });
    
    // Close modal on click outside
    $('#templates-modal').on('click', (e) => {
      if (e.target.id === 'templates-modal') {
        this.closeModal();
      }
    });

    // Search/filter templates
    $('#templates-search').on('input', (e) => {
      const query = e.target.value.toLowerCase().trim();
      $('#templates-list .template-item').each(function() {
        const title = $(this).find('.template-item-title').text().toLowerCase();
        const content = $(this).find('.template-item-content').text().toLowerCase();
        if (!query || title.includes(query) || content.includes(query)) {
          $(this).show();
        } else {
          $(this).hide();
        }
      });
    });

    // AI Assistance collapsible section
    $('#ai-assistance-header').on('click', () => {
      this.toggleAiAssistanceSection();
    });
    
    // Suggest with AI button
    $('#suggest-with-ai').on('click', () => 
    {
      if($("#currency_conversion_toggle").hasClass('limited_options'))
      {
          createMenu('upgrade','This option is available only on the premium and gold plan');
          return false;
      }
      
      this.suggestWithAI();
    });
  }
  
  /**
   * Toggle AI Assistance section visibility
   */
  toggleAiAssistanceSection() {
    const content = $('#ai-assistance-content');
    const icon = $('#ai-assistance-header .toggle-icon');
    
    if (content.is(':visible')) {
      content.slideUp();
      icon.text('▼');
    } else {
      content.slideDown();
      icon.text('▲');
    }
  }
  
  /**
   * Generate template content using AI
   */
  async suggestWithAI() {
    // Check if OpenAI API key is available
    const hasApiKey = await this.checkOpenAIKey();
    if (!hasApiKey) {
      // Instead of showing another modal, create an inline API key form
      // within the template modal
      const suggestButton = $('#suggest-with-ai');
      const buttonContainer = suggestButton.parent();
      
      // Check if the API key form already exists
      if ($('#inline-api-key-form').length === 0) {
        // Create the form
        const apiKeyForm = $('<div>', {
          id: 'inline-api-key-form',
          class: 'form-group',
          style: 'margin-top: 15px; padding: 15px; border: 1px solid #e9ecef; border-radius: 6px; background-color: #f8f9fa;'
        });
        
        const formTitle = $('<h4>', {
          text: '🔑 Enter Your OpenAI API Key',
          style: 'margin-top: 0; margin-bottom: 10px; font-size: 16px; font-weight: 600;'
        });
        
        const inputGroup = $('<div>', {
          class: 'input-group',
          style: 'display: flex; margin-bottom: 10px;'
        });
        
        const apiKeyInput = $('<input>', {
          type: 'password',
          id: 'inline-api-key-input',
          class: 'form-control',
          placeholder: 'sk-...',
          style: 'flex: 1; padding: 8px; border: 1px solid #ced4da; border-radius: 4px; margin-right: 10px;'
        });
        
        const saveButton = $('<button>', {
          type: 'button',
          class: 'btn btn-primary',
          text: 'Save & Generate',
          id: 'save-inline-api-key',
          style: 'background-color: #6f42c1; color: white; padding: 8px 15px; border-radius: 4px; border: none;'
        });
        
        const helpText = $('<p>', {
          html: 'Need an API key? <a href="https://help.importify.com/article/585/how-to-create-an-openai-api-key-for-importify-ai-features" target="_blank" class="external-link">Click here to learn how to generate yours in minutes.</a>',
          style: 'margin-top: 10px; font-size: 12px; color: #6c757d;'
        });
        
        // Assemble the form
        inputGroup.append(apiKeyInput, saveButton);
        apiKeyForm.append(formTitle, inputGroup, helpText);
        
        // Insert after the button
        buttonContainer.after(apiKeyForm);
        
        // Add click handler for the save button
        $('#save-inline-api-key').on('click', async () => {
          const apiKeyToTest = $('#inline-api-key-input').val().trim();
          
          if (!apiKeyToTest) {
            alert('Please enter an API key.');
            return;
          }
          
          // Disable button while testing
          const saveBtn = $('#save-inline-api-key');
          saveBtn.prop('disabled', true).text('Validating...');
          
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
                  alert('API Key validated, but failed to save: ' + chrome.runtime.lastError.message);
                } else {
                  // Success - remove the form and try to generate content
                  $('#inline-api-key-form').fadeOut(300, function() {
                    $(this).remove();
                    // Try to generate content again now that we have a key
                    window.templatesManager.suggestWithAI();
                  });
                }
              });
            } else {
              // Key is invalid
              alert('API Key validation failed: ' + (response && response.error ? response.error : 'Please check the key and try again.'));
              saveBtn.prop('disabled', false).text('Save & Generate');
            }
          } catch (error) {
            alert('An error occurred while validating the API key: ' + error.message);
            saveBtn.prop('disabled', false).text('Save & Generate');
          }
        });
      } else {
        // Form already exists, focus on the input
        $('#inline-api-key-input').focus();
      }
      
      return;
    }
    
    // Get selected options
    const language = $('#template-ai-language').val();
    const style = $('#template-ai-style').val();
    const audience = $('#template-ai-audience').val();
    const brandVoice = $('#template-ai-brand-voice').val();
    const includeEmojis = $('#template-ai-include-emojis').prop('checked');
    
    // Get audience display text for better prompting
    const audienceText = $('#template-ai-audience option:selected').text().replace(/^🛍|^💸|^💎|^🧒|^🐾|^🏋️‍♀️|^💄|^👗|^📱|^✈️|^🌿|^🎮|^🛠|^📚/, '').trim();
    
    // Show loading indicator
    const suggestButton = $('#suggest-with-ai');
    const originalText = suggestButton.text();
    suggestButton.text('Generating...').prop('disabled', true);
    
    try {
      // Updated prompt for OpenAI using new format
      const prompt = `Write a short and well-structured product description template using the following placeholders:
{{title}}, {{price}}, {{compare at price}}, {{default description}}, {{type}}, {{weight}}, {{tags}}.
Avoid using vendor names.

Write it in a ${style} tone, using a ${brandVoice} brand voice, for ${audienceText}, and in ${this.getLanguageName(language)}.
${includeEmojis ? 'Include relevant emojis with specific placement rules: add emojis at the start of each benefit line or paragraph, place emoji at the end of the call-to-action sentence only. Never place emojis mid-sentence. Match emojis to the selected audience and avoid repeating the same emoji.' : 'Do not include any emojis in the output.'}

Return the result as HTML with proper paragraphs (<p>), bullet points (<ul><li>), and no inline CSS styles.
If the output language is Hebrew or Arabic, wrap the entire content with <div dir="rtl">...</div>.
Keep it clean, readable, and short — the placeholders will be replaced later with real data.`;
      
      // Send request to OpenAI via background script
      chrome.runtime.sendMessage(
        {
          action: 'generateAIContent',
          prompt: prompt,
          maxTokens: 1000
        },
        (response) => {
          if (response && response.success && response.content) {
            // Convert tokens format from {{token}} to |token| if needed
            let content = response.content;
            content = content.replace(/\{\{title\}\}/g, '|title|');
            content = content.replace(/\{\{price\}\}/g, '|price|');
            content = content.replace(/\{\{compare at price\}\}/g, '|compare_at_price|');
            content = content.replace(/\{\{default description\}\}/g, '|description|');
            content = content.replace(/\{\{type\}\}/g, '|type|');
            content = content.replace(/\{\{weight\}\}/g, '|weight|');
            content = content.replace(/\{\{tags\}\}/g, '|tag|');
            content = content.replace(/\{\{vendor\}\}/g, '|vendor|');
            
            // Insert the generated content into the editor
            if (this.trumbowygInitialized) {
              $('#template-content').trumbowyg('html', content);
            } else {
              $('#template-content').val(content);
            }
          } else {
            alert('Failed to generate template content. Please try again.');
          }
          
          // Restore button state
          suggestButton.text(originalText).prop('disabled', false);
        }
      );
    } catch (error) {
      alert('An error occurred while generating the template. Please try again.');
      suggestButton.text(originalText).prop('disabled', false);
    }
  }
  
  /**
   * Convert language code to language name
   */
  getLanguageName(langCode) {
    const languages = {
      'en': 'English',
      'es': 'Spanish',
      'fr': 'French',
      'de': 'German',
      'it': 'Italian',
      'pt': 'Portuguese',
      'ru': 'Russian',
      'ja': 'Japanese',
      'zh-CN': 'Chinese',
      'ar': 'Arabic',
      'hi': 'Hindi',
      'he': 'Hebrew',
      'th': 'Thai'
    };
    
    return languages[langCode] || langCode;
  }
  
  /**
   * Check if OpenAI API key is available
   */
  async checkOpenAIKey() {
    return new Promise((resolve) => {
      chrome.storage.local.get('openaiApiKey', (data) => {
        resolve(!!data.openaiApiKey);
      });
    });
  }

  
  /**
   * Switch between tabs
   */
  switchTab(tab) {
    $('.templates-tab').removeClass('active');
    $(`.templates-tab[data-tab="${tab}"]`).addClass('active');
    
    $('.templates-tab-content').removeClass('active');
    $(`#${tab}`).addClass('active');
    
    // Update the title based on the active tab and context
    if (tab === 'edit-view') {
      if (this.currentTemplateId) {
        $('#modal-title').text('Edit Template');
      } else {
        $('#modal-title').text('Create New Template');
      }
    } else {
      $('#modal-title').text('Template Management');
    }
  }
  
  /**
   * Load templates from the server
   */
  loadTemplates() {
    chrome.runtime.sendMessage({
      command: "DescriptionsTitle"
    }, (result) => {
      try {
        const data = JSON.parse(result);
        
        // Convert the object to an array for easier handling
        this.templates = Object.keys(data).map(key => ({
          id: key,
          title: data[key].title,
          description: data[key].description
        }));
        
        // Render the templates list
        this.renderTemplatesList();
      } catch (e) {
        this.templates = [];
        this.renderTemplatesList();
      }
    });
  }
  
  /**
   * Render the templates list
   */
  renderTemplatesList() {
    const templatesList = $('#templates-list');
    templatesList.empty();
    
    if (this.templates.length === 0) {
      templatesList.append('<div class="empty-state">No templates found. Create your first template.</div>');
      return;
    }
    
    this.templates.forEach(template => {
      const templateItem = $('<div>', {
        class: 'template-item',
        'data-id': template.id
      });
      
      const templateHeader = $('<div>', {
        class: 'template-item-header'
      });
      
      const templateTitle = $('<div>', {
        class: 'template-item-title',
        text: template.title
      });
      
      const templateActions = $('<div>', {
        class: 'template-item-actions'
      });
      
      const editButton = $('<button>', {
        type: 'button',
        class: 'btn-edit btn-icon',
        html: '<span>✏️</span> Edit',
        click: () => this.editTemplate(template.id)
      });
      
      const deleteButton = $('<button>', {
        type: 'button',
        class: 'btn-delete btn-icon',
        html: '<span>🗑️</span> Delete',
        click: () => this.deleteTemplate(template.id)
      });
      
      templateActions.append(editButton, deleteButton);
      templateHeader.append(templateTitle, templateActions);
      
      const templateContent = $('<div>', {
        class: 'template-item-content',
        text: this.stripHtmlTags(template.description)
      });
      
      templateItem.append(templateHeader, templateContent);
      templatesList.append(templateItem);
    });
  }
  
  /**
   * Strip HTML tags from a string
   */
  stripHtmlTags(html) {
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
  }
  
  /**
   * Edit a template
   */
  editTemplate(id) {
    const template = this.templates.find(t => t.id === id);
    
    if (!template) return;
    
    this.currentTemplateId = id;
    
    // Populate the form
    $('#template-title').val(template.title);
    $('#template-id').val(template.id);
    
    // Update the editor content
    if (this.trumbowygInitialized) {
      $('#template-content').trumbowyg('html', template.description);
    } else {
      $('#template-content').val(template.description);
    }
    
    // Switch to edit view
    this.switchTab('edit-view');
  }
  
  /**
   * Delete a template
   */
  deleteTemplate(id) {
    if (!confirm('Are you sure you want to delete this template?')) return;
    
    // Send delete request to the server
    chrome.runtime.sendMessage({
      command: "DeleteCustomDescription",
      id: id
    }, (result) => {
      // Remove from local array
      this.templates = this.templates.filter(t => t.id !== id);
      
      // Update the UI
      this.renderTemplatesList();
      this.refreshTemplatesDropdown();
    });
  }
  
  /**
   * Save a template
   */
  saveTemplate() {
    const title = $('#template-title').val().trim();
    let content;
    
    // Get content based on editor type
    if (this.trumbowygInitialized) {
      content = $('#template-content').trumbowyg('html');
      
      // Clean up potentially malformed HTML from Trumbowyg
      if (content.includes('<!DOCTYPE') || content.includes('<html')) {
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = content;
        
        // Try to extract just the body content
        const bodyContent = tempDiv.querySelector('body');
        if (bodyContent) {
          content = bodyContent.innerHTML;
        } else {
          // If we can't find the body, just use inner content of our temp div
          content = tempDiv.innerHTML;
        }
      }
    } else {
      content = $('#template-content').val();
    }
    
    // Validate
    if (!title) {
      alert('Please enter a template title');
      return;
    }
    
    // Simplify content
    content = this.simplifyContent(content);
    
    const id = this.currentTemplateId;
    const isNew = !id;
    
    // Prepare data for sending
    const templateData = {
      id: id,
      title: title,
      description: content
    };
    
    // Show loading indicator
    const saveBtn = $('#save-template');
    saveBtn.prop('disabled', true)
           .text('Saving...');
    
    // Create a status message element if it doesn't exist
    if (!$('#template-status').length) {
      $('<div id="template-status"></div>')
        .css({
          position: 'fixed',
          top: '20px',
          right: '20px',
          padding: '10px',
          background: '#f8f9fa',
          border: '1px solid #dee2e6',
          borderRadius: '4px',
          zIndex: 2147483647,
          display: 'none'
        })
        .appendTo('body');
    }
    
    const showStatus = (message, isError = false) => {
      $('#template-status')
        .text(message)
        .css('background', isError ? '#f8d7da' : '#d4edda')
        .css('color', isError ? '#721c24' : '#155724')
        .css('border-color', isError ? '#f5c6cb' : '#c3e6cb')
        .fadeIn();
      
      setTimeout(() => {
        $('#template-status').fadeOut();
      }, 3000);
    };
    
    // Send to server
    chrome.runtime.sendMessage({
      command: isNew ? "AddCustomDescription" : "UpdateCustomDescription",
      data: templateData
    }, (result) => {
      // Reset button state
      saveBtn.prop('disabled', false)
             .text('Save Template');
      
      try {
        // Parse the response
        let response;
        
        if (typeof result === 'string') {
          try {
            response = JSON.parse(result);
          } catch (parseError) {
            // If we can't parse the response, create a fallback response object
            response = {
              success: true,
              id: id || Date.now().toString(),
              message: 'Template processed (local only)'
            };
          }
        } else {
          response = result;
        }
        
        // Assume success even if the API endpoint fails
        // This allows the extension to continue functioning with local data
        
        // For new templates, either use server-provided ID or generate one
        const templateId = isNew ? (response.id || Date.now().toString()) : id;
        
        if (isNew) {
          // Add new template to the array
          this.templates.push({
            id: templateId,
            title: title,
            description: content
          });
          
          showStatus('Template saved!');
        } else {
          // Update existing template
          const index = this.templates.findIndex(t => t.id === id);
          if (index !== -1) {
            this.templates[index] = {
              id: id,
              title: title,
              description: content
            };
          }
          
          showStatus('Template updated!');
        }
        
        // Reset and update UI
        this.resetForm();
        this.renderTemplatesList();
        this.switchTab('list-view');
        
        // Refresh the dropdown in the main UI
        this.refreshTemplatesDropdown();
      } catch (e) {
        // Still update the local data even if there was an error
        if (isNew) {
          // Add new template with generated ID
          this.templates.push({
            id: Date.now().toString(),
            title: title,
            description: content
          });
        } else {
          // Update existing template
          const index = this.templates.findIndex(t => t.id === id);
          if (index !== -1) {
            this.templates[index] = {
              id: id,
              title: title,
              description: content
            };
          }
        }
        
        showStatus('Template saved locally (sync error)', true);
        
        // Update UI
        this.resetForm();
        this.renderTemplatesList();
        this.switchTab('list-view');
        this.refreshTemplatesDropdown();
      }
    });
  }
  
  /**
   * Simplify HTML content to make it more compatible with the server
   * @param {string} html - The HTML content to simplify
   * @return {string} - Simplified HTML
   */
  simplifyContent(html) {
    if (!html) return '';
    
    try {
      // Create a safe copy to work with
      let simplified = String(html);
      
      // First, check if it's already "pre-sanitized" and just contains simple HTML
      // If it's a very simple HTML structure with common tags, we'll leave it mostly as is
      const simpleHtmlCheck = /^(?:<(?:p|div|span|strong|em|u|b|i|br|hr|h[1-6]|ul|ol|li|a)[^>]*>)*.+(?:<\/(?:p|div|span|strong|em|u|b|i|br|hr|h[1-6]|ul|ol|li|a)>)*$/i;
      if (simpleHtmlCheck.test(simplified)) {
        // Just remove potentially problematic attributes from simple HTML
        simplified = simplified.replace(/\s+data-[^=]+="[^"]*"/gi, ''); // data-* attributes
        simplified = simplified.replace(/\s+on[a-z]+="[^"]*"/gi, '');   // on* event handlers
        simplified = simplified.replace(/\s+class="[^"]*"/gi, '');      // classes
        simplified = simplified.replace(/\s+style="[^"]*"/gi, '');      // inline styles
        return simplified.trim();
      }
      
      // Otherwise, do more aggressive sanitization for complex HTML
      
      // Remove any DOCTYPE declarations and XML declarations
      simplified = simplified.replace(/<!DOCTYPE[^>]*>/gi, '');
      simplified = simplified.replace(/<\?xml[^>]*\?>/gi, '');
      
      // Remove html, head, meta, title, and body tags
      simplified = simplified.replace(/<\/?html[^>]*>/gi, '');
      simplified = simplified.replace(/<\/?head[^>]*>/gi, '');
      simplified = simplified.replace(/<\/?meta[^>]*>/gi, '');
      simplified = simplified.replace(/<\/?title[^>]*>.*?<\/title>/gi, '');
      simplified = simplified.replace(/<\/?body[^>]*>/gi, '');
      
      // Remove script and style tags entirely with their content
      simplified = simplified.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
      simplified = simplified.replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '');
      
      // Remove potentially problematic attributes
      simplified = simplified.replace(/\s+data-[^=]+="[^"]*"/gi, ''); // data-* attributes
      simplified = simplified.replace(/\s+on[a-z]+="[^"]*"/gi, '');   // on* event handlers
      simplified = simplified.replace(/\s+class="[^"]*"/gi, '');      // classes
      simplified = simplified.replace(/\s+style="[^"]*"/gi, '');      // inline styles
      simplified = simplified.replace(/\s+id="[^"]*"/gi, '');         // ids
      
      // Handle the case where we still have a complete HTML document structure
      if (simplified.includes('<head') || simplified.includes('<body')) {
        // Create a DOM parser to extract just the content
        const parser = new DOMParser();
        const doc = parser.parseFromString(simplified, 'text/html');
        const bodyContent = doc.body.innerHTML;
        
        if (bodyContent) {
          simplified = bodyContent;
        }
      }
      
      // Trim whitespace
      simplified = simplified.trim();
      
      return simplified;
    } catch (e) {
      // Return a simplified version directly if we encounter an error
      return html.replace(/<(!DOCTYPE|html|head|body|meta|script|style)[^>]*>/gi, '')
                .replace(/<\/(html|head|body|meta|script|style)>/gi, '')
                .trim();
    }
  }
  
  /**
   * Reset the template form
   */
  resetForm() {
    this.currentTemplateId = null;
    $('#template-title').val('');
    $('#template-id').val('');
    
    if (this.trumbowygInitialized) {
      $('#template-content').trumbowyg('html', '');
    } else {
      $('#template-content').val('');
    }
  }
  
  /**
   * Refresh the templates dropdown in the main UI
   */
  refreshTemplatesDropdown() {
    // This will trigger the appendCustomDescription function to re-fetch templates
    appendCustomDescription();
  }
  
  /**
   * Open the templates modal
   */
  openModal(reload_templates = true) {
    $('#templates-modal').css('display', 'block');
    if(reload_templates)
    {
      this.loadTemplates(); // Reload templates each time
    }
  }
  
  /**
   * Close the templates modal
   */
  closeModal() {
    $('#templates-modal').css('display', 'none');
    this.resetForm();
    this.switchTab('list-view');
  }
}

// Create a global instance of the manager
window.templatesManager = new TemplatesManager();

// Initialize when the document is ready
// $(document).ready(() => {
//   // Replace the iframe-based dialog with our new modal
//   $('body').on('click', '#shadow .show-custom-description', function(e) {
//     e.preventDefault();
//     e.stopPropagation();
    
//     // Initialize and open the templates manager
//     window.templatesManager.init();
//     window.templatesManager.openModal();
    
//     // Return false to prevent any other handlers from executing
//     return false;
//   });
// }); 