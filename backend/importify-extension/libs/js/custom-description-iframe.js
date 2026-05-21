intervalClose = setInterval( function() {
    if(!$('.descriptions-modal').hasClass('in') && !$('.description-update-edit').hasClass('in')) {
        clearInterval(intervalClose);
        try {
            chrome.runtime.sendMessage({
                command : "close-iframe"
            }, function(response) {
                // Handle potential error with chrome.runtime.lastError
                if (chrome.runtime.lastError) {
                    // close-iframe message error handled silently
                }
            });
            
            // Force templates to refresh when the iframe is closed
            // This ensures templates are loaded properly after extension reinstallation
            chrome.runtime.sendMessage({
                command: "RefreshCustomDescriptions"
            }, function(response) {
                // Handle potential error with chrome.runtime.lastError
                if (chrome.runtime.lastError) {
                    // RefreshCustomDescriptions message error handled silently
                }
            });
        } catch (e) {
            // message sending error handled silently
        }
    }
}, 1000);


