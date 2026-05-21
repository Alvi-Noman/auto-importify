/**
 * WizardSteps — Step-specific logic for the Perfect Product Wizard.
 *
 * Each step has:
 *   init()   — populate UI when step is shown
 *   bind()   — attach event listeners (called once)
 *
 * All AI calls go through chrome.runtime.sendMessage to background.js,
 * reusing existing handlers (improveTextRequest, generateTags, etc.).
 */
window.WizardSteps = {

    // Dispatcher — called by WizardController.goToStep()
    initStep: function(step) {
        switch(step) {
            case 1: this.title.init(); break;
            case 2: this.description.init(); break;
            case 3: this.images.init(); break;
            case 4: this.pricing.init(); break;
            case 5: this.seo.init(); break;
            case 6: this.readiness.init(); break;
        }
    },

    // Bind all step events (called once on wizard launch)
    bindAll: function() {
        this.title.bind();
        this.description.bind();
        this.images.bind();
        this.pricing.bind();
        this.seo.bind();
        this.readiness.bind();
    },

    // ============================================================
    // STEP 1: TITLE
    // ============================================================
    title: {
        init: function() {
            var state = ImportifyWizard.state;
            $('#wizard-original-title').text(state.originalTitle);

            // Brand name is set from setup screen (state._brandName)

            // Detect issues
            this._detectIssues(state.originalTitle);

            // Show any existing suggestions
            if (state.titleSuggestions.length) {
                this._renderSuggestions(state.titleSuggestions);
            }

            // Pre-fill custom input if user already edited
            if (state.titleSource === 'custom') {
                $('#wizard-custom-title').val(state.wizardTitle);
            }
        },

        bind: function() {
            var self = this;

            // Click suggestion card
            $(document).on('click', '.wizard-suggestion-card', function() {
                $('.wizard-suggestion-card').removeClass('selected');
                $(this).addClass('selected');
                var idx = $(this).data('index');
                // Use the resolved title (with brand name substituted) not the raw AI output
                var resolved = $(this).attr('data-resolved');
                ImportifyWizard.state.wizardTitle = resolved || ImportifyWizard.state.titleSuggestions[idx];
                ImportifyWizard.state.titleSource = 'ai-' + (idx + 1);
                $('#wizard-custom-title').val('');
                // Collapse manual input when selecting a suggestion
                $('#wizard-custom-title-section').slideUp(150);
            });

            // Toggle "Edit manually" section
            $(document).on('click', '#wizard-edit-manually-link', function(e) {
                e.preventDefault();
                var section = $('#wizard-custom-title-section');
                if (section.is(':visible')) {
                    section.slideUp(150);
                } else {
                    section.slideDown(150);
                    $('#wizard-custom-title').focus();
                }
            });

            // Custom title input with char counter
            $(document).on('input', '#wizard-custom-title', function() {
                var val = $(this).val().trim();
                var len = val.length;
                // Update char counter
                var charClass = len <= 65 ? 'wizard-char-good' : (len <= 70 ? 'wizard-char-warn' : 'wizard-char-bad');
                $('#wizard-custom-char-count').html('<span class="' + charClass + '">' + len + '/70 characters</span>').show();
                if (val) {
                    $('.wizard-suggestion-card').removeClass('selected');
                    ImportifyWizard.state.wizardTitle = val;
                    ImportifyWizard.state.titleSource = 'custom';
                }
            });

            // Regenerate
            $(document).on('click', '#wizard-title-regenerate', function() {
                self.generateSuggestions();
            });
        },

        generateSuggestions: function() {
            var state = ImportifyWizard.state;
            $('#wizard-title-loading').show();
            $('#wizard-title-suggestions').empty();

            // Get AI settings from unified shared component
            var d = ImportifyWizard._setupData || {};
            var style = (window.ImportifyAISettings && ImportifyAISettings.VOICE_TO_STYLE[d.brandVoice]) || 'professional';
            var lang = d.outputLanguage || 'en';

            // Brand name from setup (already in state)
            var brandName = (state._brandName || '').trim();
            // If no brand set, pass empty — AI will skip brand in all suggestions
            if (!brandName) brandName = '';

            chrome.runtime.sendMessage({
                action: 'improveTextRequest',
                type: 'title',
                text: state.originalTitle,
                titleText: state.originalTitle,
                options: {
                    wizardTitleAlternatives: true,
                    wizardBrandName: brandName,
                    wizardNiches: state._storeNiches || [],
                    wizardTargetMarket: state._targetMarket || 'Global',
                    style: style,
                    outputLanguage: lang,
                    includeEmojis: !!(d.includeEmojis),
                    phoneticBrands: !!(d.phoneticBrands)
                }
            }, function(response) {
                if (chrome.runtime.lastError) {
                    console.warn('Importify wizard title:', chrome.runtime.lastError.message);
                }
                $('#wizard-title-loading').hide();
                if (response && response.improvedText) {
                    // Parse alternatives separated by |||
                    var alts = response.improvedText.split('|||');
                    // Clean up — remove numbering, quotes, empty entries
                    var cleaned = [];
                    for (var i = 0; i < alts.length; i++) {
                        var t = alts[i].replace(/^\d+[\.\)\-\:]\s*/, '').replace(/^["']|["']$/g, '').trim();
                        if (t && t.length > 5) cleaned.push(t);
                    }
                    // Fallback: if only one came through, use it 3 times with variations
                    if (cleaned.length === 0 && response.improvedText.trim()) {
                        cleaned.push(response.improvedText.trim());
                    }
                    state.titleSuggestions = cleaned.slice(0, 3);
                    WizardSteps.title._renderSuggestions(state.titleSuggestions);
                } else if (response && response.error) {
                    $('#wizard-title-suggestions').html('<p style="color:#ef4444;font-size:13px;">Error: ' + response.error + '</p>');
                } else if (!response) {
                    $('#wizard-title-suggestions').html('<p style="color:#ef4444;font-size:13px;">AI service unavailable — try again</p>');
                }
            });
        },

        _renderSuggestions: function(suggestions) {
            var html = '';
            var angles = ['Spec-focused', 'Benefit-focused', 'Clean & minimal'];
            // Brand name from setup for {{store_name}} replacement
            var brandName = (ImportifyWizard.state._brandName || '').trim();

            for (var i = 0; i < suggestions.length; i++) {
                // Check if this suggestion contains the {{store_name}} placeholder
                var hasStorePlaceholder = /\{\{store_name\}\}/.test(suggestions[i]);

                // Replace {{store_name}} placeholder with actual brand if available
                var displayTitle = suggestions[i];
                if (brandName) {
                    displayTitle = displayTitle.replace(/\{\{store_name\}\}/g, brandName);
                }
                var resolvedTitle = displayTitle;

                // Show "Brand mention" tag on Title 1 when brand is set (real brand or {{store_name}})
                var showBrandTag = (i === 0) && (hasStorePlaceholder || !!brandName);

                var isSelected = (ImportifyWizard.state.titleSource === 'ai-' + (i + 1));
                var charCount = displayTitle.length;
                var charClass = charCount <= 70 ? 'wizard-badge-green' : 'wizard-badge-red';
                var charLabel = charCount <= 70 ? '✓ Under 70 chars' : 'Over 70 chars';
                var angleLabel = angles[i] || '';

                html += '<div class="wizard-suggestion-card' + (isSelected ? ' selected' : '') + '" data-index="' + i + '" data-resolved="' + this._escapeHtml(resolvedTitle).replace(/"/g, '&quot;') + '">'
                    +   '<div class="wizard-suggestion-radio"><div class="wizard-suggestion-radio-dot"></div></div>'
                    +   '<div class="wizard-suggestion-content">'
                    +     '<div class="wizard-suggestion-text">' + this._escapeHtml(displayTitle) + '</div>'
                    +     '<div class="wizard-suggestion-meta">'
                    +       '<span class="wizard-badge ' + charClass + '">' + charLabel + '</span>'
                    +       (angleLabel ? '<span class="wizard-suggestion-angle">' + angleLabel + '</span>' : '')
                    +       (showBrandTag ? '<span class="wizard-badge wizard-badge-blue">Brand mention</span>' : '')
                    +     '</div>'
                    +   '</div>'
                    + '</div>';
            }
            $('#wizard-title-suggestions').html(html);
        },

        _detectIssues: function(title) {
            var issues = [];

            // ALL CAPS
            if (/^[A-Z\s\d\W]+$/.test(title) && title.length > 10) {
                issues.push({ text: 'ALL CAPS', type: 'red' });
            }

            // Too long
            if (title.length > 70) {
                issues.push({ text: 'TOO LONG (' + title.length + ' chars)', type: 'amber' });
            }

            // Junk/promo text
            var junkPatterns = /\b(free\s*shipping|hot\s*sale|new\s*arrival|limited\s*time|best\s*seller|dropship|wholesale|2024|2025|2026|flash\s*deal|big\s*sale|clearance)\b/i;
            if (junkPatterns.test(title)) {
                issues.push({ text: 'PROMO TEXT', type: 'amber' });
            }

            // Keyword stuffing — multiple brand/device names
            var brandNames = title.match(/\b(iphone|samsung|xiaomi|redmi|huawei|honor|oppo|vivo|realme|oneplus|poco|nokia|motorola|pixel|galaxy|ipad|macbook|airpods)\b/gi);
            if (brandNames && brandNames.length >= 2) {
                issues.push({ text: 'KEYWORD STUFFING', type: 'amber' });
            }

            // Repeated words (e.g. "cable ... cable")
            var words = title.toLowerCase().split(/\s+/);
            var wordCount = {};
            for (var w = 0; w < words.length; w++) {
                var word = words[w].replace(/[^a-z]/g, '');
                if (word.length >= 4) {
                    wordCount[word] = (wordCount[word] || 0) + 1;
                }
            }
            for (var key in wordCount) {
                if (wordCount[key] >= 2) {
                    issues.push({ text: 'REPEATED WORDS', type: 'amber' });
                    break;
                }
            }

            // Too short
            if (title.length > 0 && title.length <= 20) {
                issues.push({ text: 'TOO SHORT', type: 'amber' });
            }

            // Special chars / degree symbols / unusual punctuation
            if (/[°™®©]/.test(title)) {
                issues.push({ text: 'SPECIAL CHARS', type: 'amber' });
            }

            var html = '';
            for (var i = 0; i < issues.length; i++) {
                html += '<span class="wizard-badge wizard-badge-' + issues[i].type + '">' + issues[i].text + '</span>';
            }
            if (issues.length === 0) {
                html = '<span class="wizard-badge wizard-badge-green">LOOKS GOOD</span>';
            }
            $('#wizard-title-issues').html(html);
        },

        _escapeHtml: function(str) {
            var div = document.createElement('div');
            div.textContent = str;
            return div.innerHTML;
        }
    },

    // ============================================================
    // STEP 2: DESCRIPTION
    // ============================================================
    description: {
        _aiGenerated: false,

        init: function() {
            var state = ImportifyWizard.state;
            var $voiceSelect = $('#wizard-desc-voice');
            var d = ImportifyWizard._setupData || {};

            // Remove any previously injected custom option
            $voiceSelect.find('option[data-voice-custom]').remove();

            var voice = state._brandVoice || d.brandVoice || 'friendly';
            if (voice === 'custom') {
                // Custom brand voice — inject as first option with the user's text
                var customText = d.brandVoiceCustom || 'Custom';
                var label = customText.charAt(0).toUpperCase() + customText.slice(1);
                $voiceSelect.prepend('<option value="custom" data-voice-custom="' + customText + '">' + label + '</option>');
                $voiceSelect.val('custom');
            } else {
                $voiceSelect.val(voice);
            }

            // Show AI Improved by default — auto-generate on first visit
            if (state.descriptionSource === 'ai' && state.wizardDescription) {
                this._showAiVersion();
            } else if (!this._aiGenerated) {
                // First visit — select "AI Improved" toggle and start generating
                $('#wizard-desc-toggle-ai').addClass('active');
                $('#wizard-desc-toggle-original').removeClass('active');
                this._generateImproved();
            } else {
                this._showOriginal();
            }
        },

        bind: function() {
            var self = this;

            // Toggle original / AI
            $(document).on('click', '#wizard-desc-toggle-original', function() {
                $(this).addClass('active');
                $('#wizard-desc-toggle-ai').removeClass('active');
                self._showOriginal();
            });

            $(document).on('click', '#wizard-desc-toggle-ai', function() {
                $(this).addClass('active');
                $('#wizard-desc-toggle-original').removeClass('active');
                if (self._aiGenerated) {
                    self._showAiVersion();
                } else {
                    self._generateImproved();
                }
            });

            // Brand Voice change (user can override setup default on this step)
            $(document).on('change', '#wizard-desc-voice', function() {
                ImportifyWizard.state._brandVoice = $(this).val();
            });

            // Regenerate
            $(document).on('click', '#wizard-desc-regenerate', function() {
                self._generateImproved();
            });
        },

        _showOriginal: function() {
            ImportifyWizard.state.descriptionSource = 'original';
            $('#wizard-desc-preview').html(ImportifyWizard.state.originalDescription || '<em style="color:#6b7280;">No description available</em>');
            $('#wizard-desc-word-count').hide();
        },

        _showAiVersion: function() {
            ImportifyWizard.state.descriptionSource = 'ai';
            var desc = ImportifyWizard.state.wizardDescription || '';
            $('#wizard-desc-preview').html(desc || '<em style="color:#6b7280;">Click "AI Improved" to generate</em>');

            // Show word count badge for AI output
            if (desc) {
                var text = desc.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
                var wordCount = text ? text.split(' ').length : 0;
                var isGood = wordCount >= 30 && wordCount <= 150;
                var badgeClass = isGood ? 'wizard-badge-green' : 'wizard-badge-amber';
                var label = wordCount + ' words';
                $('#wizard-desc-word-count')
                    .html('<span class="wizard-badge ' + badgeClass + '">' + label + '</span>')
                    .show();
            } else {
                $('#wizard-desc-word-count').hide();
            }
        },

        _generateImproved: function() {
            var state = ImportifyWizard.state;
            var self = this;
            var d = ImportifyWizard._setupData || {};

            $('#wizard-desc-loading').show();
            $('#wizard-desc-preview').html('');

            // Read current brand voice from dropdown (user may have overridden)
            var voice = state._brandVoice || 'friendly';
            var voiceCustom = '';
            if (voice === 'custom') {
                var $sel = $('#wizard-desc-voice option:selected');
                voiceCustom = $sel.data('voice-custom') || d.brandVoiceCustom || 'friendly';
            }

            // Derive style from brand voice (for background.js prompt)
            var voiceToStyle = (window.ImportifyAISettings && ImportifyAISettings.VOICE_TO_STYLE) || { bold: 'professional', friendly: 'conversational', luxury: 'luxury', minimalist: 'minimalist', playful: 'playful' };
            var style = voiceToStyle[voice] || 'professional';
            var styleCustom = '';
            if (voice === 'custom') {
                style = 'custom';
                styleCustom = voiceCustom;
            }

            // Build options matching what improveTextRequest expects
            var options = {
                wizardDescriptionMode: true,
                wizardTone: voice === 'custom' ? voiceCustom : (voice.charAt(0).toUpperCase() + voice.slice(1)),
                wizardBrandName: state._brandName || '',
                style: style,
                styleCustom: styleCustom,
                outputLanguage: d.outputLanguage || 'en',
                targetAudience: d.audience === 'custom' ? (d.audienceCustom || 'general consumers') : (d.audience || 'general consumers'),
                brandVoice: voice === 'custom' ? voiceCustom : voice,
                includeEmojis: !!(d.includeEmojis),
                phoneticBrands: !!(d.phoneticBrands),
                descriptionLength: 'auto',
                wizardNiches: state._storeNiches || [],
                wizardTargetMarket: state._targetMarket || 'Global',
                preserveSpecifications: $('#wizard-desc-keep-specs').is(':checked')
            };

            chrome.runtime.sendMessage({
                action: 'improveTextRequest',
                type: 'description',
                text: state.originalDescription,
                descriptionText: state.originalDescription,
                titleText: state.wizardTitle || state.originalTitle,
                options: options
            }, function(response) {
                if (chrome.runtime.lastError) {
                    console.warn('Importify wizard desc:', chrome.runtime.lastError.message);
                }
                $('#wizard-desc-loading').hide();
                if (response && response.improvedText) {
                    state.wizardDescription = response.improvedText;
                    state.descriptionSource = 'ai';
                    self._aiGenerated = true;
                    $('#wizard-desc-toggle-ai').addClass('active');
                    $('#wizard-desc-toggle-original').removeClass('active');
                    self._showAiVersion();
                } else if (response && response.error) {
                    $('#wizard-desc-preview').html('<p style="color:#ef4444;font-size:13px;">Error: ' + response.error + '</p>');
                } else if (!response) {
                    $('#wizard-desc-preview').html('<p style="color:#ef4444;font-size:13px;">AI service unavailable — try again</p>');
                }
            });
        }
    },

    // ============================================================
    // STEP 3: IMAGES
    // ============================================================
    images: {
        init: function() {
            var state = ImportifyWizard.state;
            this._renderGrid(state.images, state.videos);
            this._updateCounter();
            // Show video info banner only when videos exist
            $('#wizard-video-info-banner').toggle(state.videos.length > 0);
        },

        bind: function() {
            var self = this;

            // Toggle image inclusion
            $(document).on('click', '.wizard-image-toggle', function(e) {
                e.stopPropagation();
                var idx = parseInt($(this).data('index'));
                if (idx === 0) return; // Can't exclude main image

                var img = ImportifyWizard.state.images[idx];
                if (img) {
                    img.included = !img.included;
                    self._renderGrid(ImportifyWizard.state.images, ImportifyWizard.state.videos);
                    self._updateCounter();
                }
            });

            // Toggle video inclusion
            $(document).on('click', '.wizard-video-toggle', function(e) {
                e.stopPropagation();
                var idx = parseInt($(this).data('vindex'));
                var vid = ImportifyWizard.state.videos[idx];
                if (vid) {
                    vid.included = !vid.included;
                    self._renderGrid(ImportifyWizard.state.images, ImportifyWizard.state.videos);
                    self._updateCounter();
                }
            });
        },

        _renderGrid: function(images, videos) {
            var html = '';

            // Render videos first (appear at the top of the grid)
            if (videos && videos.length) {
                for (var v = 0; v < videos.length; v++) {
                    var vid = videos[v];
                    var isExcluded = !vid.included;
                    html += '<div class="wizard-image-card wizard-video-card' + (isExcluded ? ' excluded' : '') + '">'
                        +   '<img src="' + vid.thumbnail + '" alt="Product video ' + (v + 1) + '" loading="lazy">'
                        +   '<div class="wizard-video-play-icon">'
                        +     '<svg width="28" height="28" viewBox="0 0 24 24" fill="rgba(255,255,255,0.9)"><path d="M8 5v14l11-7z"/></svg>'
                        +   '</div>'
                        +   '<div class="wizard-image-main-badge wizard-video-badge">VIDEO</div>'
                        +   '<div class="wizard-video-toggle' + (vid.included ? ' checked' : '') + '" data-vindex="' + v + '">'
                        +     '<svg width="12" height="12" viewBox="0 0 14 14" fill="none"><path d="M3 7l3 3 5-5" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
                        +   '</div>'
                        + '</div>';
                }
            }

            // Render images
            for (var i = 0; i < images.length; i++) {
                var img = images[i];
                var isExcluded = !img.included;
                html += '<div class="wizard-image-card' + (isExcluded ? ' excluded' : '') + '">'
                    +   '<img src="' + img.src + '" alt="Product image ' + (i + 1) + '" loading="lazy">'
                    +   (i === 0 ? '<div class="wizard-image-main-badge">MAIN</div>' : '')
                    +   '<div class="wizard-image-toggle' + (img.included ? ' checked' : '') + '" data-index="' + i + '">'
                    +     '<svg width="12" height="12" viewBox="0 0 14 14" fill="none"><path d="M3 7l3 3 5-5" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
                    +   '</div>'
                    + '</div>';
            }
            $('#wizard-image-grid').html(html);
        },

        _updateCounter: function() {
            var state = ImportifyWizard.state;
            var imgs = state.images;
            var vids = state.videos;
            var includedImgs = 0;
            for (var i = 0; i < imgs.length; i++) {
                if (imgs[i].included) includedImgs++;
            }
            var includedVids = 0;
            for (var v = 0; v < vids.length; v++) {
                if (vids[v].included) includedVids++;
            }

            var text = includedImgs + ' of ' + imgs.length + ' images selected';
            if (vids.length > 0) {
                text += '  ·  ' + includedVids + ' of ' + vids.length + ' video' + (vids.length > 1 ? 's' : '') + ' selected';
            }
            $('#wizard-image-counter').text(text);
        },

        // Build embed HTML for included videos (prepended to description on import)
        _buildVideoEmbedHtml: function() {
            var vids = ImportifyWizard.state.videos;
            var embedHtml = '';
            for (var v = 0; v < vids.length; v++) {
                var vid = vids[v];
                if (!vid.included) continue;

                if (vid.videoType === 'youtube' || vid.videoType === 'vimeo') {
                    embedHtml += '<iframe width="100%" height="528" src="' + vid.videoSource
                        + '" frameborder="0" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
                } else {
                    // Direct video file (.mp4 etc.)
                    embedHtml += '<video src="' + vid.videoSource + '" poster="' + vid.thumbnail
                        + '" controls width="' + vid.videoWidth + '" height="' + vid.videoHeight + '"></video>';
                }
            }
            return embedHtml;
        }
    },

    // ============================================================
    // STEP 4: PRICING
    // ============================================================
    pricing: {
        init: function() {
            var state = ImportifyWizard.state;

            // Sync controls with state
            $('#wizard-pricing-multiplier').val(state.pricingMultiplier);
            $('#wizard-pricing-round99').prop('checked', state.pricingRound99);
            $('#wizard-pricing-compare').prop('checked', state.pricingCompareAt);

            // Highlight matching preset button
            this._syncPresetButtons(state.pricingMultiplier);

            // Toggle compare-at column
            $('.wizard-compare-col').toggle(state.pricingCompareAt);

            this._renderTable();
        },

        bind: function() {
            var self = this;

            // Multiplier input change
            $(document).on('input change', '#wizard-pricing-multiplier', function() {
                var val = parseFloat($(this).val());
                if (val && val >= 1) {
                    ImportifyWizard.state.pricingMultiplier = val;
                    self._syncPresetButtons(val);
                    self._renderTable();
                }
            });

            // Preset buttons
            $(document).on('click', '.wizard-preset-btn', function() {
                var mult = parseFloat($(this).data('mult'));
                if (mult) {
                    ImportifyWizard.state.pricingMultiplier = mult;
                    $('#wizard-pricing-multiplier').val(mult);
                    self._syncPresetButtons(mult);
                    self._renderTable();
                }
            });

            // Round to .99 toggle
            $(document).on('change', '#wizard-pricing-round99', function() {
                ImportifyWizard.state.pricingRound99 = $(this).is(':checked');
                self._renderTable();
            });

            // Compare-at toggle
            $(document).on('change', '#wizard-pricing-compare', function() {
                ImportifyWizard.state.pricingCompareAt = $(this).is(':checked');
                $('.wizard-compare-col').toggle($(this).is(':checked'));
                self._renderTable();
            });
        },

        _syncPresetButtons: function(mult) {
            $('.wizard-preset-btn').removeClass('active');
            $('.wizard-preset-btn').each(function() {
                if (parseFloat($(this).data('mult')) === mult) {
                    $(this).addClass('active');
                }
            });
        },

        _calcPrice: function(cost, multiplier, round99) {
            var price = cost * multiplier;
            if (round99) price = Math.floor(price) + 0.99;
            return parseFloat(price.toFixed(2));
        },

        _calcCompareAt: function(price, round99) {
            var compareAt = price * 1.3;
            if (round99) compareAt = Math.floor(compareAt) + 0.99;
            return parseFloat(compareAt.toFixed(2));
        },

        _renderTable: function() {
            var state = ImportifyWizard.state;
            var variants = [];
            if (window.product && product.product && product.product.variants) {
                variants = product.product.variants;
            }

            var baseCost = parseFloat($('#shadow #costInShop').val()) || 0;
            var mult = state.pricingMultiplier;
            var round99 = state.pricingRound99;
            var showCompare = state.pricingCompareAt;
            var self = this;
            var tbody = '';
            var colSpan = showCompare ? 5 : 4;

            if (variants.length === 0) {
                // Single variant
                var price = self._calcPrice(baseCost, mult, round99);
                var compareAt = showCompare ? self._calcCompareAt(price, round99) : 0;
                var margin = price > 0 ? Math.round(((price - baseCost) / price) * 100) : 0;
                var marginClass = margin >= 50 ? 'wizard-margin-good' : 'wizard-margin-warn';
                tbody = '<tr><td>Default</td><td>$' + baseCost.toFixed(2) + '</td><td class="wizard-price-cell">$' + price.toFixed(2) + '</td>'
                    + (showCompare ? '<td class="wizard-compare-col wizard-compare-cell">$' + compareAt.toFixed(2) + '</td>' : '')
                    + '<td class="' + marginClass + '">' + margin + '%</td></tr>';
            } else {
                for (var i = 0; i < Math.min(variants.length, 10); i++) {
                    var v = variants[i];
                    var vTitle = v.title || (v.option1 || '') + (v.option2 ? ' / ' + v.option2 : '') + (v.option3 ? ' / ' + v.option3 : '');
                    var vCost = parseFloat(v.cost || baseCost) || 0;
                    var vPrice = self._calcPrice(vCost, mult, round99);
                    var vCompare = showCompare ? self._calcCompareAt(vPrice, round99) : 0;
                    var vMargin = vPrice > 0 ? Math.round(((vPrice - vCost) / vPrice) * 100) : 0;
                    var mClass = vMargin >= 50 ? 'wizard-margin-good' : 'wizard-margin-warn';
                    tbody += '<tr><td>' + (vTitle || 'Variant ' + (i + 1)) + '</td><td>$' + vCost.toFixed(2) + '</td><td class="wizard-price-cell">$' + vPrice.toFixed(2) + '</td>'
                        + (showCompare ? '<td class="wizard-compare-col wizard-compare-cell">$' + vCompare.toFixed(2) + '</td>' : '')
                        + '<td class="' + mClass + '">' + vMargin + '%</td></tr>';
                }
                if (variants.length > 10) {
                    tbody += '<tr><td colspan="' + colSpan + '" style="color:#6b7280;text-align:center;font-size:12px;">...and ' + (variants.length - 10) + ' more variants</td></tr>';
                }
            }
            $('#wizard-pricing-tbody').html(tbody);
        }
    },

    // ============================================================
    // STEP 5: SEO
    // ============================================================
    seo: {
        init: function() {
            var state = ImportifyWizard.state;

            // Pre-fill tags
            this._renderTags(state.tags);

            // Pre-fill product type
            $('#wizard-product-type').val(state.productType);

            // Update Google preview
            this._updateGooglePreview();

            // Pre-fill meta description + char counter
            $('#wizard-meta-desc').val(state.metaDescription);
            $('#wizard-meta-desc-count').text((state.metaDescription || '').length);
        },

        bind: function() {
            var self = this;

            // Add tag on Enter
            $(document).on('keydown', '#wizard-tag-input', function(e) {
                if (e.key === 'Enter' || e.key === ',') {
                    e.preventDefault();
                    var val = $(this).val().trim().replace(/,/g, '');
                    if (val) {
                        self._addTag(val);
                        $(this).val('');
                    }
                }
            });

            // Remove tag
            $(document).on('click', '.wizard-tag-remove', function() {
                var tag = $(this).parent().data('tag');
                self._removeTag(tag);
            });

            // Product type input
            $(document).on('input', '#wizard-product-type', function() {
                ImportifyWizard.state.productType = $(this).val().trim();
            });

            // Meta description input with 160-char counter
            $(document).on('input', '#wizard-meta-desc', function() {
                var val = $(this).val();
                if (val.length > 160) {
                    val = val.substring(0, 160);
                    $(this).val(val);
                }
                ImportifyWizard.state.metaDescription = val;
                $('#wizard-meta-desc-count').text(val.length);
                self._updateGooglePreview();
            });

            // AI Generate Tags
            $(document).on('click', '#wizard-seo-gen-tags', function() {
                self._aiGenerateTags();
            });

            // AI Generate Product Type
            $(document).on('click', '#wizard-seo-gen-type', function() {
                self._aiGenerateType();
            });

            // AI Generate Meta Description
            $(document).on('click', '#wizard-seo-gen-meta', function() {
                self._aiGenerateMetaDesc();
            });
        },

        _renderTags: function(tagsStr) {
            var tags = tagsStr ? tagsStr.split(',').map(function(t) { return t.trim(); }).filter(Boolean) : [];
            var html = '';
            for (var i = 0; i < tags.length; i++) {
                html += '<span class="wizard-tag-pill" data-tag="' + tags[i] + '">'
                    + tags[i]
                    + '<span class="wizard-tag-remove">&times;</span>'
                    + '</span>';
            }
            $('#wizard-tags-list').html(html);
        },

        _addTag: function(tag) {
            var state = ImportifyWizard.state;
            var tags = state.tags ? state.tags.split(',').map(function(t) { return t.trim(); }).filter(Boolean) : [];
            if (tags.indexOf(tag) === -1) {
                tags.push(tag);
            }
            state.tags = tags.join(', ');
            this._renderTags(state.tags);
        },

        _removeTag: function(tag) {
            var state = ImportifyWizard.state;
            var tags = state.tags ? state.tags.split(',').map(function(t) { return t.trim(); }).filter(Boolean) : [];
            tags = tags.filter(function(t) { return t !== tag; });
            state.tags = tags.join(', ');
            this._renderTags(state.tags);
        },

        _updateGooglePreview: function() {
            var state = ImportifyWizard.state;
            var title = state.wizardTitle || state.originalTitle || '';
            var slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

            // Title (truncated to 70)
            var displayTitle = title.length > 70 ? title.substring(0, 67) + '...' : title;
            $('#wizard-google-title').text(displayTitle);

            // URL
            var displaySlug = slug.length > 50 ? slug.substring(0, 47) + '...' : slug;
            $('#wizard-google-url').text('yourstore.myshopify.com > products > ' + displaySlug);

            // Description
            var metaDesc = state.metaDescription || 'Add a meta description to see how your product appears in search results.';
            $('#wizard-google-desc').text(metaDesc);

            // Character counters
            var titleLen = title.length;
            var titleClass = titleLen <= 70 ? 'wizard-char-good' : 'wizard-char-bad';
            $('#wizard-title-chars').attr('class', titleClass).text('Title: ' + titleLen + '/70 characters');

            var descLen = (state.metaDescription || '').length;
            if (descLen > 0) {
                var descClass = descLen <= 155 ? 'wizard-char-good' : 'wizard-char-bad';
                $('#wizard-desc-chars').attr('class', descClass).text('Description: ' + descLen + '/155 characters');
            } else {
                $('#wizard-desc-chars').attr('class', '').text('');
            }
        },

        _aiGenerateTags: function() {
            var state = ImportifyWizard.state;
            var d = ImportifyWizard._setupData || {};
            $('#wizard-seo-loading').show();

            chrome.runtime.sendMessage({
                action: 'generateTags',
                titleText: state.wizardTitle || state.originalTitle,
                descriptionText: state.wizardDescription || state.originalDescription,
                wizardNiches: state._storeNiches || [],
                wizardTargetMarket: state._targetMarket || 'Global',
                targetAudience: d.audience === 'custom' ? (d.audienceCustom || 'general consumers') : (d.audience || 'general consumers')
            }, function(response) {
                if (chrome.runtime.lastError) {
                    console.warn('Importify wizard tags:', chrome.runtime.lastError.message);
                }
                $('#wizard-seo-loading').hide();
                if (response && response.tags) {
                    state.tags = response.tags;
                    WizardSteps.seo._renderTags(state.tags);
                } else if (response && response.error) {
                    alert('Error generating tags: ' + response.error);
                }
            });
        },

        _aiGenerateType: function() {
            var state = ImportifyWizard.state;
            var d = ImportifyWizard._setupData || {};
            $('#wizard-seo-loading').show();

            chrome.runtime.sendMessage({
                action: 'generateProductType',
                titleText: state.wizardTitle || state.originalTitle,
                descriptionText: state.wizardDescription || state.originalDescription,
                wizardNiches: state._storeNiches || [],
                targetAudience: d.audience === 'custom' ? (d.audienceCustom || 'general consumers') : (d.audience || 'general consumers')
            }, function(response) {
                if (chrome.runtime.lastError) {
                    console.warn('Importify wizard type:', chrome.runtime.lastError.message);
                }
                $('#wizard-seo-loading').hide();
                if (response && response.productType) {
                    state.productType = response.productType;
                    $('#wizard-product-type').val(state.productType);
                } else if (response && response.error) {
                    alert('Error generating product type: ' + response.error);
                }
            });
        },

        _aiGenerateMetaDesc: function() {
            var state = ImportifyWizard.state;
            var d = ImportifyWizard._setupData || {};
            $('#wizard-seo-loading').show();

            chrome.runtime.sendMessage({
                action: 'generateMetaDescription',
                titleText: state.wizardTitle || state.originalTitle,
                descriptionText: state.wizardDescription || state.originalDescription,
                wizardTargetMarket: state._targetMarket || 'Global',
                targetAudience: d.audience === 'custom' ? (d.audienceCustom || 'general consumers') : (d.audience || 'general consumers')
            }, function(response) {
                if (chrome.runtime.lastError) {
                    console.warn('Importify wizard meta:', chrome.runtime.lastError.message);
                }
                $('#wizard-seo-loading').hide();
                if (response && response.metaDescription) {
                    state.metaDescription = response.metaDescription.substring(0, 160);
                    $('#wizard-meta-desc').val(state.metaDescription);
                    $('#wizard-meta-desc-count').text(state.metaDescription.length);
                    WizardSteps.seo._updateGooglePreview();
                } else if (response && response.error) {
                    alert('Error generating meta description: ' + response.error);
                }
            });
        }
    },

    // ============================================================
    // STEP 6: READINESS / IMPORT
    // ============================================================
    readiness: {
        init: function() {
            var result = ImportifyWizard.calculateScore();
            this._renderScore(result.score);
            this._renderChecklist(result.breakdown);
            this._renderBreakdown(result.breakdown);

            // Show warning if low score
            $('#wizard-low-score-warning').toggle(result.score < 50);
        },

        bind: function() {
            // No special bindings — import button is in wizard.js
        },

        _renderScore: function(score) {
            // Animate the score ring
            var circumference = 2 * Math.PI * 52; // r=52
            var offset = circumference - (score / 100) * circumference;

            $('#wizard-score-arc').css('transition', 'stroke-dashoffset 0.8s ease');
            setTimeout(function() {
                $('#wizard-score-arc').attr('stroke-dashoffset', offset);
            }, 50);

            // Animate score number
            var counter = { val: 0 };
            var $num = $('#wizard-score-number');
            var duration = 800;
            var start = Date.now();
            function tick() {
                var elapsed = Date.now() - start;
                var progress = Math.min(elapsed / duration, 1);
                var current = Math.round(progress * score);
                $num.text(current);
                if (progress < 1) requestAnimationFrame(tick);
            }
            requestAnimationFrame(tick);
        },

        _renderChecklist: function(breakdown) {
            var state = ImportifyWizard.state;
            var items = [
                {
                    label: 'Title Optimized',
                    detail: state.titleSource !== 'original' ? 'AI-improved title selected' : (state.completedSteps[1] ? 'Original title kept' : 'Not reviewed'),
                    status: breakdown.title >= 20 ? 'done' : (breakdown.title > 0 ? 'warn' : 'skip')
                },
                {
                    label: 'Description Enhanced',
                    detail: state.descriptionSource === 'ai' ? (state._brandVoice || 'friendly') + ' voice applied' : (state.completedSteps[2] ? 'Original description kept' : 'Not reviewed'),
                    status: breakdown.description >= 25 ? 'done' : (breakdown.description > 0 ? 'warn' : 'skip')
                },
                {
                    label: 'Images Reviewed',
                    detail: state.visitedSteps[3] ? this._imagesSummary() : 'Not reviewed',
                    status: breakdown.images > 0 ? 'done' : 'skip'
                },
                {
                    label: 'Pricing Reviewed',
                    detail: state.visitedSteps[4] ? 'Pricing rules verified' : 'Not reviewed',
                    status: breakdown.pricing > 0 ? 'done' : 'skip'
                },
                {
                    label: 'SEO Configured',
                    detail: this._seoSummary(breakdown.seo),
                    status: breakdown.seo >= 20 ? 'done' : (breakdown.seo > 0 ? 'warn' : 'skip')
                }
            ];

            var html = '';
            for (var i = 0; i < items.length; i++) {
                var it = items[i];
                var iconSvg = it.status === 'done'
                    ? '<svg width="12" height="12" viewBox="0 0 14 14" fill="none"><path d="M3 7l3 3 5-5" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
                    : (it.status === 'warn'
                        ? '<svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M8 4v5M8 11v0" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>'
                        : '<svg width="10" height="10" viewBox="0 0 12 12" fill="none"><path d="M3 6h6" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/></svg>');
                html += '<div class="wizard-checklist-item">'
                    + '<div class="wizard-check-icon ' + it.status + '">' + iconSvg + '</div>'
                    + '<div class="wizard-checklist-text">'
                    +   '<div class="wizard-checklist-title">' + it.label + '</div>'
                    +   '<div class="wizard-checklist-detail">' + it.detail + '</div>'
                    + '</div>'
                    + '</div>';
            }
            $('#wizard-checklist').html(html);
        },

        _renderBreakdown: function(breakdown) {
            var text = 'Title: ' + breakdown.title + '/20'
                + ' &bull; Description: ' + breakdown.description + '/25'
                + ' &bull; Images: ' + breakdown.images + '/15'
                + ' &bull; Pricing: ' + breakdown.pricing + '/15'
                + ' &bull; SEO: ' + breakdown.seo + '/25';
            $('#wizard-score-breakdown').html(text);
        },

        _imagesSummary: function() {
            var imgs = ImportifyWizard.state.images;
            var vids = ImportifyWizard.state.videos;
            var included = 0;
            for (var i = 0; i < imgs.length; i++) {
                if (imgs[i].included) included++;
            }
            var text = included + ' of ' + imgs.length + ' images selected';
            if (vids.length > 0) {
                var vIncluded = 0;
                for (var v = 0; v < vids.length; v++) {
                    if (vids[v].included) vIncluded++;
                }
                if (vIncluded > 0) text += ', ' + vIncluded + ' video' + (vIncluded > 1 ? 's' : '') + ' included';
            }
            return text;
        },

        _seoSummary: function(seoScore) {
            var parts = [];
            if (ImportifyWizard.state.tags) parts.push('Tags added');
            if (ImportifyWizard.state.productType) parts.push('Type set');
            if (ImportifyWizard.state.metaDescription) parts.push('Meta description set');
            if (parts.length === 0) return 'Not configured';
            return parts.join(', ');
        }
    }
};
