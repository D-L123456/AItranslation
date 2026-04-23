console.log('AI翻译助手已加载');
let translationBox = null;

document.addEventListener('keydown', function(event) {
  if (event.ctrlKey && (event.key === 'q' || event.key === 'Q' || event.code === 'KeyQ')) {
    event.preventDefault();
    const selection = window.getSelection();
    const selectedText = selection.toString().trim();
    if (selectedText && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      const pos = {
        left: rect.left + window.scrollX,
        top: rect.bottom + window.scrollY
      };
      translateText(selectedText, pos);
    } else {
      showTranslationOverlay('请先选中需要翻译的文本', true, null);
    }
  }
});

function translateText(text, pos) {
  showTranslationOverlay('翻译中...', false, pos);

  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=zh-CN&dt=t&q=${encodeURIComponent(text)}`;

  fetch(url)
    .then(response => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    })
    .then(data => {
      if (data && data[0]) {
        let translatedText = '';
        for (let i = 0; i < data[0].length; i++) {
          if (data[0][i][0]) {
            translatedText += data[0][i][0];
          }
        }
        if (translatedText) {
          showTranslationOverlay(translatedText, false, pos);
        } else {
          showTranslationOverlay('翻译失败，未获取到结果', true, pos);
        }
      } else {
        showTranslationOverlay('翻译失败，返回数据格式错误', true, pos);
      }
    })
    .catch(error => {
      console.error('翻译错误:', error);
      showTranslationOverlay('翻译失败: ' + error.message, true, pos);
    });
}

function showTranslationOverlay(text, isError, pos) {
  if (translationBox) {
    translationBox.remove();
  }

  translationBox = document.createElement('div');
  translationBox.style.cssText = `
    position: absolute;
    width: 320px;
    padding: 15px;
    background-color: rgba(255, 255, 255, 0.95);
    border: 1px solid ${isError ? '#e74c3c' : '#ccc'};
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    font-size: 14px;
    line-height: 1.6;
    color: ${isError ? '#e74c3c' : '#333'};
    z-index: 2147483647;
    max-height: 300px;
    overflow-y: auto;
    word-wrap: break-word;
  `;

  if (pos) {
    const viewportWidth = window.innerWidth;
    let left = pos.left;
    if (left + 320 > viewportWidth + window.scrollX) {
      left = viewportWidth + window.scrollX - 330;
    }
    if (left < window.scrollX) {
      left = window.scrollX + 10;
    }
    translationBox.style.left = left + 'px';
    translationBox.style.top = (pos.top + 8) + 'px';
  } else {
    translationBox.style.left = '20px';
    translationBox.style.top = '20px';
  }

  const contentDiv = document.createElement('div');
  contentDiv.textContent = text;
  contentDiv.style.marginRight = '20px';
  translationBox.appendChild(contentDiv);

  const closeButton = document.createElement('button');
  closeButton.textContent = '\u2715';
  closeButton.style.cssText = `
    position: absolute;
    top: 5px;
    right: 8px;
    background: none;
    border: none;
    cursor: pointer;
    font-size: 16px;
    color: #999;
    padding: 0 5px;
    line-height: 1;
  `;
  closeButton.addEventListener('mouseover', function() {
    closeButton.style.color = '#333';
  });
  closeButton.addEventListener('mouseout', function() {
    closeButton.style.color = '#999';
  });
  closeButton.addEventListener('click', function() {
    translationBox.remove();
    translationBox = null;
  });

  translationBox.appendChild(closeButton);
  document.body.appendChild(translationBox);
}

document.addEventListener('click', function(event) {
  if (translationBox && !translationBox.contains(event.target)) {
    translationBox.remove();
    translationBox = null;
  }
});
