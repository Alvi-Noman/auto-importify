var importifyAliexpressObj;

class importifyAliexpress {
	
	constructor()
	{
		this.product_id 		= "";
		this.user_country 		= "";
		this.user_currency 		= "";
		this.user_lang 			= "";
		this.site_json_data 	= "";
		this.api_parse_result;
		this.api_response;
		this.selected_sku;
		this.original_options 	= [];
		this.getPageJsonData();
	}


	getUserSettings()
	{
		if(typeof(this.site_json_data.GLOBAL_DATA) !== "undefined")
		{
			if(typeof(this.site_json_data.GLOBAL_DATA) !== "undefined" && typeof(this.site_json_data.GLOBAL_DATA.globalData.currencyCode) !== "undefined")
			{
				this.user_currency = this.site_json_data.GLOBAL_DATA.globalData.currencyCode;
			}

			if(typeof(this.site_json_data.GLOBAL_DATA) !== "undefined" && typeof(this.site_json_data.GLOBAL_DATA.globalData.productId) !== "undefined")
			{
				this.product_id = this.site_json_data.GLOBAL_DATA.globalData.productId;
			}

			if(typeof(this.site_json_data.GLOBAL_DATA) !== "undefined" && typeof(this.site_json_data.GLOBAL_DATA.globalData.regionCountryName) !== "undefined")
			{
				let country_code = getCountryCode(this.site_json_data.GLOBAL_DATA.globalData.regionCountryName);
				if(country_code)
				{
					this.user_country = country_code
				}
				else
				{
					this.user_country = this.site_json_data.GLOBAL_DATA.globalData.regionCountryName;
				}
			}

			if(typeof(this.site_json_data.GLOBAL_DATA) !== "undefined" && typeof(this.site_json_data.GLOBAL_DATA.globalData.localStr) !== "undefined")
			{
				this.user_lang = this.site_json_data.GLOBAL_DATA.globalData.localStr;
			}


			if(typeof(this.site_json_data.SKU) !== "undefined" && typeof(this.site_json_data.SKU.selectedSkuAttr) !== "undefined")
			{
				this.selected_sku = this.site_json_data.SKU.selectedSkuAttr;
			}
		}
		else if(this.site_json_data !== "")
		{
			if(typeof(this.site_json_data.currencyComponent) !== "undefined" && typeof(this.site_json_data.currencyComponent.currencyCode) !== "undefined")
			{
				this.user_currency = this.site_json_data.currencyComponent.currencyCode;
			}

			if(typeof(this.site_json_data.gagaComponent) !== "undefined" && typeof(this.site_json_data.gagaComponent.gagaDataSite) !== "undefined")
			{
				this.user_lang = this.site_json_data.gagaComponent.gagaDataSite;
			}

			if(typeof(this.site_json_data.userComponent) !== "undefined" && typeof(this.site_json_data.userComponent.regionCountryName) !== "undefined")
			{
				let country_code = getCountryCode(this.site_json_data.userComponent.regionCountryName);
				if(country_code)
				{
					this.user_country = country_code
				}
				else
				{
					this.user_country = this.site_json_data.userComponent.regionCountryName;
				}
			}

			if(typeof(this.site_json_data.productInfoComponent) !== "undefined" && typeof(this.site_json_data.productInfoComponent.id) !== "undefined")
			{
				this.product_id = this.site_json_data.productInfoComponent.id;
			}

			if(typeof(this.site_json_data.skuComponent) !== "undefined" && typeof(this.site_json_data.skuComponent.selectedSkuAttr) !== "undefined")
			{
				this.selected_sku = this.site_json_data.skuComponent.selectedSkuAttr;
			}
		}
		else
		{
			// Fallback to Parse Data From page

			// Getting product id
			let tmp_link_split = window.location.href.split(".html");
			tmp_link_split = tmp_link_split[0].split("/");
			this.product_id = tmp_link_split.slice(-1);
			this.user_currency = "USD";
			this.user_country = "US";
			this.user_lang = "EN";
			var tmp_json_obj;


			// Getting data From Russian site
			if(window.location.href.indexOf("aliexpress.ru") > -1)
			{
				this.user_country = "RU";
				
				if($("div[class*='ShipToHeaderItem_ShipToHeaderItem__container']").length > 0)
				{
					let tmp_data = JSON.parse($("div[class*='ShipToHeaderItem_ShipToHeaderItem__container']").attr("exp_attribute"));

					if(typeof(tmp_data.currency) !== "undefined")
					{
						this.user_currency = tmp_data.currency;
					}

					if(typeof(tmp_data.language) !== "undefined")
					{
						this.user_lang = tmp_data.language;
					}
				}
			}
			else
			{

				$("script[type='application/ld+json']").each(
					function()
					{
						if($(this).text().indexOf('"@type":"Product"') > -1)
						{
							tmp_json_obj = JSON.parse($(this).text().trim());
							return false;
						}
					}
				);

				if(typeof(tmp_json_obj) !== "undefined")
				{
					this.user_currency = tmp_json_obj[0].offers.priceCurrency;
				}

				if($('div[class*="ship-to--menuItem--"]').length > 0)
				{
					let tmp_top_text = $('div[class*="ship-to--menuItem--"]').find('div[class*="ship-to--text--"]').text().trim().split("/");
					if(tmp_top_text.length < 3)
					{
						this.user_lang = tmp_top_text[0].trim();
					}
					else
					{
						this.user_lang = tmp_top_text[1].trim();
					}

					let tmp_flag_text = $('div[class*="ship-to--menuItem--"]').find('span[class*="ship-to--cssFlag"]').attr("class").split(" ");
					this.user_country = tmp_flag_text.slice(-1);
				}
			}
		}

	}

	getPageJsonData()
	{
		let json_string = "";
		$("script").each(
			function()
			{
				if($(this).text().indexOf("window.runParams = {") > -1)
                {
                	json_string = $(this).text().trim();
                    let json_start = json_string.indexOf("window.runParams = {");
	                let json_end = json_string.length;

	                if(json_string.indexOf("window.runParams.is23 =") > -1)
	                {
	                    json_end = json_string.indexOf("window.runParams.is23 =");
	                }
	                else if(json_string.indexOf("window._d_c_ = window._d_c_") > -1)
	                {
	                    json_end = json_string.indexOf("window._d_c_ = window._d_c_");
	                }

	                json_string = json_string.substring(json_start,json_end);


	                json_string = json_string.replace("window.runParams = {","").trim();
	                json_string = json_string.replace("data:","").trim();
	                json_string = json_string.replace("};","").trim();

                    return false;
                }
			}
		);

		if(json_string.length > 0)
		{
			this.site_json_data = JSON.parse(json_string);
		}
	}

	parseApiResult(result_obj)
	{
		this.api_response = result_obj;
		let product_data = { product : {}};
		let current_object = this;

		product_data.ali_id 		= result_obj.ae_item_base_info_dto.product_id;
		product_data.name 			= result_obj.ae_item_base_info_dto.subject;
		product_data.weight 		= 0.1;
		product_data.short_desc 	= "";
		product_data.detail_desc	= "";
		product_data.images			= [];
		product_data.variants 		= [];
		product_data.options		= [];
		product_data.image_map 		= [];
		product_data.video_data 	= [];
		product_data.desc_images 	= [];
		
		// Product Weight
		if(typeof(result_obj.package_info_dto) !== "undefined" && typeof(result_obj.package_info_dto.gross_weight) !== "undefined")
		{
			product_data.weight = result_obj.package_info_dto.gross_weight;
		}


		// Getting Product Description
		if(typeof(result_obj.ae_item_properties) !== "undefined" && result_obj.ae_item_properties.length > 0)
		{
			product_data.short_desc = "<ul>";
			
			$.each(result_obj.ae_item_properties,
				function(index,value)
				{
					product_data.short_desc += "<li><strong>"+value.attr_name+" :</strong> "+value.attr_value+"</li>";
				}
			);

			product_data.short_desc += "</ul>";
		}

		// Getting Detailed Description
		if(typeof(result_obj.ae_item_base_info_dto) !== "undefined" && typeof(result_obj.ae_item_base_info_dto.detail) !== "undefined")
		{
			let product_desc_loaded = false;
			product_data.detail_desc = result_obj.ae_item_base_info_dto.detail;

			try {
				$(product_data.detail_desc).length;
				product_desc_loaded = true;
			}
			catch(err)
			{
				// description HTML parse error handled silently
			}

			if(!product_desc_loaded)
			{
				product_data.detail_desc = "<div>"+result_obj.ae_item_base_info_dto.detail+"</div>";
				product_desc_loaded = true;
			}

			// Getting description Images, if there are any
			$(product_data.detail_desc).find("img").each(
				function()
				{
					if($(this).prop("src").length > 0)
					{
						product_data.desc_images.push($(this).prop("src"));
					}
				}
			);
		}


		// Getting Images
		if(typeof(result_obj.ae_multimedia_info_dto) !== "undefined" && typeof(result_obj.ae_multimedia_info_dto.image_urls) !== "undefined" && result_obj.ae_multimedia_info_dto.image_urls)
		{
			product_data.images = result_obj.ae_multimedia_info_dto.image_urls.split(";");

			if(typeof(result_obj.ae_multimedia_info_dto.ae_video_dtos) !== "undefined" && result_obj.ae_multimedia_info_dto.ae_video_dtos.length > 0)
			{
				let tmp_video_data = {};
				tmp_video_data.ali_member_id 	= result_obj.ae_multimedia_info_dto.ae_video_dtos[0].ali_member_id;
				tmp_video_data.media_id 		= result_obj.ae_multimedia_info_dto.ae_video_dtos[0].media_id;
				tmp_video_data.image_url 		= result_obj.ae_multimedia_info_dto.ae_video_dtos[0].poster_url;

				product_data.video_data.push(tmp_video_data);

				// Add video poster as first image if not already in the images array
				if (tmp_video_data.image_url && product_data.images.indexOf(tmp_video_data.image_url) === -1) {
					product_data.images.unshift(tmp_video_data.image_url);
				}
			}
			else
			{
				let tmp_video_scrape = this.scrapeProductVideo();

				if(tmp_video_scrape)
				{
					product_data.video_data.push(tmp_video_scrape);

					// Add video poster as first image if not already in the images array
					if (tmp_video_scrape.image_url && product_data.images.indexOf(tmp_video_scrape.image_url) === -1) {
						product_data.images.unshift(tmp_video_scrape.image_url);
					}
				}
			}
		}


		// Getting Product Variants
		if(typeof(result_obj.ae_item_sku_info_dtos) !== "undefined" && result_obj.ae_item_sku_info_dtos.length > 0)
		{
			$.each(result_obj.ae_item_sku_info_dtos,
				function(index,value)
				{
					let tmp_variant = {};
					tmp_variant.ali_sku_id 	= value.sku_id;
					tmp_variant.ali_sku 	= value.id
					tmp_variant.stock_q 	= value.sku_available_stock;
					tmp_variant.price 		= value.sku_price;

					if(typeof(value.offer_sale_price) !== "undefined")
					{
						tmp_variant.price = value.offer_sale_price;
					}

					// Adding Variant Options
					if(typeof(value.ae_sku_property_dtos) !== "undefined" && value.ae_sku_property_dtos.length > 0)
					{
						$.each(value.ae_sku_property_dtos,
							function(index_prop, value_prop)
							{
								let prop_index = index_prop+1;
								let push_options;
								let push_option_orig = current_object.pushOptionToOriginalList(value_prop);

								tmp_variant["option_"+prop_index] = push_option_orig['option_name'];


								push_options = current_object.pushOptionToList(product_data.options, value_prop.sku_property_name, tmp_variant["option_"+prop_index]);

								product_data.options = push_options['options'];

								// addig image to map
								if(typeof(value_prop.sku_image) !== "undefined" && value_prop.sku_image.length > 0)
								{
									let tmp_map = {};
									tmp_map.val = tmp_variant["option_"+prop_index];
									tmp_map.img = value_prop.sku_image;

									if(current_object.findImageInImageMap(product_data.image_map, tmp_map) < 0)
									{
										product_data.image_map.push(tmp_map);
									}
								}
							}
						);
					}

					product_data.variants.push(tmp_variant);
				}
			);
		}

		this.api_parse_result = product_data;
		return product_data
	}

	pushOptionToList(option_list, option_name, option_value)
	{
		let option_found = false;
		let option_index = -1;
		let output = [];
		output['option_new_name'] = '';

		for (var i = 0; i < option_list.length; i++) 
		{
			if(option_list[i].name === option_name)
			{
				option_found = true;
				option_index = i;
			}
		}

		if(option_found)
		{
			if(option_list[option_index].values.indexOf(option_value) < 0)
			{
				option_list[option_index].values.push(option_value);
			}
		}
		else
		{
			let tmp_option = {};
			tmp_option.name = option_name;
			tmp_option.values = [];
			tmp_option.values.push(option_value);

			option_list.push(tmp_option);
		}

		output['options'] = option_list;
		return output;
	}

	pushOptionToOriginalList(option_data)
	{
		let orig_option_found = false;
		let orig_option_index = -1;
		let output = [];
		
		for (var i = 0; i < this.original_options.length; i++) 
		{
			if(this.original_options[i].name == option_data.sku_property_name)
			{
				orig_option_found = true;
				orig_option_index = i;
			}
		}

		if(orig_option_found)
		{
			// Check if the option was already pushed
			let option_value_pushed = false;

			output['option_name'] = option_data.sku_property_value;

			if(typeof(option_data.property_value_definition_name) !== "undefined")
			{
				output['option_name'] = option_data.property_value_definition_name;
			}

			for (var i = 0; i < this.original_options[orig_option_index].values.length; i++) 
			{
				if(this.original_options[orig_option_index].values[i].name == output['option_name'])
				{
					if(this.original_options[orig_option_index].values[i].property_value_id !== option_data.property_value_id)
					{
						output['option_name'] += "_"+this.original_options[orig_option_index].values.length;
						option_data.name = output['option_name'];
						this.original_options[orig_option_index].values.push(option_data);
						option_value_pushed = true;

						return output;
					}
					else
					{
						output['option_name'] = this.original_options[orig_option_index].values[i].name;
						option_value_pushed = true;
						return output;
					}
				}
			}

			if(!option_value_pushed)
			{
				option_data.name = output['option_name'];
				this.original_options[orig_option_index].values.push(option_data);
				return output;
			}
		}

		// There is no option, create
		else
		{
			let tmp_option = {};
			tmp_option.name = option_data.sku_property_name;
			tmp_option.values = [];

			output['option_name'] = option_data.sku_property_value;

			if(typeof(option_data.property_value_definition_name) !== "undefined")
			{
				output['option_name'] = option_data.property_value_definition_name;
			}

			option_data.name = output['option_name'];
			tmp_option.values.push(option_data);

			this.original_options.push(tmp_option);
		}

		return output;
	}

	scrapeProductVideo()
	{

		if(typeof(this.site_json_data.GLOBAL_DATA) !== "undefined")
		{
			if(typeof(this.site_json_data.HEADER_IMAGE_PC) !== "undefined" && typeof(this.site_json_data.HEADER_IMAGE_PC.imagePathList) !== "undefined")
		    {
		        if(typeof(this.site_json_data.HEADER_IMAGE_PC.productVideo) !== "undefined")
		        {
		        	let tmp_video_data = {};
		        	tmp_video_data.image_url = this.site_json_data.HEADER_IMAGE_PC.productVideo.posterUrl || '';
		        	if(typeof(this.site_json_data.HEADER_IMAGE_PC.productVideo.videoPlayInfo) !== "undefined" && this.site_json_data.HEADER_IMAGE_PC.productVideo.videoPlayInfo) {
		        	    tmp_video_data.video_url = this.site_json_data.HEADER_IMAGE_PC.productVideo.videoPlayInfo.webUrl || this.site_json_data.HEADER_IMAGE_PC.productVideo.videoPlayInfo.hlsUrl || '';
		        	} else {
		        	    tmp_video_data.video_url = '';
		        	}
		        	if(tmp_video_data.video_url) {
		        	    return tmp_video_data;
		        	}
		        }
		    }
		}
		else if(typeof(this.site_json_data.videoComponent) !== "undefined")
		{
				if(typeof(this.site_json_data.videoComponent) !== "undefined" && typeof(this.site_json_data.videoComponent.videoId) !== "undefined" && this.site_json_data.videoComponent.videoId !== "")
			    {
			        let tmp_video_data = {};
					tmp_video_data.ali_member_id 	= this.site_json_data.videoComponent.videoUid;
					tmp_video_data.media_id 		= this.site_json_data.videoComponent.videoId;

					if(typeof(this.site_json_data.imageComponent.imagePathList) !== "undefined" && this.site_json_data.imageComponent.imagePathList.length > 0)
        			{
						tmp_video_data.image_url = this.site_json_data.imageComponent.imagePathList[0];
					}
					else if(typeof(this.site_json_data.imageComponent.image640PathList) !== "undefined" && this.site_json_data.imageComponent.image640PathList.length > 0)
					{
						tmp_video_data.image_url = this.site_json_data.imageComponent.image640PathList[0].replace(".jpg_640x640","").replace(".jpeg_640x640","").replace(".png_640x640","").replace(".webp_640x640","");
					}

					return tmp_video_data;
			    }
		}
		else
		{
			var tmp_json_obj;
			var tmp_video_data;

			$("script[type='application/ld+json']").each(
				function()
				{
					if($(this).text().indexOf('"@type":"Product"') > -1)
					{
						tmp_json_obj = JSON.parse($(this).text().trim());
						return false;
					}
				}
			);

			if(typeof(tmp_json_obj) !== "undefined")
			{
				$.each(tmp_json_obj,
					function(index, value)
					{
						if(value['@type'] == "VideoObject")
						{
							tmp_video_data = {};
							tmp_video_data.image_url = value.thumbnailUrl[0];
							tmp_video_data.video_url = value.contentUrl;

							return false;
						}
					}
				);
			}

			if(typeof(tmp_video_data) !== "undefined")
			{
				return tmp_video_data;
			}
		}

		return false;
	}

	findImageInImageMap(image_map, image_obj)
	{
		for (var i = 0; i < image_map.length; i++) 
		{
			if(image_map[i].val == image_obj.val && image_map[i].img == image_obj.img)
			{
				return i;
			}
		}

		return -1;
	}
}