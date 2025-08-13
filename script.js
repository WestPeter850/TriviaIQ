const startBtn = document.getElementById('start-btn');
const gameContainer = document.getElementById('game');
const resultContainer = document.getElementById('result');
const questionEl = document.getElementById('question');
const choicesEl = document.getElementById('choices');
const scoreEl = document.getElementById('score');

let currentQuestionIndex = 0;
let score = 0;
let questions = [];

startBtn.addEventListener('click', startGame);

async function startGame() {
    startBtn.classList.add('hidden');
    gameContainer.classList.remove('hidden');
    resultContainer.classList.add('hidden');
    currentQuestionIndex = 0;
    score = 0;
    try {
        const response = await fetch('questions.json');
        questions = await response.json();
        showQuestion();
    } catch (error) {
        console.error('Error fetching questions:', error);
        questionEl.innerText = 'Failed to load questions. Please try again later.';
    }
}

function showQuestion() {
    resetState();
    const question = questions[currentQuestionIndex];
    questionEl.innerText = question.question;
    question.choices.forEach(choice => {
        const button = document.createElement('button');
        button.innerText = choice.text;
        button.classList.add('choice-btn');
        if (choice.correct) {
            button.dataset.correct = choice.correct;
        }
        button.addEventListener('click', selectChoice);
        choicesEl.appendChild(button);
    });
}

function resetState() {
    while (choicesEl.firstChild) {
        choicesEl.removeChild(choicesEl.firstChild);
    }
}

function selectChoice(e) {
    const selectedBtn = e.target;
    const correct = selectedBtn.dataset.correct === 'true';

    Array.from(choicesEl.children).forEach(button => {
        button.disabled = true;
        if (button.dataset.correct === 'true') {
            button.classList.add('correct');
        } else {
            button.classList.add('wrong');
        }
    });

    if (correct) {
        score++;
    } else {
        selectedBtn.classList.add('wrong');
    }

    setTimeout(() => {
        currentQuestionIndex++;
        if (currentQuestionIndex < questions.length) {
            showQuestion();
        } else {
            endGame();
        }
    }, 1500);
}

function endGame() {
    gameContainer.classList.add('hidden');
    resultContainer.classList.remove('hidden');
    scoreEl.innerText = `${score} / ${questions.length}`;
    startBtn.innerText = 'Restart';
    startBtn.classList.remove('hidden');
}
