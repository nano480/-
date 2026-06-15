/**
 * 强迫程度测试 - 核心逻辑
 */

// ===== 题库 =====
const questions = [
    {
        text: "出门后，你会反复确认门锁了没有吗？",
        category: "反复确认"
    },
    {
        text: "看到手机APP上有红色未读消息角标，你会忍不住去点掉吗？",
        category: "完美主义"
    },
    {
        text: "你的桌面物品必须摆放在固定位置，别人动了你会重新摆好吗？",
        category: "秩序需求"
    },
    {
        text: "你会反复洗手，总觉得手没洗干净吗？",
        category: "清洁需求"
    },
    {
        text: "走路时你会避免踩到地砖的缝隙吗？",
        category: "仪式行为"
    },
    {
        text: "发朋友圈前会反复检查文字和图片，确保没有一点瑕疵吗？",
        category: "完美主义"
    },
    {
        text: "你会反复检查煤气/电器关了没有吗？",
        category: "反复确认"
    },
    {
        text: "看到东西没有对齐就会很不舒服，一定要摆正吗？",
        category: "秩序需求"
    },
    {
        text: "你会因为担心细菌而避免触碰公共门把手吗？",
        category: "清洁需求"
    },
    {
        text: "做某件事时，脑子里会反复出现不想有的念头吗？",
        category: "强迫思维"
    },
    {
        text: "你有没有必须按照特定顺序做事，否则就觉得不对劲？",
        category: "仪式行为"
    },
    {
        text: "你会反复读同一段文字，觉得没读明白吗？",
        category: "反复确认"
    },
    {
        text: "看到别人东西摆得乱，你会忍不住想帮忙整理吗？",
        category: "秩序需求"
    },
    {
        text: "扔垃圾后会觉得手脏，必须马上洗手吗？",
        category: "清洁需求"
    },
    {
        text: "你会因为担心说错话而反复回忆说过的话吗？",
        category: "强迫思维"
    }
];

// 选项（利克特量表）
const optionLabels = ['A', 'B', 'C', 'D'];
const optionTexts = ['完全不符合', '偶尔这样', '经常这样', '总是这样'];
const optionScores = [0, 1, 2, 3]; // 对应分值

// ===== 状态 =====
let currentQuestion = 0;
let answers = new Array(questions.length).fill(-1); // -1表示未作答

// ===== 页面切换 =====
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const page = document.getElementById(pageId);
    page.classList.add('active');
    // 重新触发动画
    page.style.animation = 'none';
    page.offsetHeight; // 强制回流
    page.style.animation = '';
}

// ===== 开始测试 =====
function startQuiz() {
    currentQuestion = 0;
    answers = new Array(questions.length).fill(-1);
    showPage('quizPage');
    renderQuestion();
}

// ===== 渲染题目 =====
function renderQuestion() {
    const q = questions[currentQuestion];
    
    // 更新进度
    document.getElementById('currentQ').textContent = currentQuestion + 1;
    document.getElementById('totalQ').textContent = questions.length;
    document.getElementById('progressFill').style.width = 
        ((currentQuestion + 1) / questions.length * 100) + '%';
    
    // 更新题目文字
    document.getElementById('questionText').textContent = q.text;
    
    // 生成选项
    const container = document.getElementById('optionsContainer');
    container.innerHTML = '';
    
    optionTexts.forEach((text, i) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn' + (answers[currentQuestion] === i ? ' selected' : '');
        btn.innerHTML = `<span class="option-label">${optionLabels[i]}</span>${text}`;
        btn.onclick = () => selectOption(i);
        container.appendChild(btn);
    });
    
    // 更新按钮状态
    document.getElementById('prevBtn').disabled = currentQuestion === 0;
    updateNextBtn();
}

// ===== 选择选项 =====
function selectOption(index) {
    answers[currentQuestion] = index;
    
    // 更新选中状态
    document.querySelectorAll('.option-btn').forEach((btn, i) => {
        btn.classList.toggle('selected', i === index);
    });
    
    updateNextBtn();
}

// ===== 更新下一题按钮 =====
function updateNextBtn() {
    const nextBtn = document.getElementById('nextBtn');
    nextBtn.disabled = answers[currentQuestion] === -1;
    
    if (currentQuestion === questions.length - 1) {
        nextBtn.textContent = '查看结果 →';
    } else {
        nextBtn.textContent = '下一题 →';
    }
}

// ===== 上一题 =====
function prevQuestion() {
    if (currentQuestion > 0) {
        currentQuestion--;
        renderQuestion();
    }
}

// ===== 下一题 =====
function nextQuestion() {
    if (answers[currentQuestion] === -1) return;
    
    if (currentQuestion < questions.length - 1) {
        currentQuestion++;
        renderQuestion();
    } else {
        showResult();
    }
}

// ===== 计算结果 =====
function showResult() {
    showPage('resultPage');
    
    // 计算总分（满分45分，15题×3分）
    const maxScore = questions.length * 3;
    const totalScore = answers.reduce((sum, a) => sum + optionScores[a], 0);
    const percentage = Math.round((totalScore / maxScore) * 100);
    
    // 统计各选项数量
    let never = 0, sometimes = 0, often = 0, always = 0;
    answers.forEach(a => {
        if (a === 0) never++;
        else if (a === 1) sometimes++;
        else if (a === 2) often++;
        else if (a === 3) always++;
    });
    
    // 判定等级
    const level = getLevel(totalScore, maxScore);
    
    // 动画显示分数
    animateScore(totalScore);
    animateRing(percentage);
    
    document.getElementById('resultEmoji').textContent = level.emoji;
    document.getElementById('resultTitle').textContent = level.title;
    document.getElementById('resultLevel').textContent = `强迫程度：${level.level}`;
    document.getElementById('resultDesc').innerHTML = level.desc;
    
    document.getElementById('neverCount').textContent = never;
    document.getElementById('sometimesCount').textContent = sometimes;
    document.getElementById('oftenCount').textContent = often;
    document.getElementById('alwaysCount').textContent = always;
}

// ===== 等级判定 =====
function getLevel(score, maxScore) {
    const ratio = score / maxScore;
    
    if (ratio <= 0.15) {
        return {
            emoji: '😌',
            title: '佛系达人',
            level: '几乎无',
            desc: `<p><strong>恭喜！你的强迫程度非常低。</strong></p>
                   <p>你是一个随性自在的人，不会被细枝末节困扰。生活中你能轻松接受不完美，适应能力很强。</p>
                   <p>💡 不过也要注意，适度的秩序感有助于提高效率，偶尔整理一下也不错哦～</p>`
        };
    } else if (ratio <= 0.35) {
        return {
            emoji: '😊',
            title: '轻度倾向',
            level: '轻微',
            desc: `<p><strong>你有一些轻微的强迫倾向，但完全在正常范围内。</strong></p>
                   <p>你可能偶尔会对某些事情比较在意，比如喜欢桌面整洁、不喜欢未读消息红点，但这些并不会严重影响你的生活。</p>
                   <p>💡 这种程度的"强迫"其实有助于保持生活秩序，不必担心。</p>`
        };
    } else if (ratio <= 0.55) {
        return {
            emoji: '🤔',
            title: '中度倾向',
            level: '中等',
            desc: `<p><strong>你有比较明显的强迫倾向。</strong></p>
                   <p>你在生活中有不少"必须这样做"的规矩，有时这些想法和行为会占据你较多时间。你可能经常反复确认、追求完美排列或对清洁有较高要求。</p>
                   <p>💡 如果这些行为让你感到困扰或耗时较多，可以尝试逐步减少确认次数，学会与"不太对"的感觉共处。</p>`
        };
    } else if (ratio <= 0.75) {
        return {
            emoji: '😰',
            title: '较高程度',
            level: '较强',
            desc: `<p><strong>你的强迫程度较高，可能已经影响到日常生活。</strong></p>
                   <p>你可能花费大量时间在反复确认、清洁或整理上，这些行为虽然你也不想做，但停不下来。你可能意识到这些想法有些不合理，但很难控制。</p>
                   <p>💡 建议关注自己的心理状态。如果这些行为已经让你感到痛苦或明显影响了效率，可以考虑寻求专业心理咨询的帮助。</p>`
        };
    } else {
        return {
            emoji: '😟',
            title: '高度倾向',
            level: '强烈',
            desc: `<p><strong>你的强迫程度很高，这些想法和行为可能已经显著影响你的生活质量。</strong></p>
                   <p>你可能每天花费大量时间在强迫性思维和行为上，明知没必要却无法停止。这些可能给你带来很大的焦虑和痛苦。</p>
                   <p>💡 <strong>强烈建议寻求专业心理帮助。</strong>强迫症是可以通过认知行为疗法（CBT）和药物治疗有效改善的，越早干预效果越好。你不必独自面对。</p>`
        };
    }
}

// ===== 分数动画 =====
function animateScore(target) {
    const el = document.getElementById('scoreNumber');
    let current = 0;
    const duration = 1500;
    const step = target / (duration / 16);
    
    const timer = setInterval(() => {
        current += step;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        el.textContent = Math.round(current);
    }, 16);
}

// ===== 圆环动画 =====
function animateRing(percentage) {
    const ring = document.getElementById('ringProgress');
    const circumference = 2 * Math.PI * 54; // 339.292
    const offset = circumference * (1 - percentage / 100);
    
    // 初始状态
    ring.style.strokeDashoffset = circumference;
    
    // 延迟触发动画
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            ring.style.strokeDashoffset = offset;
        });
    });
}

// ===== 重新测试 =====
function restartQuiz() {
    startQuiz();
}

// ===== 分享结果 =====
function shareResult() {
    const totalScore = answers.reduce((sum, a) => sum + optionScores[a], 0);
    const maxScore = questions.length * 3;
    const level = getLevel(totalScore, maxScore);
    const text = `🧐 我在强迫程度测试中得了 ${totalScore}/${maxScore} 分！等级：${level.level} ${level.emoji} 快来测测你的强迫症指数吧！`;
    
    if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(() => {
            showToast('✅ 结果已复制到剪贴板');
        }).catch(() => {
            showToast('❌ 复制失败，请手动复制');
        });
    } else {
        // 降级方案
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        showToast('✅ 结果已复制到剪贴板');
    }
}

// ===== Toast 提示 =====
function showToast(msg) {
    // 移除已有的toast
    const old = document.querySelector('.toast');
    if (old) old.remove();
    
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = msg;
    toast.style.cssText = `
        position: fixed;
        bottom: 40px;
        left: 50%;
        transform: translateX(-50%) translateY(20px);
        background: rgba(0,0,0,0.8);
        color: white;
        padding: 12px 24px;
        border-radius: 25px;
        font-size: 15px;
        z-index: 9999;
        animation: toastIn 0.3s ease forwards;
    `;
    document.body.appendChild(toast);
    
    // 添加动画样式
    if (!document.getElementById('toastStyle')) {
        const style = document.createElement('style');
        style.id = 'toastStyle';
        style.textContent = `
            @keyframes toastIn {
                to { transform: translateX(-50%) translateY(0); opacity: 1; }
            }
            @keyframes toastOut {
                to { transform: translateX(-50%) translateY(20px); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }
    
    setTimeout(() => {
        toast.style.animation = 'toastOut 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
    }, 2000);
}
