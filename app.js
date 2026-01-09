// グループ分けロジック
class GroupSplitter {
    static splitIntoGroups(participants, groupCount) {
        if (participants.length === 0) {
            throw new Error("参加者がいません");
        }

        if (groupCount < 2 || groupCount > 10) {
            throw new Error("グループ数は2～10の間で設定してください");
        }

        if (groupCount > participants.length) {
            throw new Error("グループ数は参加者数以下である必要があります");
        }

        // 参加者をシャッフル
        const shuffled = [...participants].sort(() => Math.random() - 0.5);

        // グループを初期化
        const groups = Array.from({ length: groupCount }, () => []);

        // 参加者をグループに割り当て
        shuffled.forEach((participant, index) => {
            const groupIndex = index % groupCount;
            groups[groupIndex].push(participant);
        });

        return groups;
    }

    static splitIntoGroupsWithShuffle(participants, groupCount, iterations = 3) {
        let result = this.splitIntoGroups(participants, groupCount);

        for (let i = 1; i < iterations; i++) {
            const flattened = result.flat();
            result = this.splitIntoGroups(flattened, groupCount);
        }

        return result;
    }
}

// ローカルストレージ管理
class Storage {
    static PARTICIPANTS_KEY = 'group_splitter_participants';
    static GROUP_COUNT_KEY = 'group_splitter_group_count';

    static getParticipants() {
        const data = localStorage.getItem(this.PARTICIPANTS_KEY);
        return data ? JSON.parse(data) : [];
    }

    static setParticipants(participants) {
        localStorage.setItem(this.PARTICIPANTS_KEY, JSON.stringify(participants));
    }

    static getGroupCount() {
        const data = localStorage.getItem(this.GROUP_COUNT_KEY);
        return data ? JSON.parse(data) : 2;
    }

    static setGroupCount(count) {
        localStorage.setItem(this.GROUP_COUNT_KEY, JSON.stringify(count));
    }
}

// グループカラー
const GROUP_COLORS = [
    '#FF6B6B', // 赤
    '#4ECDC4', // ターコイズ
    '#FFE66D', // 黄色
    '#95E1D3', // ミント
    '#C7CEEA', // ラベンダー
    '#FFCCB3', // ピーチ
];

// メインアプリケーション
class GroupSplitterApp {
    constructor() {
        this.participants = Storage.getParticipants();
        this.groupCount = Storage.getGroupCount();
        this.currentScreen = 'home';
        this.currentGroups = [];
        this.init();
    }

    init() {
        this.render();
        this.setupEventListeners();
    }

    render() {
        const app = document.getElementById('app');
        
        if (this.currentScreen === 'home') {
            app.innerHTML = this.renderHomeScreen();
            this.setupHomeEventListeners();
        } else if (this.currentScreen === 'result') {
            app.innerHTML = this.renderResultScreen();
            this.setupResultEventListeners();
        }
    }

    renderHomeScreen() {
        return `
            <div class="container">
                <div class="screen">
                    <div class="header">
                        <h1>グループ分け</h1>
                        <p>参加者を追加してグループに分けましょう</p>
                    </div>

                    <div class="input-section">
                        <div class="input-container">
                            <input 
                                type="text" 
                                id="participantInput" 
                                class="text-input" 
                                placeholder="参加者の名前を入力"
                                autocomplete="off"
                            >
                            <button class="add-button" id="addButton">追加</button>
                        </div>
                    </div>

                    <div class="list-section">
                        <div class="section-title">参加者 (${this.participants.length})</div>
                        ${this.participants.length === 0 ? 
                            '<div class="empty-text">参加者を追加してください</div>' :
                            `<div class="participant-list">
                                ${this.participants.map((participant, index) => `
                                    <div class="participant-item">
                                        <div class="participant-color" style="background-color: ${GROUP_COLORS[index % GROUP_COLORS.length]}"></div>
                                        <div class="participant-name">${this.escapeHtml(participant)}</div>
                                        <button class="delete-button" data-index="${index}">✕</button>
                                    </div>
                                `).join('')}
                            </div>`
                        }
                    </div>

                    <div class="group-count-section">
                        <div class="section-title">グループ数</div>
                        <div class="group-count-container">
                            <button class="group-count-button" id="decreaseButton">−</button>
                            <div class="group-count-display">
                                <div class="group-count-value">${this.groupCount}</div>
                            </div>
                            <button class="group-count-button" id="increaseButton">+</button>
                        </div>
                    </div>

                    <button class="split-button" id="splitButton" ${this.participants.length < 2 ? 'disabled' : ''}>
                        グループ分けする
                    </button>
                </div>
            </div>
        `;
    }

    renderResultScreen() {
        return `
            <div class="container">
                <div class="result-screen">
                    <div class="header">
                        <h1>グループ分け完了！</h1>
                        <p>${this.currentGroups.length}つのグループに分かれました</p>
                    </div>

                    <div class="groups-container">
                        ${this.currentGroups.map((group, groupIndex) => `
                            <div class="group-card" style="border-left-color: ${GROUP_COLORS[groupIndex % GROUP_COLORS.length]}">
                                <div class="group-header">
                                    <div class="group-badge" style="background-color: ${GROUP_COLORS[groupIndex % GROUP_COLORS.length]}">
                                        グループ ${groupIndex + 1}
                                    </div>
                                    <div class="group-count">${group.length}人</div>
                                </div>
                                <div class="members-list">
                                    ${group.map((member, memberIndex) => `
                                        <div class="member-item">
                                            <div class="member-number" style="background-color: ${GROUP_COLORS[groupIndex % GROUP_COLORS.length]}">
                                                ${memberIndex + 1}
                                            </div>
                                            <div class="member-name">${this.escapeHtml(member)}</div>
                                        </div>
                                    `).join('')}
                                </div>
                            </div>
                        `).join('')}
                    </div>

                    <div class="share-button-container">
                        <button class="share-button copy" id="copyButton">📋 コピー</button>
                        <button class="share-button share" id="shareButton">🔗 シェア</button>
                    </div>

                    <div class="button-container">
                        <button class="button resplit" id="resplitButton">もう一度分ける</button>
                        <button class="button home" id="homeButton">ホームに戻る</button>
                    </div>
                </div>
            </div>
        `;
    }

    setupHomeEventListeners() {
        const input = document.getElementById('participantInput');
        const addButton = document.getElementById('addButton');
        const splitButton = document.getElementById('splitButton');
        const decreaseButton = document.getElementById('decreaseButton');
        const increaseButton = document.getElementById('increaseButton');

        // 参加者追加
        addButton.addEventListener('click', () => this.addParticipant(input.value));
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addParticipant(input.value);
            }
        });

        // グループ分け
        splitButton.addEventListener('click', () => this.handleSplitGroups());

        // グループ数変更
        decreaseButton.addEventListener('click', () => this.changeGroupCount(-1));
        increaseButton.addEventListener('click', () => this.changeGroupCount(1));

        // 参加者削除
        document.querySelectorAll('.delete-button').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.target.dataset.index);
                this.removeParticipant(index);
            });
        });

        // フォーカス
        input.focus();
    }

    setupResultEventListeners() {
        document.getElementById('copyButton').addEventListener('click', () => this.copyToClipboard());
        document.getElementById('shareButton').addEventListener('click', () => this.shareResult());
        document.getElementById('resplitButton').addEventListener('click', () => this.goHome());
        document.getElementById('homeButton').addEventListener('click', () => this.goHome());
    }

    addParticipant(name) {
        const trimmed = name.trim();
        if (trimmed) {
            this.participants.push(trimmed);
            Storage.setParticipants(this.participants);
            this.render();
        }
    }

    removeParticipant(index) {
        this.participants.splice(index, 1);
        Storage.setParticipants(this.participants);
        this.render();
    }

    changeGroupCount(delta) {
        const newCount = Math.max(2, Math.min(10, this.groupCount + delta));
        if (newCount !== this.groupCount && newCount <= this.participants.length) {
            this.groupCount = newCount;
            Storage.setGroupCount(this.groupCount);
            this.render();
        }
    }

    handleSplitGroups() {
        if (this.participants.length < 2) {
            alert("最低2人以上の参加者が必要です");
            return;
        }

        if (this.groupCount > this.participants.length) {
            alert(`グループ数は参加者数以下にしてください（参加者: ${this.participants.length}人）`);
            return;
        }

        try {
            this.currentGroups = GroupSplitter.splitIntoGroupsWithShuffle(
                this.participants,
                this.groupCount
            );
            this.currentScreen = 'result';
            this.render();
        } catch (error) {
            alert("グループ分けに失敗しました: " + error.message);
        }
    }

    generateShareText() {
        let text = "🎉 グループ分け結果\n\n";
        this.currentGroups.forEach((group, index) => {
            text += `📌 グループ ${index + 1} (${group.length}人)\n`;
            group.forEach((member, memberIndex) => {
                text += `  ${memberIndex + 1}. ${member}\n`;
            });
            text += "\n";
        });
        return text;
    }

    copyToClipboard() {
        const text = this.generateShareText();
        navigator.clipboard.writeText(text).then(() => {
            alert("グループ分けの結果がコピーされました");
        }).catch(() => {
            alert("コピーに失敗しました");
        });
    }

    shareResult() {
        const text = this.generateShareText();
        
        if (navigator.share) {
            navigator.share({
                title: "グループ分け結果",
                text: text,
            }).catch((error) => {
                console.error("Share error:", error);
            });
        } else {
            // フォールバック: クリップボードにコピー
            this.copyToClipboard();
        }
    }

    goHome() {
        this.currentScreen = 'home';
        this.render();
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// アプリケーション起動
document.addEventListener('DOMContentLoaded', () => {
    new GroupSplitterApp();
});
