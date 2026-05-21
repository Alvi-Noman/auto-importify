// libs/js/translation-handlers.js

// Function to decode HTML entities that might be in the title or other text
function decodeHtmlEntities(text) {
  if (!text || typeof text !== 'string') return text;
  
  // Create a DOM element in memory using DOMParser (more robust than textarea)
  const doc = new DOMParser().parseFromString(`<!doctype html><body>${text}`, 'text/html');
  return doc.body.textContent;
}

// Initialize translation buttons once the GUI is loaded
function initializeTranslationButtons() {
  
  const translateButton = document.getElementById('translate-all');
  if (translateButton && !translateButton.hasAttribute('data-translation-initialized')) {
    
    translateButton.addEventListener('click', async () => {
      // Show loading state
      translateButton.disabled = true;
      translateButton.querySelector('.button-text').style.display = 'none';
      translateButton.querySelector('.loading-spinner').style.display = 'inline-block';
      
      try {
        await translateAllContent();
      } finally {
        // Reset button state
        translateButton.disabled = false;
        translateButton.querySelector('.button-text').style.display = 'inline-block';
        translateButton.querySelector('.loading-spinner').style.display = 'none';
      }
    });
    
    translateButton.setAttribute('data-translation-initialized', 'true');
  }
  
  // Also handle decoding HTML entities in the title on page load
  const titleInput = document.getElementById('nameAll');
  if (titleInput && titleInput.value) {
    const originalValue = titleInput.value;
    const decodedValue = decodeHtmlEntities(originalValue);
    if (originalValue !== decodedValue) {
      titleInput.value = decodedValue;
    }
  }
}

// Function to translate all content at once
async function translateAllContent() {
  
  
  // Check for OpenAI API key first
  const hasKey = await checkOpenAIKey();
  if (!hasKey) {
    
    return; // checkOpenAIKey will handle the redirect
  }

  try {
    const languageSelect = document.getElementById('ai-translate-language-select') || document.getElementById('ai-output-language');
    const targetLang = languageSelect ? languageSelect.value : (localStorage.getItem('importifyAiLanguage') || 'en');
    const phoneticBrandsEl = document.getElementById('ai-phonetic-brands');
    const phoneticBrands = phoneticBrandsEl ? phoneticBrandsEl.checked : (localStorage.getItem('importifyAiPhoneticBrands') === 'true');

    // Translate title, description, and variants in parallel
    await Promise.all([
      translateTitle(targetLang, phoneticBrands),
      translateDescription(targetLang, phoneticBrands),
      translateVariants(targetLang, phoneticBrands)
    ]);

    
    
    // Show success notification
    chrome.runtime.sendMessage({
      action: 'showNotification',
      message: 'All content translated successfully'
    });
  } catch (error) {
    
    // Show error message to user
    chrome.runtime.sendMessage({
      action: 'showNotification',
      message: 'Translation failed. Please check your API key and try again.'
    });
  }
}

// Helper function to translate title
async function translateTitle(targetLang = 'en', phoneticBrands = false) {


  const titleInput = document.getElementById('nameAll');
  const text = titleInput ? titleInput.value.trim() : null;

  if (!text) {

    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    try {
      chrome.runtime.sendMessage(
        {
          action: "translateTextRequest",
          text: text,
          targetLang: targetLang,
          type: 'title',
          phoneticBrands: phoneticBrands,
          targetElementId: 'nameAll'
        },
        (response) => {
          if (chrome.runtime.lastError) {
            reject(chrome.runtime.lastError);
            return;
          }

          if (response && response.error) {
            reject(response.error);
          } else if (response && response.translatedText !== undefined) {
            if (titleInput) {
              titleInput.value = decodeHtmlEntities(response.translatedText);
              // Sync the Description tab title field
              var descTabTitleEl = document.getElementById('descTabTitle');
              if (descTabTitleEl) descTabTitleEl.value = decodeHtmlEntities(response.translatedText);
            }
            resolve();
          } else {
            reject('Unexpected response');
          }
        }
      );
    } catch (error) {
      reject(error);
    }
  });
}

// Pre-process HTML to extract non-translatable elements (images, videos, iframes, etc.)
// Replaces them with lightweight placeholders to reduce token usage when sending to OpenAI
function extractNonTranslatableElements(html) {
  // Return early for empty or non-HTML content
  if (!html || typeof html !== 'string' || !/<[a-z][\s\S]*>/i.test(html)) {
    return { cleanedHtml: html, elementMap: {} };
  }

  const elementMap = {};
  const counter = {
    IMG: 0, VIDEO: 0, IFRAME: 0, STYLE: 0,
    SCRIPT: 0, NOSCRIPT: 0, SVG: 0,
    OBJECT: 0, EMBED: 0, PICTURE: 0, LINK: 0, TABLE: 0
  };

  // Use DOMParser for safe HTML parsing (handles nested tags, self-closing, etc.)
  const parser = new DOMParser();
  const doc = parser.parseFromString(
    '<!DOCTYPE html><html><body>' + html + '</body></html>',
    'text/html'
  );
  const body = doc.body;

  // Process self-contained (non-translatable) elements first
  // Tables are included because they contain sizing/measurement data that doesn't need translation
  // and AI models tend to strip or restructure table HTML
  var selfContainedTags = ['table', 'img', 'video', 'iframe', 'style', 'script',
                           'noscript', 'svg', 'object', 'embed', 'picture'];

  selfContainedTags.forEach(function(tag) {
    var elements = body.querySelectorAll(tag);
    elements.forEach(function(el) {
      var type = tag.toUpperCase();
      var index = counter[type]++;
      var placeholder = '[[IMPORTIFY_' + type + '_' + index + ']]';
      elementMap[placeholder] = el.outerHTML;

      // Replace DOM node with a text node containing the placeholder
      var textNode = doc.createTextNode(placeholder);
      el.parentNode.replaceChild(textNode, el);
    });
  });

  // Process <a> tags specially — preserve href, expose text for translation
  var links = body.querySelectorAll('a');
  links.forEach(function(el) {
    var index = counter.LINK++;
    var openPlaceholder = '[[IMPORTIFY_LINK_' + index + ']]';
    var closePlaceholder = '[[/IMPORTIFY_LINK_' + index + ']]';

    // Store the opening tag with all attributes
    var cloneForTag = el.cloneNode(false); // shallow clone (no children)
    var fullTag = cloneForTag.outerHTML; // e.g. '<a href="..."></a>'
    var openTag = fullTag.replace('</a>', ''); // just the opening tag

    elementMap[openPlaceholder] = {
      type: 'link',
      openTag: openTag,
      closeTag: '</a>'
    };

    // Replace <a> with: openPlaceholder + inner content + closePlaceholder
    var innerContent = el.innerHTML;
    var span = doc.createElement('span');
    span.setAttribute('data-importify-link-wrapper', index);
    span.innerHTML = openPlaceholder + innerContent + closePlaceholder;
    el.parentNode.replaceChild(span, el);
  });

  // Strip non-translatable HTML attributes to reduce token usage
  // (style, class, data-*, id, width, height, etc.)
  var allElements = body.querySelectorAll('*');
  allElements.forEach(function(el) {
    // Skip our link wrapper spans
    if (el.hasAttribute('data-importify-link-wrapper')) return;

    var attrsToRemove = [];
    for (var i = 0; i < el.attributes.length; i++) {
      var attrName = el.attributes[i].name;
      // Keep only dir and lang attributes (needed for translation), remove everything else
      if (attrName !== 'dir' && attrName !== 'lang') {
        attrsToRemove.push(attrName);
      }
    }
    attrsToRemove.forEach(function(attr) { el.removeAttribute(attr); });
  });

  // Remove empty container elements that have no text content
  // (leftover wrappers after media removal)
  var emptyTags = ['div', 'span', 'p', 'td', 'tr', 'table', 'tbody', 'thead', 'section', 'figure', 'figcaption'];
  var changed = true;
  // Repeat until no more empty elements are found (handles nested empty containers)
  while (changed) {
    changed = false;
    emptyTags.forEach(function(tag) {
      body.querySelectorAll(tag).forEach(function(el) {
        // Skip link wrappers
        if (el.hasAttribute('data-importify-link-wrapper')) return;
        var content = el.textContent.trim();
        // Also check for placeholders — don't remove elements containing placeholders
        if (!content || (content.indexOf('[[IMPORTIFY_') === -1 && !el.querySelector('*:not(:empty)'))) {
          // Only remove if truly empty (no text, no placeholders, no non-empty children)
          if (!content && el.innerHTML.trim() === '') {
            el.parentNode.removeChild(el);
            changed = true;
          }
        }
      });
    });
  }

  // Serialize back to HTML string
  var cleanedHtml = body.innerHTML;

  // Remove the wrapper spans used for links (unwrap them)
  cleanedHtml = cleanedHtml.replace(
    /<span data-importify-link-wrapper="\d+">([\s\S]*?)<\/span>/g,
    '$1'
  );

  return { cleanedHtml: cleanedHtml, elementMap: elementMap };
}

// Post-process translated HTML to restore non-translatable elements from placeholders
function restoreNonTranslatableElements(translatedHtml, elementMap) {
  if (!translatedHtml || !elementMap || Object.keys(elementMap).length === 0) {
    return translatedHtml;
  }

  var result = translatedHtml;

  // First, restore link placeholders (they have open/close pairs with translatable text inside)
  var linkPattern = /\[\[IMPORTIFY_LINK_(\d+)\]\]([\s\S]*?)\[\[\/IMPORTIFY_LINK_\1\]\]/g;
  result = result.replace(linkPattern, function(match, index, innerContent) {
    var placeholder = '[[IMPORTIFY_LINK_' + index + ']]';
    var linkData = elementMap[placeholder];
    if (linkData && linkData.type === 'link') {
      return linkData.openTag + innerContent + linkData.closeTag;
    }
    return match; // If not found, leave as-is (safety fallback)
  });

  // Then, restore all self-contained element placeholders
  // Collect video elements separately to move them to the top
  var videoHtmlParts = [];

  for (var placeholder in elementMap) {
    if (elementMap.hasOwnProperty(placeholder) && typeof elementMap[placeholder] === 'string') {
      var isVideo = /^\[\[IMPORTIFY_VIDEO_/.test(placeholder) ||
                    (/^\[\[IMPORTIFY_IFRAME_/.test(placeholder) && /youtube|vimeo|dailymotion/i.test(elementMap[placeholder]));

      if (isVideo) {
        // Remove the placeholder from the content and collect the video HTML
        var escapedPh = placeholder.replace(/[[\]]/g, '\\$&');
        result = result.replace(new RegExp(escapedPh, 'g'), '');
        videoHtmlParts.push(elementMap[placeholder]);
      } else {
        // Restore non-video elements in place
        var escapedPlaceholder = placeholder.replace(/[[\]]/g, '\\$&');
        var regex = new RegExp(escapedPlaceholder, 'g');
        result = result.replace(regex, elementMap[placeholder]);
      }
    }
  }

  // Prepend videos at the top of the content
  if (videoHtmlParts.length > 0) {
    result = videoHtmlParts.join('<br>') + '<br><br>' + result;
  }

  return result;
}

// Helper function to translate description
async function translateDescription(targetLang = 'en', phoneticBrands = false) {

  let text = null;

  // Try Trumbowyg first to get HTML with images (authoritative source)
  // Use #shadow #description to avoid conflicts with page elements sharing id="description"
  try {
    if (typeof $ !== 'undefined' && $.fn.trumbowyg && $("#shadow #description").data('trumbowyg')) {
      text = $("#shadow #description").trumbowyg('html').trim();
    }
  } catch (e) { /* fall through */ }

  // Fallback to Trumbowyg contenteditable div
  if (!text) {
    var trumbEditor = document.querySelector('#shadow .trumbowyg-editor');
    if (trumbEditor && trumbEditor.innerHTML && trumbEditor.innerHTML.trim()) {
      text = trumbEditor.innerHTML.trim();
    }
  }

  // Fallback to textarea value
  if (!text) {
    var editor = document.querySelector('#shadow #description');
    text = (editor && editor.value) ? editor.value.trim() : null;
  }

  if (!text) {
    return Promise.resolve();
  }

  // Pre-process: extract non-translatable elements (images, videos, iframes, etc.)
  // and replace with lightweight placeholders to reduce token usage
  var extracted = extractNonTranslatableElements(text);
  var textToSend = extracted.cleanedHtml;
  var elementMap = extracted.elementMap;

  return new Promise((resolve, reject) => {
    try {
      chrome.runtime.sendMessage(
        {
          action: "translateTextRequest",
          text: textToSend,
          targetLang: targetLang,
          type: 'description',
          phoneticBrands: phoneticBrands,
          targetElementId: 'description'
        },
        (response) => {
          if (chrome.runtime.lastError) {
            reject(chrome.runtime.lastError);
            return;
          }

          if (response && response.error) {
            reject(response.error);
          } else if (response && response.translatedText !== undefined) {
            // Post-process: restore non-translatable elements from placeholders
            const translatedHtml = restoreNonTranslatableElements(response.translatedText, elementMap);

            // Attempt to update Rich Text Editors first
            let updated = false;
            try {
                // Try CKEditor
                if (typeof window.CKEDITOR !== 'undefined' && window.CKEDITOR.instances.description) {
                    window.CKEDITOR.instances.description.setData(translatedHtml);
                    updated = true;
                }
                // Try Trumbowyg
                else if (typeof $ !== 'undefined' && $.fn.trumbowyg && $("#shadow #description").data('trumbowyg')) {
                    $("#shadow #description").trumbowyg("html", translatedHtml);
                    updated = true;
                }
                // Add other rich editor checks here if needed (TinyMCE, etc.)
            } catch (e) {
            }

            // If no rich editor updated, update the textarea
            if (!updated) {
                const textarea = document.querySelector('#shadow #description');
                if (textarea) {
                    textarea.value = translatedHtml;
                }
            }
            
            resolve();
          } else {
            reject('Unexpected response');
          }
        }
      );
    } catch (error) {
      reject(error);
    }
  });
}

// Helper function to translate variants
async function translateVariants(targetLang = 'en', phoneticBrands = false) {

  // Find all variant titles (headers)
  const variantTitles = document.querySelectorAll('.variant-title, .option-name, .variant-name');
  
  if (variantTitles.length === 0) {
    return;
  }
  
  try {
    // Process all variant titles
        const titleTranslations = await Promise.allSettled(
          Array.from(variantTitles).map(element => {
            const isInput = element.tagName === 'INPUT';
            const isOption = element.tagName === 'OPTION';
        const isSelect = element.tagName === 'SELECT';
            const originalText = isInput ? element.value.trim() : element.textContent.trim();
            
        if (!originalText || originalText.length <= 1 || originalText === '--' || originalText === '—') {
              return Promise.resolve();
            }
            
            return new Promise((resolveTitle) => {
              chrome.runtime.sendMessage(
                {
                  action: "translateTextRequest",
                  text: originalText,
              targetLang: targetLang,
              type: 'option',
              phoneticBrands: phoneticBrands
                },
                (response) => {
              if (chrome.runtime.lastError) {
                resolveTitle();
                return;
              }
              
              if (!response || response.error) {
                    resolveTitle();
                    return;
                  }
                  
                  if (response.translatedText !== undefined) {
                try {
                    if (isInput) {
                      element.value = response.translatedText;
                      if (element.hasAttribute('data-oldvalue')) {
                        element.setAttribute('data-oldvalue', response.translatedText);
                      }
                  } else if (isSelect) {
                    // Handle select elements specially
                    element.title = response.translatedText;
                    if (element.options[element.selectedIndex]) {
                      element.options[element.selectedIndex].text = response.translatedText;
                      }
  } else {
                      element.textContent = response.translatedText;
                    }
                } catch (e) {
                 
                }
                  }
                  resolveTitle();
                }
              );
            });
          })
        );
        
        
        
    // Find all variant value inputs with expanded selector set
    const allVariantInputs = document.querySelectorAll('.variant-value, .option-value, .variant-input, [data-variant-value]');
    
    if (allVariantInputs.length === 0) {
      
      return;
    }
        
        // Process all the found inputs
        const valueTranslations = await Promise.allSettled(
          Array.from(allVariantInputs).map((input) => {
        const originalText = input.value?.trim() || input.getAttribute('data-variant-value')?.trim() || '';
        
        // Skip empty values, single characters, or numeric-only values
        if (!originalText || originalText === "--" || originalText === "—" || 
            (originalText.length === 1 && /^[A-Za-z]$/.test(originalText)) ||
            /^\d+(\.\d+)?$/.test(originalText)) {
          
              return Promise.resolve();
            }
    
        // Get the option name for context
        const optionName = input.closest('.variant-option, .option-container')
          ?.querySelector('.variant-title, .option-name')?.textContent.trim() || '';
            
            return new Promise((resolveValue) => {
              chrome.runtime.sendMessage(
                {
                  action: "translateTextRequest",
                  text: originalText,
              targetLang: targetLang,
              type: 'variant',
              optionName: optionName,
              phoneticBrands: phoneticBrands
                },
                (response) => {
              if (chrome.runtime.lastError) {
                
                resolveValue();
                return;
              }
              
              if (!response || response.error) {
                
                    resolveValue();
                    return;
                  }
                  
                  if (response.translatedText !== undefined) {
                try {
                    // Update the input value
                    input.value = response.translatedText;
                    
                  // Update all associated data attributes
                  const attributesToUpdate = ['data-oldvalue', 'data-optionkey', 'data-variant-value'];
                  attributesToUpdate.forEach(attr => {
                    if (input.hasAttribute(attr)) {
                      input.setAttribute(attr, response.translatedText);
                    }
                  });
                  
                  // Special handling for platform-specific elements
                    if (input.classList.contains('variant-name') || input.getAttribute('data-optionkey')) {
                    // Trigger change and input events
                    ['change', 'input'].forEach(eventType => {
                      try {
                        const event = new Event(eventType, { bubbles: true });
                        input.dispatchEvent(event);
                      } catch (e) {
                        
                      }
                    });
                  }
                  
                  
                } catch (e) {
                  
                }
                  }
                  resolveValue();
                }
              );
            });
          })
        );
        
    
  } catch (error) {
    
    throw error;
  }
}

async function translateVariantsNew(targetLang = 'en', phoneticBrands = false){
  // Determine which product object to use
  var prod = null;
  var isIoffer = false;
  if (typeof product !== 'undefined' && product.product && product.product.options && product.product.options.length > 0) {
    prod = product.product;
  } else if (typeof iOfferClass !== 'undefined' && iOfferClass.product && iOfferClass.product.product && iOfferClass.product.product.options && iOfferClass.product.product.options.length > 0) {
    prod = iOfferClass.product.product;
    isIoffer = true;
  }
  if (!prod) return;

  // Build the batch payload: { options: [ { name, values: [...unique] }, ... ] }
  var batchData = { options: [] };
  var optionValuesMap = []; // parallel array: [ [unique values for option1], [for option2], [for option3] ]

  for (var i = 0; i < prod.options.length; i++) {
    var uniqueValues = [];
    var optIdx = i + 1;
    if (prod.variants) {
      for (var v = 0; v < prod.variants.length; v++) {
        var val = prod.variants[v]['option' + optIdx];
        if (val && uniqueValues.indexOf(val) === -1) {
          uniqueValues.push(val);
        }
      }
    }
    batchData.options.push({ name: prod.options[i].name, values: uniqueValues });
    optionValuesMap.push(uniqueValues);
  }

  // Send single batch request
  var response = await new Promise(function(resolve) {
    chrome.runtime.sendMessage({
      action: "translateVariantsBatch",
      targetLang: targetLang,
      variantsData: batchData
    }, function(resp) {
      if (chrome.runtime.lastError) { resolve(null); return; }
      resolve(resp);
    });
  });

  if (!response || response.error || !response.translatedData) {
    console.warn('Importify: batch variant translation failed', response && response.error);
    return;
  }

  var translated = response.translatedData;
  if (!translated.options || translated.options.length !== prod.options.length) return;

  // Apply translated option names
  for (var i = 0; i < prod.options.length; i++) {
    prod.options[i].original_name = prod.options[i].name;
    var translatedName = translated.options[i].name || prod.options[i].name;
    if (typeof translatedName === 'string' && translatedName.indexOf('<div') > -1) {
      translatedName = $(translatedName).text().trim();
    }
    prod.options[i].name = translatedName;
    if ($("#shadow #price_switch").is(":checked")) {
      importifyUpdateOptionInputs(i, translatedName);
    }
  }

  // Apply translated option values to variants
  for (var i = 0; i < prod.options.length; i++) {
    var origValues = optionValuesMap[i];
    var transValues = translated.options[i].values || [];
    // Ensure transValues matches origValues length — fill gaps with originals
    for (var j = 0; j < origValues.length; j++) {
      if (j >= transValues.length || !transValues[j] || (typeof transValues[j] === 'string' && transValues[j].trim() === '')) {
        transValues[j] = origValues[j];
      }
    }
    // Trim transValues to origValues length in case AI added extras
    transValues.length = origValues.length;
    var optIdx = '' + (i + 1);
    if (isIoffer) {
      importifyAssignVariantsOptionValuesIo(origValues, transValues, optIdx);
    } else {
      importifyAssignVariantsOptionValues(origValues, transValues, optIdx);
    }
  }
}

// translate product variants
// Deduplicate variant option values: if multiple values are identical, append a number suffix
// e.g. ["Black", "Black", "White"] → ["Black", "Black 2", "White"]
function importifyDeduplicateOptionValues(values) {
  var seen = {};
  for (var i = 0; i < values.length; i++) {
    var val = (values[i] || '').trim();
    if (!val) continue;
    if (seen[val] === undefined) {
      seen[val] = 0;
    } else {
      seen[val]++;
      values[i] = val + ' ' + (seen[val] + 1);
    }
  }
  return values;
}

function importifyAssignVariantsOptionValues(original_option_values, translated_option_values, option_index)
{
  translated_option_values = importifyDeduplicateOptionValues(translated_option_values);
  $.each(product.product.variants,
    function(variant_index, variant_value)
    {
      if(original_option_values.indexOf(variant_value["option"+option_index]) > -1)
      {
        let option_value_index = original_option_values.indexOf(variant_value["option"+option_index]);

        product.product.variants[variant_index]['option'+option_index] = translated_option_values[option_value_index] || variant_value["option"+option_index];
        product.product.variants[variant_index]['original_option'+option_index] = original_option_values[option_value_index];
      }
    }
  );

  if($("#shadow #price_switch").is(":checked"))
  {
    importifyUpdateVariantInputs(original_option_values, translated_option_values, option_index);
  }
}

function importifyAssignVariantsOptionValuesIo(original_option_values, translated_option_values, option_index)
{
  translated_option_values = importifyDeduplicateOptionValues(translated_option_values);
  $.each(iOfferClass.product.product.variants,
    function(variant_index, variant_value)
    {
      if(original_option_values.indexOf(variant_value["option"+option_index]) > -1)
      {
        let option_value_index = original_option_values.indexOf(variant_value["option"+option_index]);

        iOfferClass.product.product.variants[variant_index]['option'+option_index] = translated_option_values[option_value_index] || variant_value["option"+option_index];
        iOfferClass.product.product.variants[variant_index]['original_option'+option_index] = original_option_values[option_value_index];
      }
    }
  );

  if($("#shadow #price_switch").is(":checked"))
  {
    importifyUpdateVariantInputs(original_option_values, translated_option_values, option_index);
  }
}

function importifyUpdateVariantInputs(original_option_values, translated_option_values, option_index)
{
  $("#var_price table tbody tr.variant_price").each(
    function()
    {
      if($(this).find("input[data-optionkey='"+option_index+"']").length > 0)
      {
        let current_option_val = $(this).find("input[data-optionkey='"+option_index+"']").val();
        let new_option_index = original_option_values.indexOf(current_option_val);

        $(this).find("input[data-optionkey='"+option_index+"']").attr("original-value", current_option_val);
        $(this).find("input[data-optionkey='"+option_index+"']").val(translated_option_values[new_option_index]);
      }
    }
  );
}


function importifyUpdateOptionInputs(option_index, new_value)
{
  let tmp_option_index = option_index+1;
  if($("#var_price thead input.variant-name[data-optionkey='"+tmp_option_index+"']").length > 0)
  {
    let old_value = $("#var_price thead input.variant-name[data-optionkey='"+tmp_option_index+"']").val();
    $("#var_price thead input.variant-name[data-optionkey='"+tmp_option_index+"']").attr("original-value", old_value);
    $("#var_price thead input.variant-name[data-optionkey='"+tmp_option_index+"']").val(new_value);
  }
}

// --- Streaming translation functions ---

/**
 * Stream-translate the product title via port-based streaming.
 * @param {string} targetLang - Target language code (e.g. 'es', 'he')
 * @param {function} onChunk - Callback(chunk, fullText) called on each streamed chunk
 * @returns {Promise<string>} Resolves with the full translated title
 */
function streamTranslateTitle(targetLang, phoneticBrands, onChunk) {
    return new Promise(async (resolve, reject) => {
        try {
            const titleInput = document.getElementById('nameAll');
            const text = titleInput ? titleInput.value.trim() : null;
            if (!text) { resolve(''); return; }

            const model = await new Promise(function(res) {
                chrome.storage.local.get('openaiModel', function(data) {
                    res(data.openaiModel || 'gpt-5.2');
                });
            });

            const port = chrome.runtime.connect({ name: 'ai-stream' });
            let fullText = '';

            port.onMessage.addListener(function(msg) {
                if (msg.error) {
                    port.disconnect();
                    reject(new Error(msg.error));
                } else if (msg.aborted) {
                    port.disconnect();
                    resolve(decodeHtmlEntities(fullText));
                } else if (msg.done) {
                    fullText = msg.fullText;
                    port.disconnect();
                    resolve(decodeHtmlEntities(fullText));
                } else if (msg.chunk) {
                    fullText += msg.chunk;
                    if (onChunk) onChunk(msg.chunk, fullText);
                }
            });

            port.postMessage({
                type: 'translate-title',
                text: text,
                options: { targetLang: targetLang, model: model, phoneticBrands: phoneticBrands === true }
            });

            // Store port for abort support
            if (window._aiStreamPorts) window._aiStreamPorts.push(port);
        } catch (e) {
            reject(e);
        }
    });
}

/**
 * Stream-translate the product description via port-based streaming.
 * Pre-processes media (extractNonTranslatableElements) before sending,
 * post-processes (restoreNonTranslatableElements) after stream completes.
 * @param {string} targetLang - Target language code
 * @param {function} onChunk - Callback(chunk, fullText) called on each streamed chunk
 * @returns {Promise<string>} Resolves with the full translated + restored HTML
 */
function streamTranslateDescription(targetLang, phoneticBrands, onChunk) {
    return new Promise(async (resolve, reject) => {
        try {
            // Get description HTML (same logic as translateDescription)
            var text = null;
            try {
                if (typeof $ !== 'undefined' && $.fn.trumbowyg && $("#shadow #description").data('trumbowyg')) {
                    text = $("#shadow #description").trumbowyg('html').trim();
                }
            } catch (e) { /* fall through */ }

            // Fallback to Trumbowyg contenteditable div
            if (!text) {
                var trumbEditor = document.querySelector('#shadow .trumbowyg-editor');
                if (trumbEditor && trumbEditor.innerHTML && trumbEditor.innerHTML.trim()) {
                    text = trumbEditor.innerHTML.trim();
                }
            }

            if (!text) {
                var editor = document.querySelector('#shadow #description');
                text = (editor && editor.value) ? editor.value.trim() : null;
            }

            if (!text) { resolve(''); return; }

            // Pre-process: extract non-translatable elements (images, videos, iframes)
            var extracted = extractNonTranslatableElements(text);
            var textToSend = extracted.cleanedHtml;
            var elementMap = extracted.elementMap;

            var model = await new Promise(function(res) {
                chrome.storage.local.get('openaiModel', function(data) {
                    res(data.openaiModel || 'gpt-5.2');
                });
            });

            var port = chrome.runtime.connect({ name: 'ai-stream' });
            var fullText = '';

            port.onMessage.addListener(function(msg) {
                if (msg.error) {
                    port.disconnect();
                    reject(new Error(msg.error));
                } else if (msg.aborted) {
                    port.disconnect();
                    // Post-process: restore media from placeholders
                    var restoredHtml = restoreNonTranslatableElements(fullText, elementMap);
                    resolve(restoredHtml);
                } else if (msg.done) {
                    fullText = msg.fullText;
                    port.disconnect();
                    // Strip markdown code blocks if present
                    if (fullText.startsWith("```html") || fullText.startsWith("```")) {
                        fullText = fullText.replace(/^```(?:html)?/, "").replace(/```$/, "").trim();
                    }
                    // Post-process: restore media from placeholders
                    var restoredHtml = restoreNonTranslatableElements(fullText, elementMap);
                    resolve(restoredHtml);
                } else if (msg.chunk) {
                    fullText += msg.chunk;
                    if (onChunk) onChunk(msg.chunk, fullText);
                }
            });

            port.postMessage({
                type: 'translate-description',
                text: textToSend,
                options: { targetLang: targetLang, model: model, phoneticBrands: phoneticBrands === true }
            });

            // Store port for abort support
            if (window._aiStreamPorts) window._aiStreamPorts.push(port);
        } catch (e) {
            reject(e);
        }
    });
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  
  document.addEventListener('DOMContentLoaded', initializeTranslationButtons);
} else {
  
  initializeTranslationButtons();
}

// Fallback initialization using mutation observer

const observer = new MutationObserver(function(mutations) {
  const translateButton = document.getElementById('translate-all');
  
  // If button exists but isn't initialized, run initialization
  if (translateButton && !translateButton.hasAttribute('data-translation-initialized')) {
    
      initializeTranslationButtons();
  }
  
  // Check for title field with HTML entities
  const titleInput = document.getElementById('nameAll');
  if (titleInput && titleInput.value && titleInput.value.includes('&#')) {
    
    const decodedValue = decodeHtmlEntities(titleInput.value);
    if (titleInput.value !== decodedValue) {
      titleInput.value = decodedValue;
      
    }
  }
});

// Begin observing once the document is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
    
    initializeTranslationButtons();
  });
} else {
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
  
      initializeTranslationButtons();
}