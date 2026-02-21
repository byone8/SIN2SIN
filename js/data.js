const defaultSaju = {
    year: { stem: { char: '丙', desc: '병화' }, branch: { char: '辰', desc: '진토' } },
    month: { stem: { char: '辛', desc: '신금' }, branch: { char: '丑', desc: '축토' } },
    day: { stem: { char: '丁', desc: '정화', isDayMaster: true }, branch: { char: '卯', desc: '묘목' } },
    hour: { stem: { char: '辛', desc: '신금' }, branch: { char: '亥', desc: '해수' } }
};

const defaultDefinitions = {
    general: [
        { id: 'g1', text: '사주의 기능은 일반적인 정의를 기반으로 하되, 나의 상황과 대응에 따라 지속적으로 업그레이드 된다.', isCore: true }
    ],
    year: {
        overall: [{ id: 'yo1', text: '나의 정체성, 나의 세계관', isCore: true }],
        stem: [{ id: 'ys1', text: '생각에너지', isCore: true }],
        branch: [{ id: 'yb1', text: '물질에너지', isCore: true }]
    },
    month: {
        overall: [{ id: 'mo1', text: '상황을 받아들이는 필터', isCore: true }],
        stem: [{ id: 'ms1', text: '상황을 분석하는 생각 에너지', isCore: true }],
        branch: [{ id: 'mb1', text: '상황을 무의식으로 대처하는 물질에너지', isCore: true }]
    },
    day: {
        overall: [{ id: 'do1', text: '상황에 대처하는 행동', isCore: true }],
        stem: [{ id: 'ds1', text: '목표를 가지고 생각하는 에너지(잘하는 것)', isCore: true }],
        branch: [{ id: 'db1', text: '목표가 생겼을때 생겨나는 직감에너지(좋아하는 것)', isCore: true }]
    },
    hour: {
        overall: [{ id: 'ho1', text: '상황에 대한 결과를 저장하는 방식', isCore: true }],
        stem: [{ id: 'hs1', text: '상황의 결과를 분석 저장하는 능력', isCore: true }],
        branch: [{ id: 'hb1', text: '상황에 대한 결과를 무의식적으로 저장하는 능력', isCore: true }]
    }
};

const defaultReactions = [
    {
        id: 'r1',
        situation: '반복적인 일을 할 때 지루해 해',
        desc: '흥미를 잃고 대충 마무리 지으려고 하거나 집중력이 크게 떨어짐.',
        sajuFunc: 'day.branch', // 일지 묘목
        upgrade: '일간(정화)을 활용하여 일을 새롭게 진행하는 나만의 방법을 만든다. 열정을 불태울 수 있는 소규모 목표들을 연속적으로 세팅한다.',
        status: 'testing',
        date: new Date().toISOString()
    }
];

class DataManager {
    constructor() {
        this.STORAGE_KEY = '4up_saju_data';
        this.cloudSyncKey = localStorage.getItem('4up_cloud_sync_key') || '';
        this.cloudConnected = false;
        this.unsubscribe = null;

        const firebaseConfig = {
            apiKey: "AIzaSyDmScZRZOCpIzyuGityxuN7lsFhCTBxusE",
            authDomain: "sin2sin-b6121.firebaseapp.com",
            projectId: "sin2sin-b6121",
            storageBucket: "sin2sin-b6121.firebasestorage.app",
            messagingSenderId: "1071086806004",
            appId: "1:1071086806004:web:9c12b9a834d21610fdcfa1"
        };
        firebase.initializeApp(firebaseConfig);
        this.fs = firebase.firestore();

        this.loadData();

        if (this.cloudSyncKey) {
            this.connectCloud(this.cloudSyncKey);
        }
    }

    loadData() {
        const stored = localStorage.getItem(this.STORAGE_KEY);
        if (stored) {
            try {
                this.data = JSON.parse(stored);
                // Ensure arrays exist for backward compatibility if we update schema
                if (!this.data.reactions) this.data.reactions = [];
            } catch (e) {
                console.error("Failed to parse data", e);
                this.resetData();
            }
        } else {
            this.resetData();
        }
    }

    saveData() {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.data));
        this.saveToCloud();
    }

    saveToCloud() {
        if (!this.cloudConnected || !this.cloudSyncKey) return;
        this.fs.collection('users').doc(this.cloudSyncKey).set({
            appData: JSON.stringify(this.data),
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true }).catch(err => {
            console.error("Error saving to cloud", err);
        });
    }

    connectCloud(key) {
        if (!key) return;
        this.cloudSyncKey = key;
        localStorage.setItem('4up_cloud_sync_key', key);
        this.cloudConnected = true;

        const docRef = this.fs.collection('users').doc(key);

        if (this.unsubscribe) this.unsubscribe();

        this.unsubscribe = docRef.onSnapshot((doc) => {
            if (doc.exists) {
                const cloudData = doc.data().appData;
                if (cloudData) {
                    this.data = JSON.parse(cloudData);
                    localStorage.setItem(this.STORAGE_KEY, cloudData);
                    if (window.onCloudDataUpdate) window.onCloudDataUpdate();
                }
            } else {
                // Not found on cloud, push my local data
                this.saveToCloud();
            }
            if (window.onCloudStatusChange) window.onCloudStatusChange(true);
        }, (error) => {
            console.error("Firestore sync error:", error);
            if (window.onCloudStatusChange) window.onCloudStatusChange(false, error.message);
        });
    }

    disconnectCloud() {
        if (this.unsubscribe) {
            this.unsubscribe();
            this.unsubscribe = null;
        }
        this.cloudConnected = false;
        this.cloudSyncKey = '';
        localStorage.removeItem('4up_cloud_sync_key');
        if (window.onCloudStatusChange) window.onCloudStatusChange(false, 'Disconnected');
    }

    resetData() {
        this.data = {
            saju: JSON.parse(JSON.stringify(defaultSaju)),
            definitions: JSON.parse(JSON.stringify(defaultDefinitions)),
            reactions: JSON.parse(JSON.stringify(defaultReactions))
        };
        this.saveData();
    }

    // Definitions API
    getDefinitions(categoryPath) {
        // categoryPath format: 'general' or 'year.stem'
        const parts = categoryPath.split('.');
        if (parts.length === 1) return this.data.definitions[parts[0]] || [];
        return this.data.definitions[parts[0]][parts[1]] || [];
    }

    updateDefinitionsOrder(categoryPath, newOrderIds) {
        const defs = this.getDefinitions(categoryPath);
        const ordered = [];
        newOrderIds.forEach(id => {
            const found = defs.find(d => d.id === id);
            if (found) ordered.push(found);
        });

        const parts = categoryPath.split('.');
        if (parts.length === 1) {
            this.data.definitions[parts[0]] = ordered;
        } else {
            this.data.definitions[parts[0]][parts[1]] = ordered;
        }
        this.saveData();
    }

    addDefinition(categoryPath, text) {
        const newItem = {
            id: 'd_' + Date.now() + Math.random().toString(36).substr(2, 5),
            text: text,
            isCore: false
        };

        const parts = categoryPath.split('.');
        if (parts.length === 1) {
            if (!this.data.definitions[parts[0]]) this.data.definitions[parts[0]] = [];
            this.data.definitions[parts[0]].push(newItem); // put at bottom
        } else {
            if (!this.data.definitions[parts[0]][parts[1]]) this.data.definitions[parts[0]][parts[1]] = [];
            this.data.definitions[parts[0]][parts[1]].push(newItem); // put at bottom
        }
        this.saveData();
        return newItem;
    }

    deleteDefinition(categoryPath, id) {
        let items = this.getDefinitions(categoryPath);
        items = items.filter(d => d.id !== id);

        const parts = categoryPath.split('.');
        if (parts.length === 1) {
            this.data.definitions[parts[0]] = items;
        } else {
            this.data.definitions[parts[0]][parts[1]] = items;
        }
        this.saveData();
    }

    updateDefinitionText(categoryPath, id, newText) {
        const items = this.getDefinitions(categoryPath);
        const item = items.find(d => d.id === id);
        if (item) {
            item.text = newText;
            this.saveData();
        }
    }

    moveDefinitionToTop(categoryPath, id) {
        let items = this.getDefinitions(categoryPath);
        const idx = items.findIndex(d => d.id === id);
        if (idx > 0) {
            const item = items.splice(idx, 1)[0];
            items.unshift(item);

            const parts = categoryPath.split('.');
            if (parts.length === 1) {
                this.data.definitions[parts[0]] = items;
            } else {
                this.data.definitions[parts[0]][parts[1]] = items;
            }
            this.saveData();
        }
    }

    // Reactions API
    getReactions() {
        return this.data.reactions;
    }

    addReaction(reaction) {
        reaction.id = 'r_' + Date.now() + Math.random().toString(36).substr(2, 5);
        reaction.date = new Date().toISOString();
        this.data.reactions.unshift(reaction);
        this.saveData();
        return reaction;
    }

    deleteReaction(id) {
        this.data.reactions = this.data.reactions.filter(r => r.id !== id);
        this.saveData();
    }

    updateReactionsOrder(newIds) {
        const ordered = [];
        newIds.forEach(id => {
            const found = this.data.reactions.find(r => r.id === id);
            if (found) ordered.push(found);
        });
        const remaining = this.data.reactions.filter(r => !newIds.includes(r.id));
        this.data.reactions = [...ordered, ...remaining];
        this.saveData();
    }

    moveReactionToTop(id) {
        const idx = this.data.reactions.findIndex(r => r.id === id);
        if (idx > 0) {
            const item = this.data.reactions.splice(idx, 1)[0];
            // Move it to the first position among its specific sajuFunc category
            const func = item.sajuFunc;
            const insertIdx = this.data.reactions.findIndex(r => r.sajuFunc === func);
            if (insertIdx !== -1) {
                this.data.reactions.splice(insertIdx, 0, item);
            } else {
                this.data.reactions.unshift(item);
            }
            this.saveData();
        }
    }

    updateReactionStatus(id, newStatus) {
        const idx = this.data.reactions.findIndex(r => r.id === id);
        if (idx !== -1) {
            this.data.reactions[idx].status = newStatus;
            this.saveData();
        }
    }

    updateReactionText(id, field, newText) {
        // field is 'situation', 'desc', or 'upgrade'
        const idx = this.data.reactions.findIndex(r => r.id === id);
        if (idx !== -1) {
            this.data.reactions[idx][field] = newText;
            this.saveData();
        }
    }

    addEmptyReaction(insertAfterId = null) {
        const reaction = {
            id: 'r_' + Date.now() + Math.random().toString(36).substr(2, 5),
            situation: '',
            desc: '',
            sajuFunc: 'day.stem', // default
            upgrade: '',
            status: 'testing',
            date: new Date().toISOString()
        };

        if (insertAfterId && insertAfterId !== 'temp_empty') {
            const idx = this.data.reactions.findIndex(r => r.id === insertAfterId);
            if (idx !== -1) {
                this.data.reactions.splice(idx + 1, 0, reaction);
            } else {
                this.data.reactions.unshift(reaction);
            }
        } else {
            this.data.reactions.unshift(reaction);
        }

        this.saveData();
        return reaction;
    }

    // Portable Settings API
    exportData() {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(this.data, null, 2));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", "4up_saju_backup_" + new Date().toISOString().slice(0, 10) + ".json");
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
    }

    // AI Settings API
    getApiKey() {
        return this.data.geminiApiKey || '';
    }

    setApiKey(key) {
        this.data.geminiApiKey = key;
        this.saveData();
    }

    getApiModel() {
        return this.data.geminiModel || 'gemini-3-flash-preview';
    }

    setApiModel(model) {
        this.data.geminiModel = model;
        this.saveData();
    }

    importData(jsonString) {
        try {
            const parsed = JSON.parse(jsonString);
            if (parsed && parsed.saju && parsed.definitions && parsed.reactions) {
                this.data = parsed;
                // Ensure geminiApiKey is present, default to empty string if not
                if (this.data.geminiApiKey === undefined) {
                    this.data.geminiApiKey = '';
                }
                if (this.data.geminiModel === undefined) {
                    this.data.geminiModel = 'gemini-3-flash-preview';
                }
                this.saveData();
                return true;
            }
            return false;
        } catch (e) {
            console.error("Import failed", e);
            return false;
        }
    }
}

// Global instance setup
window.db = new DataManager();
