/**
 * WizardController — Perfect Product Wizard for Importify
 *
 * Singleton controller that manages the 6-step wizard flow.
 * Reads product data from the existing GUI DOM, orchestrates AI calls
 * via chrome.runtime.sendMessage (reusing existing background handlers),
 * and writes finalized values back to the GUI before triggering import.
 *
 * Premium users only (plan >= 1 + OpenAI API key required).
 */
window.ImportifyWizard = {

    currentStep: 1,
    totalSteps: 6,
    _overlay: null,
    _loaded: false,
    _setupData: null,              // loaded from chrome.storage.sync

    // Wizard state — in-memory only, discarded on close
    state: {
        originalTitle: '',
        wizardTitle: '',
        titleSource: 'original',   // 'original', 'ai-1', 'ai-2', 'ai-3', 'custom'
        titleSuggestions: [],

        originalDescription: '',
        wizardDescription: '',
        descriptionSource: 'original', // 'original', 'ai'

        images: [],                // [{src, included, isMain}]
        videos: [],                // [{thumbnail, videoSource, videoWidth, videoHeight, videoType, included}]

        pricingMultiplier: 2,
        pricingRound99: true,
        pricingCompareAt: false,

        tags: '',
        productType: '',
        metaDescription: '',

        _brandName: '',            // from setup
        _storeNiches: [],          // from setup
        _targetMarket: 'US',       // from setup
        _brandVoice: 'friendly',   // from setup (matches popup Brand Voice)

        completedSteps: {},        // {1: true, 2: true, ...}
        visitedSteps: {}           // tracks which steps user saw
    },

    // ========================================================
    // LAUNCH / CLOSE
    // ========================================================

    launch: function() {
        if (this._loaded) return;
        var self = this;

        $.get(chrome.runtime.getURL('/views/wizard.html'), function(html) {
            // Append to body (outside #shadow so it floats above everything)
            $('body').append(html);
            self._overlay = document.getElementById('importify-wizard-overlay');
            self._loaded = true;

            // DOM watchdog: detect if AliExpress or another script removes our overlay
            if (typeof MutationObserver !== 'undefined' && self._overlay) {
                self._domWatchdog = new MutationObserver(function(mutations) {
                    for (var i = 0; i < mutations.length; i++) {
                        for (var j = 0; j < mutations[i].removedNodes.length; j++) {
                            if (mutations[i].removedNodes[j] === self._overlay) {
                                console.error('Importify: wizard overlay was removed from DOM externally');
                                // Clean up internal state so wizard can be relaunched
                                self._domWatchdog.disconnect();
                                self._domWatchdog = null;
                                self._overlay = null;
                                self._loaded = false;
                                $(document).off('keydown.importifyWizard');
                                return;
                            }
                        }
                    }
                });
                self._domWatchdog.observe(document.body, { childList: true });
            }

            // Read current product data from the GUI
            self._readProductData();

            // Bind events
            self._bindEvents();

            // Check if setup is complete before proceeding
            self._checkSetup();
        });
    },

    close: function() {
        // Close Personalize popup if open
        if (window.ImportifyAISettings && ImportifyAISettings._popupOpen) {
            ImportifyAISettings.closePopup();
        }
        // Disconnect DOM watchdog before intentional removal
        if (this._domWatchdog) {
            this._domWatchdog.disconnect();
            this._domWatchdog = null;
        }
        if (this._overlay) {
            this._overlay.remove();
        }
        this._overlay = null;
        this._loaded = false;
        this.currentStep = 1;
        this.state = {
            originalTitle: '',
            wizardTitle: '',
            titleSource: 'original',
            titleSuggestions: [],
            originalDescription: '',
            wizardDescription: '',
            descriptionSource: 'original',
            images: [],
            videos: [],
            pricingMultiplier: 2,
            pricingRound99: true,
            pricingCompareAt: false,
            tags: '',
            productType: '',
            metaDescription: '',
            _brandName: '',
            _storeNiches: [],
            _targetMarket: 'US',
            _brandVoice: 'friendly',
            completedSteps: {},
            visitedSteps: {}
        };
    },

    // ========================================================
    // READ PRODUCT DATA FROM EXISTING GUI
    // ========================================================

    _readProductData: function() {
        // Title
        this.state.originalTitle = ($('#shadow #nameAll').val() || '').trim();
        this.state.wizardTitle = this.state.originalTitle;

        // Description
        try {
            if ($.fn.trumbowyg && $('#shadow #description').data('trumbowyg')) {
                this.state.originalDescription = $('#shadow #description').trumbowyg('html') || '';
            } else {
                this.state.originalDescription = $('#shadow #description').val() || '';
            }
        } catch(e) {
            this.state.originalDescription = ($('#shadow #description').val() || '');
        }
        this.state.wizardDescription = this.state.originalDescription;

        // Images from ImportifyImageManager
        this.state.images = [];
        if (window.ImportifyImageManager && ImportifyImageManager._images && ImportifyImageManager._images.length > 0) {
            for (var i = 0; i < ImportifyImageManager._images.length; i++) {
                var img = ImportifyImageManager._images[i];
                this.state.images.push({
                    src: img.src,
                    included: img.checked !== false,
                    isMain: (i === 0)
                });
            }
        }

        // DOM fallback — older scrapers (Shein, etc.) render images directly
        // into #importify_images without calling imagesChecked(), so the
        // ImageManager stays empty.  Read from the GUI DOM instead.
        if (this.state.images.length === 0) {
            var seen = {};
            $('#shadow #importify_images .flexes').each(function(idx) {
                var $el = $(this);
                var src = $el.find('img').first().attr('src');
                if (!src || seen[src]) return;
                seen[src] = true;
                var isChecked = $el.find('input[type="checkbox"]').prop('checked') !== false;
                ImportifyWizard.state.images.push({
                    src: src,
                    included: isChecked,
                    isMain: (ImportifyWizard.state.images.length === 0)
                });
            });
        }

        // Videos from the existing video tab
        this.state.videos = [];
        $('#shadow #videos .importify-videos-add').each(function() {
            var $vid = $(this);
            var videoSource = ($vid.attr('data-video-source') || '').trim();
            if (videoSource) {
                var isYoutube = videoSource.indexOf('youtube') > -1;
                var isVimeo = videoSource.indexOf('player.vimeo') > -1;
                var videoType = isYoutube ? 'youtube' : (isVimeo ? 'vimeo' : 'direct');
                ImportifyWizard.state.videos.push({
                    thumbnail: $vid.attr('src') || '',
                    videoSource: videoSource,
                    videoWidth: $vid.attr('data-video-width') || '560',
                    videoHeight: $vid.attr('data-video-height') || '315',
                    videoType: videoType,
                    included: false
                });
            }
        });
        // Select first video by default (only one)
        if (this.state.videos.length > 0) {
            this.state.videos[0].included = true;
        }

        // Pricing — read existing multiplier from localStorage as default
        var existingMarkupType = localStorage.getItem('MarkupTypePrice') || '';
        if (existingMarkupType === 'multiplier') {
            var m = parseFloat(localStorage.getItem('PriceMarkup'));
            if (m && m >= 1) this.state.pricingMultiplier = m;
        }

        // Tags & Type
        this.state.tags = ($('#shadow #tagIn').val() || '').trim();
        this.state.productType = ($('#shadow #typeIn').val() || '').trim();
        this.state.metaDescription = '';
    },

    // ========================================================
    // LOAD SETTINGS & INIT
    // ========================================================

    _checkSetup: function() {
        var self = this;
        ImportifyAISettings.load(function(data) {
            self._setupData = data;
            self._applySetupToState();
            $('#wizard-personalize-btn').show();
            self.goToStep(1);
            WizardSteps.title.generateSuggestions();
        });
    },

    _applySetupToState: function() {
        if (!this._setupData) return;
        var d = this._setupData;
        this.state._brandName = d.brandName || '';

        // Wrap single niche into array for backward compat
        var niche = d.niche || 'General';
        if (niche === 'Custom') niche = d.nicheCustom || 'General';
        this.state._storeNiches = [niche];
        this.state._targetMarket = d.targetMarket || 'US';

        // Store brandVoice directly — matches Personalize popup values
        this.state._brandVoice = d.brandVoice || 'friendly';
    },

    // ========================================================
    // NAVIGATION
    // ========================================================

    goToStep: function(step) {
        if (step < 1 || step > this.totalSteps) return;
        this.currentStep = step;
        this.state.visitedSteps[step] = true;

        // Hide all panels, show target
        $('.wizard-step-panel').hide();
        $('#wizard-step-' + step).show().css('animation', 'none');
        // Trigger reflow for animation
        var el = document.getElementById('wizard-step-' + step);
        if (el) { void el.offsetHeight; el.style.animation = ''; }

        // Update step indicator
        this._updateStepBar();

        // Update footer buttons
        this._updateFooter();

        // Initialize step content
        WizardSteps.initStep(step);
    },

    nextStep: function() {
        // Mark current step as completed if user didn't skip
        this.state.completedSteps[this.currentStep] = true;
        if (this.currentStep < this.totalSteps) {
            this.goToStep(this.currentStep + 1);
        }
    },

    prevStep: function() {
        if (this.currentStep > 1) {
            this.goToStep(this.currentStep - 1);
        }
    },

    skipStep: function() {
        // Don't mark as completed when skipping
        if (this.currentStep < this.totalSteps) {
            this.goToStep(this.currentStep + 1);
        }
    },

    // ========================================================
    // STEP BAR UPDATE
    // ========================================================

    _updateStepBar: function() {
        var self = this;
        $('.wizard-step-item').each(function() {
            var stepNum = parseInt($(this).attr('data-step'));
            var circle = $(this).find('.wizard-step-circle');

            circle.removeClass('active completed');
            $(this).removeClass('active-label');

            if (stepNum === self.currentStep) {
                circle.addClass('active');
                $(this).addClass('active-label');
            } else if (self.state.completedSteps[stepNum]) {
                circle.addClass('completed');
            }
        });

        // Update connecting lines
        $('.wizard-step-line').each(function() {
            var afterStep = parseInt($(this).attr('data-after'));
            $(this).toggleClass('completed', !!self.state.completedSteps[afterStep]);
        });
    },

    // ========================================================
    // FOOTER BUTTON STATE
    // ========================================================

    _updateFooter: function() {
        var isFirst = (this.currentStep === 1);
        var isLast = (this.currentStep === this.totalSteps);

        $('#wizard-back-btn').prop('disabled', isFirst);
        $('#wizard-next-btn').toggle(!isLast);
        $('#wizard-import-btn').toggle(isLast);
        $('#wizard-skip-btn').toggle(!isLast);
    },

    // ========================================================
    // WRITE BACK TO GUI & IMPORT
    // ========================================================

    writeBackAndImport: function() {
        // 1. Title
        if (this.state.wizardTitle && this.state.wizardTitle !== this.state.originalTitle) {
            $('#shadow #nameAll').val(this.state.wizardTitle);
            // Also sync description tab title
            var descTabTitle = document.getElementById('descTabTitle');
            if (descTabTitle) descTabTitle.value = this.state.wizardTitle;
        }

        // 2. Description (with video embed prepended if selected)
        var descHtml = this.state.descriptionSource === 'ai' && this.state.wizardDescription
            ? this.state.wizardDescription
            : null;

        // Build video embed HTML from selected videos
        var videoEmbed = WizardSteps.images._buildVideoEmbedHtml();
        if (videoEmbed) {
            var baseDesc = descHtml || (function() {
                try {
                    if ($.fn.trumbowyg && $('#shadow #description').data('trumbowyg')) {
                        return $('#shadow #description').trumbowyg('html') || '';
                    }
                    return $('#shadow #description').val() || '';
                } catch(e) { return $('#shadow #description').val() || ''; }
            })();
            descHtml = videoEmbed + '<br>' + baseDesc;
        }

        if (descHtml) {
            try {
                if ($.fn.trumbowyg && $('#shadow #description').data('trumbowyg')) {
                    $('#shadow #description').trumbowyg('html', descHtml);
                } else {
                    $('#shadow #description').val(descHtml);
                }
            } catch(e) {
                $('#shadow #description').val(descHtml);
            }
        }

        // 3. Images — sync back to ImportifyImageManager or DOM
        if (window.ImportifyImageManager && ImportifyImageManager._images.length > 0 && this.state.images.length) {
            for (var i = 0; i < this.state.images.length; i++) {
                var img = this.state.images[i];
                if (i < ImportifyImageManager._images.length) {
                    ImportifyImageManager._images[i].checked = img.included;
                }
            }
            ImportifyImageManager.syncToProduct();
        } else if (this.state.images.length) {
            // DOM fallback for scrapers that don't use ImportifyImageManager
            var wizImgs = this.state.images;
            $('#shadow #importify_images .flexes').each(function() {
                var src = $(this).find('img').first().attr('src');
                for (var wi = 0; wi < wizImgs.length; wi++) {
                    if (wizImgs[wi].src === src) {
                        var $cb = $(this).find('input[type="checkbox"]');
                        if ($cb.length) $cb.prop('checked', wizImgs[wi].included);
                        if (!wizImgs[wi].included) {
                            $(this).removeClass('selected');
                        } else {
                            $(this).addClass('selected');
                        }
                        break;
                    }
                }
            });
        }

        // 4. Tags
        if (this.state.tags) {
            $('#shadow #tagIn').val(this.state.tags);
        }

        // 5. Product Type
        if (this.state.productType) {
            $('#shadow #typeIn').val(this.state.productType);
        }

        // 6. Apply pricing — recalculate variant prices using wizard multiplier
        var mult = this.state.pricingMultiplier;
        var round99 = this.state.pricingRound99;
        var showCompare = this.state.pricingCompareAt;
        var baseCost = parseFloat($('#shadow #costInShop').val()) || 0;

        var _calcPrice = function(cost) {
            var p = cost * mult;
            if (round99) p = Math.floor(p) + 0.99;
            return parseFloat(p.toFixed(2));
        };
        var _calcCompare = function(price) {
            var c = price * 1.3;
            if (round99) c = Math.floor(c) + 0.99;
            return parseFloat(c.toFixed(2));
        };

        if (window.product && product.product && product.product.variants) {
            for (var vi = 0; vi < product.product.variants.length; vi++) {
                var vr = product.product.variants[vi];
                var vCost = parseFloat(vr.cost || baseCost) || 0;
                vr.price = _calcPrice(vCost).toFixed(2);
                if (showCompare) {
                    vr.compare_at_price = _calcCompare(parseFloat(vr.price)).toFixed(2);
                }
            }
        }

        // Update main price input
        var mainPrice = _calcPrice(baseCost);
        $('#shadow #priceInputElm').val(mainPrice.toFixed(2));
        if (showCompare) {
            var mainCompare = _calcCompare(mainPrice);
            $('#shadow #oldPriceInputElm').val(mainCompare.toFixed(2));
        }

        // 7. SEO metafields — store on window for addProduct() to pick up
        //    (no GUI fields exist for page title / meta description)
        window._wizardSeoMeta = null;
        var _seoPageTitle = (this.state.wizardTitle || '').trim();
        var _seoMetaDesc  = (this.state.metaDescription || '').trim().substring(0, 160);
        if (_seoPageTitle || _seoMetaDesc) {
            window._wizardSeoMeta = {};
            if (_seoPageTitle) window._wizardSeoMeta.pageTitle = _seoPageTitle;
            if (_seoMetaDesc)  window._wizardSeoMeta.metaDescription = _seoMetaDesc;
        }

        // 8. Close wizard overlay
        this.close();

        // 8. Trigger the existing import via the Add to Store button
        setTimeout(function() {
            $('#shadow #addBtnSec').trigger('click');
        }, 200);
    },

    // ========================================================
    // SCORE CALCULATION
    // ========================================================

    calculateScore: function() {
        var score = 0;
        var breakdown = {};

        // Title: 20 pts if changed or explicitly confirmed
        if (this.state.completedSteps[1] && this.state.wizardTitle !== this.state.originalTitle) {
            score += 20;
            breakdown.title = 20;
        } else if (this.state.completedSteps[1]) {
            score += 10; // visited and confirmed original
            breakdown.title = 10;
        } else {
            breakdown.title = 0;
        }

        // Description: 25 pts
        if (this.state.completedSteps[2] && this.state.descriptionSource === 'ai') {
            score += 25;
            breakdown.description = 25;
        } else if (this.state.completedSteps[2]) {
            score += 12;
            breakdown.description = 12;
        } else {
            breakdown.description = 0;
        }

        // Images: 15 pts if visited
        if (this.state.visitedSteps[3]) {
            score += 15;
            breakdown.images = 15;
        } else {
            breakdown.images = 0;
        }

        // Pricing: 15 pts if visited
        if (this.state.visitedSteps[4]) {
            score += 15;
            breakdown.pricing = 15;
        } else {
            breakdown.pricing = 0;
        }

        // SEO: up to 25 pts
        var seoScore = 0;
        if (this.state.tags) seoScore += 10;
        if (this.state.productType) seoScore += 10;
        if (this.state.metaDescription) seoScore += 5;
        breakdown.seo = seoScore;
        score += seoScore;

        return { score: score, breakdown: breakdown };
    },

    // ========================================================
    // EVENT BINDING
    // ========================================================

    _bindEvents: function() {
        var self = this;

        // Close
        $('#wizard-close-btn').on('click', function() { self.close(); });

        // Navigation
        $('#wizard-next-btn').on('click', function() { self.nextStep(); });
        $('#wizard-back-btn').on('click', function() { self.prevStep(); });
        $('#wizard-skip-btn').on('click', function() { self.skipStep(); });
        $('#wizard-import-btn').on('click', function() { self.writeBackAndImport(); });

        // Click step indicator to jump
        $('.wizard-step-item').on('click', function() {
            var stepNum = parseInt($(this).attr('data-step'));
            if (stepNum <= self.currentStep || self.state.completedSteps[stepNum] || self.state.visitedSteps[stepNum]) {
                self.goToStep(stepNum);
            }
        });

        // Close on overlay background click — require real user clicks only
        // (mousedown + mouseup both on the overlay background, ignores synthetic/bubbled clicks)
        var _overlayMouseDownTarget = null;
        $('#importify-wizard-overlay').on('mousedown', function(e) {
            _overlayMouseDownTarget = e.target;
        });
        $('#importify-wizard-overlay').on('click', function(e) {
            if (e.target === this && _overlayMouseDownTarget === this && e.isTrigger == null) {
                self.close();
            }
            _overlayMouseDownTarget = null;
        });

        // Escape key — only when the wizard or its children have focus,
        // or when no AliExpress input/textarea/select is focused.
        // Also ignore synthetic dispatched events (no isTrusted flag).
        $(document).on('keydown.importifyWizard', function(e) {
            if (e.key === 'Escape' && self._loaded) {
                // Ignore synthetic keyboard events dispatched by page scripts
                if (e.originalEvent && e.originalEvent.isTrusted === false) return;
                // Don't close if an AliExpress input/select/textarea outside our overlay is focused
                var active = document.activeElement;
                if (active && active.closest && !active.closest('#importify-wizard-overlay') &&
                    (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.tagName === 'SELECT')) {
                    return;
                }
                self.close();
                $(document).off('keydown.importifyWizard');
            }
        });

        // Personalize button — open shared popup for editing
        $('#wizard-personalize-btn').on('click', function() {
            if (window.ImportifyAISettings) {
                var oldBrand = self._setupData ? self._setupData.brandName : '';
                ImportifyAISettings.openPopup({
                    showLanguage: true,
                    onClose: function() {
                        // Reload settings and re-apply to wizard state
                        ImportifyAISettings.load(function(data) {
                            self._setupData = data;
                            self._applySetupToState();
                            // If brand changed while on title step, regenerate
                            if (oldBrand !== data.brandName && self.currentStep === 1) {
                                WizardSteps.title.generateSuggestions();
                            }
                        });
                    }
                });
            }
        });

        // Delegate step-specific events
        WizardSteps.bindAll();
    }
};
