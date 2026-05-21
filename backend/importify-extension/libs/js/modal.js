var importifyVariantImage = '';

$('body').on('click', '#shadow .select-img',  function() {
    if($(this).attr('id') !== undefined)
        importifyVariantImage = $(this).find('>img');
    $('#shadow #select-img').css('display', 'inline-flex');
});
// When the user clicks on <span> (x), close the modal

$('body').on('click', '#shadow .close',  function() {
    $('#shadow #select-img').fadeOut();
});
// When the user clicks anywhere outside of the modal, close it
$('body').on('click', '#shadow', function($e) {
    if ($e.target.id.indexOf('select-img') > -1) {
        $("#shadow #select-img").attr("style","display:none!important;");
    }
});
$('body').on('click', '#shadow .modal-images-importify', function() {
    if(importifyVariantImage.length) {
        importifyVariantImage.attr('src', $(this).attr('src'));
        importifyVariantImage.closest('div').attr('data-selected', $(this).attr('value'));
        image_dropdown_chosed[importifyVariantImage.closest('tr').attr('data-key')] = $(this).attr('value');
        importifyVariantImage.attr("data-custom-image", $(this).attr('src'));
    }

    $("#shadow #select-img").attr("style","display:none!important;");
});

var selectedMainImageSrc = '';

function wrapMainImageVariants() {
    $('#shadow #select-main-img .main-image-variants').each(function() {
        if (!$(this).parent().hasClass('main-image-variant-wrap')) {
            $(this).wrap('<div class="main-image-variant-wrap"></div>');
        }
    });
}

$("body").on("click", "#shadow .mainImg img",
    function()
    {
        selectedMainImageSrc = '';
        wrapMainImageVariants();
        $('#shadow #select-main-img .main-image-variant-wrap').removeClass('selected-main-image');
        // Pre-select the current main image
        var currentSrc = $(this).attr('src');
        $('#shadow #select-main-img .main-image-variants').each(function() {
            if ($(this).attr('src') === currentSrc) {
                $(this).parent('.main-image-variant-wrap').addClass('selected-main-image');
                selectedMainImageSrc = currentSrc;
            }
        });
        $('#shadow #select-main-img').css('display', 'inline-flex');
    }
);

$("body").on("click", "#shadow .select-main-img-close",
    function()
    {
        selectedMainImageSrc = '';
        $("#shadow #select-main-img").attr("style","display:none!important;");
    }
);

// Click image to select (highlight) — do NOT apply yet
$("body").on("click", "#shadow #select-main-img .main-image-variants",
    function()
    {
        $('#shadow #select-main-img .main-image-variant-wrap').removeClass('selected-main-image');
        $(this).parent('.main-image-variant-wrap').addClass('selected-main-image');
        selectedMainImageSrc = $(this).attr("src");
    }
);

// Confirm button applies the selected image
$("body").on("click", "#shadow .select-main-img-confirm",
    function()
    {
        if (selectedMainImageSrc) {
            // Use ImportifyImageManager for persistent main image swap
            if (window.ImportifyImageManager && ImportifyImageManager._images.length > 0) {
                var newMainIndex = ImportifyImageManager.findBySrc(selectedMainImageSrc);
                if (newMainIndex > 0) {
                    ImportifyImageManager.setMainImage(newMainIndex);
                    rebuildImagesDom();
                } else {
                    // Fallback: direct DOM update (image not found in manager)
                    $("#shadow .mainImg img").attr("src", selectedMainImageSrc);
                    $("#shadow #main_image_path").val(selectedMainImageSrc.replace("_.webp",""));
                    $("#shadow #importify_images img[src='"+selectedMainImageSrc+"']").attr("src", $("#shadow #importify_images .main-image img").attr("src"));
                    $("#shadow #importify_images .main-image img").attr("src", selectedMainImageSrc);
                }
            } else {
                // Fallback: old visual-only swap if manager not initialized
                $("#shadow .mainImg img").attr("src", selectedMainImageSrc);
                $("#shadow #main_image_path").val(selectedMainImageSrc.replace("_.webp",""));
                $("#shadow #importify_images img[src='"+selectedMainImageSrc+"']").attr("src", $("#shadow #importify_images .main-image img").attr("src"));
                $("#shadow #importify_images .main-image img").attr("src", selectedMainImageSrc);
            }
        }
        selectedMainImageSrc = '';
        $('#shadow #select-main-img').fadeOut();
    }
);

$("body").on("click", "#shadow #importify_images .main-image",
    function()
    {
        selectedMainImageSrc = '';
        wrapMainImageVariants();
        $('#shadow #select-main-img .main-image-variant-wrap').removeClass('selected-main-image');
        // Pre-select the current main image
        var currentSrc = $(this).find('img').attr('src');
        $('#shadow #select-main-img .main-image-variants').each(function() {
            if ($(this).attr('src') === currentSrc) {
                $(this).parent('.main-image-variant-wrap').addClass('selected-main-image');
                selectedMainImageSrc = currentSrc;
            }
        });
        $('#shadow #select-main-img').css('display', 'inline-flex');
    }
);

$("body").on("click", "#shadow .select-price-not-parsed-close",
    function()
    {
        $("#shadow #price_not_parsed").attr("style","display:none!important;");
    }
);

$("body").on("click", "#shadow .price_not_parsed_close",
    function()
    {
        $("#shadow #price_not_parsed").attr("style","display:none!important;");
    }
);


$("body").on("click", "#shadow .price_edit_close_button",
    function()
    {
        $("#shadow #price_edit_modal").attr("style","display:none!important;");
    }
);

$("body").on("click", "#shadow .edit_cost",
    function()
    {
        chrome.runtime.sendMessage({
            command: "remeberEditBox",
            action: "get"
            }, 
            function (result) 
            {
                if(result.show_box)
                {
                    $("#shadow #price_edit_modal").attr("style","display:inline-flex;");
                }
                else
                {
                    $("#shadow #costInShop").removeClass("input-disabled");
                    $("#shadow .input-disabled-click").remove();
                }
            }
        );
    }
);

$("body").on("click", "#shadow .price_edit_ok_button",
    function()
    {
        $("#shadow #costInShop").removeClass("input-disabled");
        $("#shadow .input-disabled-click").remove();
        $("#shadow #price_edit_modal").attr("style","display:none!important;");
    }
);

$("body").on("click", "#shadow #remind_cost_checkbox",
    function()
    {
        if($(this).is(":checked"))
        {
            chrome.runtime.sendMessage({
            command: "remeberEditBox",
            action: "set",
            value: "true"
            }, 
            function (result) 
            {
            });
        }
        else
        {
            chrome.runtime.sendMessage({
            command: "remeberEditBox",
            action: "set",
            value: "false"
            }, 
            function (result) 
            {
            });
        }
    }
);