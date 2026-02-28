import { auth } from './firebase.js';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, onAuthStateChanged, signOut } from "[https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js](https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js)";
import { createUserDoc, getUserData, getWeakChapters, getCachedQuestions, saveQuestionsToCache, saveProgress } from './db.js';
import { generateQuestions } from './openrouter.js';
import { switchView, updateDashboardUI, renderChapters, renderTestUI, renderResults } from './ui.js';

// Global State
let currentUser = null;
let currentSubject = "";
let currentChapter = "";
let currentQuestions = [];
let testTimerInterval;

// -- AUTHENTICATION LOGIC --
onAuthStateChanged(auth, async (user) => {
    if (user) {
        currentUser = user;
        await loadDashboard();
    } else {
        currentUser = null;
        document.getElementById('user-info').classList.add('hidden');
        switchView('view-auth');
    }
});

document.getElementById('btn-signup').addEventListener('click', async () => {
    const email = document.getElementById('auth-email').value;
    const password = document.getElementById('auth-password').value;
    const name = document.getElementById('auth-name').value;
    const errorEl = document.getElementById('auth-error');
    
    try {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        await createUserDoc(cred.user.uid, name, email);
    } catch (error) {
        errorEl.textContent = error.message;
        errorEl.classList.remove('hidden');
    }
});

document.getElementById('auth-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('auth-email').value;
    const password = document.getElementById('auth-password').value;
    const errorEl = document.getElementById('auth-error');
    
    try {
        await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
        errorEl.textContent = "Login Failed. Check credentials.";
        errorEl.classList.remove('hidden');
    }
});

document.getElementById('btn-logout').addEventListener('click', () => signOut(auth));

// -- NAVIGATION LOGIC --
async function loadDashboard() {
    switchView('view-dashboard');
    const data = await getUserData(currentUser.uid);
    const weakList = await getWeakChapters(currentUser.uid);
    updateDashboardUI(data, weakList, currentUser.email);
}

document.getElementById('btn-back-dashboard').addEventListener('click', loadDashboard);
document.getElementById('btn-finish-review').addEventListener('click', loadDashboard);

// Subject Selection
document.querySelectorAll('.subject-card').forEach(card => {
    card.addEventListener('click', (e) => {
        currentSubject = e.target.dataset.subject;
        renderChapters(currentSubject);
        switchView('view-chapters');
    });
});

// Chapter Selection & Test Initialization
document.getElementById('chapter-list').addEventListener('click', async (e) => {
    if (e.target.tagName === 'BUTTON') {
        currentChapter = e.target.dataset.chapter;
        switchView('view-loading');

        try {
            // 1. Check Cache
            let questions = await getCachedQuestions(currentSubject, currentChapter);
            
            // 2. Fallback to OpenRouter AI
            if (!questions) {
                questions = await generateQuestions(currentSubject, currentChapter);
                // Save to prevent duplicate calls
                await saveQuestionsToCache(currentSubject, currentChapter, questions);
            }
            
            currentQuestions = questions;
            startTest();

        } catch (error) {
            alert(error.message);
            switchView('view-chapters');
        }
    }
});

// -- TEST ENGINE --
function startTest() {
    renderTestUI(currentQuestions);
    document.getElementById('test-title').textContent = `${currentSubject}: ${currentChapter}`;
    switchView('view-test');
    
    // Timer Logic (30 mins = 1800 seconds)
    let timeRemaining = 1800; 
    const timerDisplay = document.getElementById('test-timer');
    
    clearInterval(testTimerInterval);
    testTimerInterval = setInterval(() => {
        timeRemaining--;
        const mins = Math.floor(timeRemaining / 60).toString().padStart(2, '0');
        const secs = (timeRemaining % 60).toString().padStart(2, '0');
        timerDisplay.textContent = `${mins}:${secs}`;
        
        if (timeRemaining <= 0) {
            clearInterval(testTimerInterval);
            document.getElementById('test-form').dispatchEvent(new Event('submit')); // Auto submit
        }
    }, 1000);
}

// Submitting the Test
document.getElementById('test-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    clearInterval(testTimerInterval);
    
    const formData = new FormData(e.target);
    const userAnswers = {};
    let score = 0;

    currentQuestions.forEach((q, index) => {
        const ans = formData.get(`q${index}`);
        userAnswers[index] = ans;
        if (ans !== null && parseInt(ans) === q.answer) {
            score++;
        }
    });

    // Save progress to DB and determine if chapter is marked weak
    await saveProgress(currentUser.uid, currentSubject, currentChapter, score);

    // Show Results
    renderResults(score, currentQuestions, userAnswers);
    switchView('view-result');
});