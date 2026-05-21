const interceptTemu = (urlmatch, callback) => {
  let send = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.send = function() {
    this.addEventListener('readystatechange', function() {
      if (this.responseURL.includes(urlmatch) && this.readyState === 4) {
        callback(this);
      }
    }, false);
    send.apply(this, arguments);
  };
};

function temuLog(data)
{
  localStorage.setItem("importifyTemuData", data.responseText);
}

if(typeof(rawData) !== "undefined")
{
  localStorage.setItem("importifyTemuData", JSON.stringify(rawData));
}
else
{
  interceptTemu("render", temuLog);
}