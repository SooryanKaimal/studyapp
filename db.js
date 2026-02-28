import { db } from './firebase.js';
import { doc, setDoc, getDoc, collection, query, where, getDocs, updateDoc, increment } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// Ensure a user document exists upon signup
export async function createUserDoc(uid, name, email) {
    const userRef = doc(db, "users", uid);
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
        await setDoc(userRef, {
            name: name || "Student",
            email: email,
            streak: 0,
            totalAttempts: 0,
            lastLogin: new Date().toISOString()
        });
    }
}

// Fetch User Profile
export async function getUserData(uid) {
    const snap = await getDoc(doc(db, "users", uid));
    return snap.exists() ? snap.data() : null;
}

// Save Test Progress
export async function saveProgress(uid, subject, chapter, score) {
    const docId = `${uid}_${chapter.replace(/\s+/g, '')}`;
    const progressRef = doc(db, "progress", docId);
    const isWeak = score < 12; // less than 60% of 20
    
    await setDoc(progressRef, {
        uid,
        subject,
        chapter,
        score,
        weak: isWeak,
        attempts: increment(1),
        lastAttempt: new Date().toISOString()
    }, { merge: true });

    // Update global attempt count for user
    await updateDoc(doc(db, "users", uid), {
        totalAttempts: increment(1)
    });
    
    return isWeak;
}

// Get Weak Chapters for Dashboard
export async function getWeakChapters(uid) {
    const q = query(collection(db, "progress"), where("uid", "==", uid), where("weak", "==", true));
    const querySnapshot = await getDocs(q);
    const weakList = [];
    querySnapshot.forEach((doc) => weakList.push(doc.data()));
    return weakList;
}

// Check if questions are cached
export async function getCachedQuestions(subject, chapter) {
    const docId = `${subject}_${chapter}`.replace(/\s+/g, '_');
    const snap = await getDoc(doc(db, "questionCache", docId));
    if (snap.exists() && snap.data().questions.length === 20) {
        return snap.data().questions;
    }
    return null;
}

// Save generated questions to cache
export async function saveQuestionsToCache(subject, chapter, questions) {
    const docId = `${subject}_${chapter}`.replace(/\s+/g, '_');
    await setDoc(doc(db, "questionCache", docId), {
        subject,
        chapter,
        difficulty: "standard",
        questions: questions,
        createdAt: new Date().toISOString()
    });
}