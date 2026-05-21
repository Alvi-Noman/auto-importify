window.importifyAutofillCountry = "normal";
window.importifyStateOther = false;
window.importifyFrenchZip = 0;
window.importifyAliexpressAddressFormType;

function setAliexpressAddressOld(address){
    var provinceProcessed = false;
    try{
        $("a:contains('Add a new address')").first()[0].click();
    }catch(e){
        try{
            $("a:contains('Edit')")[0].click();
        }catch(e){
        }
    }

    address.Province = $.trim(address.Province);
    address.City = $.trim(address.City);
    address.Country = $.trim(address.Country);
    try{

        setTimeout(function () {
            if($('.sa-country').find('option[value="'+address.Country+'"]').length)
                $('.sa-country').find('option[value="'+address.Country+'"]').prop('selected', true);

            else {
                $('.sa-country').val(address.Country);
            }

            setTimeout(function () {
                $('.sa-country')[0].dispatchEvent(new Event('change'));
            }, 200);

        }, 300);



        setTimeout(function () {
            if(address.Province && address.Province!='None'){
                $("label:contains('Province')").parent().find('select').attr('value', address.Province)[0];
                if( $("label:contains('Province')").parent().find('select> option[value="'+address.Province+'"]').length) {
                    $("label:contains('Province')").parent().find('select> option[value="'+address.Province+'"]').prop('selected', true)[0].dispatchEvent(new Event('change'));
                }
                if( $("label:contains('Province')").length){
                    $("label:contains('Province')").parent().find("input").val(address.Province);
                    $("label:contains('Province')").parent().find("input")[0].dispatchEvent(new Event('change'));
                }else if($("label:contains('Staat/Provinz/Region:')")){
                    $("label:contains('Staat/Provinz/Region:')").parent().find("input").val(address.Province);
                    $("label:contains('Staat/Provinz/Region:')").parent().find("input")[0].dispatchEvent(new Event('change'));
                }
            } else{
                address.Province = 'Other';
                $('<option value = '+address.Province+' style="display:none">'+address.Province+'</option>').appendTo('.sa-province-wrapper select');
                if($("label:contains('Province')").length){
                    $("label:contains('Province')").parent().find("select").css("display","none");
                    $("label:contains('Province')").parent().find("select").val(address.Province);
                    if($("label:contains('Province')").parent().find("select").length){
                        $("label:contains('Province')").parent().find("select")[0].dispatchEvent(new Event('change'));
                    }
                    $("label:contains('Province')").parent().find("input").css("display","inline-block");
                    $("label:contains('Province')").parent().find("input").val(address.Province);
                    if($("label:contains('Province')").parent().find("input").length){
                        $("label:contains('Province')").parent().find("input")[0].dispatchEvent(new Event('change'));
                    }
                    provinceProcessed = true;
                }else if($("label:contains('Staat/Provinz/Region:')").length){
                    $("label:contains('Staat/Provinz/Region:')").parent().find("select").css("display","none");
                    $("label:contains('Staat/Provinz/Region:')").parent().find("select").val(address.Province);
                    if($("label:contains('Staat/Provinz/Region:')").parent().find("select").length){
                        $("label:contains('Staat/Provinz/Region:')").parent().find("select")[0].dispatchEvent(new Event('change'));
                    }
                    $("label:contains('Staat/Provinz/Region:')").parent().find("input").css("display","inline-block");
                    $("label:contains('Staat/Provinz/Region:')").parent().find("input").val(address.Province);
                    if($("label:contains('Staat/Provinz/Region:')").parent().find("input").length){
                        $("label:contains('Staat/Provinz/Region:')").parent().find("input")[0].dispatchEvent(new Event('change'));
                    }
                    provinceProcessed = true;
                }
            }
            setTimeout(function () {
                $("input[name='contactPerson']").val(address.First_name + " " + address.Last_name);
                $("input[name='address']").val(address.Address1);
                $("input[name='address2']").val(address.Address2);
                $("input[name='zip']").val(address.Zip);
                if (address.Phone) {
                    var phone = address.Phone;
                    phone = phone.split(' ');
                    if(phone.length < 2) {
                        phone = phone[0].split('-');
                    }
                    phone[0] = phone[0].replace(/\(/g, '');
                    phone[0] = phone[0].replace(/\)/g, '');
                    phone[0] = phone[0].replace(/\)/g, '');
                    if(phone.length >= 2) {
                        phone[1] = phone.slice(1);
                        phone[1] = phone[1].join('');
                        phone[1] = phone[1].replace(/-/g, '');
                        setTimeout(function () {
                            $("input[name='phoneCountry']").val(phone[0]);
                        },800)
                        $("input[name='mobileNo']").val(phone[1]);
                    } else  {
                        $("input[name='mobileNo']").val(phone[0]);
                    }
                }
                $("input[name='city']").val(address.City).change();
                var select =  $("input[name='city']").closest('div').find('select');
                if(select.length) {
                    var selected = false;
                    select.find('> option').each(function(){
                        if($(this).attr('value').toLowerCase() == address.City.toLowerCase()) {
                            select.val(address.City);
                            $(this).prop('selected', true);
                            select[0].dispatchEvent(new Event("change"));
                            selected = true;
                            return false;
                        }
                    });
                    if(!selected) {
                        select.find('> option').each(function(){
                            if($(this).attr('value').toLowerCase().indexOf(address.City.toLowerCase()) > -1) {
                                select.val(address.City);
                                $(this).prop('selected', true);
                                select[0].dispatchEvent(new Event("change"));
                                selected = true;
                                return false;
                            }
                        });
                    }
                } else {
                    if(!tried_second) {
                        setTimeout(function () {
                            tried_second = true;
                            $('#addOrder').trigger('click');
                        }, 100);
                    }
                }
            }, 1200);
        }, 2200);
    }catch(e){}
}

window.setAliexpressAddressSecondPart = function(address)
{

    if(window.importifyAutofillCountry == "france")
    {
        var item_to_set = $(".deliver-address-form .form-section").eq(0).find("input").eq(0)[0];
        importifyAutofillElement(item_to_set, address.First_name + " " + address.Last_name);
        item_to_set = $(".deliver-address-form .form-section").eq(1).find("input").eq(4)[0];
        importifyAutofillElement(item_to_set, address.Address1);
        item_to_set = $(".deliver-address-form .form-section").eq(1).find("input").eq(5)[0];
        importifyAutofillElement(item_to_set, address.Address2);

        // Phone number check
        var phone_number = address.Phone;
        if(address.Phone.indexOf("+33") > -1)
        {
            phone_number = address.Phone.replace("+33","").trim();
        }

        if(address.Phone.indexOf("0033") > -1)
        {
            phone_number = address.Phone.replace("0033","").trim();
        }

        item_to_set = $(".deliver-address-form .form-section").eq(0).find("input").eq(2)[0];
        importifyAutofillElement(item_to_set, phone_number);

        item_to_set = $(".deliver-address-form .form-section").eq(0).find("input").eq(2).parent().prev().find("input")[0];
        importifyAutofillElement(item_to_set, "+33");

        setTimeout(function(){$(".deliver-address-form button.warning-btn").trigger('click');},2000);

        return;
    }

    if(window.importifyAutofillCountry == "us")
    {
        var item_to_set = $("#address_section .section-body .next-row").eq(2).find(".next-col").eq(2).find("input")[0];
        importifyAutofillElement(item_to_set, address.Zip);
        // item_to_set = $(".deliver-address-form .form-section").eq(1).find(".next-col").eq(0).find("input")[0];
        // importifyAutofillElement(item_to_set, address.First_name + " " + address.Last_name);

        // Autofill Name
        importifyAutofillElement($(".pl-address-model-cls-pc .deliver-address-wrap .form-section").eq(1).find("input").eq(0)[0], address.First_name);
        importifyAutofillElement($(".pl-address-model-cls-pc .deliver-address-wrap .form-section").eq(1).find("input").eq(1)[0], address.Last_name);

        item_to_set = $("#address_section .section-body .next-row").eq(1).find(".next-col").eq(0).find("input")[0];
        importifyAutofillElement(item_to_set, address.Address1);
        item_to_set = $("#address_section .section-body .next-row").eq(1).find(".next-col").eq(1).find("input")[0];
        importifyAutofillElement(item_to_set, address.Address2);

        // Phone number check
        if(address.Phone != null)
        {
            var phone_number = address.Phone;
            if(address.Phone.indexOf("+1") > -1)
            {
                phone_number = address.Phone.replace("+1","").trim();
            }

            if(address.Phone.indexOf("001") > -1)
            {
                phone_number = address.Phone.replace("001","").trim();
            }

            if(phone_number.indexOf("-") > -1)
            {
                phone_number = phone_number.replaceAll("-","");
            }

            if(phone_number.indexOf(" ") > -1)
            {
                phone_number = phone_number.replaceAll(" ","");
            }

            item_to_set = $(".pl-address-model-cls-pc .deliver-address-wrap .form-section").eq(1).find("input").eq(3)[0];
            importifyAutofillElement(item_to_set, phone_number);

            item_to_set = $(".pl-address-model-cls-pc .deliver-address-wrap .form-section").eq(1).find("input").eq(2)[0];
            importifyAutofillElement(item_to_set, "+1");
        }

        setTimeout(function(){$(".pl-address-model-cls-pc .deliver-address-wrap button").eq(0).trigger('click');},1000);

        return;
    }

    // Version 3 Autofill
    if($(".pl-address-model-cls-pc .deliver-address-wrap").length > 0)
    {
        // New Version Autofill
        if($(".pl-address-model-cls-pc .deliver-address-wrap .form-section").eq(1).find(".sdk-country-flag").length > 0 && $(".pl-address-model-cls-pc .deliver-address-wrap .form-section").eq(1).html().indexOf(address.Country) > -1)
        {
            importifyAutofillElement($(".pl-address-model-cls-pc .deliver-address-wrap .form-section").eq(0).find("input").eq(0)[0], address.First_name+""+address.Last_name);

            importifyAutofillElement($(".pl-address-model-cls-pc .deliver-address-wrap .form-section").eq(1).find("input").eq(0)[0], address.Address1);
            importifyAutofillElement($(".pl-address-model-cls-pc .deliver-address-wrap .form-section").eq(1).find("input").eq(1)[0], address.Address2);

            importifyAutofillElement($(".pl-address-model-cls-pc .deliver-address-wrap .form-section").eq(1).find(".next-row").eq(1).find("input").eq(3)[0], address.Zip);

            // Autofill Phone
            if (address.Phone)
            {
                var phone_data = address.Phone.split(' ');
                var phone_code = phone_data[0].replace("(","");
                phone_code = phone_code.replace(")","");
                var phone = phone_data[phone_data.length-1];
                if(localStorage.getItem('FullFillOverride') == 1){
                    phone_code =localStorage.getItem('FullFillCountrycode');
                    phone =localStorage.getItem('FullFillNumber');
                }

                importifyAutofillElement($(".pl-address-model-cls-pc .deliver-address-wrap .form-section").eq(0).find("input").eq(2)[0], phone);
                if(phone_code.length > 0 && phone !== phone_code)
                {
                    importifyAutofillElement($(".pl-address-model-cls-pc .deliver-address-wrap .form-section").eq(0).find("input").eq(1)[0], phone_code);
                }
            }
        }
        else
        {
            if($(".pl-address-model-cls-pc .deliver-address-wrap .form-section").eq(0).find(".sdk-country-flag").length > 0 && $(".pl-address-model-cls-pc .deliver-address-wrap .form-section").eq(0).html().indexOf(address.Country) > -1)
            {
                // Autofill Name
                importifyAutofillElement($(".pl-address-model-cls-pc .deliver-address-wrap .form-section").eq(1).find("input").eq(0)[0], address.First_name + address.Last_name);
            }
            else
            {
                // Autofill Name
                importifyAutofillElement($(".pl-address-model-cls-pc .deliver-address-wrap .form-section").eq(1).find("input").eq(0)[0], address.First_name);
                importifyAutofillElement($(".pl-address-model-cls-pc .deliver-address-wrap .form-section").eq(1).find("input").eq(1)[0], address.Last_name);
            }
            
            // Autofill Address
            importifyAutofillElement($(".pl-address-model-cls-pc .deliver-address-wrap .form-section").eq(2).find("input").eq(0)[0], address.Address1);
            importifyAutofillElement($(".pl-address-model-cls-pc .deliver-address-wrap .form-section").eq(2).find("input").eq(1)[0], address.Address2);
            importifyAutofillElement($(".pl-address-model-cls-pc .deliver-address-wrap .form-section").eq(2).find(".next-row").eq(1).find("input").eq(2)[0], address.Zip);

            // Autofill Phone
            if (address.Phone)
            {
                var phone_data = address.Phone.split(' ');
                var phone_code = phone_data[0].replace("(","");
                phone_code = phone_code.replace(")","");
                var phone = phone_data[phone_data.length-1];
                if(localStorage.getItem('FullFillOverride') == 1){
                    phone_code =localStorage.getItem('FullFillCountrycode');
                    phone =localStorage.getItem('FullFillNumber');
                }

                if($(".pl-address-model-cls-pc .deliver-address-wrap .form-section").eq(0).find(".sdk-country-flag").length > 0 && $(".pl-address-model-cls-pc .deliver-address-wrap .form-section").eq(0).html().indexOf(address.Country) > -1)
                {
                    importifyAutofillElement($(".pl-address-model-cls-pc .deliver-address-wrap .form-section").eq(1).find("input").eq(2)[0], phone);
                    if(phone_code.length > 0 && phone !== phone_code)
                    {
                        importifyAutofillElement($(".pl-address-model-cls-pc .deliver-address-wrap .form-section").eq(1).find("input").eq(1)[0], phone_code);
                    }
                }
                else
                {
                    importifyAutofillElement($(".pl-address-model-cls-pc .deliver-address-wrap .form-section").eq(1).find("input").eq(3)[0], phone);
                    if(phone_code.length > 0 && phone !== phone_code)
                    {
                        importifyAutofillElement($(".pl-address-model-cls-pc .deliver-address-wrap .form-section").eq(1).find("input").eq(2)[0], phone_code);
                    }
                }
            }
        }


        

        setTimeout(function(){$(".pl-address-model-cls-pc .deliver-address-wrap button").eq(0).trigger('click');},1000);
        return true;
    }

    autofillField('contactPerson', address.First_name + " " + address.Last_name);
    autofillField('address', address.Address1);
    autofillField('address2', address.Address2);
    autofillField('zip', address.Zip);

    if (address.Phone)
    {
        var phone_data = address.Phone.split(' ');
        var phone_code = phone_data[0].replace("(","");
        phone_code = phone_code.replace(")","");
        var phone = phone_data[phone_data.length-1];
        if(localStorage.getItem('FullFillOverride') == 1){
            phone_code =localStorage.getItem('FullFillCountrycode');
            phone =localStorage.getItem('FullFillNumber');
        }
        if(localStorage.getItem('FullFillText')){
            document.querySelector('.message-container div[ae_button_type="message_for_seller"]').click()
            setTimeout(function () {
                $('textarea[ae_button_type="message"]').val(localStorage.getItem('FullFillText'))
                autofillFieldArea(true,localStorage.getItem('FullFillText'))
            },200)
        }
        autofillField('mobileNo', phone);
        if(phone_code.length > 0 && phone !== phone_code)
        {
            autofillField('phoneCountry', phone_code);
        }
    }

    setTimeout(function(){$('button[ae_button_type="confirm"]').trigger('click');},1000);
    return true;
}

window.autofillAliexpressAddressNew = function(address)
{
    if($(".shipping-info.new-style").length > 0)
    {
        var targetNode = $("body")[0];
        var config = {childList: true, subtree: true };
        var callback = function(mutationsList, observer)
        {
            for(var i=0; i < mutationsList.length; i++)
            {
                if(mutationsList[i].target.nodeName.toLowerCase() == "em" && typeof(mutationsList[i].addedNodes) != "undefined" && mutationsList[i].addedNodes.length > 0)
                {
                    if(mutationsList[i].addedNodes[0].className == "country-item")
                    {
                        observer.disconnect();
                        setTimeout(function(){autofillAliexpressCountry(address);},2000);
                        return true;
                    }
                }
                else if(mutationsList[i].target.nodeName.toLowerCase() == "body" && typeof(mutationsList[i].addedNodes) != "undefined" && mutationsList[i].addedNodes.length > 0 )
                {
                    if(mutationsList[i].addedNodes[0].className == "next-overlay-wrapper")
                    {
                        observer.disconnect();
                        setTimeout(function(){autofillAliexpressAddress(address);},2000);
                        return true;
                    }
                }
            }
        }
        var observer = new MutationObserver(callback);
        observer.observe(targetNode, config);

        $(".address-list-opt button").first().click();
    }
    else if($(".placeorder-wrap").length > 0)
    {
        var targetNode = $("body")[0];
        var config = {childList: true, subtree: true };
        var callback = function(mutationsList, observer)
        {
            for(var i=0; i < mutationsList.length; i++)
            {
                 if(mutationsList[i].target.nodeName.toLowerCase() == "div" && typeof(mutationsList[i].addedNodes) != "undefined" && mutationsList[i].addedNodes.length > 0 )
                {
                    if(mutationsList[i].addedNodes[0].className == "comet-modal-wrap")
                    {
                        observer.disconnect();
                        setTimeout(function(){autofillAliexpressAddress(address);},2000);
                        return true;
                    }
                }
            }
        }
        var observer = new MutationObserver(callback);
        observer.observe(targetNode, config);

        setTimeout(function(){$(".placeorder-wrap .pl-address-item-container").first().find("a")[0].click();},1000);
    }
    else
    {
        autofillAliexpressAddress(address);
    }
}

window.autofillAliexpressAddress = function(address)
{
    
    if($(".shipping-info .collapse-header .arrow-down").length > 0)
    {
        $(".shipping-info .collapse-header .arrow-down").trigger("click");

        if($(".card-container .address-item:first button[ae_button_type='edit']").length > 0)
        {
            var targetNode = $(".card-container .shipping-info")[0];
            var config = {childList: true, subtree: true };
            var callback = function(mutationsList, observer)
            {
                for(var mutation of mutationsList)
                {
                    if (mutation.type == 'childList')
                    {
                        if(mutation.target.localName == "em" && mutation.target.innerHTML.indexOf("country-name") > 0 && mutation.addedNodes.length > 0)
                        {
                            setTimeout(function(){autofillAliexpressCountry(address);},2000);
                            observer.disconnect();
                            return true;
                        }
                        else if(mutation.target.className == "next-loading next-loading-inline" && mutation.removedNodes.length > 0)
                        {
                            if($(".addr-select-container .search-select:first em .country-item").length > 0)
                            {
                                setTimeout(function(){autofillAliexpressCountry(address);},7000);
                                observer.disconnect();
                                return true;
                            }
                        }
                        else if(mutation.addedNodes.length > 0 && mutation.addedNodes[0].innerHTML.indexOf("deliver-address-form") > -1)
                        {
                            setTimeout(function(){autofillAliexpressCountry(address);},2000);
                            observer.disconnect();
                            return true;
                        }
                    }
                }
            };
            var observer = new MutationObserver(callback);
            observer.observe(targetNode, config);

            $(".card-container .address-item:first button[ae_button_type='edit']").trigger("click");
        }
        else
        {
            if($(".address-list-opt button").length > 0)
            {
                var targetNode = $(".card-container .shipping-info")[0];
                var config = {childList: true, subtree: true };
                var callback = function(mutationsList, observer)
                {
                    for(var mutation of mutationsList)
                    {
                        if (mutation.type == 'childList')
                        {
                            if(mutation.target.localName == "em" && mutation.target.innerHTML.indexOf("country-name") > 0 && mutation.addedNodes.length > 0)
                            {
                                setTimeout(function(){autofillAliexpressCountry(address);},2000);
                                observer.disconnect();
                                return true;
                            }
                            else if(mutation.target.className == "next-loading next-loading-inline" && mutation.removedNodes.length > 0)
                            {
                                if($(".addr-select-container .search-select:first em .country-item").length > 0)
                                {
                                    setTimeout(function(){autofillAliexpressCountry(address);},7000);
                                    observer.disconnect();
                                    return true;
                                }
                            }
                            else
                            {
                                setTimeout(function(){autofillAliexpressCountry(address);},7000);
                            }
                        }
                    }
                };
                var observer = new MutationObserver(callback);
                observer.observe(targetNode, config);

                $(".address-list-opt button:first").trigger("click");
            }
            else
            {
                setTimeout(function(){autofillAliexpressCountry(address);},5000);
            }
        }
    }
    else if($(".next-dialog-body .address-list ul li").length > 0)
    {
        if($(".next-dialog-body .address-list .address-content:first button[ae_button_type='edit']").length > 0)
        {
            var targetNode = $(".next-dialog-body")[0];
            var config = {childList: true, subtree: true };
            var callback = function(mutationsList, observer)
            {
                for(var mutation of mutationsList)
                {
                    if (mutation.type == 'childList')
                    {
                        if(mutation.target.localName == "em" && mutation.target.innerHTML.indexOf("country-name") > 0 && mutation.addedNodes.length > 0)
                        {
                            setTimeout(function(){autofillAliexpressCountry(address);},2000);
                            observer.disconnect();
                            return true;
                        }
                        else if(mutation.target.className == "next-loading next-loading-inline" && mutation.removedNodes.length > 0)
                        {
                            if($(".addr-select-container .search-select:first em .country-item").length > 0)
                            {
                                setTimeout(function(){autofillAliexpressCountry(address);},7000);
                                observer.disconnect();
                                return true;
                            }
                        }
                        else if(mutation.addedNodes.length > 0 && mutation.addedNodes[0].innerHTML.indexOf("deliver-address-form") > -1)
                        {
                            setTimeout(function(){autofillAliexpressCountry(address);},2000);
                            observer.disconnect();
                            return true;
                        }
                    }
                }
            };
            var observer = new MutationObserver(callback);
            observer.observe(targetNode, config);

            $(".next-dialog-body .address-list .address-content:first button[ae_button_type='edit']").trigger("click");
        }
    }
    else if($(".comet-modal-wrap .comet-modal-body .cm-address-list .cm-address-item").length > 0)
    {
        var targetNode = $(".comet-modal-wrap .pl-address-model-cls-pc .comet-modal-body")[0];
            var config = {childList: true, subtree: true };
            var callback = function(mutationsList, observer)
            {
                for(var mutation of mutationsList)
                {
                    if (mutation.type == 'childList')
                    {
                        if(mutation.target.localName == "em" && mutation.target.innerHTML.indexOf("country-name") > 0 && mutation.addedNodes.length > 0)
                        {
                            setTimeout(function(){autofillAliexpressCountry(address);},2000);
                            observer.disconnect();
                            return true;
                        }
                        else if(mutation.target.className == "next-loading next-loading-inline" && mutation.removedNodes.length > 0)
                        {
                            if($(".addr-select-container .search-select:first em .country-item").length > 0)
                            {
                                setTimeout(function(){autofillAliexpressCountry(address);},7000);
                                observer.disconnect();
                                return true;
                            }
                        }
                        else if(mutation.addedNodes.length > 0 && mutation.addedNodes[0].innerHTML.indexOf("deliver-address-form") > -1)
                        {
                            setTimeout(function(){autofillAliexpressCountry(address);},2000);
                            observer.disconnect();
                            return true;
                        }
                        else if(mutation.addedNodes.length > 0 && mutation.addedNodes[0].innerHTML.indexOf('id="country-selector"') > -1)
                        {
                            setTimeout(function(){autofillAliexpressCountry(address);},2000);
                            observer.disconnect();
                            return true;
                        }
                    }
                }
            };
            var observer = new MutationObserver(callback);
            observer.observe(targetNode, config);

            $(".comet-modal-wrap .comet-modal-body .cm-address-list .cm-address-item").first().find(".cm-address-item-content-wrapper").find(".cm-address-item-operate").find("span").first().find("a")[0].click();
    }
}

window.autofillAliexpressCountry = function(address)
{
    var countryName = getCountryName(address.Country);

    if(countryName == "France")
    {
        window.importifyAutofillCountry = "france";
    }

    if(countryName == "United States")
    {
        window.importifyAutofillCountry = "us";
    }

    if(address.Country == "ES")
    {
        window.importifyAutofillCountry = "es";
    }

    if(address.Country == "PT")
    {
        window.importifyAutofillCountry = "pt";
    }

    if(address.Country == "IL")
    {
        window.importifyAutofillCountry = "il"
    }

    if($(".shipping-info-dialog .next-dialog-body .zoro-ui-select").length > 0)
    {
        window.importifyAliexpressAddressFormType = "zoro";
    }

    if($(".shipping-info-dialog .next-dialog-body form.deliver-address-form").length)
    {
        window.importifyAliexpressAddressFormType = "version2";
    }

    if($(".comet-modal-wrap .comet-modal-body").length)
    {
        window.importifyAliexpressAddressFormType = "comet";
    }

    if(window.importifyAliexpressAddressFormType == "zoro")
    {
        // Checking if the current coutntry is the same as what is already selected
        if($(".shipping-info-dialog .next-dialog-body .country_for_select .country-name").text().trim().toLowerCase() == countryName.toLowerCase())
        {
            if(window.importifyAutofillCountry == "france")
            {
                setTimeout(function(){importifyAutofillFrenchZip(address);},5000);
            }
            else
            {
                setTimeout(function(){autofillAliexpressState(address);},5000);
            }

            return;
        }

        var country_element = $(".shipping-info-dialog .next-dialog-body")[0];
        var config = {childList: true, subtree: true, attributes: true};
        var country_callback = function(mutationsList, observer)
        {
            if(window.importifyAutofillCountry == "france")
            {
                setTimeout(function(){importifyAutofillFrenchZip(address);},5000);
            }
            else
            {
                setTimeout(function(){autofillAliexpressState(address);},5000);
            }

            observer.disconnect();
        }

        var observer = new MutationObserver(country_callback);
        observer.observe(country_element, config);

        $(".shipping-info-dialog .next-dialog-body .country_for_select .next-select-trigger").trigger("click");

        $(".shipping-info-dialog .next-dialog-body .country_for_select .next-overlay-wrapper ul li").each(
            function()
            {
                if($(this).text().trim().toLowerCase() == countryName.toLowerCase())
                {
                    $(this).trigger("click");
                    return false;
                }
            }
        );
    }


    if(window.importifyAliexpressAddressFormType == "version2")
    {
        // Checking if the current coutntry is the same as what is already selected
        if($(".shipping-info-dialog .next-dialog-body .default-select-wrap").first().find(".next-select-values em").text().trim().toLowerCase() == countryName.toLowerCase())
        {
            if(window.importifyAutofillCountry == "france")
            {
                setTimeout(function(){importifyAutofillFrenchZip(address);},5000);
            }
            else
            {
                setTimeout(function(){autofillAliexpressState(address);},5000);
            }

            return;
        }

        var country_element = $(".shipping-info-dialog .next-dialog-body")[0];
        var config = {childList: true, subtree: true, attributes: true};
        var country_callback = function(mutationsList, observer)
        {
            if(window.importifyAutofillCountry == "france")
            {
                setTimeout(function(){importifyAutofillFrenchZip(address);},5000);
            }
            else
            {
                setTimeout(function(){autofillAliexpressState(address);},5000);
            }

            observer.disconnect();
        }

        var observer = new MutationObserver(country_callback);
        observer.observe(country_element, config);

        $(".shipping-info-dialog .next-dialog-body .default-select-wrap ").first().find(".next-select-trigger").trigger("click");

        $(".next-overlay-wrapper").each(
            function()
            {
                if(typeof($(this).attr("style")) == "undefined")
                {
                    if($(this).find(".next-select-menu").length > 0)
                    {
                        $(this).find(".next-select-menu li").each(
                            function()
                            {
                                if($(this).text().trim().toLowerCase() == countryName.toLowerCase())
                                {
                                    $(this).trigger("click");
                                    return false;
                                }
                            }
                        );
                    }
                }
            }
        );
    }

    if(window.importifyAliexpressAddressFormType == "comet")
    {
        // Checking if the current coutntry is the same as what is already selected
        if($(".comet-modal-wrap .comet-modal-body #pl-address-edit form.deliver-address-form .default-select-wrap").first().find(".next-select-values em").text().trim().toLowerCase() == countryName.toLowerCase())
        {
            if(window.importifyAutofillCountry == "france")
            {
                setTimeout(function(){importifyAutofillFrenchZip(address);},5000);
            }
            else if(window.importifyAutofillCountry == "es")
            {
                setTimeout(function(){importifyAutofillSpainZip(address);},3000);
            }
            else if(window.importifyAutofillCountry == 'il')
            {
                if(address.Zip !== null)
                {
                    setTimeout(function(){importifyAutofillIsraelZip(address)},3000);
                }
                else
                {
                    setTimeout(function(){importifyAutofillIsraelStreet(address)},3000);
                }
            }
            else
            {
                setTimeout(function(){autofillAliexpressState(address);},5000);
            }

            return;
        }

        var country_element =  "";

        if($(".comet-modal-wrap .comet-modal-body #pl-address-edit .deliver-address-wrap").length > 0)
        {
            country_element = $(".comet-modal-wrap .comet-modal-body #pl-address-edit .deliver-address-wrap")[0];
        }

        if($(".comet-modal-wrap .comet-modal-body .address-form-wrap").length > 0)
        {
            country_element = $(".comet-modal-wrap .comet-modal-body .address-form-wrap")[0];
        }

        var config = {childList: true, subtree: true, attributes: true};
        var country_callback = function(mutationsList, observer)
        {
            if(window.importifyAutofillCountry == "france")
            {
                setTimeout(function(){importifyAutofillFrenchZip(address);},5000);
            }
            else if(window.importifyAutofillCountry == "es")
            {
                setTimeout(function(){importifyAutofillSpainZip(address);},3000);
            }
            else if(window.importifyAutofillCountry == "pt")
            {
                setTimeout(function(){importifyStartPtAutofill(address);},3000);
            }
            else if(window.importifyAutofillCountry == 'il')
            {
                if(address.Zip !== null)
                {
                    setTimeout(function(){importifyAutofillIsraelZip(address)},3000);
                }
                else
                {
                    setTimeout(function(){importifyAutofillIsraelStreet(address)},3000);
                }
            }
            else
            {
                setTimeout(function(){autofillAliexpressState(address);},5000);
            }

            observer.disconnect();
        }

        var observer = new MutationObserver(country_callback);
        observer.observe(country_element, config);

        if($(".comet-modal-wrap .comet-modal-body #pl-address-edit .deliver-address-wrap").length > 0)
        {
            $(".comet-modal-wrap .comet-modal-body #pl-address-edit form.deliver-address-form .default-select-wrap").first().find(".next-select-trigger").trigger("click");

            $(".next-overlay-wrapper").each(
                function()
                {
                    if(typeof($(this).attr("style")) == "undefined")
                    {
                        if($(this).find(".next-select-menu").length > 0)
                        {
                            $(this).find(".next-select-menu li").each(
                                function()
                                {
                                    if($(this).text().trim().toLowerCase() == countryName.toLowerCase())
                                    {
                                        $(this).trigger("click");
                                        return false;
                                    }
                                }
                            );
                        }
                    }
                }
            );
        }

        if($(".comet-modal-wrap .comet-modal-body .address-form-wrap").length > 0)
        {
            $(".comet-modal-wrap .comet-modal-body .address-form-wrap .address-selector-wrap").first().find(".next-select-trigger").trigger("click");

            $(".comet-modal-body .next-overlay-wrapper").each(
                function()
                {
                    if(typeof($(this).attr("style")) == "undefined")
                    {
                        if($(this).find(".dropdown-content").length > 0)
                        {
                            $(this).find(".dropdown-content li").each(
                                function()
                                {
                                    if($(this).text().trim().toLowerCase() == countryName.toLowerCase())
                                    {
                                        $(this).trigger("click");
                                        return false;
                                    }
                                }
                            );
                        }
                    }
                }
            );
        }

        
    }
}

window.autofillAliexpressState = function(address)
{
    var stateName = address.Province;


    if(window.importifyAutofillCountry == "france")
    {
        $(".deliver-address-form .form-section").each(
            function()
            {
                if($(this).find(".section-title").text().trim() == "adresse")
                {
                    $(this).attr("id", "address_section");
                }
            }
        );

        var state_element = $("#address_section .section-body .next-row").first().find(".next-col").eq(3)[0];
        var config = {childList: true, subtree: true, attributes: true};
        var state_callback = function(mutationsList, observer)
        {
            setTimeout(function(){autofillAliexpressCity(address);},3000);
            observer.disconnect();
        }

        var observer = new MutationObserver(state_callback);
        observer.observe(state_element, config);

        var state_item = $("#address_section .section-body .next-row").first().find(".next-col").eq(2).find("input")[0];

        importifyAutofillElement(state_item, stateName);

        if($(".next-overlay-inner.expandInDown").length > 0)
        {
            if($(".next-overlay-inner.expandInDown ul span").text().trim().indexOf("no item") > -1)
            {
                importifyAutofillElement(state_item, "Other");
                window.importifyStateOther = true;
            }

            $(".next-overlay-inner.expandInDown ul li").first().trigger("click");
        }

        return;
    }

    if(window.importifyAutofillCountry == "us")
    {
        $(".deliver-address-form .form-section").each(
            function()
            {
                if($(this).find(".section-title").text().trim() == "Address")
                {
                    $(this).attr("id", "address_section");
                }
            }
        );

        $("#address_section .text-button-container").click();

        setTimeout(function()
        {
            var state_element = $("#address_section .section-body .next-row").eq(2).find(".next-col").eq(1)[0];
            var config = {childList: true, subtree: true, attributes: true};
            var state_callback = function(mutationsList, observer)
            {
                setTimeout(function(){autofillAliexpressCity(address);},3000);
                observer.disconnect();
            }

            var observer = new MutationObserver(state_callback);
            observer.observe(state_element, config);

            var state_item = $("#address_section .section-body .next-row").eq(2).find(".next-col").eq(0).find("input")[0];

            if(state_item.attributes[0].value == address.Province)
            {
                observer.disconnect();
                setTimeout(function(){autofillAliexpressCity(address);},3000);
            }
            else
            {
                importifyAutofillElement(state_item, stateName);

                setTimeout(function()
                {
                    // if($(".next-overlay-wrapper.opened .next-overlay-inner").length > 0)
                    // {
                    //     if($(".next-overlay-wrapper.opened .next-overlay-inner ul span").text().trim().indexOf("no item") > -1)
                    //     {
                    //         importifyAutofillElement(state_item, "Other");
                    //         window.importifyStateOther = true;
                    //     }

                    //     $(".next-overlay-wrapper.opened .next-overlay-inner ul li").first().trigger("click");
                    // }

                    $(".next-overlay-wrapper.opened").each(
                        function()
                        {
                            if(typeof($(this).attr("style")) == "undefined")
                            {
                                if($(this).find(".next-overlay-inner ul span").text().trim().indexOf("no item") > -1)
                                {
                                    importifyAutofillElement(state_item, "Other");
                                    window.importifyStateOther = true;
                                }

                                $(this).find(".next-overlay-inner ul li").first().trigger("click");
                            }
                        }
                    );
                },1000);
            }
        },1500);

        return;
    }

    if(window.importifyAutofillCountry == "pt")
    {
        $(".deliver-address-form .form-section").eq(2).attr("id","address_section");

        var state_element = $("#address_section .section-body .next-row").eq(2).find(".next-col").eq(0)[0];
        var config = {childList: true, subtree: true, attributes: true};
        var state_callback = function(mutationsList, observer)
        {
            setTimeout(function(){autofillAliexpressCity(address);},3000);
            observer.disconnect();
        }

        var observer = new MutationObserver(state_callback);
        observer.observe(state_element, config);

        var state_item = $("#address_section .section-body .next-row").eq(2).find(".next-col").eq(0).find("input")[0];

        if(state_item.attributes[0].value == address.Province)
        {
            observer.disconnect();
            setTimeout(function(){autofillAliexpressCity(address);},3000);
        }
        else
        {
            importifyAutofillElement(state_item, stateName);

            if($(".next-overlay-inner.expandInDown").length > 0)
            {
                if($(".next-overlay-inner.expandInDown ul span").text().trim().indexOf("no item") > -1)
                {
                    importifyAutofillElement(state_item, "Other");
                    window.importifyStateOther = true;
                }

                $(".next-overlay-inner.expandInDown ul li").first().trigger("click");
            }
        }
        return;
    }


    if($(".shipping-info-dialog .deliver-address-form .form-section").eq(1).length > 0)
    {
        if($(".shipping-info-dialog .deliver-address-form .form-section").eq(1).find(".section-body").find(".next-row").eq(1).find(".next-col").eq(1).find(".default-select-wrap").length > 0)
        {
            var state_element = $(".shipping-info-dialog .deliver-address-form .form-section").eq(1).find(".section-body").find(".next-row").eq(1).find(".next-col").eq(2)[0];
            var config = {childList: true, subtree: true, attributes: true};
            var state_callback = function(mutationsList, observer)
            {
                setTimeout(function(){autofillAliexpressCity(address);},3000);
                observer.disconnect();
            }

            var observer = new MutationObserver(state_callback);
            observer.observe(state_element, config);

            $(".shipping-info-dialog .deliver-address-form .form-section").eq(1).find(".section-body").find(".next-row").eq(1).find(".next-col").eq(1).find(".next-select-trigger").trigger("click");

            $(".next-overlay-wrapper").each(
                function()
                {
                    if(typeof($(this).attr("style")) == "undefined")
                    {
                        if($(this).find(".next-select-menu").length > 0)
                        {
                            $(this).find(".next-select-menu li").each(
                                function()
                                {
                                    if($(this).text().trim().toLowerCase() == stateName.toLowerCase())
                                    {
                                        $(this).trigger("click");
                                        return false;
                                    }
                                }
                            );
                        }
                    }
                }
            );
        }
        else
        {
            autoFillAddress("province",stateName);
            setTimeout(function(){autofillAliexpressCity(address);},3000);
        }
    }
    else if($(".pl-address-model-cls-pc .deliver-address-wrap").length > 0)
    {

        if($(".pl-address-model-cls-pc .deliver-address-wrap").length > 0 && $(".pl-address-model-cls-pc .deliver-address-wrap .deliver-address-form .next-select-trigger").length > 0)
        {
            
            if($(".pl-address-model-cls-pc .deliver-address-wrap .deliver-address-form .next-select-trigger").length > 1)
            {
            
                var state_element = $(".pl-address-model-cls-pc .deliver-address-wrap .deliver-address-form .next-select-trigger").eq(1)[0];

                if($(".pl-address-model-cls-pc .deliver-address-wrap .deliver-address-form .next-select-trigger").length > 1)
                {
                    state_element = $(".pl-address-model-cls-pc .deliver-address-wrap .deliver-address-form .next-select-trigger").eq(1)[0];
                }
                else
                {
                    state_element = $(".pl-address-model-cls-pc .deliver-address-wrap .deliver-address-form .next-select-trigger").eq(0)[0];
                }
                
                $(state_element).addClass("state_select");

                var config = {childList: true, subtree: true, attributes: true};
                var state_callback = function(mutationsList, observer)
                {
                    setTimeout(function(){autofillAliexpressCity(address);},3000);
                    observer.disconnect();
                }

                var observer = new MutationObserver(state_callback);
                observer.observe(state_element, config);

                $(state_element).trigger("click");

                $(".next-overlay-wrapper").each(
                    function()
                    {
                        if(typeof($(this).attr("style")) == "undefined")
                        {
                            if($(this).find(".next-select-menu").length > 0)
                            {
                                $(this).find(".next-select-menu li").each(
                                    function()
                                    {
                                        if($(this).text().trim().toLowerCase() == stateName.toLowerCase())
                                        {
                                            $(this).trigger("click");
                                            return false;
                                        }
                                    }
                                );
                            }
                        }
                    }
                );
            }
            else
            {
                if($(".deliver-address-wrap .form-section").length == 5)
                {
                   importifyAutofillElement($(".deliver-address-wrap .form-section").eq(2).find(".next-row").eq(1).find("input").eq(0)[0],stateName); 
                }
                
                setTimeout(function(){autofillAliexpressCity(address);},2000);
            }
        }
    }
    else
    {

        $(".search-select").each(
            function()
            {
                if($(this).html().indexOf("country")>-1)
                {
                    $(this).addClass("country_select");
                    return false;
                }
            }
        );

        $(".search-select:not('.country_select'):first").addClass("state_select");

        if($(".state_select .zoro-ui-select").length > 0)
        {
            var state_element = $(".state_select .next-input-text-field")[0];
            var config = {childList: true, subtree: true, attributes: true};
            var state_callback = function(mutationsList, observer)
            {
                setTimeout(function(){autofillAliexpressCity(address);},3000);
                observer.disconnect();
            }

            var observer = new MutationObserver(state_callback);
            observer.observe(state_element, config);

            $(".state_select .next-select-trigger").trigger("click");
            $(".zoro-ui-select-dropdown .next-menu-item").each(
                function()
                {
                    if($(this).text().toLowerCase() == stateName.toLowerCase())
                    {
                        $(this).trigger("click");
                        return;
                    }
                }
            );
        }
        else
        {
            autoFillAddress("province",stateName);
            setTimeout(function(){autofillAliexpressCity(address);},3000);
        }
    }
}

window.autofillAliexpressCity = function(address)
{
    var cityName = address.City;

    if(window.importifyAutofillCountry == "france")
    {
        if(window.importifyStateOther)
        {
            var state_item = $("#address_section .section-body .next-row").first().find(".next-col").eq(3).find("input")[0];
            importifyAutofillElement(state_item, cityName);
            setTimeout(function(){setAliexpressAddressSecondPart(address);},3000);
        }
        else
        {
             var state_item = $("#address_section .section-body .next-row").first().find(".next-col").eq(3).find("input")[0];

            importifyAutofillElement(state_item, cityName);

            if($(".next-overlay-inner:last.expandInDown").length > 0)
            {
                if($(".next-overlay-inner:last.expandInDown ul span").text().trim().indexOf("no item") > -1)
                {
                    importifyAutofillElement(state_item, "Other");
                }

                $(".next-overlay-inner:last.expandInDown ul li").first().trigger("click");
                setTimeout(function(){setAliexpressAddressSecondPart(address);},3000);
            }
        }

        return;
    }

    if(window.importifyAutofillCountry == "us")
    {
        if(window.importifyStateOther)
        {
            var state_item = $("#address_section .section-body .next-row").eq(2).find(".next-col").eq(1).find("input")[0];
            importifyAutofillElement(state_item, cityName);
            setTimeout(function(){importifyAutofillUsAddress(address);},3000);
        }
        else
        {
            
            var state_item = $("#address_section .section-body .next-row").eq(2).find(".next-col").eq(1).find("input")[0];

            importifyAutofillElement(state_item, cityName);

            if($(".next-overlay-inner:last.expandInDown").length > 0)
            {
                if($(".next-overlay-inner:last.expandInDown ul span").text().trim().indexOf("no item") > -1)
                {
                    importifyAutofillElement(state_item, "Other");
                }

                $(".next-overlay-inner:last.expandInDown ul li").first().trigger("click");
                setTimeout(function(){setAliexpressAddressSecondPart(address);},3000);
            }
        }

        return;
    }

    if(window.importifyAutofillCountry == "pt")
    {
        if(window.importifyStateOther)
        {
            var state_item = $("#address_section .section-body .next-row").eq(2).find(".next-col").eq(1).find("input")[0];
            importifyAutofillElement(state_item, cityName);
            setTimeout(function(){importifyAutofillPtAddress(address);},3000);
        }
        else
        {
             var state_item = $("#address_section .section-body .next-row").eq(2).find(".next-col").eq(1).find("input")[0];

            importifyAutofillElement(state_item, cityName);

            if($(".next-overlay-inner:last.expandInDown").length > 0)
            {
                if($(".next-overlay-inner:last.expandInDown ul span").text().trim().indexOf("no item") > -1)
                {
                    importifyAutofillElement(state_item, "Other");
                }

                $(".next-overlay-inner:last.expandInDown ul li").first().trigger("click");
                setTimeout(function(){importifyAutofillPtAddress(address);},3000);
            }
        }

        return;
    }

    if($(".shipping-info-dialog .deliver-address-form .form-section").eq(1).length > 0)
    {
        if($(".shipping-info-dialog .deliver-address-form .form-section").eq(1).find(".section-body").find(".next-row").eq(1).find(".next-col").eq(2).find(".default-select-wrap").length > 0)
        {
            var state_element = $(".shipping-info-dialog .deliver-address-form .form-section").eq(1).find(".section-body").find(".next-row").eq(1).find(".next-col").eq(2).find("input")[0];
            var config = {childList: true, subtree: true, attributes: true};
            var state_callback = function(mutationsList, observer)
            {
                setTimeout(function(){setAliexpressAddressSecondPart(address);},3000);
                observer.disconnect();
            }

            var observer = new MutationObserver(state_callback);
            observer.observe(state_element, config);

            $(".shipping-info-dialog .deliver-address-form .form-section").eq(1).find(".section-body").find(".next-row").eq(1).find(".next-col").eq(2).find(".next-select-trigger").trigger("click");

            $(".next-overlay-wrapper").each(
                function()
                {
                    if(typeof($(this).attr("style")) == "undefined")
                    {
                        if($(this).find(".next-select-menu").length > 0)
                        {
                            $(this).find(".next-select-menu li").each(
                                function()
                                {
                                    if($(this).text().trim().toLowerCase() == cityName.toLowerCase())
                                    {
                                        $(this).trigger("click");
                                        return false;
                                    }
                                }
                            );
                        }
                    }
                }
            );
        }
        else
        {
            autoFillAddress("city",cityName);
            setTimeout(function(){setAliexpressAddressSecondPart(address);},2000);
        }
    }
     else if($(".pl-address-model-cls-pc .deliver-address-wrap").length > 0)
    {

        if($(".pl-address-model-cls-pc .deliver-address-wrap").length > 0 && $(".pl-address-model-cls-pc .deliver-address-wrap .deliver-address-form .next-select-trigger").length > 0)
        {
            
            if($(".pl-address-model-cls-pc .deliver-address-wrap .deliver-address-form .next-select-trigger").length > 1)
            {

                var city_element = $(".pl-address-model-cls-pc .deliver-address-wrap .deliver-address-form .next-select-trigger").eq(2)[0];
                $(city_element).addClass("city_select");

                var config = {childList: true, subtree: true, attributes: true};
                var state_callback = function(mutationsList, observer)
                {
                    setTimeout(function(){setAliexpressAddressSecondPart(address);},3000);
                    observer.disconnect();
                }

                var observer = new MutationObserver(state_callback);
                observer.observe(city_element, config);

                $(city_element).trigger("click");

                $(".next-overlay-wrapper").each(
                    function()
                    {
                        if(typeof($(this).attr("style")) == "undefined")
                        {
                            if($(this).find(".next-select-menu").length > 0)
                            {
                                $(this).find(".next-select-menu li").each(
                                    function()
                                    {
                                        if($(this).text().trim().toLowerCase() == cityName.toLowerCase())
                                        {
                                            $(this).trigger("click");
                                            return false;
                                        }
                                    }
                                );
                            }
                        }
                    }
                );
            }
            else
            {   
                if($(".deliver-address-wrap .form-section").length == 5)
                {
                   importifyAutofillElement($(".deliver-address-wrap .form-section").eq(2).find(".next-row").eq(1).find("input").eq(1)[0],cityName); 
                }
                
                setTimeout(function(){setAliexpressAddressSecondPart(address);},2000);
            }
        }
    }
    else
    {
        $(".search-select:not('.country_select,.state_select'):first").addClass("city_select");

        if($(".city_select .zoro-ui-select").length > 0)
        {
            var state_element = $(".city_select .next-input-text-field")[0];
            var config = {childList: true, subtree: true, attributes: true};
            var state_callback = function(mutationsList, observer)
            {
                setTimeout(function(){setAliexpressAddressSecondPart(address);},3000);
                observer.disconnect();
            }

            var observer = new MutationObserver(state_callback);
            observer.observe(state_element, config);

            $(".city_select .next-select-trigger").trigger("click");
            $(".city_select .zoro-ui-select-dropdown .next-menu-item").each(
                function()
                {
                    if($(this).text().toLowerCase() == cityName.toLowerCase())
                    {
                        $(this).trigger("click");
                        return;
                    }
                }
            );
        }
        else
        {
            autoFillAddress("city",cityName);
            setTimeout(function(){setAliexpressAddressSecondPart(address);},2000);
        }
    }
}

window.importifyAutofillFrenchZip = function(address)
{
    $(".deliver-address-form .form-section").eq(1).attr("id", "address_section");

    window.importifyFrenchZip = address.Zip.trim();
    var state_element = $("body")[0];
    var config = {childList: true, subtree: true, attributes: true};
    var state_callback = function(mutationsList, observer)
    {
        if(mutationsList.length > 3)
        {
            for (var i = 0; i < mutationsList.length; i++)
            {
                if(mutationsList[i].type == "childList" && mutationsList[i].addedNodes.length > 0 && mutationsList[i].addedNodes[0].innerText.indexOf(window.importifyFrenchZip) > -1)
                {
                    if($(".next-overlay-inner:last.expandInDown").length > 0)
                    {
                        if($(".next-overlay-inner:last.expandInDown ul li").length > 0)
                        {
                            if($(".next-overlay-inner:last.expandInDown ul li").text().trim().indexOf("no address found...") < 1)
                            {
                                $(".next-overlay-inner:last.expandInDown ul li").first().trigger("click");
                            }
                        }
                    }
                    setTimeout(function(){setAliexpressAddressSecondPart(address);},3000);
                    observer.disconnect();
                }
            }
        }

    }

    var observer = new MutationObserver(state_callback);
    observer.observe(state_element, config);

    var item_to_set = $("#address_section .section-body .next-row").eq(1).find(".next-col").eq(1).find("input")[0];
    importifyAutofillElement(item_to_set, address.Zip.trim());
}

window.importifyAutofillUsAddress = function(address)
{
    var state_element = $("#address_section .section-body .next-row").eq(0).find(".next-col").eq(0).find(".next-select")[0];
    var config = {childList: true, subtree: true, attributes: true};
    var state_callback = function(mutationsList, observer)
    {
        if(mutationsList.length > 1)
        {
            for (var i = 0; i < mutationsList.length; i++)
            {
                if(mutationsList[i].type == "attributes" && mutationsList[i].attributeName == "aria-expanded")
                {
                    if($(".next-overlay-inner:last").length > 0)
                    {
                        if($(".next-overlay-inner:last ul li").length > 0)
                        {
                            if($(".next-overlay-inner:last ul li").text().trim().indexOf("no address found...") < 1)
                            {
                                $(".next-overlay-inner:last ul li").first().trigger("click");
                            }
                        }
                    }
                    setTimeout(function(){setAliexpressAddressSecondPart(address);},3000);
                    observer.disconnect();
                }
            }
        }
    }

    var observer = new MutationObserver(state_callback);
    observer.observe(state_element, config);

    var state_item = $("#address_section .section-body .next-row").eq(0).find(".next-col").eq(0).find("input")[0];

    if(state_item.value == address.Address1)
    {
        observer.disconnect();
        setTimeout(function(){setAliexpressAddressSecondPart(address);},3000);
    }
    else
    {
        importifyAutofillElement(state_item, address.Address1.replace("#","")+" "+address.City);
    }
}


window.importifyAutofillPtAddress = function(address)
{

        var item_to_set = $("#address_section .section-body .next-row").eq(2).find(".next-col").eq(2).find("input")[0];
        importifyAutofillElement(item_to_set, address.Zip);
        item_to_set = $(".deliver-address-form .form-section").eq(1).find(".next-col").eq(0).find("input")[0];
        importifyAutofillElement(item_to_set, address.First_name + " " + address.Last_name);
        item_to_set = $("#address_section .section-body .next-row").eq(1).find(".next-col").eq(0).find("input")[0];
        importifyAutofillElement(item_to_set, address.Address1);
        item_to_set = $("#address_section .section-body .next-row").eq(1).find(".next-col").eq(1).find("input")[0];
        importifyAutofillElement(item_to_set, address.Address2);

        // Phone number check
        if(address.Phone != null)
        {
            var phone_number = address.Phone;
            if(address.Phone.indexOf("+1") > -1)
            {
                phone_number = address.Phone.replace("+1","").trim();
            }

            if(address.Phone.indexOf("001") > -1)
            {
                phone_number = address.Phone.replace("001","").trim();
            }

            if(address.Phone.indexOf("+351") > -1)
            {
                phone_number = address.Phone.replace("+351","").trim();
            }

            if(address.Phone.indexOf("00351") > -1)
            {
                phone_number = address.Phone.replace("00351","").trim();
            }

            item_to_set = $(".deliver-address-form .form-section").eq(1).find("input").eq(2)[0];
            importifyAutofillElement(item_to_set, phone_number);

            item_to_set = $(".deliver-address-form .form-section").eq(1).find("input").eq(2).parent().prev().find("input")[0];
            importifyAutofillElement(item_to_set, "+35");
        }

        setTimeout(function(){$(".deliver-address-form button.comet-btn-primary").trigger('click');},2000);

        return;
}

window.autoFillAddress = function(element_id,new_value)
{
    var input_list = document.getElementsByClassName("input-address");

    for (var i = 0; i < input_list.length; i++)
    {
        var input = input_list[i].getElementsByTagName("input");
        //console.log(input[0].attributes);
        if(input.length > 0 && input[0].attributes.id.value == element_id && input[0].placeholder.length > 0)
        {
            input = input[0];
            last_value = input.value;
            var event = new Event("change",{bubbles:true});
            event.simulated = true;
            //event.isTrusted = true;
            input.value = new_value;

            var tracker = input._valueTracker;
            if(tracker)
            {
                tracker.setValue(last_value);
            }
            input.dispatchEvent(event);
            input.dispatchEvent(new Event("blur"));
        }
    }

    return true;
}

window.autofillField = function(element_id,new_value)
{
    var input = document.getElementById(element_id)
    if(input == null)
    {
        return false;
    }

    var last_value = input.value;
    var event = new Event("change",{bubbles:true});
    event.simulated = true;
    input.value = new_value;

    var tracker = input._valueTracker;
    if(tracker)
    {
        tracker.setValue(last_value);
    }
    input.dispatchEvent(event);
    input.dispatchEvent(new Event("blur"));

    return true;
}

window.importifyAutofillElement = function(html_element, new_value)
{
    var input = html_element;
    if(input == null)
    {
        return false;
    }

    var last_value = input.value;
    var event = new Event("change",{bubbles:true});
    event.simulated = true;
    input.value = new_value;

    var tracker = input._valueTracker;
    if(tracker)
    {
        tracker.setValue(last_value);
    }
    input.dispatchEvent(event);
    input.dispatchEvent(new Event("blur"));

    return true;
}
window.autofillFieldArea = function(element_id,new_value)
{
    var input = document.querySelector('textarea[ae_button_type="message"]')
    if(input == null)
    {
        return false;
    }

    var last_value = input.value;
    var event = new Event("change",{bubbles:true});
    event.simulated = true;
    input.value = new_value;

    var tracker = input._valueTracker;
    if(tracker)
    {
        tracker.setValue(last_value);
    }
    input.dispatchEvent(event);
    input.dispatchEvent(new Event("blur"));

    return true;
}

window.importifyAutofillSpainZip = function(address)
{
    window.importifyFrenchZip = address.Zip.trim();
    var state_element = $("body")[0];
    var config = {childList: true, subtree: true, attributes: true};
    var state_callback = function(mutationsList, observer)
    {
        if(mutationsList.length > 3)
        {
            for (var i = 0; i < mutationsList.length; i++)
            {
                if(mutationsList[i].type == "childList" && mutationsList[i].addedNodes.length > 0 && mutationsList[i].addedNodes[0].innerText.indexOf(window.importifyFrenchZip) > -1)
                {
                    if($(".next-overlay-inner:last.expandInDown").length > 0)
                    {
                        if($(".next-overlay-inner:last.expandInDown ul li").length > 0)
                        {
                            if($(".next-overlay-inner:last.expandInDown ul li").text().trim().indexOf("no address found...") < 1)
                            {
                                setTimeout(
                                    function()
                                    {
                                        document.querySelector(".next-overlay-inner ul li").click();
                                        setTimeout(function(){importifyAutofillSpainStreet(address)},3000);
                                    },
                                2000);
                            }
                        }
                    }
                    
                    observer.disconnect();
                }
            }
        }

    }

    var observer = new MutationObserver(state_callback);
    observer.observe(state_element, config);

    var item_to_set = $(".comet-modal .deliver-address-wrap .form-section").eq(2).find(".next-row").first().find("input")[0];
    importifyAutofillElement(item_to_set, address.Zip.trim());
}

window.importifyAutofillSpainStreet = function(address)
{
    let input_element = $(".comet-modal .deliver-address-wrap .form-section").eq(2).find(".next-row").eq(1).find("input")[0];
    importifyAutofillElement(input_element, address.Address1.trim());
    input_element = $(".comet-modal .deliver-address-wrap .form-section").eq(2).find(".next-row").eq(1).find("input")[1];
    importifyAutofillElement(input_element, address.Address2.trim());

    input_element = $(".comet-modal .deliver-address-wrap .form-section").eq(1).find(".next-row").eq(0).find("input")[0];
    importifyAutofillElement(input_element, address.First_name.trim()+" "+address.Last_name.trim());

    let phone_number = address.Phone;

    if(phone_number.indexOf("+34") > -1)
    {
        phone_number = phone_number.replace("+34","");
    }

    input_element = $(".comet-modal .deliver-address-wrap .form-section").eq(1).find(".next-row").eq(0).find("input")[2];
    importifyAutofillElement(input_element, phone_number);

    setTimeout(function(){document.querySelector(".deliver-address-wrap .warning-btn").click()},2000);
    
}

window.importifyAutofillIsraelZip = function(address)
{
    window.importifyFrenchZip = address.Zip.trim();
    var state_element = $("body")[0];
    var config = {childList: true, subtree: true, attributes: true};
    var state_callback = function(mutationsList, observer)
    {
        if(mutationsList.length > 3)
        {
            for (var i = 0; i < mutationsList.length; i++)
            {
                if(mutationsList[i].type == "childList" && mutationsList[i].addedNodes.length > 0 && mutationsList[i].addedNodes[0].innerText.indexOf(window.importifyFrenchZip) > -1)
                {
                    if($(".next-overlay-inner:last.expandInDown").length > 0)
                    {
                        if($(".next-overlay-inner:last.expandInDown ul li").length > 0)
                        {
                            if($(".next-overlay-inner:last.expandInDown ul li").text().trim().indexOf("no address found...") < 1)
                            {
                                setTimeout(
                                    function()
                                    {
                                        document.querySelector(".next-overlay-inner ul li").click();
                                        setTimeout(function(){importifyAutofillIsraelStreet(address)},3000);
                                    },
                                2000);
                            }
                        }
                    }
                    
                    observer.disconnect();
                }
            }
        }

    }

    var observer = new MutationObserver(state_callback);
    observer.observe(state_element, config);

    var item_to_set = $(".comet-modal .deliver-address-wrap .form-section").eq(2).find(".next-row").first().find("input")[0];
    importifyAutofillElement(item_to_set, address.Zip.trim());


}

window.importifyAutofillIsraelStreet = function(address)
{
    let address_string = "";

    address_string = address.Address1.trim();

    if(address.Address2 !== null)
    {
        address_string += " "+address.Address2.trim()
    }

    if( address.City !== null)
    {
        address_string += ", "+address.City.trim()
    }


    // if(address.Country !== null)
    // {
    //     address_string += ", "+address.Country.trim()
    // }
    
    // let input_element = $(".comet-modal .deliver-address-wrap .form-section").eq(2).find(".next-row").eq(1).find("input")[0];
    // importifyAutofillElement(input_element, address.Address1.trim());
    
    // if(address.Address2 !== null)
    // {
    //     input_element = $(".comet-modal .deliver-address-wrap .form-section").eq(2).find(".next-row").eq(1).find("input")[1];
    //     importifyAutofillElement(input_element, address.Address2.trim());
    // }

    input_element = $(".comet-modal .deliver-address-wrap .form-section").eq(1).find(".next-row").eq(0).find("input")[0];
    importifyAutofillElement(input_element, address.First_name.trim()+" "+address.Last_name.trim());

    let phone_number = address.Phone;

    if(phone_number !== null)
    {
        if(phone_number.indexOf("+972") > -1)
        {
            phone_number = phone_number.replace("+972","");
        }

        input_element = $(".comet-modal .deliver-address-wrap .form-section").eq(1).find(".next-row").eq(0).find("input")[2];
        importifyAutofillElement(input_element, phone_number);
    }


    var state_element = $("body")[0];
    var config = {childList: true, subtree: true, attributes: true};
    var state_callback = function(mutationsList, observer)
    {
        if(mutationsList.length > 3)
        {
            for (var i = 0; i < mutationsList.length; i++)
            {
                if(mutationsList[i].type == "childList" && mutationsList[i].addedNodes.length > 0 && mutationsList[i].addedNodes[0].innerText.indexOf(window.importifyFrenchZip) > -1)
                {
                    if($(".next-overlay-inner:last.expandInDown").length > 0)
                    {
                        if($(".next-overlay-inner:last.expandInDown ul li").length > 0)
                        {
                            if($(".next-overlay-inner:last.expandInDown ul li").text().trim().indexOf("no address found...") < 1)
                            {
                                setTimeout(
                                    function()
                                    {
                                        $(".next-overlay-wrapper").each(
                                            function()
                                            {
                                                if($(this).hasClass("opened") && !$(this).attr("style"))
                                                {
                                                    //$(this).find("ul li").first().click();
                                                    setTimeout(function(){document.querySelector(".deliver-address-wrap .comet-btn-primary").click()},2000);
                                                }
                                            }
                                        );
                                        // document.querySelector(".next-overlay-wrapper.opened ul li").click();
                                        // setTimeout(function(){importifyAutofillIsraelStreet(address)},3000);
                                    },
                                2000);
                            }
                        }
                    }
                    
                    observer.disconnect();
                }
            }
        }

    }

    var observer = new MutationObserver(state_callback);
    observer.observe(state_element, config);

    var item_to_set = $(".comet-modal .deliver-address-wrap .form-section").eq(2).find(".next-row").first().find("input")[0];
    importifyAutofillElement(item_to_set,address_string);
    
}
var countries = {
    'AF' : 'Afghanistan',
    'AX' : 'Aland Islands',
    'AL' : 'Albania',
    'DZ' : 'Algeria',
    'AS' : 'American Samoa',
    'AD' : 'Andorra',
    'AO' : 'Angola',
    'AI' : 'Anguilla',
    'AQ' : 'Antarctica',
    'AG' : 'Antigua And Barbuda',
    'AR' : 'Argentina',
    'AM' : 'Armenia',
    'AW' : 'Aruba',
    'AU' : 'Australia',
    'AT' : 'Austria',
    'AZ' : 'Azerbaijan',
    'BS' : 'Bahamas',
    'BH' : 'Bahrain',
    'BD' : 'Bangladesh',
    'BB' : 'Barbados',
    'BY' : 'Belarus',
    'BE' : 'Belgium',
    'BZ' : 'Belize',
    'BJ' : 'Benin',
    'BM' : 'Bermuda',
    'BT' : 'Bhutan',
    'BO' : 'Bolivia',
    'BA' : 'Bosnia And Herzegovina',
    'BW' : 'Botswana',
    'BV' : 'Bouvet Island',
    'BR' : 'Brazil',
    'IO' : 'British Indian Ocean Territory',
    'BN' : 'Brunei Darussalam',
    'BG' : 'Bulgaria',
    'BF' : 'Burkina Faso',
    'BI' : 'Burundi',
    'KH' : 'Cambodia',
    'CM' : 'Cameroon',
    'CA' : 'Canada',
    'CV' : 'Cape Verde',
    'KY' : 'Cayman Islands',
    'CF' : 'Central African Republic',
    'TD' : 'Chad',
    'CL' : 'Chile',
    'CN' : 'China',
    'CX' : 'Christmas Island',
    'CC' : 'Cocos (Keeling) Islands',
    'CO' : 'Colombia',
    'KM' : 'Comoros',
    'CG' : 'Congo',
    'CD' : 'Congo, Democratic Republic',
    'CK' : 'Cook Islands',
    'CR' : 'Costa Rica',
    'CI' : 'Cote D\'Ivoire',
    'HR' : 'Croatia',
    'CU' : 'Cuba',
    'CY' : 'Cyprus',
    'CZ' : 'Czech Republic',
    'DK' : 'Denmark',
    'DJ' : 'Djibouti',
    'DM' : 'Dominica',
    'DO' : 'Dominican Republic',
    'EC' : 'Ecuador',
    'EG' : 'Egypt',
    'SV' : 'El Salvador',
    'GQ' : 'Equatorial Guinea',
    'ER' : 'Eritrea',
    'EE' : 'Estonia',
    'ET' : 'Ethiopia',
    'FK' : 'Falkland Islands (Malvinas)',
    'FO' : 'Faroe Islands',
    'FJ' : 'Fiji',
    'FI' : 'Finland',
    'FR' : 'France',
    'GF' : 'French Guiana',
    'PF' : 'French Polynesia',
    'TF' : 'French Southern Territories',
    'GA' : 'Gabon',
    'GM' : 'Gambia',
    'GE' : 'Georgia',
    'DE' : 'Germany',
    'GH' : 'Ghana',
    'GI' : 'Gibraltar',
    'GR' : 'Greece',
    'GL' : 'Greenland',
    'GD' : 'Grenada',
    'GP' : 'Guadeloupe',
    'GU' : 'Guam',
    'GT' : 'Guatemala',
    'GG' : 'Guernsey',
    'GN' : 'Guinea',
    'GW' : 'Guinea-Bissau',
    'GY' : 'Guyana',
    'HT' : 'Haiti',
    'HM' : 'Heard Island & Mcdonald Islands',
    'VA' : 'Holy See (Vatican City State)',
    'HN' : 'Honduras',
    'HK' : 'Hong Kong',
    'HU' : 'Hungary',
    'IS' : 'Iceland',
    'IN' : 'India',
    'ID' : 'Indonesia',
    'IR' : 'Iran, Islamic Republic Of',
    'IQ' : 'Iraq',
    'IE' : 'Ireland',
    'IM' : 'Isle Of Man',
    'IL' : 'Israel',
    'IT' : 'Italy',
    'JM' : 'Jamaica',
    'JP' : 'Japan',
    'JE' : 'Jersey',
    'JO' : 'Jordan',
    'KZ' : 'Kazakhstan',
    'KE' : 'Kenya',
    'KI' : 'Kiribati',
    'KR' : 'Korea',
    'KW' : 'Kuwait',
    'KG' : 'Kyrgyzstan',
    'LA' : 'Lao People\'s Democratic Republic',
    'LV' : 'Latvia',
    'LB' : 'Lebanon',
    'LS' : 'Lesotho',
    'LR' : 'Liberia',
    'LY' : 'Libyan Arab Jamahiriya',
    'LI' : 'Liechtenstein',
    'LT' : 'Lithuania',
    'LU' : 'Luxembourg',
    'MO' : 'Macao',
    'MK' : 'Macedonia',
    'MG' : 'Madagascar',
    'MW' : 'Malawi',
    'MY' : 'Malaysia',
    'MV' : 'Maldives',
    'ML' : 'Mali',
    'MT' : 'Malta',
    'MH' : 'Marshall Islands',
    'MQ' : 'Martinique',
    'MR' : 'Mauritania',
    'MU' : 'Mauritius',
    'YT' : 'Mayotte',
    'MX' : 'Mexico',
    'FM' : 'Micronesia, Federated States Of',
    'MD' : 'Moldova',
    'MC' : 'Monaco',
    'MN' : 'Mongolia',
    'ME' : 'Montenegro',
    'MS' : 'Montserrat',
    'MA' : 'Morocco',
    'MZ' : 'Mozambique',
    'MM' : 'Myanmar',
    'NA' : 'Namibia',
    'NR' : 'Nauru',
    'NP' : 'Nepal',
    'NL' : 'Netherlands',
    'AN' : 'Netherlands Antilles',
    'NC' : 'New Caledonia',
    'NZ' : 'New Zealand',
    'NI' : 'Nicaragua',
    'NE' : 'Niger',
    'NG' : 'Nigeria',
    'NU' : 'Niue',
    'NF' : 'Norfolk Island',
    'MP' : 'Northern Mariana Islands',
    'NO' : 'Norway',
    'OM' : 'Oman',
    'PK' : 'Pakistan',
    'PW' : 'Palau',
    'PS' : 'Palestinian Territory, Occupied',
    'PA' : 'Panama',
    'PG' : 'Papua New Guinea',
    'PY' : 'Paraguay',
    'PE' : 'Peru',
    'PH' : 'Philippines',
    'PN' : 'Pitcairn',
    'PL' : 'Poland',
    'PT' : 'Portugal',
    'PR' : 'Puerto Rico',
    'QA' : 'Qatar',
    'RE' : 'Reunion',
    'RO' : 'Romania',
    'RU' : 'Russian Federation',
    'RW' : 'Rwanda',
    'BL' : 'Saint Barthelemy',
    'SH' : 'Saint Helena',
    'KN' : 'Saint Kitts And Nevis',
    'LC' : 'Saint Lucia',
    'MF' : 'Saint Martin',
    'PM' : 'Saint Pierre And Miquelon',
    'VC' : 'Saint Vincent And Grenadines',
    'WS' : 'Samoa',
    'SM' : 'San Marino',
    'ST' : 'Sao Tome And Principe',
    'SA' : 'Saudi Arabia',
    'SN' : 'Senegal',
    'RS' : 'Serbia',
    'SC' : 'Seychelles',
    'SL' : 'Sierra Leone',
    'SG' : 'Singapore',
    'SK' : 'Slovakia',
    'SI' : 'Slovenia',
    'SB' : 'Solomon Islands',
    'SO' : 'Somalia',
    'ZA' : 'South Africa',
    'GS' : 'South Georgia And Sandwich Isl.',
    'ES' : 'Spain',
    'LK' : 'Sri Lanka',
    'SD' : 'Sudan',
    'SR' : 'Suriname',
    'SJ' : 'Svalbard And Jan Mayen',
    'SZ' : 'Swaziland',
    'SE' : 'Sweden',
    'CH' : 'Switzerland',
    'SY' : 'Syrian Arab Republic',
    'TW' : 'Taiwan',
    'TJ' : 'Tajikistan',
    'TZ' : 'Tanzania',
    'TH' : 'Thailand',
    'TL' : 'Timor-Leste',
    'TG' : 'Togo',
    'TK' : 'Tokelau',
    'TO' : 'Tonga',
    'TT' : 'Trinidad And Tobago',
    'TN' : 'Tunisia',
    'TR' : 'Turkey',
    'TM' : 'Turkmenistan',
    'TC' : 'Turks And Caicos Islands',
    'TV' : 'Tuvalu',
    'UG' : 'Uganda',
    'UA' : 'Ukraine',
    'AE' : 'United Arab Emirates',
    'GB' : 'United Kingdom',
    'US' : 'United States',
    'UM' : 'United States Outlying Islands',
    'UY' : 'Uruguay',
    'UZ' : 'Uzbekistan',
    'VU' : 'Vanuatu',
    'VE' : 'Venezuela',
    'VN' : 'Viet Nam',
    'VG' : 'Virgin Islands, British',
    'VI' : 'Virgin Islands, U.S.',
    'WF' : 'Wallis And Futuna',
    'EH' : 'Western Sahara',
    'YE' : 'Yemen',
    'ZM' : 'Zambia',
    'ZW' : 'Zimbabwe'
};

function getCountryName (countryCode) {
    if (countries.hasOwnProperty(countryCode)) {
        return countries[countryCode];
    } else {
        return countryCode;
    }
}

$(document).ready(
    function()
    {
        var aliexpressAddress = JSON.parse(localStorage.getItem("importify_aliexpress_address"));

            if($('#address-main').length)
            {
                setAliexpressAddressOld(aliexpressAddress);
                setTimeout(function () {
                    if($('.sa-error-tips').length) {
                        setAliexpressAddressOld(aliexpressAddress);
                    }
                }, 4000)
            }
            else
            {
                setTimeout(function () {autofillAliexpressAddressNew(aliexpressAddress);},1000);
                setTimeout(function () {
                    if($('.sa-error-tips').length) {
                        autofillAliexpressAddressNew(aliexpressAddress);
                    }
                }, 6000)
            }

    }
);

window.importifyStartPtAutofill = function(address) {
    $(".comet-modal .deliver-address-wrap .form-section").eq(2).find(".section-body").find("div.text-button-container")[0].click();
    setTimeout(function(){autofillAliexpressState(address);},3000);
}