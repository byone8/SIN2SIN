// app.js

document.addEventListener('DOMContentLoaded', () => {
    // --- Navigation Logic ---
    const navItems = document.querySelectorAll('.nav-links li');
    const views = document.querySelectorAll('.view-section');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const target = item.getAttribute('data-target');

            // Update active state in nav
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');

            // Find matching view title
            const viewTitle = item.querySelector('span').textContent;
            document.getElementById('page-title').textContent = viewTitle;

            // Show target view, hide others
            views.forEach(view => {
                view.classList.remove('active');
                if (view.id === target) {
                    view.classList.add('active');
                }
            });

            // Trigger specific renders on view switch if needed
            if (target === 'dashboard') renderDashboard();
            if (target === 'definitions') renderDefinitionsList();
            if (target === 'reactions') renderReactionsList();
            if (target === 'ai-chat') initAiChat();
        });
    });

    // --- Dashboard Rendering (Detailed Matrix) ---
    window.renderDashboard = function () {
        const saju = window.db.data.saju;
        const reacts = window.db.getReactions();
        const container = document.getElementById('dashboard-matrix');
        if (!container) return;

        // Data definition matching user's image request
        // 12 Rows: Year, Year Stem, Year Branch, Month...
        const matrixRows = [
            { grp: '년주', defLabel: '정체성 / 세계관', key: 'year', type: 'overall', char: '', category: 'year.overall', bgClass: 'row-group-header' },
            { grp: '년간', defLabel: '생각 에너지', key: 'year', type: 'stem', char: saju.year.stem.char ? `${saju.year.stem.char} <span style="font-size:0.85rem; opacity:0.7;">(${saju.year.stem.desc})</span>` : '', category: 'year.stem', bgClass: 'row-group-odd' },
            { grp: '년지', defLabel: '물질 에너지', key: 'year', type: 'branch', char: saju.year.branch.char ? `${saju.year.branch.char} <span style="font-size:0.85rem; opacity:0.7;">(${saju.year.branch.desc})</span>` : '', category: 'year.branch', bgClass: 'row-group-odd' },
            { grp: '월주', defLabel: '상황 필터', key: 'month', type: 'overall', char: '', category: 'month.overall', bgClass: 'row-group-header' },
            { grp: '월간', defLabel: '상황 분석 생각', key: 'month', type: 'stem', char: saju.month.stem.char ? `${saju.month.stem.char} <span style="font-size:0.85rem; opacity:0.7;">(${saju.month.stem.desc})</span>` : '', category: 'month.stem', bgClass: 'row-group-even' },
            { grp: '월지', defLabel: '무의식적 대처', key: 'month', type: 'branch', char: saju.month.branch.char ? `${saju.month.branch.char} <span style="font-size:0.85rem; opacity:0.7;">(${saju.month.branch.desc})</span>` : '', category: 'month.branch', bgClass: 'row-group-even' },
            { grp: '일주', defLabel: '상황 대처 행동', key: 'day', type: 'overall', char: '', category: 'day.overall', bgClass: 'row-group-header' },
            { grp: '일간', defLabel: '목표 생각/잘하는것', key: 'day', type: 'stem', char: saju.day.stem.char ? `${saju.day.stem.char} <span style="font-size:0.85rem; opacity:0.7;">(${saju.day.stem.desc})</span>` : '', category: 'day.stem', bgClass: 'row-group-odd' },
            { grp: '일지', defLabel: '직감/좋아하는 것', key: 'day', type: 'branch', char: saju.day.branch.char ? `${saju.day.branch.char} <span style="font-size:0.85rem; opacity:0.7;">(${saju.day.branch.desc})</span>` : '', category: 'day.branch', bgClass: 'row-group-odd' },
            { grp: '시주', defLabel: '결과 저장 방식', key: 'hour', type: 'overall', char: '', category: 'hour.overall', bgClass: 'row-group-header' },
            { grp: '시간', defLabel: '상황 분석 저장', key: 'hour', type: 'stem', char: saju.hour.stem.char ? `${saju.hour.stem.char} <span style="font-size:0.85rem; opacity:0.7;">(${saju.hour.stem.desc})</span>` : '', category: 'hour.stem', bgClass: 'row-group-even' },
            { grp: '시지', defLabel: '무의식적 결과저장', key: 'hour', type: 'branch', char: saju.hour.branch.char ? `${saju.hour.branch.char} <span style="font-size:0.85rem; opacity:0.7;">(${saju.hour.branch.desc})</span>` : '', category: 'hour.branch', bgClass: 'row-group-even' }
        ];

        let tableHtml = `
            <div class="matrix-wrapper">
            <table class="saju-matrix-table detailed-grid">
                <thead>
                    <tr>
                        <th style="width:6%;">사주</th>
                        <th style="width:12%;">정의</th>
                        <th style="width:8%;">내사주</th>
                        <th style="width:18%;">기능</th>
                        <th style="width:18%;">상황</th>
                        <th style="width:18%;">분석</th>
                        <th style="width:20%;">업그레이드 할 것 ( ${saju.day.stem.char} )</th>
                    </tr>
                </thead>
                <tbody>
        `;

        matrixRows.forEach(r => {
            // Function Definition (top 1)
            const defText = window.db.getDefinitions(r.category)[0]?.text || '<span class="empty-def">-</span>';

            // Situation & Upgrade (top 1 active reaction for this specific function)
            // Prioritize testing > fail > success
            let matchingReacts = reacts.filter(react => react.sajuFunc === r.category);
            matchingReacts.sort((a, b) => {
                const w = { 'testing': 1, 'fail': 2, 'success': 3 };
                return w[a.status] - w[b.status];
            });
            const topReact = matchingReacts[0];

            let sitText = topReact ? topReact.situation : '<span class="empty-def">-</span>';
            let ansText = topReact ? topReact.desc : '<span class="empty-def">-</span>'; // Analysis text
            let upgText = topReact ? topReact.upgrade : '<span class="empty-def">-</span>';

            let formattedChar = r.char;
            let rowColor = '';
            if (r.char) {
                let colorHex = '#ffffff'; // Default white
                const firstChar = r.char.trim().charAt(0);
                if (['丙', '丁'].includes(firstChar)) colorHex = '#e84118';
                else if (['辰', '丑', '戊', '己', '戌', '未'].includes(firstChar)) colorHex = '#fbc531';
                else if (['庚', '辛', '申', '酉'].includes(firstChar)) colorHex = '#ffffff';
                else if (['甲', '乙', '寅', '卯'].includes(firstChar)) colorHex = '#4cd137';
                else if (['壬', '癸', '亥', '子'].includes(firstChar)) colorHex = '#00a8ff';

                rowColor = colorHex;
                const rest = r.char.trim().substring(1);
                formattedChar = `<span style="color: ${colorHex}; font-weight: 700;">${firstChar}</span>${rest}`;
            }

            // Day Master highlight removed per user request 
            const rowClass = r.bgClass;

            tableHtml += `
                <tr class="${rowClass}">
                    <td class="m-grp" onclick="jumpToDef('${r.key}', '${r.category}')">${r.grp}</td>
                    <td class="m-def-label" onclick="jumpToDef('${r.key}', '${r.category}')">${r.defLabel}</td>
                    <td class="m-my-char" onclick="jumpToDef('${r.key}', '${r.category}')">${formattedChar}</td>
                    <td class="m-func-text" onclick="jumpToDef('${r.key}', '${r.category}')">${defText}</td>
                    <td class="m-sit-text" onclick="jumpToReactions()">${sitText}</td>
                    <td class="m-sit-text" onclick="jumpToReactions()">${ansText}</td>
                    <td class="m-upg-text" onclick="jumpToReactions()" ${rowColor ? `style="color: ${rowColor};"` : ''}>${upgText}</td>
                </tr>
            `;
        });

        tableHtml += `
                </tbody>
            </table>
            </div>
            <div class="table-helper"><i class="fa-solid fa-circle-info"></i> 좌측 항목(사주~기능)을 클릭하면 정의를 수정할 수 있으며, 우측 항목(상황, 업그레이드)을 클릭하면 기록장으로 이동합니다.</div>
        `;
        container.innerHTML = tableHtml;
    }

    // Helper to jump to reactions view
    window.jumpToReactions = function () {
        document.querySelectorAll('.nav-links li')[2].click();
    }

    // Helper to jump to specific definition tab when cell is clicked
    window.jumpToDef = function (tabId, categoryToScroll = null) {
        document.querySelectorAll('.nav-links li')[1].click();
        setTimeout(() => {
            document.querySelectorAll('.tab-btn').forEach(t => {
                if (t.getAttribute('data-tab') === tabId) t.click();
            });
            if (categoryToScroll) {
                setTimeout(() => {
                    document.querySelectorAll('.sortable-sub-list').forEach(sec => {
                        if (sec.dataset.category === categoryToScroll) {
                            const parent = sec.previousElementSibling;
                            parent.scrollIntoView({ behavior: 'smooth', block: 'center' });
                            const bg = parent.style.background;
                            parent.style.transition = 'background 0.3s';
                            parent.style.background = 'rgba(232, 65, 24, 0.2)';
                            setTimeout(() => { parent.style.background = bg; }, 1000);
                        }
                    });
                }, 100);
            }
        }, 50);
    }

    // --- Definitions Rendering ---

    let defCategories = null;
    let allCategories = [];

    // Initialize categories with DB data at runtime
    function initCategories() {
        if (defCategories) return; // already initialized
        defCategories = {
            'general': [{ val: 'general', label: '일반 정의 (' + window.db.data.saju.day.stem.char + '일간 중심 설계 기준)' }],
            'year': [
                { val: 'year.overall', label: '년주 : 나의 정체성, 나의 세계관' },
                { val: 'year.stem', label: '년간 - ' + window.db.data.saju.year.stem.char + ' (생각에너지)' },
                { val: 'year.branch', label: '년지 - ' + window.db.data.saju.year.branch.char + ' (물질에너지)' }
            ],
            'month': [
                { val: 'month.overall', label: '월주 : 상황을 받아드리는 필터' },
                { val: 'month.stem', label: '월간 - ' + window.db.data.saju.month.stem.char + ' (상황을 분석하는 생각 에너지)' },
                { val: 'month.branch', label: '월지 - ' + window.db.data.saju.month.branch.char + ' (상황을 무의식으로 대처하는 물질에너지)' }
            ],
            'day': [
                { val: 'day.overall', label: '일주 : 상황에 대처하는 행동' },
                { val: 'day.stem', label: '일간 - ' + window.db.data.saju.day.stem.char + ' (목표를 가지고 생각하는 에너지(잘하는 것))' },
                { val: 'day.branch', label: '일지 - ' + window.db.data.saju.day.branch.char + ' (목표가 생겼을때 생겨나는 직감에너지(좋아하는것))' }
            ],
            'hour': [
                { val: 'hour.overall', label: '시주 : 상황에 대한 결과를 저장하는 방식' },
                { val: 'hour.stem', label: '시간 - ' + window.db.data.saju.hour.stem.char + ' (상황의 결과를 분석 저장하는 능력)' },
                { val: 'hour.branch', label: '시지 - ' + window.db.data.saju.hour.branch.char + ' (상황에 대한 결과를 무의식적으로 저장하는 능력)' }
            ]
        };

        allCategories = [
            ...defCategories.year,
            ...defCategories.month,
            ...defCategories.day,
            ...defCategories.hour
        ];

        // Populate Quick Add Select
        const quickAddSelect = document.getElementById('quick-add-category');
        if (quickAddSelect) {
            quickAddSelect.innerHTML = '';
            allCategories.forEach(cat => {
                quickAddSelect.innerHTML += `<option value="${cat.val}">${cat.label}</option>`;
            });
        }
    }

    window.renderDefinitionsList = function () {
        initCategories();
        const container = document.getElementById('definitions-container');
        if (!container) return;
        container.innerHTML = '';

        allCategories.forEach(cat => {
            const defs = window.db.getDefinitions(cat.val);

            const tableWrapper = document.createElement('div');
            tableWrapper.className = 'def-list-container matrix-wrapper';

            const table = document.createElement('table');
            table.className = 'saju-matrix-table detailed-grid';
            table.style.minWidth = '800px';

            // User Request: 상단바 색도 정해준대로 바꿔야지
            let headerBgColor = 'var(--panel-bg)';
            if (cat.val.startsWith('year')) headerBgColor = 'rgba(81, 43, 115, 0.4)';   // Dark Purple
            if (cat.val.startsWith('month')) headerBgColor = 'rgba(25, 75, 45, 0.4)';  // Dark Green
            if (cat.val.startsWith('day')) headerBgColor = 'rgba(95, 30, 35, 0.4)';    // Dark Red
            if (cat.val.startsWith('hour')) headerBgColor = 'rgba(35, 55, 95, 0.4)';   // Dark Blue

            table.innerHTML = `
                <colgroup>
                    <col style="width:5%;">
                    <col style="width:10%;">
                    <col style="width:75%;">
                    <col style="width:10%;">
                </colgroup>
            `;

            const subList = document.createElement('tbody');
            subList.className = 'sortable-sub-list row-group-odd';
            subList.dataset.category = cat.val;

            if (defs.length === 0) {
                subList.innerHTML = `<tr><td colspan="4" style="text-align:center; opacity:0.5; padding: 20px;">등록된 정의가 없습니다. <button class="btn btn-primary add-specific-def" data-cat="${cat.val}" style="margin-left: 10px; padding: 4px 12px; font-size: 0.9rem;"><i class="fa-solid fa-plus"></i> 추가</button></td></tr>`;
            }

            defs.forEach((d, idx) => {
                const item = document.createElement('tr');
                item.className = 'def-item';
                item.dataset.id = d.id;

                let btnHtml = `
                    <div style="display:flex; justify-content:center; align-items:center; gap:8px;">
                        <button class="icon-btn add-specific-def" data-cat="${cat.val}" title="아래에 추가" style="color:var(--success); background:none; border:none; cursor:pointer;"><i class="fa-solid fa-plus"></i></button>
                        ${idx !== 0 ? `<button class="icon-btn move-top" onclick="moveDefToTop('${cat.val}', '${d.id}')" title="맨 위로 올리기(상단 노출)" style="color:var(--success); background:none; border:none; cursor:pointer;"><i class="fa-solid fa-arrow-up"></i></button>` : `<div style="width:32px;"></div>`}
                        <button class="icon-btn delete" onclick="deleteDef('${cat.val}', '${d.id}')" title="삭제" style="color:var(--danger); background:none; border:none; cursor:pointer;"><i class="fa-solid fa-trash"></i></button>
                    </div>
                `;

                let shortLabel = cat.label.split(' ')[0]; // Extract 년주, 년간 etc.
                let labelColor = 'var(--text-secondary)'; // User Request: 모두 무채색으로 통일

                // User Request: 년주 보라톤 / 월주 초록톤 / 일주 빨강톤 / 시주 파랑톤으로 해서 명도와 채도를 어둡게
                let rowBg = '';
                if (cat.val.startsWith('year')) {
                    rowBg = idx === 0 ? 'background: rgba(81, 43, 115, 0.4);' : 'background: rgba(43, 23, 61, 0.4);'; // Dark Purple
                } else if (cat.val.startsWith('month')) {
                    rowBg = idx === 0 ? 'background: rgba(25, 75, 45, 0.4);' : 'background: rgba(15, 45, 25, 0.4);';  // Dark Green
                } else if (cat.val.startsWith('day')) {
                    rowBg = idx === 0 ? 'background: rgba(95, 30, 35, 0.4);' : 'background: rgba(55, 15, 20, 0.4);';  // Dark Red
                } else if (cat.val.startsWith('hour')) {
                    rowBg = idx === 0 ? 'background: rgba(35, 55, 95, 0.4);' : 'background: rgba(20, 30, 55, 0.4);';  // Dark Blue
                } else {
                    rowBg = idx === 0 ? 'background: rgba(60, 60, 60, 0.4);' : 'background: rgba(30, 30, 30, 0.4);';  // Default Dark
                }

                item.innerHTML = `
                    <td class="def-drag-handle" style="text-align:center; cursor:move; color:var(--text-secondary); padding: 8px 12px; ${rowBg}" title="드래그해서 순서 변경"><i class="fa-solid fa-grip-vertical"></i></td>
                    <td style="color:${labelColor}; text-align:center; font-weight: bold; padding: 8px 12px; ${rowBg}">${shortLabel}</td>
                    <td style="padding: 8px 12px; ${rowBg}">
                        <div class="inline-edit-text def-text" contenteditable="true" spellcheck="false" data-cat="${cat.val}" data-id="${d.id}" title="여기를 클릭하여 내용을 직관적으로 수정하세요" style="outline:none; padding:4px; border-radius:4px; transition:var(--transition); min-height: 24px; line-height: 1.5;">${d.text}</div>
                    </td>
                    <td style="text-align:center; white-space:nowrap; padding: 8px 12px; ${rowBg}">${btnHtml}</td>
                `;
                subList.appendChild(item);
            });
            table.appendChild(subList);
            tableWrapper.appendChild(table);
            container.appendChild(tableWrapper);

            // Add Event Listeners for inline editing
            subList.querySelectorAll('.inline-edit-text.def-text').forEach(el => {
                el.addEventListener('blur', (e) => saveInlineDefEdit(e.target));
            });

            // Inline add specific definition button event
            tableWrapper.querySelectorAll('.add-specific-def').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const targetCat = e.currentTarget.dataset.cat;

                    // Use built-in addDefinition avoiding direct manipulation of deeply nested objects
                    // We previously updated addDefinition in data.js to append instead of prepend.
                    const newDefItem = window.db.addDefinition(targetCat, "새로운 정의 내용을 입력하세요...");

                    renderDefinitionsList();
                    renderDashboard();

                    setTimeout(() => {
                        const containers = document.querySelectorAll('.sortable-sub-list');
                        for (let sl of containers) {
                            if (sl.dataset.category === targetCat) {
                                // Find the exact newly generated tr by dataset id
                                const newTr = sl.querySelector(`tr[data-id="${newDefItem.id}"]`);
                                if (newTr) {
                                    newTr.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                    const textEl = newTr.querySelector('.inline-edit-text');
                                    if (textEl) {
                                        const range = document.createRange();
                                        range.selectNodeContents(textEl);
                                        const sel = window.getSelection();
                                        sel.removeAllRanges();
                                        sel.addRange(range);
                                        textEl.focus();
                                    }
                                }
                                break;
                            }
                        }
                    }, 100);
                });
            });

            // Init Sortable on subList
            if (defs.length > 0) {
                new Sortable(subList, {
                    handle: '.def-drag-handle',
                    animation: 150,
                    ghostClass: 'sortable-ghost',
                    onEnd: function (evt) {
                        const domItems = Array.from(evt.to.children);
                        const newIds = domItems.map(el => el.dataset.id).filter(id => id);
                        window.db.updateDefinitionsOrder(cat.val, newIds);
                        renderDashboard(); // Update dashboard desc if order changed
                        renderDefinitionsList(); // re-render to ensure top gray style updates
                    }
                });
            }
        });
    }

    window.saveInlineDefEdit = (el) => {
        const cat = el.dataset.cat;
        const id = el.dataset.id;
        const newText = el.innerText.trim();
        if (newText) {
            window.db.updateDefinitionText(cat, id, newText);
            renderDashboard(); // Update matrix views
        } else {
            renderDefinitionsList(); // reset if empty
        }
    };

    window.moveDefToTop = (catPath, id) => {
        window.db.moveDefinitionToTop(catPath, id);
        renderDefinitionsList();
        renderDashboard();
    };

    window.deleteDef = (catPath, id) => {
        window.db.deleteDefinition(catPath, id);
        renderDefinitionsList();
        renderDashboard();
    };

    // Legacy Quick Add element logic removed. Replaced by per-table inline icons.

    // --- Reactions Rendering ---
    let currentFilter = 'all';

    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentFilter = e.target.dataset.filter;
            renderReactionsList();
        });
    });

    window.renderReactionsList = function () {
        const container = document.getElementById('reactions-container');
        if (!container) return;
        container.innerHTML = '';

        const saju = window.db.data.saju;
        let allReacts = window.db.getReactions();
        if (currentFilter !== 'all') {
            allReacts = allReacts.filter(r => r.status === currentFilter);
        }

        const reactionGroups = [
            // Year (Purple)
            { id: 'year.overall', label: '년주 : 나의 정체성, 나의 세계관', shortLabel: '년주', color: 'rgba(81, 43, 115, 0.4)' },
            { id: 'year.stem', label: '년간 - ' + saju.year.stem.char + ' (생각에너지)', shortLabel: '년간(' + saju.year.stem.desc + saju.year.stem.char + ')', color: 'rgba(81, 43, 115, 0.4)' },
            { id: 'year.branch', label: '년지 - ' + saju.year.branch.char + ' (물질에너지)', shortLabel: '년지(' + saju.year.branch.desc + saju.year.branch.char + ')', color: 'rgba(81, 43, 115, 0.4)' },
            // Month (Green)
            { id: 'month.overall', label: '월주 : 상황을 받아드리는 필터', shortLabel: '월주', color: 'rgba(25, 75, 45, 0.4)' },
            { id: 'month.stem', label: '월간 - ' + saju.month.stem.char + ' (상황을 분석하는 생각 에너지)', shortLabel: '월간(' + saju.month.stem.desc + saju.month.stem.char + ')', color: 'rgba(25, 75, 45, 0.4)' },
            { id: 'month.branch', label: '월지 - ' + saju.month.branch.char + ' (상황을 무의식으로 대처하는 물질에너지)', shortLabel: '월지(' + saju.month.branch.desc + saju.month.branch.char + ')', color: 'rgba(25, 75, 45, 0.4)' },
            // Day (Red)
            { id: 'day.overall', label: '일주 : 상황에 대처하는 행동', shortLabel: '일주', color: 'rgba(95, 30, 35, 0.4)' },
            { id: 'day.stem', label: '일간 - ' + saju.day.stem.char + ' (목표를 가지고 생각하는 에너지(잘하는 것))', shortLabel: '일간(' + saju.day.stem.desc + saju.day.stem.char + ')', color: 'rgba(95, 30, 35, 0.4)' },
            { id: 'day.branch', label: '일지 - ' + saju.day.branch.char + ' (목표가 생겼을때 생겨나는 직감에너지(좋아하는것))', shortLabel: '일지(' + saju.day.branch.desc + saju.day.branch.char + ')', color: 'rgba(95, 30, 35, 0.4)' },
            // Hour (Blue)
            { id: 'hour.overall', label: '시주 : 상황에 대한 결과를 저장하는 방식', shortLabel: '시주', color: 'rgba(35, 55, 95, 0.4)' },
            { id: 'hour.stem', label: '시간 - ' + saju.hour.stem.char + ' (상황의 결과를 분석 저장하는 능력)', shortLabel: '시간(' + saju.hour.stem.desc + saju.hour.stem.char + ')', color: 'rgba(35, 55, 95, 0.4)' },
            { id: 'hour.branch', label: '시지 - ' + saju.hour.branch.char + ' (상황에 대한 결과를 무의식적으로 저장하는 능력)', shortLabel: '시지(' + saju.hour.branch.desc + saju.hour.branch.char + ')', color: 'rgba(35, 55, 95, 0.4)' }
        ];

        reactionGroups.forEach(group => {
            let groupReacts = allReacts.filter(r => r.sajuFunc === group.id);

            let isDefaultRow = false;
            // Generate a default visual-only row if empty based on user request "디폴트 1줄부터 시작하게 해 없으면 공란으로해"
            if (groupReacts.length === 0) {
                isDefaultRow = true;
                groupReacts = [{
                    id: 'temp_empty_' + group.id,
                    status: 'testing',
                    sajuFunc: group.id,
                    situation: '',
                    desc: '',
                    upgrade: '',
                    isTemp: true
                }];
            }

            const tableWrapper = document.createElement('div');
            tableWrapper.className = 'react-list-container matrix-wrapper';

            const table = document.createElement('table');
            table.className = 'saju-matrix-table detailed-grid';
            table.style.minWidth = '900px';

            table.innerHTML = `
                <colgroup>
                    <col style="width:5%;">
                    <col style="width:8%;">
                    <col style="width:8%;">
                    <col style="width:22%;">
                    <col style="width:22%;">
                    <col style="width:27%;">
                    <col style="width:8%;">
                </colgroup>
                <thead style="background: ${group.color}; border-bottom: 2px solid var(--glass-border);">
                    <tr>
                        <th style="width:5%; text-align:center;"></th>
                        <th style="width:8%; text-align:center;">상태</th>
                        <th style="width:8%; text-align:center;">사주</th>
                        <th style="width:22%; text-align:left;">상황</th>
                        <th style="width:22%; text-align:left;">분석</th>
                        <th style="width:27%; text-align:center;">업그레이드 할 것 ( ${saju.day.stem.char} )</th>
                        <th style="width:8%; text-align:center;">관리</th>
                    </tr>
                </thead>
            `;

            const subList = document.createElement('tbody');
            subList.className = 'sortable-react-list';
            subList.dataset.group = group.id;

            // Remove the '등록된 기록이 없습니다.' placeholder as requested

            groupReacts.forEach((r, idx) => {
                const tr = document.createElement('tr');
                tr.className = 'react-item';
                tr.dataset.id = r.id;
                if (r.isTemp) tr.dataset.temp = 'true';

                // Dynamic row coloring based on group, similar to definitions
                let rowBg = '';
                if (idx === 0) {
                    if (group.id.startsWith('year')) rowBg = 'background: rgba(81, 43, 115, 0.6);';
                    else if (group.id.startsWith('month')) rowBg = 'background: rgba(25, 75, 45, 0.6);';
                    else if (group.id.startsWith('day')) rowBg = 'background: rgba(95, 30, 35, 0.6);';
                    else if (group.id.startsWith('hour')) rowBg = 'background: rgba(35, 55, 95, 0.6);';
                } else {
                    rowBg = 'background: rgba(15, 17, 26, 0.6);';
                }

                const realDbId = r.isTemp ? 'temp_empty' : r.id;

                let statusSelectHtml = `
                    <select class="glass-input inline-status-select" onchange="updateReactStatusDropdown(this, '${realDbId}', '${group.id}')" style="padding:4px; font-size:0.85rem; text-align:center; border:none; background:rgba(255,255,255,0.05); color:var(--text-primary); width:100%; border-radius:4px; cursor:pointer;" ${r.isTemp ? 'disabled' : ''}>
                        <option value="testing" ${r.status === 'testing' ? 'selected' : ''} style="background:var(--panel-bg); color:var(--text-primary);">내것화중</option>
                        <option value="success" ${r.status === 'success' ? 'selected' : ''} style="background:var(--panel-bg); color:var(--text-primary);">성공!</option>
                        <option value="fail" ${r.status === 'fail' ? 'selected' : ''} style="background:var(--panel-bg); color:var(--text-primary);">대기</option>
                    </select>
                `;

                tr.innerHTML = `
                    <td class="react-drag-handle" style="text-align:center; cursor:move; color:var(--text-secondary); padding: 8px 12px; ${rowBg}" title="드래그해서 순서 변경"><i class="fa-solid fa-grip-vertical"></i></td>
                    <td style="text-align:center; vertical-align:middle; padding:8px; ${rowBg}">
                        ${statusSelectHtml}
                    </td>
                    <td style="text-align:center; color:var(--text-secondary); font-weight: bold; font-size:0.95rem; vertical-align:middle; padding:8px; ${rowBg}">
                        ${group.shortLabel}
                    </td>
                    <td style="vertical-align:top; ${rowBg}">
                        <div class="inline-edit-text react-text" contenteditable="true" spellcheck="false" data-field="situation" data-id="${realDbId}" data-group="${group.id}" style="font-weight:500; margin-bottom:4px; font-size:0.95rem; outline:none; padding:4px; border-radius:4px; transition:var(--transition); min-height: 24px;" ${r.isTemp ? `placeholder=""` : ''}>${r.situation}</div>
                    </td>
                    <td style="vertical-align:top; color:var(--text-secondary); font-size:0.9rem; ${rowBg}">
                        <div style="display:flex; align-items:flex-start;">
                            <i class="fa-solid fa-arrow-turn-down fa-flip-horizontal" style="margin-right:4px; margin-top:4px;"></i> 
                            <div class="inline-edit-text react-text" contenteditable="true" spellcheck="false" data-field="desc" data-id="${realDbId}" data-group="${group.id}" style="flex:1; outline:none; padding:4px; border-radius:4px; transition:var(--transition); min-height: 24px;">${r.desc}</div>
                        </div>
                    </td>
                    <td style="vertical-align:top; color:#e84118; font-weight:500; font-size:0.9rem; ${rowBg}">
                        <div style="display:flex; align-items:flex-start;">
                            <i class="fa-solid fa-fire" style="margin-right:4px; margin-top:4px;"></i> 
                            <div class="inline-edit-text react-text" contenteditable="true" spellcheck="false" data-field="upgrade" data-id="${realDbId}" data-group="${group.id}" style="flex:1; outline:none; padding:4px; border-radius:4px; transition:var(--transition); min-height: 24px;">${r.upgrade}</div>
                        </div>
                    </td>
                    <td style="text-align:center; white-space:nowrap; padding: 8px 12px; ${rowBg}">
                        <div style="display:flex; justify-content:center; align-items:center; gap:12px;">
                            <button class="icon-btn add-specific-react" data-group="${group.id}" data-id="${realDbId}" title="현재 줄 아래에 추가" style="color:var(--success); background:none; border:none; cursor:pointer;"><i class="fa-solid fa-plus"></i></button>
                            ${idx !== 0 && !r.isTemp ? `<button class="icon-btn move-top" onclick="moveReactionToTop('${realDbId}')" title="맨 위로 올리기(상단 노출)" style="color:var(--success); background:none; border:none; cursor:pointer;"><i class="fa-solid fa-arrow-up"></i></button>` : `<div style="width:24px;"></div>`}
                            ${!r.isTemp ? `<button class="icon-btn delete" onclick="deleteReact('${realDbId}')" title="삭제" style="color:var(--danger); background:none; border:none; cursor:pointer;"><i class="fa-solid fa-trash"></i></button>` : `<div style="width:24px;"></div>`}
                        </div>
                    </td>
                `;
                subList.appendChild(tr);
            });
            table.appendChild(subList);
            tableWrapper.appendChild(table);
            container.appendChild(tableWrapper);

            // Specific add button for group
            tableWrapper.querySelectorAll('.add-specific-react').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const targetGroup = e.currentTarget.dataset.group;
                    const targetId = e.currentTarget.dataset.id;
                    // Auto-assign default func for the group 
                    const newReact = window.db.addEmptyReaction(targetId);
                    window.db.updateReactionText(newReact.id, 'sajuFunc', targetGroup);
                    renderReactionsList();
                    renderDashboard();

                    setTimeout(() => {
                        const containers = document.querySelectorAll('.sortable-react-list');
                        for (let sl of containers) {
                            if (sl.dataset.group === targetGroup) {
                                const newTr = sl.querySelector(`tr[data-id="${newReact.id}"]`);
                                if (newTr) {
                                    newTr.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                    const textEl = newTr.querySelector('.inline-edit-text[data-field="situation"]');
                                    if (textEl) {
                                        const range = document.createRange();
                                        range.selectNodeContents(textEl);
                                        const sel = window.getSelection();
                                        sel.removeAllRanges();
                                        sel.addRange(range);
                                        textEl.focus();
                                    }
                                }
                                break;
                            }
                        }
                    }, 100);
                });
            });

            // Init Sortable on subList
            if (!isDefaultRow) {
                new Sortable(subList, {
                    handle: '.react-drag-handle',
                    animation: 150,
                    ghostClass: 'sortable-ghost',
                    onEnd: function (evt) {
                        const domItems = Array.from(evt.to.children);
                        const newIds = domItems.map(el => el.dataset.id).filter(id => id && !id.startsWith('temp_'));
                        window.db.updateReactionsOrder(newIds);
                        renderReactionsList(); // re-render to ensure top style updates if any
                    }
                });
            }
        });

        // Add event listeners for inline edits across all groups
        container.querySelectorAll('.inline-edit-text.react-text').forEach(el => {
            el.addEventListener('blur', (e) => saveInlineReactEdit(e.target));
        });
    }

    window.updateReactStatusDropdown = (selectEl, id, group) => {
        let newStatus = selectEl.value;
        if (id === 'temp_empty') {
            const newReact = window.db.addEmptyReaction();
            window.db.updateReactionText(newReact.id, 'sajuFunc', group);
            id = newReact.id;
        }
        window.db.updateReactionStatus(id, newStatus);
        renderReactionsList();
        renderDashboard();
    };

    window.deleteReact = (id) => {
        window.db.deleteReaction(id);
        renderReactionsList();
        renderDashboard();
    };

    window.moveReactionToTop = (id) => {
        window.db.moveReactionToTop(id);
        renderReactionsList();
    };

    window.saveInlineReactEdit = (el) => {
        let id = el.dataset.id;
        const field = el.dataset.field;
        const group = el.dataset.group;
        const newText = el.innerText.trim();

        if (id === 'temp_empty') {
            if (!newText) return; // Ignore if they blur while empty
            // Otherwise, officialize the generic row
            const newReact = window.db.addEmptyReaction();
            window.db.updateReactionText(newReact.id, 'sajuFunc', group);
            id = newReact.id;
        }

        if (newText) {
            window.db.updateReactionText(id, field, newText);
            renderDashboard();
            if (el.dataset.id === 'temp_empty') renderReactionsList(); // Trigger re-render to assign true IDs natively
        } else {
            // Re-render will convert real rows back down if needed, but only if they delete everything. Let's just reset inner logic.
            renderReactionsList();
        }
    };

    // --- Quick Add Reaction ---
    // Legacy global add button removed. Replaced by per-table inline icons.
    const btnAddReaction = document.getElementById('btn-add-reaction');
    if (btnAddReaction) {
        btnAddReaction.style.display = 'none'; // Hide the legacy button
    }

    // Modal logic removed as modals don't exist anymore

    // --- Settings & Portable ---
    document.getElementById('btn-export').addEventListener('click', () => {
        window.db.exportData();
    });

    document.getElementById('import-file').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = function (evt) {
            const success = window.db.importData(evt.target.result);
            if (success) {
                alert('데이터가 성공적으로 복원되었습니다.');
                window.location.reload();
            } else {
                alert('데이터 형식에 오류가 있습니다.');
            }
        };
        reader.readAsText(file);
    });

    document.getElementById('btn-reset').addEventListener('click', () => {
        if (confirm("정말로 모든 데이터(업그레이드 기록 및 정의수정 내용)를 삭제하고 초기화 하시겠습니까? \n\n이 작업은 되돌릴 수 없습니다. 필요하다면 삭제 전 데이터를 '백업완료하기'로 저장해두세요.")) {
            window.db.resetData();
            alert('모든 데이터가 기본값으로 초기화되었습니다.');
            window.location.reload();
        }
    });

    // --- Cloud Sync ---
    const btnSyncCloud = document.getElementById('btn-sync-cloud');
    const inputSyncKey = document.getElementById('cloud-sync-key');
    const statusSyncCloud = document.getElementById('cloud-sync-status');

    if (inputSyncKey) {
        inputSyncKey.value = window.db.cloudSyncKey || '';
    }

    if (btnSyncCloud && inputSyncKey) {
        btnSyncCloud.addEventListener('click', () => {
            if (window.db.cloudConnected) {
                window.db.disconnectCloud();
                inputSyncKey.value = '';
                alert('클라우드 연결이 해제되었습니다. 이제부터는 이 브라우저에만 저장됩니다.');
            } else {
                const key = inputSyncKey.value.trim();
                if (key) {
                    window.db.connectCloud(key);
                } else {
                    alert('연결할 싱크 키(비밀 암호)를 입력해주세요.');
                }
            }
        });
    }

    window.onCloudStatusChange = function (connected, message) {
        if (!statusSyncCloud || !btnSyncCloud) return;
        if (connected) {
            statusSyncCloud.innerHTML = `<span style="color: var(--success); font-weight:bold;">●</span> 클라우드 DB에 실시간 동기화 중입니다. (키: ${window.db.cloudSyncKey})`;
            btnSyncCloud.textContent = "연결 해제";
            btnSyncCloud.classList.remove('btn-primary');
            btnSyncCloud.classList.add('btn-secondary');
        } else {
            statusSyncCloud.innerHTML = `<span style="color: var(--danger);">●</span> 현재 로컬 브라우저에만 저장중입니다. ${message ? '(' + message + ')' : ''}`;
            btnSyncCloud.textContent = "연결 및 동기화";
            btnSyncCloud.classList.remove('btn-secondary');
            btnSyncCloud.classList.add('btn-primary');
        }
    };

    window.onCloudDataUpdate = function () {
        console.log("Cloud data updated, re-rendering...");
        renderDashboard();
        renderDefinitionsList();
        renderReactionsList();
        initAiChat();
    };

    // Initial status check
    if (window.db.cloudConnected) {
        window.onCloudStatusChange(true);
    }

    // --- AI Chat Logic ---
    const chatMessages = document.getElementById('chat-messages');
    const chatTextarea = document.getElementById('chat-textarea');
    const btnSendChat = document.getElementById('btn-send-chat');
    const btnSaveApiKey = document.getElementById('btn-save-apikey');
    const apiKeyInput = document.getElementById('gemini-api-key');
    const apiModelSelect = document.getElementById('gemini-model');
    const contextPanel = document.getElementById('ai-context-panel');

    // Load API Key to UI
    if (apiKeyInput) {
        apiKeyInput.value = window.db.getApiKey();
    }
    if (apiModelSelect) {
        apiModelSelect.value = window.db.getApiModel();
    }

    if (btnSaveApiKey && apiKeyInput && apiModelSelect) {
        btnSaveApiKey.addEventListener('click', () => {
            window.db.setApiKey(apiKeyInput.value.trim());
            window.db.setApiModel(apiModelSelect.value);
            alert('API 설정이 저장되었습니다.');
        });
    }

    function initAiChat() {
        // Build the context string visually for the user first
        const saju = window.db.data.saju;
        const reacts = window.db.getReactions();

        let contextHtml = `
            <div class="context-block">
                <h4>🔮 기본 사주 명식</h4>
                <p>년주: ${saju.year.stem.char}${saju.year.branch.char} (${saju.year.stem.desc}, ${saju.year.branch.desc})</p>
                <p>월주: ${saju.month.stem.char}${saju.month.branch.char} (${saju.month.stem.desc}, ${saju.month.branch.desc})</p>
                <p>일주: <span class="color-accent">${saju.day.stem.char}${saju.day.branch.char}</span> (${saju.day.stem.desc}, ${saju.day.branch.desc}) - 일간 기준</p>
                <p>시주: ${saju.hour.stem.char}${saju.hour.branch.char} (${saju.hour.stem.desc}, ${saju.hour.branch.desc})</p>
            </div>
            
            <div class="context-block" style="border-left-color: var(--warning);">
                <h4>📝 최신 업그레이드 기록 요약</h4>
        `;

        const recentReacts = reacts.slice(0, 5);
        if (recentReacts.length > 0) {
            recentReacts.forEach(r => {
                contextHtml += `<p style="font-size:0.85rem; margin-bottom:12px; border-bottom:1px solid rgba(255,255,255,0.05); padding-bottom:12px;">
                    <strong style="color:var(--text-primary);">${r.situation}</strong><br>
                    <span style="opacity:0.8;">분석: ${r.desc}</span><br>
                    <span style="color:var(--warning);">솔루션: ${r.upgrade}</span>
                </p>`;
            });
        } else {
            contextHtml += `<p style="font-size:0.85rem; opacity:0.6;">아직 기록된 반응/업그레이드가 없습니다.</p>`;
        }

        contextHtml += `</div>
            <p style="font-size:0.8rem; opacity:0.5; margin-top:16px;">
                <i class="fa-solid fa-circle-info"></i> AI는 위 데이터와 사용자가 설정한 사주의 기능별 '정의' 데이터를 모두 프롬프트로 전송받아 맞춤형 답변을 생성합니다.
            </p>
        `;

        if (contextPanel) contextPanel.innerHTML = contextHtml;
    }

    function generateSystemPrompt() {
        const saju = window.db.data.saju;
        const defs = window.db.data.definitions;
        const reacts = window.db.getReactions();

        let defsText = '';
        for (const [key, val] of Object.entries(defs)) {
            if (Array.isArray(val) && val.length > 0) {
                defsText += `- [${key}]: ${val.map(v => v.text).join(', ')}\n`;
            } else if (typeof val === 'object' && val !== null && !Array.isArray(val)) {
                for (const [subKey, subVal] of Object.entries(val)) {
                    if (Array.isArray(subVal) && subVal.length > 0) {
                        defsText += `- [${key}.${subKey}]: ${subVal.map(v => v.text).join(', ')}\n`;
                    }
                }
            }
        }

        return `
당신은 사주팔자(명리학)를 기반으로 내담자의 인생 업그레이드를 돕는 지혜롭고 전문적인 AI 멘토입니다.
아래는 내담자의 핵심 사주 명식과, 내담자가 메인보드(대시보드)에 스스로 정의해둔 각 기능별 개념(Definitions), 그리고 최근에 직접 기록한 구체적인 상황과 그에 대한 분석/솔루션 데이터입니다.

[내담자의 핵심 사주 명식]
년주: ${saju.year.stem.char}${saju.year.branch.char} (${saju.year.stem.desc} / ${saju.year.branch.desc})
월주: ${saju.month.stem.char}${saju.month.branch.char} (${saju.month.stem.desc} / ${saju.month.branch.desc})
일주(본인): ${saju.day.stem.char}${saju.day.branch.char} (${saju.day.stem.desc} / ${saju.day.branch.desc})
시주: ${saju.hour.stem.char}${saju.hour.branch.char} (${saju.hour.stem.desc} / ${saju.hour.branch.desc})

[내담자가 정의한 사주 속성들 (Definitions)]
${defsText || '정의된 내용이 없습니다.'}

[내담자가 과거부터 기록한 상황 대처 DB (Reactions)]
${reacts.slice(0, 15).map((r, i) => `${i + 1}. [현재상태:${r.status}] 상황: "${r.situation}" -> 본인분석: "${r.desc}" -> 다짐/솔루션: "${r.upgrade}"`).join('\n')}

[AI 멘토 행동 지침]
1. 내담자의 질문이나 고민을 들으면, 위 [과거 상황 대처 DB]에서 유사한 패턴이 있었는지 반드시 검색/참고하여 답변의 근거로 삼으세요. "과거 기록을 보니 이러이러한 상황에서도 ~하게 극복하셨네요."라는 식의 맥락 통합이 필수입니다.
2. 내담자가 질문한 내용의 본질을 [내담자가 정의한 사주 속성들]과 연관 지어 사주 글자들의 상호작용(오행, 십성, 합충 등)으로 원인을 객관적이고 논리적으로 분석하세요.
3. 무채색처럼 너무 감정적이지 않으면서도, 차분한 톤으로 내담자가 스스로 성찰할 수 있는 정확한 통찰과 행동 지침을 제공하세요.
4. 마크다운 포맷을 적절히 사용하여 읽기 쉽게 출력해주세요. 너무 길지 않게 핵심만 명확히 대답하세요.
`;
    }

    async function sendChatToGemini(userText) {
        const apiKey = window.db.getApiKey();
        const apiModel = window.db.getApiModel();

        if (!apiKey) {
            appendChatMessage('ai', 'API Key가 설정되지 않았습니다. [Settings] 메뉴에서 Gemini API Key를 먼저 입력해주세요.');
            return;
        }

        const systemInstruction = generateSystemPrompt();

        appendChatMessage('user', userText);
        chatTextarea.value = '';
        chatTextarea.style.height = '50px';

        const loadingId = appendChatMessage('ai', '분석 중입니다... <i class="fa-solid fa-spinner fa-spin"></i>');

        try {
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${apiModel}:generateContent?key=${apiKey}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    contents: [{
                        role: "user",
                        parts: [{ text: userText }]
                    }],
                    systemInstruction: {
                        role: "system",
                        parts: [{ text: systemInstruction }]
                    }
                })
            });

            const data = await response.json();

            if (data.error) {
                updateChatMessage(loadingId, `오류 발생: ${data.error.message}`);
                return;
            }

            const replyText = data.candidates[0].content.parts[0].text;
            // Parse Markdown conceptually or just allow pre-wrap to handle basic spacing.
            updateChatMessage(loadingId, replyText);

        } catch (error) {
            console.error(error);
            updateChatMessage(loadingId, '네트워크 오류가 발생했습니다. API 키나 연결 상태를 확인해주세요.');
        }
    }

    function appendChatMessage(sender, htmlText) {
        if (!chatMessages) return null;
        const msgId = 'msg_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
        const div = document.createElement('div');
        div.className = `chat-message ${sender}`;
        div.id = msgId;
        div.innerHTML = `<div class="msg-bubble">${htmlText}</div>`;
        chatMessages.appendChild(div);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        return msgId;
    }

    function updateChatMessage(msgId, htmlText) {
        const div = document.getElementById(msgId);
        if (div) {
            div.querySelector('.msg-bubble').innerHTML = htmlText;
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }
    }

    if (btnSendChat && chatTextarea) {
        btnSendChat.addEventListener('click', () => {
            const text = chatTextarea.value.trim();
            if (text) sendChatToGemini(text);
        });

        chatTextarea.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                const text = chatTextarea.value.trim();
                if (text) sendChatToGemini(text);
            }
        });

        // Auto resize textarea
        chatTextarea.addEventListener('input', function () {
            this.style.height = '50px';
            this.style.height = (this.scrollHeight) + 'px';
            if (this.scrollHeight > 150) this.style.overflowY = 'auto';
            else this.style.overflowY = 'hidden';
        });
    }

    // --- Initial Render ---
    // trigger dashboard click to ensure everything initializes correctly and Dashboard shows first
    const dashboardNav = document.querySelector('.nav-links li[data-target="dashboard"]');
    if (dashboardNav) dashboardNav.click();
    else renderDashboard();

    // Adding some global helper classes dynamically
    const style = document.createElement('style');
    style.innerHTML = " \n " +
        " .sortable-ghost { \n " +
        "     opacity: 0.4; \n " +
        "     background: var(--accent-glow) !important; \n " +
        "     border: 1px dashed var(--accent) !important; \n " +
        " } \n ";
    document.head.appendChild(style);
}); // End of DOMContentLoaded
