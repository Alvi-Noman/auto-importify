$(document).ready(function() {
    if(window.location.href.indexOf('myip.ms/browse/sites')>-1) {

        $('body').prepend('<button id="save-date" style="background-color:black; width:200px; height: 50px;cursor: pointer;display: block;">save<button>');
   $('body').on('click', '#save-date', function () {
           var k = 64;
           function vko() {
               k +=1;
               let sites = [];
               if ($('table.tablesorter tbody').length) {

                   let sitesHtml = $('table.tablesorter tbody tr');

                   for (let i = 0; i < sitesHtml.length; i += 2) {
                       let site = {
                           siteName: $(sitesHtml[i]).find('.row_name a').text().trim(),
                           siteRating: parseInt($(sitesHtml[i]).find('.bold.arial.grey').text().replace('#', '').replace(',', '').replace('#', '').trim()),
                           visitorsPerDay: $(sitesHtml[i + 1]).find('.bold.arial.grey').first().text().replace(',', '').trim()
                       };
                       sites.push(site);
                   }
                   $.ajax({
                       url : "https://app.importify.net/dashboard/import-product/add-sites",
                       type : "POST",
                       async: true,
                       data : {
                           sites: sites
                       },
                       success : function(result) {
                           if(result){
                               if($('.aqPsites_tbl.aqPaging').first().length && $('.aqPsites_tbl.aqPaging').first().find('a:contains('+k+')').length){
                                   $('.aqPsites_tbl.aqPaging').first().find('a:contains('+k+')').trigger('click');
                                   $('.aqPsites_tbl.aqPaging').first().find('a:contains('+k+')').click();
                                   $('.aqPsites_tbl.aqPaging').first().find('a:contains('+k+')')[0].click();
                                   $('.aqPsites_tbl.aqPaging').first().find('a:contains('+k+')')[0].dispatchEvent(new Event('click'));
                               }
                               setTimeout(function () {
                                   vko();
                               },4000)

                           }
                       }
                   });

               }
           }
           vko();








   })

    }

});
