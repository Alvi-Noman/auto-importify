if(window.goodsDetailV3SsrData)
{
	localStorage.removeItem("importify_shein_image_fetch");
	localStorage.setItem("importify_shein_json", JSON.stringify(window.goodsDetailV3SsrData));
}

if(window.gbRawData)
{
	localStorage.setItem("importify_shein_image_fetch", false);
	localStorage.setItem("importify_shein_json", JSON.stringify(window.gbRawData));
}