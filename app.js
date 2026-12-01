(() => {
    const ALLOWED_DIC = '仏説阿弥陀経';

    const rowMap = {
        'あ': ['あ', 'い', 'う', 'え', 'お'],
        'か': ['か', 'き', 'く', 'け', 'こ', 'が', 'ぎ', 'ぐ', 'げ', 'ご'],
        'さ': ['さ', 'し', 'す', 'せ', 'そ', 'ざ', 'じ', 'ず', 'ぜ', 'ぞ'],
        'た': ['た', 'ち', 'つ', 'て', 'と', 'だ', 'ぢ', 'づ', 'で', 'ど'],
        'な': ['な', 'に', 'ぬ', 'ね', 'の'],
        'は': ['は', 'ひ', 'ふ', 'へ', 'ほ', 'ば', 'び', 'ぶ', 'べ', 'ぼ', 'ぱ', 'ぴ', 'ぷ', 'ぺ', 'ぽ'],
        'ま': ['ま', 'み', 'む', 'め', 'も'],
        'や': ['や', 'ゆ', 'よ'],
        'ら': ['ら', 'り', 'る', 'れ', 'ろ'],
        'わ': ['わ', 'を', 'ん']
    };

    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    const resetSearchBtn = document.getElementById('resetSearchBtn');
    const dicFilter = document.getElementById('dicFilter');
    const wordList = document.getElementById('wordList');
    const detailPane = document.getElementById('detailPane');
    const resultCount = document.getElementById('resultCount');
    const indexRows = document.getElementById('indexRows');
    const indexChars = document.getElementById('indexChars');
    const helpModal = document.getElementById('helpModal');
    const openHelpBtn = document.getElementById('openHelpBtn');
    const closeHelpBtn = document.getElementById('closeHelpBtn');

    let seigoData = [];
    let kanaMap = {};

    function escapeHtml(text) {
        if (!text) return '';
        return String(text)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function katakanaToHiragana(str) {
        return str.replace(/[\u30a1-\u30f6]/g, ch =>
            String.fromCharCode(ch.charCodeAt(0) - 0x60)
        );
    }

    function normalizeString(str) {
        if (!str) return '';
        let normalized = katakanaToHiragana(str);
        Object.keys(kanaMap).forEach(source => {
            const target = kanaMap[source];
            normalized = normalized.split(source).join(target);
        });
        return normalized;
    }

    function getMatchingCharsForTarget(row, targetChar) {
        const searchChars = [targetChar];
        const allRowChars = rowMap[row] || [];
        const indexInRow = allRowChars.indexOf(targetChar);
        if (indexInRow >= 0 && indexInRow < 5 && allRowChars.length > 5) {
            searchChars.push(allRowChars[indexInRow + 5]);
            if (allRowChars.length > 10) {
                searchChars.push(allRowChars[indexInRow + 10]);
            }
        }
        return searchChars;
    }

    function countByIndexChar(row, targetChar) {
        const searchChars = getMatchingCharsForTarget(row, targetChar);
        return seigoData.filter(item => searchChars.includes((item.yomi || '').charAt(0))).length;
    }

    function populateDicFilter(meta) {
        dicFilter.innerHTML = '';

        const activeOpt = document.createElement('option');
        activeOpt.value = ALLOWED_DIC;
        activeOpt.textContent = `${ALLOWED_DIC}（体験版：${seigoData.length}件）`;
        dicFilter.appendChild(activeOpt);

        const allDics = (meta && Array.isArray(meta.allDictionaries)) ? meta.allDictionaries : [];
        allDics
            .filter(name => name && name !== ALLOWED_DIC)
            .sort((a, b) => a.localeCompare(b, 'ja'))
            .forEach(name => {
                const opt = document.createElement('option');
                opt.value = name;
                opt.textContent = `${name}（製品版に収録）`;
                opt.disabled = true;
                dicFilter.appendChild(opt);
            });

        dicFilter.value = ALLOWED_DIC;
    }

    function formatBodyText(text) {
        if (!text) return '';
        return escapeHtml(text).replace(/\n/g, '<br/>');
    }

    function formatDescriptionTags(text) {
        if (!text) return '';
        let formatted = escapeHtml(text);
        formatted = formatted.replace(/&lt;解&gt;/g, '<span class="tag-kai">解説</span><br/>');
        formatted = formatted.replace(/&lt;参&gt;/g, '<br/><span class="tag-san">参考</span><br/>');
        return formatted.replace(/\n/g, '<br/>');
    }

    function renderDetail(item) {
        detailPane.scrollTop = 0;
        detailPane.innerHTML = `
            <div class="detail-content">
                <div class="detail-header">
                    <div class="detail-yomi">${escapeHtml(item.yomi || '')}</div>
                    <h2 class="detail-heading">${escapeHtml(item.headingWord || '')}</h2>
                    ${item.dicName ? `<div class="detail-dic">${escapeHtml(item.dicName)}</div>` : ''}
                </div>

                ${item.meaning ? `
                <div class="detail-section">
                    <div class="detail-section-title">語義</div>
                    <div class="detail-text">${formatBodyText(item.meaning)}</div>
                </div>` : ''}

                ${item.quotedText ? `
                <div class="detail-section">
                    <div class="detail-section-title">収録文</div>
                    <div class="detail-text">${formatBodyText(item.quotedText)}</div>
                </div>` : ''}

                ${item.description ? `
                <div class="detail-section">
                    <div class="detail-section-title">解説</div>
                    <div class="detail-text">${formatDescriptionTags(item.description)}</div>
                </div>` : ''}

                <div class="page-info">
                    <div class="page-box">
                        <div class="page-label">真宗聖典（東）</div>
                        <div class="page-number">${escapeHtml(item.pageNo1 || '-')} ページ</div>
                    </div>
                    <div class="page-box">
                        <div class="page-label">浄土真宗聖典（西）</div>
                        <div class="page-number">${escapeHtml(item.pageNo2 || '-')} ページ</div>
                    </div>
                </div>
            </div>
        `;
    }

    function renderList(list, emptyMessage) {
        wordList.innerHTML = '';
        wordList.scrollTop = 0;

        if (list.length === 0) {
            wordList.innerHTML = `<li class="empty-state" style="padding:1.5rem 1rem;">${escapeHtml(emptyMessage || '該当する聖語が見つかりません')}</li>`;
            resultCount.textContent = '0 件';
            return;
        }

        const displayList = list.slice(0, 500);
        displayList.forEach(item => {
            const li = document.createElement('li');
            li.className = 'word-item';
            li.innerHTML = `
                <div class="word-item-yomi">${escapeHtml(item.yomi || '')}</div>
                <div class="word-item-heading">${escapeHtml(item.headingWord || '')}</div>
            `;
            li.addEventListener('click', () => {
                document.querySelectorAll('#wordList .word-item').forEach(el => el.classList.remove('active'));
                li.classList.add('active');
                renderDetail(item);
            });
            wordList.appendChild(li);
        });

        resultCount.textContent = `${list.length} 件${list.length > 500 ? ' (上位500件を表示)' : ''}`;
    }

    function showAllAmidaEntries() {
        const sorted = [...seigoData].sort((a, b) => (a.yomi || '').localeCompare(b.yomi || '', 'ja'));
        renderList(sorted);
    }

    function performSearch() {
        const rawQuery = searchInput.value.trim();
        const query = normalizeString(rawQuery);

        document.querySelectorAll('#indexRows .index-row-btn, #indexChars .index-char-btn').forEach(t => t.classList.remove('active'));
        indexChars.style.display = 'none';

        if (!query) {
            showAllAmidaEntries();
            return;
        }

        const results = seigoData.filter(item => {
            const yomi = normalizeString(item.yomi) || '';
            const heading = normalizeString(item.headingWord) || '';
            return yomi.includes(query) || heading.includes(query);
        });

        results.sort((a, b) => (a.yomi || '').localeCompare(b.yomi || '', 'ja'));
        renderList(results, `「${rawQuery}」に一致する聖語は見つかりませんでした`);
    }

    function handleIndexRowClick(e) {
        const tab = e.target;
        if (!tab.classList.contains('index-row-btn')) return;

        document.querySelectorAll('#indexRows .index-row-btn').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        const row = tab.getAttribute('data-row');
        const chars = rowMap[row] || [];

        indexChars.innerHTML = '';
        chars.slice(0, 5).forEach(char => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'index-char-btn';
            btn.setAttribute('data-char', char);
            btn.textContent = char;
            if (countByIndexChar(row, char) === 0) {
                btn.classList.add('is-empty');
                btn.title = '収録語なし';
            }
            indexChars.appendChild(btn);
        });
        indexChars.style.display = 'flex';
    }

    function handleIndexCharClick(e) {
        const tab = e.target;
        if (!tab.classList.contains('index-char-btn')) return;

        document.querySelectorAll('#indexChars .index-char-btn').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        const targetChar = tab.getAttribute('data-char');
        const activeRowBtn = document.querySelector('#indexRows .index-row-btn.active');
        const row = activeRowBtn ? activeRowBtn.getAttribute('data-row') : '';
        const searchChars = row ? getMatchingCharsForTarget(row, targetChar) : [targetChar];

        const results = seigoData.filter(item => {
            const firstChar = (item.yomi || '').charAt(0);
            return searchChars.includes(firstChar);
        });

        results.sort((a, b) => (a.yomi || '').localeCompare(b.yomi || '', 'ja'));
        renderList(results, `「${targetChar}」で始まる聖語は『仏説阿弥陀経』にはありません`);
    }

    function resetAll() {
        searchInput.value = '';
        dicFilter.value = ALLOWED_DIC;

        document.querySelectorAll('#indexRows .index-row-btn, #indexChars .index-char-btn').forEach(t => t.classList.remove('active'));
        indexChars.style.display = 'none';

        showAllAmidaEntries();
        detailPane.innerHTML = '<div class="empty-state"><p>左側のリストから聖語を選択してください</p></div>';
    }

    function init() {
        const data = window.SHINSHU_DEMO_DATA;
        if (!data || !Array.isArray(data.seigo)) {
            detailPane.innerHTML = '<div class="empty-state">データの読み込みに失敗しました。</div>';
            return;
        }

        // Enforce demo scope strictly to 仏説阿弥陀経
        seigoData = data.seigo.filter(item => item.dicName === ALLOWED_DIC);
        kanaMap = data.kanaMap || {};

        populateDicFilter(data.meta);
        showAllAmidaEntries();

        searchBtn.addEventListener('click', performSearch);
        resetSearchBtn.addEventListener('click', resetAll);
        searchInput.addEventListener('keydown', e => {
            if (e.key === 'Enter') performSearch();
        });
        dicFilter.addEventListener('change', () => {
            dicFilter.value = ALLOWED_DIC;
        });
        indexRows.addEventListener('click', handleIndexRowClick);
        indexChars.addEventListener('click', handleIndexCharClick);

        openHelpBtn.addEventListener('click', () => helpModal.classList.remove('hidden'));
        closeHelpBtn.addEventListener('click', () => helpModal.classList.add('hidden'));
        helpModal.addEventListener('click', e => {
            if (e.target === helpModal) helpModal.classList.add('hidden');
        });
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape' && !helpModal.classList.contains('hidden')) {
                helpModal.classList.add('hidden');
            }
        });
    }

    init();
})();
