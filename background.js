chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
  if (request.type === 'translate') {
    const text = request.text;
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=auto|zh-CN`;

    fetch(url)
      .then(response => {
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
      })
      .then(data => {
        if (data && data.responseData && data.responseData.translatedText) {
          let translatedText = data.responseData.translatedText;
          if (translatedText.toUpperCase() === text.toUpperCase() && data.matches && data.matches.length > 1) {
            translatedText = data.matches[1].translation;
          }
          sendResponse({ success: true, translatedText: translatedText });
        } else {
          sendResponse({ success: false, error: '翻译失败，返回数据格式错误' });
        }
      })
      .catch(error => {
        sendResponse({ success: false, error: error.message });
      });

    return true;
  }
});
