function googleTranslateElementInit() {
    translate_object = new google.translate.TranslateElement({
        pageLanguage: 'cn',
        includedLanguages: 'en,fr',
        layout: google.translate.TranslateElement.FloatPosition.TOP_LEFT
    }, 'google_translate_element');
};
window.checkGoogle = function () {
    var language_select = document.getElementsByClassName('goog-te-combo')[0];
    language_select.value = 'en';
    language_select.dispatchEvent(new Event('change'));
};
setTimeout(function () {
    checkGoogle();



}, 1000);