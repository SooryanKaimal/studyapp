// Static chapter list to prevent manual Firestore creation
export const SUBJECT_CHAPTERS = {
    "Physics": ["Kinematics", "Thermodynamics", "Electromagnetism", "Optics", "Modern Physics"],
    "Chemistry": ["Atomic Structure", "Chemical Bonding", "Thermodynamics", "Organic Chemistry", "Equilibrium"],
    "Mathematics": ["Calculus", "Algebra", "Coordinate Geometry", "Trigonometry", "Vectors"],
    "Biology": ["Genetics", "Cell Biology", "Human Physiology", "Ecology", "Plant Physiology"]
};

// View Management
export function switchView(viewId) {
    document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
    document.getElementById(viewId).classList.remove('hidden');
}

export function updateDashboardUI(userData, weakChapters, email) {
    document.getElementById('header-email').textContent = email;
    document.getElementById('user-info').classList.remove('hidden');
    
    document.getElementById('stat-streak').textContent = userData?.streak || 0;
    document.getElementById('stat-attempts').textContent = userData?.totalAttempts || 0;

    const weakList = document.getElementById('weak-chapters-list');
    weakList.innerHTML = '';
    
    if (weakChapters.length === 0) {
        weakList.innerHTML = '<li style="background:#D1FAE5;color:#065F46;border-left-color:#10B981;">🎉 No weak chapters! Keep it up!</li>';
    } else {
        weakChapters.forEach(ch => {
            const li = document.createElement('li');
            li.textContent = `${ch.subject} - ${ch.chapter} (Score: ${ch.score}/20)`;
            weakList.appendChild(li);
        });
    }
}

export function renderChapters(subject) {
    document.getElementById('chapter-subject-title').textContent = `${subject} Chapters`;
    const container = document.getElementById('chapter-list');
    container.innerHTML = '';
    
    SUBJECT_CHAPTERS[subject].forEach(chapter => {
        const btn = document.createElement('button');
        btn.className = 'chapter-btn';
        btn.textContent = chapter;
        btn.dataset.chapter = chapter;
        container.appendChild(btn);
    });
}

export function renderTestUI(questions) {
    const container = document.getElementById('questions-container');
    container.innerHTML = '';
    
    questions.forEach((q, index) => {
        const div = document.createElement('div');
        div.className = 'question-block';
        
        let optionsHTML = '';
        q.options.forEach((opt, oIndex) => {
            optionsHTML += `
                <label class="option-label">
                    <input type="radio" name="q${index}" value="${oIndex}" required>
                    ${opt}
                </label>
            `;
        });

        div.innerHTML = `
            <div class="question-text">${index + 1}. ${q.q}</div>
            <div class="options-container">${optionsHTML}</div>
        `;
        container.appendChild(div);
    });
}

export function renderResults(score, questions, userAnswers) {
    document.getElementById('result-score').textContent = score;
    const card = document.getElementById('result-score-card');
    const status = document.getElementById('result-status');
    
    if (score < 12) {
        card.className = 'score-card weak';
        status.textContent = "Needs Improvement (< 60%)";
    } else {
        card.className = 'score-card strong';
        status.textContent = "Great Job! (≥ 60%)";
    }

    const container = document.getElementById('result-explanations');
    container.innerHTML = '<h3>Review your answers:</h3>';
    
    questions.forEach((q, index) => {
        const userAns = parseInt(userAnswers[index]);
        const isCorrect = userAns === q.answer;
        
        const div = document.createElement('div');
        div.className = `explanation-block ${isCorrect ? 'correct' : 'incorrect'}`;
        div.innerHTML = `
            <p><strong>Q: ${q.q}</strong></p>
            <p>Your Answer: ${isNaN(userAns) ? 'Skipped' : q.options[userAns]} ${isCorrect ? '✅' : '❌'}</p>
            ${!isCorrect ? `<p>Correct Answer: ${q.options[q.answer]}</p>` : ''}
            <p><small>Explanation: ${q.explanation}</small></p>
        `;
        container.appendChild(div);
    });
}