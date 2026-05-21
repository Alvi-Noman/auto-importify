/**
 * ImportifyAISettings — Shared AI settings component
 * Used by both the AI Perfect Product wizard and the AI Product Optimizer.
 * Renders chip-based UI, stores in chrome.storage.sync.importifyAISettings.
 */
window.ImportifyAISettings = {

    STORAGE_KEY: 'importifyAISettings',

    DEFAULTS: {
        brandName: '',
        niche: 'General',
        nicheCustom: '',
        brandVoice: 'friendly',
        brandVoiceCustom: '',
        targetMarket: 'US',
        audience: 'general',
        audienceCustom: '',
        includeEmojis: false,
        phoneticBrands: false,
        outputLanguage: 'en',
        _setupComplete: false,
        _migrated: false
    },

    // Voice → Style derivation (internal, not user-facing)
    VOICE_TO_STYLE: {
        bold: 'professional',
        friendly: 'conversational',
        luxury: 'luxury',
        minimalist: 'minimalist',
        playful: 'playful'
    },

    // ----------------------------------------------------------------
    // render(containerId, context)
    //   context: 'wizard' | 'optimizer'
    // ----------------------------------------------------------------
    render: function(containerId, context) {
        context = context || 'optimizer';
        var h = '';

        // Welcome header (wizard only)
        if (context === 'wizard') {
            h += '<div class="ai-settings-welcome">'
              +    '<svg width="32" height="32" viewBox="0 0 24 24" fill="none"><path d="M12 2L14.09 8.26L20 9.27L15.55 13.97L16.91 20L12 16.9L7.09 20L8.45 13.97L4 9.27L9.91 8.26L12 2Z" fill="#FF8C42" opacity="0.9"/></svg>'
              +    '<h3 class="ai-settings-welcome-title">Quick Setup</h3>'
              +    '<p class="ai-settings-welcome-sub">Personalize your AI suggestions. Takes about 15 seconds.</p>'
              +  '</div>';
        }

        // Brand Name
        h += '<div class="ai-settings-field">'
          +    '<label class="ai-settings-label">Your Brand Name</label>'
          +    '<input type="text" class="ai-settings-input" id="ai-settings-brand" placeholder="e.g. Urban Threads, TechGear, GlowUp...">'
          +    '<span class="ai-settings-hint">Appears in AI-generated titles. Leave empty for white-label products.</span>'
          +  '</div>';

        // Store Niche (single-select)
        h += '<div class="ai-settings-field">'
          +    '<label class="ai-settings-label">Store Niche</label>'
          +    '<div class="ai-settings-chips" id="ai-settings-niche-chips">'
          +      this._chip('Fashion', 'niche')
          +      this._chip('Electronics', 'niche')
          +      this._chip('Home', 'niche', false, 'Home & Garden')
          +      this._chip('Beauty', 'niche')
          +      this._chip('Kids', 'niche', false, 'Kids & Baby')
          +      this._chip('Pets', 'niche')
          +      this._chip('Sports', 'niche', false, 'Sports & Outdoors')
          +      this._chip('Auto', 'niche', false, 'Auto & Tools')
          +      this._chip('Health', 'niche', false, 'Health & Wellness')
          +      this._chip('Jewelry', 'niche', false, 'Jewelry & Accessories')
          +      this._chip('General', 'niche', false, 'General / Multi-category')
          +      this._chip('Custom', 'niche', true, '+ Custom')
          +    '</div>'
          +    '<input type="text" class="ai-settings-input ai-settings-custom-input" id="ai-settings-niche-custom" placeholder="Type your niche..." style="display:none;">'
          +  '</div>';

        // Brand Voice (6 options)
        h += '<div class="ai-settings-field">'
          +    '<label class="ai-settings-label">Brand Voice</label>'
          +    '<div class="ai-settings-chips" id="ai-settings-voice-chips">'
          +      this._chip('bold', 'voice', false, 'Bold')
          +      this._chip('friendly', 'voice', false, 'Friendly')
          +      this._chip('luxury', 'voice', false, 'Luxury')
          +      this._chip('minimalist', 'voice', false, 'Minimalist')
          +      this._chip('playful', 'voice', false, 'Playful')
          +      this._chip('custom', 'voice', true, '+ Custom')
          +    '</div>'
          +    '<input type="text" class="ai-settings-input ai-settings-custom-input" id="ai-settings-voice-custom" placeholder="e.g. Witty and sarcastic, like a cool friend" style="display:none;">'
          +  '</div>';

        // Target Market (4 options)
        h += '<div class="ai-settings-field">'
          +    '<label class="ai-settings-label">Target Market</label>'
          +    '<div class="ai-settings-chips" id="ai-settings-market-chips">'
          +      this._chip('US', 'market')
          +      this._chip('UK', 'market')
          +      this._chip('EU', 'market')
          +      this._chip('Global', 'market')
          +    '</div>'
          +  '</div>';

        // Audience (7 options + Custom)
        h += '<div class="ai-settings-field">'
          +    '<label class="ai-settings-label">Audience</label>'
          +    '<div class="ai-settings-chips" id="ai-settings-audience-chips">'
          +      this._chip('general', 'audience', false, 'General')
          +      this._chip('mens', 'audience', false, "Men's")
          +      this._chip('womens', 'audience', false, "Women's")
          +      this._chip('kids', 'audience', false, 'Kids')
          +      this._chip('tech', 'audience', false, 'Tech')
          +      this._chip('fitness', 'audience', false, 'Fitness')
          +      this._chip('home', 'audience', false, 'Home')
          +      this._chip('custom', 'audience', true, '+ Custom')
          +    '</div>'
          +    '<input type="text" class="ai-settings-input ai-settings-custom-input" id="ai-settings-audience-custom" placeholder="e.g. Health-conscious millennial moms" style="display:none;">'
          +  '</div>';

        // Output Language (optimizer only)
        if (context === 'optimizer') {
            h += '<div class="ai-settings-field">'
              +    '<label class="ai-settings-label">Output Language</label>'
              +    '<div style="position:relative;">'
              +      '<select class="ai-settings-select" id="ai-settings-language">'
              +        '<option value="en">English</option>'
              +        '<option value="ar">Arabic</option>'
              +        '<option value="bg">Bulgarian</option>'
              +        '<option value="zh-CN">Chinese (Simplified)</option>'
              +        '<option value="cs">Czech</option>'
              +        '<option value="nl">Dutch</option>'
              +        '<option value="fr">French</option>'
              +        '<option value="de">German</option>'
              +        '<option value="he">Hebrew</option>'
              +        '<option value="hi">Hindi</option>'
              +        '<option value="hu">Hungarian</option>'
              +        '<option value="id">Indonesian</option>'
              +        '<option value="it">Italian</option>'
              +        '<option value="ja">Japanese</option>'
              +        '<option value="ko">Korean</option>'
              +        '<option value="pl">Polish</option>'
              +        '<option value="pt">Portuguese</option>'
              +        '<option value="ro">Romanian</option>'
              +        '<option value="ru">Russian</option>'
              +        '<option value="es">Spanish</option>'
              +        '<option value="th">Thai</option>'
              +        '<option value="tr">Turkish</option>'
              +        '<option value="uk">Ukrainian</option>'
              +        '<option value="vi">Vietnamese</option>'
              +      '</select>'
              +    '</div>'
              +  '</div>';
        }

        // Toggles
        h += this._toggle('ai-settings-emojis', 'Include Emojis in Output');
        h += '<div id="ai-settings-phonetic-wrap" style="display:none;">'
          +    this._toggle('ai-settings-phonetic', 'Phonetic transliteration', '', 'Write English words in Hebrew/Arabic letters')
          +  '</div>';

        var container = document.getElementById(containerId);
        if (container) container.innerHTML = h;
    },

    // ----------------------------------------------------------------
    // load(callback)
    // ----------------------------------------------------------------
    load: function(callback) {
        var self = this;
        chrome.storage.sync.get(self.STORAGE_KEY, function(result) {
            var data = result[self.STORAGE_KEY];
            if (data && data._migrated) {
                callback(Object.assign({}, self.DEFAULTS, data));
            } else {
                // Not migrated yet — run migration
                self.migrate(callback);
            }
        });
    },

    // ----------------------------------------------------------------
    // save(data, callback)
    // ----------------------------------------------------------------
    save: function(data, callback) {
        var obj = {};
        obj[this.STORAGE_KEY] = data;
        chrome.storage.sync.set(obj, function() {
            // Shadow to localStorage for backward compat
            try {
                var voice = data.brandVoice === 'custom' ? data.brandVoiceCustom : data.brandVoice;
                var aud = data.audience === 'custom' ? data.audienceCustom : data.audience;
                var style = ImportifyAISettings.VOICE_TO_STYLE[data.brandVoice] || 'professional';

                localStorage.setItem('importifyAiBrandVoice', voice || 'friendly');
                localStorage.setItem('importifyAiStyle', style);
                localStorage.setItem('importifyAiAudience', aud || 'general');
                localStorage.setItem('importifyAiIncludeEmojis', data.includeEmojis ? 'true' : 'false');
                localStorage.setItem('importifyAiPhoneticBrands', data.phoneticBrands ? 'true' : 'false');
                localStorage.setItem('importifyAiDescriptionLength', 'auto');
                if (data.outputLanguage) localStorage.setItem('importifyAiLanguage', data.outputLanguage);
                if (data.brandVoice === 'custom') localStorage.setItem('importifyAiBrandVoiceCustom', data.brandVoiceCustom || '');
                if (data.audience === 'custom') localStorage.setItem('importifyAiAudienceCustom', data.audienceCustom || '');
            } catch(e) {}

            if (callback) callback();
        });
    },

    // ----------------------------------------------------------------
    // migrate(callback) — one-time merge of old storage into unified schema
    // ----------------------------------------------------------------
    migrate: function(callback) {
        var self = this;
        chrome.storage.sync.get(['wizardSetup', self.STORAGE_KEY], function(syncResult) {
            var existing = syncResult[self.STORAGE_KEY];
            if (existing && existing._migrated) {
                callback(Object.assign({}, self.DEFAULTS, existing));
                return;
            }

            var oldWizard = syncResult.wizardSetup || {};
            var merged = Object.assign({}, self.DEFAULTS);

            // Brand name from wizard
            merged.brandName = oldWizard.brandName || '';

            // Niche from wizard (was multi-select, now single)
            if (oldWizard.niches && oldWizard.niches.length) {
                var firstNiche = oldWizard.niches[0];
                var validNiches = ['Fashion','Electronics','Home','Beauty','Kids','Pets','Sports','Auto','Health','Jewelry','General'];
                if (validNiches.indexOf(firstNiche) > -1) {
                    merged.niche = firstNiche;
                } else {
                    merged.niche = 'Custom';
                    merged.nicheCustom = firstNiche;
                }
            }

            // Target market from wizard
            merged.targetMarket = oldWizard.targetMarket || 'US';

            // Brand voice: map wizard tone first, then optimizer brandVoice overrides
            var toneToVoice = { 'Professional': 'bold', 'Casual': 'friendly', 'Luxury': 'luxury' };
            if (oldWizard.tone && toneToVoice[oldWizard.tone]) {
                merged.brandVoice = toneToVoice[oldWizard.tone];
            } else if (oldWizard.tone && oldWizard.tone !== 'Professional') {
                merged.brandVoice = 'custom';
                merged.brandVoiceCustom = oldWizard.tone;
            }

            // Optimizer overrides (more granular)
            try {
                var oldBV = localStorage.getItem('importifyAiBrandVoice') || '';
                if (oldBV) {
                    var bvMap = { bold: 'bold', friendly: 'friendly', luxury: 'luxury', minimalist: 'minimalist', playful: 'playful', custom: 'custom' };
                    if (bvMap[oldBV]) {
                        merged.brandVoice = bvMap[oldBV];
                        if (oldBV === 'custom') merged.brandVoiceCustom = localStorage.getItem('importifyAiBrandVoiceCustom') || '';
                    } else {
                        merged.brandVoice = 'custom';
                        merged.brandVoiceCustom = oldBV;
                    }
                }

                // Audience mapping
                var oldAud = localStorage.getItem('importifyAiAudience') || '';
                if (oldAud) {
                    var audMap = {
                        'general': 'general', 'mens-fashion': 'mens', 'mens-accessories': 'mens',
                        'womens-fashion': 'womens', 'womens-accessories': 'womens',
                        'kids-fashion': 'kids', 'baby': 'kids',
                        'tech': 'tech', 'fitness': 'fitness', 'home': 'home', 'custom': 'custom'
                    };
                    if (audMap[oldAud]) {
                        merged.audience = audMap[oldAud];
                        if (oldAud === 'custom') merged.audienceCustom = localStorage.getItem('importifyAiAudienceCustom') || '';
                    } else {
                        merged.audience = 'custom';
                        merged.audienceCustom = oldAud;
                    }
                }

                // Toggles
                merged.includeEmojis = localStorage.getItem('importifyAiIncludeEmojis') === 'true';
                merged.phoneticBrands = localStorage.getItem('importifyAiPhoneticBrands') === 'true';
                merged.outputLanguage = localStorage.getItem('importifyAiLanguage') || 'en';
            } catch(e) {}

            merged._setupComplete = !!(oldWizard.setupComplete);
            merged._migrated = true;

            self.save(merged, function() {
                callback(merged);
            });
        });
    },

    // ----------------------------------------------------------------
    // bindEvents(containerId)
    // ----------------------------------------------------------------
    bindEvents: function(containerId) {
        var self = this;
        var $c = $('#' + containerId);

        // Remove previously bound events (in case of re-render)
        $c.off('.aiSettings');

        // Single-select chip groups
        $c.on('click.aiSettings', '.ai-settings-chip', function() {
            var $chip = $(this);
            var group = $chip.data('group');
            var value = $chip.data('value');

            // Deselect siblings in same group
            $chip.closest('.ai-settings-chips').find('.ai-settings-chip').removeClass('selected');
            $chip.addClass('selected');

            // Show/hide custom input
            var customId = {
                niche: 'ai-settings-niche-custom',
                voice: 'ai-settings-voice-custom',
                audience: 'ai-settings-audience-custom'
            }[group];

            if (customId) {
                var $custom = $c.find('#' + customId);
                if (value === 'Custom' || value === 'custom') {
                    $custom.show().focus();
                } else {
                    $custom.hide();
                }
            }

            // Auto-toggle emojis when brand voice changes
            if (group === 'voice' && value !== 'custom') {
                var emojiOn = { bold: true, friendly: true, playful: true };
                var emojiOff = { luxury: true, minimalist: true };
                if (emojiOn[value]) {
                    $c.find('#ai-settings-emojis').prop('checked', true);
                } else if (emojiOff[value]) {
                    $c.find('#ai-settings-emojis').prop('checked', false);
                }
            }

            self._autoSave(containerId);
        });

        // Text inputs (brand name, custom fields)
        $c.on('input.aiSettings', '.ai-settings-input', function() {
            clearTimeout(self._saveTimer);
            self._saveTimer = setTimeout(function() {
                self._autoSave(containerId);
            }, 500);
        });

        // Language dropdown
        $c.on('change.aiSettings', '#ai-settings-language', function() {
            var lang = $(this).val();
            var $phonetic = $c.find('#ai-settings-phonetic-wrap');
            if (lang === 'he' || lang === 'ar') {
                $phonetic.show();
            } else {
                $phonetic.hide();
                $c.find('#ai-settings-phonetic').prop('checked', false);
            }
            self._autoSave(containerId);
        });

        // Toggles
        $c.on('change.aiSettings', '.ai-settings-toggle-input', function() {
            self._autoSave(containerId);
        });
    },

    // ----------------------------------------------------------------
    // populateDOM(containerId, data)
    // ----------------------------------------------------------------
    populateDOM: function(containerId, data) {
        var $c = $('#' + containerId);

        // Brand name
        $c.find('#ai-settings-brand').val(data.brandName || '');

        // Niche
        this._selectChip($c, 'niche', data.niche || 'General');
        if (data.niche === 'Custom') {
            $c.find('#ai-settings-niche-custom').val(data.nicheCustom || '').show();
        }

        // Brand Voice
        this._selectChip($c, 'voice', data.brandVoice || 'friendly');
        if (data.brandVoice === 'custom') {
            $c.find('#ai-settings-voice-custom').val(data.brandVoiceCustom || '').show();
        }

        // Target Market
        this._selectChip($c, 'market', data.targetMarket || 'US');

        // Audience
        this._selectChip($c, 'audience', data.audience || 'general');
        if (data.audience === 'custom') {
            $c.find('#ai-settings-audience-custom').val(data.audienceCustom || '').show();
        }

        // Language
        var $lang = $c.find('#ai-settings-language');
        if ($lang.length) $lang.val(data.outputLanguage || 'en');

        // Toggles
        $c.find('#ai-settings-emojis').prop('checked', !!data.includeEmojis);
        $c.find('#ai-settings-phonetic').prop('checked', !!data.phoneticBrands);

        // Show phonetic toggle only for Hebrew/Arabic
        var lang = data.outputLanguage || 'en';
        $c.find('#ai-settings-phonetic-wrap').toggle(lang === 'he' || lang === 'ar');
    },

    // ----------------------------------------------------------------
    // readFromDOM(containerId) → data object
    // ----------------------------------------------------------------
    readFromDOM: function(containerId) {
        var $c = $('#' + containerId);
        var data = Object.assign({}, this.DEFAULTS);

        data.brandName = ($c.find('#ai-settings-brand').val() || '').trim();

        // Niche
        var $nicheChip = $c.find('#ai-settings-niche-chips .ai-settings-chip.selected');
        data.niche = $nicheChip.data('value') || 'General';
        if (data.niche === 'Custom') {
            data.nicheCustom = ($c.find('#ai-settings-niche-custom').val() || '').trim();
        }

        // Brand Voice
        var $voiceChip = $c.find('#ai-settings-voice-chips .ai-settings-chip.selected');
        data.brandVoice = $voiceChip.data('value') || 'friendly';
        if (data.brandVoice === 'custom') {
            data.brandVoiceCustom = ($c.find('#ai-settings-voice-custom').val() || '').trim();
        }

        // Target Market
        var $marketChip = $c.find('#ai-settings-market-chips .ai-settings-chip.selected');
        data.targetMarket = $marketChip.data('value') || 'US';

        // Audience
        var $audChip = $c.find('#ai-settings-audience-chips .ai-settings-chip.selected');
        data.audience = $audChip.data('value') || 'general';
        if (data.audience === 'custom') {
            data.audienceCustom = ($c.find('#ai-settings-audience-custom').val() || '').trim();
        }

        // Language
        var $lang = $c.find('#ai-settings-language');
        if ($lang.length) data.outputLanguage = $lang.val() || 'en';

        // Toggles
        data.includeEmojis = $c.find('#ai-settings-emojis').is(':checked');
        data.phoneticBrands = $c.find('#ai-settings-phonetic').is(':checked');

        return data;
    },

    // ----------------------------------------------------------------
    // Helpers
    // ----------------------------------------------------------------

    _saveTimer: null,

    _autoSave: function(containerId) {
        var data = this.readFromDOM(containerId);
        // Preserve flags
        data._setupComplete = true;
        data._migrated = true;
        this.save(data);
    },

    _selectChip: function($c, group, value) {
        var $chips = $c.find('.ai-settings-chip[data-group="' + group + '"]');
        $chips.removeClass('selected');
        $chips.filter('[data-value="' + value + '"]').addClass('selected');
    },

    _chip: function(value, group, isCustom, label) {
        label = label || value;
        var customClass = isCustom ? ' ai-settings-chip-custom' : '';
        return '<button type="button" class="ai-settings-chip' + customClass + '" data-group="' + group + '" data-value="' + value + '">' + label + '</button>';
    },

    _toggle: function(id, label, badge, hint) {
        var h = '<div class="ai-settings-toggle-row">'
          +   '<label class="ai-settings-toggle-label">'
          +     '<input type="checkbox" class="ai-settings-toggle-input" id="' + id + '">'
          +     '<span class="ai-settings-toggle-track"><span class="ai-settings-toggle-thumb"></span></span>'
          +     '<span class="ai-settings-toggle-text">' + label + '</span>';
        if (badge) {
            h += '<span class="ai-settings-toggle-badge">' + badge + '</span>';
        }
        h += '</label>';
        if (hint) {
            h += '<p class="ai-settings-toggle-hint">' + hint + '</p>';
        }
        h += '</div>';
        return h;
    },

    // ----------------------------------------------------------------
    // ensurePersonalized(options, callback)
    //   One-time gate: if _setupComplete is false, opens the Personalize
    //   popup. Once the user closes it, calls callback. If already set up,
    //   calls callback immediately. Never auto-shows again after first close.
    //   options.showLanguage — passed through to openPopup (default true)
    //   options.onReady — alias for callback (either works)
    // ----------------------------------------------------------------
    ensurePersonalized: function(options, callback) {
        options = options || {};
        callback = callback || options.onReady || function() {};
        var self = this;

        this.load(function(data) {
            if (data._setupComplete) {
                // Already personalized — proceed immediately
                callback();
            } else {
                // First time — show Personalize popup, then proceed
                self.openPopup({
                    showLanguage: options.showLanguage !== false,
                    firstTime: true,
                    onClose: function() {
                        callback();
                    }
                });
            }
        });
    },

    // ----------------------------------------------------------------
    // Popup / Modal — shared "Personalize" popup
    // ----------------------------------------------------------------

    _popupOpen: false,

    /**
     * openPopup(options)
     *   Opens a centered modal with the AI settings UI.
     *   options.onClose — callback when popup closes (optional)
     *   options.showLanguage — if true, renders language dropdown (default true)
     */
    openPopup: function(options) {
        options = options || {};
        if (this._popupOpen) return;
        this._popupOpen = true;

        var self = this;
        var showLanguage = options.showLanguage !== false;
        var isFirstTime = !!options.firstTime;
        var containerId = 'ai-settings-popup-container';

        var subtitle = isFirstTime
            ? 'Quick one-time setup — takes about 15 seconds'
            : 'Your AI preferences — applies to all AI features';

        // Build overlay + modal HTML
        var h = '<div id="ai-settings-popup-overlay" class="ai-settings-popup-overlay">'
          +   '<div class="ai-settings-popup-modal">'
          +     '<div class="ai-settings-popup-header">'
          +       '<div class="ai-settings-popup-header-left">'
          +         '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF8C42" stroke-width="2" style="flex-shrink:0;margin-top:2px;">'
          +           '<circle cx="12" cy="12" r="3"/>'
          +           '<path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>'
          +         '</svg>'
          +         '<div class="ai-settings-popup-title-wrap">'
          +           '<span class="ai-settings-popup-title">Personalize</span>'
          +           '<span class="ai-settings-popup-subtitle">' + subtitle + '</span>'
          +         '</div>'
          +       '</div>'
          +       '<button class="ai-settings-popup-close" id="ai-settings-popup-close">'
          +         '<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M12 4L4 12M4 4l8 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>'
          +       '</button>'
          +     '</div>'
          +     '<div class="ai-settings-popup-body">'
          +       '<div id="' + containerId + '"></div>'
          +     '</div>'
          +     '<div class="ai-settings-popup-footer">'
          +       '<button class="ai-settings-popup-done-btn" id="ai-settings-popup-done">Done</button>'
          +     '</div>'
          +   '</div>'
          + '</div>';

        $('body').append(h);

        // Render settings inside the container
        // Use 'optimizer' context if language should show, otherwise 'wizard'
        var ctx = showLanguage ? 'optimizer' : 'wizard';
        // Override: we never show the welcome header in popup mode
        // We'll render as optimizer (to get language) then strip welcome if present
        this.render(containerId, ctx);
        // Remove welcome header if rendered (popup has its own header)
        $('#' + containerId + ' .ai-settings-welcome').remove();

        // Load + populate
        this.load(function(data) {
            self.populateDOM(containerId, data);
            self.bindEvents(containerId);
        });

        // Bind popup-specific events
        var $overlay = $('#ai-settings-popup-overlay');

        $overlay.on('click.aiPopup', '#ai-settings-popup-close', function() {
            self.closePopup(options.onClose);
        });

        $overlay.on('click.aiPopup', '#ai-settings-popup-done', function() {
            self.closePopup(options.onClose);
        });

        // Close on overlay background click
        $overlay.on('click.aiPopup', function(e) {
            if (e.target === $overlay[0]) {
                self.closePopup(options.onClose);
            }
        });

        // Close on Escape
        $(document).on('keydown.aiPopup', function(e) {
            if (e.key === 'Escape' && self._popupOpen) {
                self.closePopup(options.onClose);
            }
        });
    },

    closePopup: function(callback) {
        if (!this._popupOpen) return;
        this._popupOpen = false;

        // Save current state before closing
        var containerId = 'ai-settings-popup-container';
        var $c = $('#' + containerId);
        if ($c.length) {
            var data = this.readFromDOM(containerId);
            data._setupComplete = true;
            data._migrated = true;
            this.save(data);

            // Update cached _setupData if wizard is active
            if (window.ImportifyWizard && ImportifyWizard._setupData) {
                ImportifyWizard._setupData = data;
                ImportifyWizard._applySetupToState();
            }
        }

        // Unbind events
        $(document).off('keydown.aiPopup');
        $('#ai-settings-popup-overlay').off('.aiPopup');

        // Remove overlay
        $('#ai-settings-popup-overlay').remove();

        if (callback) callback();
    }
};
