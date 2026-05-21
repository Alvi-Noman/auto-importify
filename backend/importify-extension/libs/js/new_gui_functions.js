function importifyCreateAddButton(ali_product_id = false) {
    // Check if button already exists
    if (document.querySelector('.importify-add-button-page')) {
        return;
    }
    
    // Create button element
    const addButton = document.createElement('button');
    if(ali_product_id)
    {
        addButton.id = "aliAddBundleButton";
        addButton.setAttribute("data-target-id", ali_product_id);
    }
    else
    {
        addButton.id = "addBtnCon";
    }
    addButton.className = 'importify-add-button-page';
    
    // Create plus icon container
    const iconContainer = document.createElement('div');
    iconContainer.className = 'importify-icon';
    
    // Create SVG icon using HTML directly for better compatibility
    iconContainer.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
    `;
    
    // Create text span
    const textSpan = document.createElement('span');
    textSpan.textContent = 'Add';
    textSpan.className = 'importify-text';
        
    // Create loader element
    const loader = document.createElement('div');
    loader.className = 'importify-loader';

    // Append elements to button
    addButton.appendChild(iconContainer);
    addButton.appendChild(textSpan);
    addButton.appendChild(loader);

    // Add button to body
    document.body.appendChild(addButton);
    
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
        // Apply saved theme to content page
        var theme = result.importifyTheme || 'dark';
        document.documentElement.setAttribute('data-importify-theme', theme);
        if (result.buttonColor) {
            addButton.style.backgroundColor = result.buttonColor;
        }
        
        if (result.textColor) {
            addButton.style.color = result.textColor;
        }
        
        if (result.buttonText) {
            textSpan.textContent = result.buttonText;
        }
        
        if (result.transparency) {
            addButton.style.opacity = result.transparency / 100;
        }
        
        if (result.cornerRadius) {
            addButton.style.borderRadius = result.cornerRadius + 'px';
        }
        
        if (result.buttonSize) {
            const scale = result.buttonSize / 100;
            if (result.buttonPosition && result.buttonPosition.includes('center')) {
                addButton.style.transform = `translateY(-50%) scale(${scale})`;
            } else {
                addButton.style.transform = `scale(${scale})`;
            }
        }
        
        if (result.buttonPosition) {
            // Remove all position classes
            addButton.classList.remove('original', 'top-left', 'top-right', 'bottom-left', 'bottom-right', 'center-left', 'center-right', 'sticky');
            // Add the selected position class
            addButton.classList.add(result.buttonPosition);
            
            // Handle sticky mode
            if (result.isSticky) {
                addButton.classList.add('sticky');
            }
        } else {
            addButton.classList.add('original'); // Default position
        }
        
        // Toggle plus icon visibility
        if (result.showPlusIcon !== undefined) {
            iconContainer.style.display = result.showPlusIcon ? 'flex' : 'none';
        }
    });
}

function importifyUpdateAddButton()
{
    const addButton = document.querySelector('.importify-add-button-page');
    if (addButton) {   
        chrome.storage.sync.get
        (
            [
            'buttonColor',
            'textColor',
            'buttonText',
            'transparency',
            'cornerRadius',
            'buttonSize',
            'buttonPosition',
            'showPlusIcon',
            'isSticky'
            ], 
            function(result) {
                const textSpan = addButton.querySelector('.importify-text');
                const iconContainer = addButton.querySelector('.importify-icon');
                const settings = result;
                
                addButton.style.backgroundColor = settings.buttonColor;
                addButton.style.color = settings.textColor;
                if (textSpan) textSpan.textContent = settings.buttonText;
                addButton.style.opacity = settings.transparency / 100;
                addButton.style.borderRadius = settings.cornerRadius + 'px';

                // Update button size
                const scale = settings.buttonSize / 100;
                if (settings.buttonPosition && settings.buttonPosition.includes('center')) {
                    addButton.style.transform = `translateY(-50%) scale(${scale})`;
                } else {
                    addButton.style.transform = `scale(${scale})`;
                }

                // Update position
                addButton.classList.remove('original','top-left', 'top-right', 'bottom-left', 'bottom-right', 'center-left', 'center-right', 'sticky');
                if (settings.buttonPosition) addButton.classList.add(settings.buttonPosition);

                // Handle sticky mode
                if (settings.isSticky) {
                    addButton.classList.add('sticky');
                }

                // Update plus icon visibility
                if (iconContainer) iconContainer.style.display = settings.showPlusIcon ? 'flex' : 'none';
            }
        );
    }
}

function importifySwitchAddButtonLoader()
{
    const addButton = document.querySelector('.importify-add-button-page');
    if (addButton) {
        addButton.classList.add('loading');
    }
}

chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
    if (request.action === 'updateButton') {
        const addButton = document.querySelector('.importify-add-button-page');
        if (addButton) {
            const textSpan = addButton.querySelector('.importify-text');
            const iconContainer = addButton.querySelector('.importify-icon');
            const settings = request.settings;
            
            addButton.style.backgroundColor = settings.buttonColor;
            addButton.style.color = settings.textColor;
            if (textSpan) textSpan.textContent = settings.buttonText;
            addButton.style.opacity = settings.transparency / 100;
            addButton.style.borderRadius = settings.cornerRadius + 'px';

            // Update button size
            const scale = settings.buttonSize / 100;
            if (settings.buttonPosition && settings.buttonPosition.includes('center')) {
                addButton.style.transform = `translateY(-50%) scale(${scale})`;
            } else {
                addButton.style.transform = `scale(${scale})`;
            }

            // Update position
            addButton.classList.remove('top-left', 'top-right', 'bottom-left', 'bottom-right', 'center-left', 'center-right', 'sticky');
            if (settings.buttonPosition) addButton.classList.add(settings.buttonPosition);

            // Handle sticky mode
            if (settings.isSticky) {
                addButton.classList.add('sticky');
            }

            // Update plus icon visibility
            if (iconContainer) iconContainer.style.display = settings.showPlusIcon ? 'flex' : 'none';
        }

        // Apply theme change if provided
        if (settings && settings.importifyTheme) {
            document.documentElement.setAttribute('data-importify-theme', settings.importifyTheme);
        }
    }
});