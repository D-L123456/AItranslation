function detectLanguage(text) {
  const chineseRegex = /[\u4e00-\u9fff]/;
  const japaneseRegex = /[\u3040-\u309f\u30a0-\u30ff]/;
  const koreanRegex = /[\uac00-\ud7af]/;
  const russianRegex = /[\u0400-\u04ff]/;

  if (chineseRegex.test(text)) return 'zh-CN';
  if (japaneseRegex.test(text)) return 'ja';
  if (koreanRegex.test(text)) return 'ko';
  if (russianRegex.test(text)) return 'ru';
  return 'en';
}

chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
  if (request.type === 'translate') {
    const text = request.text;
    const targetLang = request.targetLang || 'zh-CN';
    const sourceLang = detectLanguage(text);

    if (sourceLang === targetLang) {
      sendResponse({ success: false, error: '源语言与目标语言相同，无需翻译' });
      return true;
    }

    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${sourceLang}|${targetLang}`;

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
