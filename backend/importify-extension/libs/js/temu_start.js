let script = document.createElement("script");
script.type = "text/javascript";
script.src = chrome.runtime.getURL('/libs/js/temu_intercept.js');
document.head.appendChild(script);