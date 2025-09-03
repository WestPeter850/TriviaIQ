document.addEventListener('DOMContentLoaded', () => {
    // Lobby elements
    const lobbyContainer = document.getElementById('lobby');
    const nameInput = document.getElementById('name-input');
    const joinBtn = document.getElementById('join-btn');

    // Game elements
    const gameContainer = document.getElementById('game');
    const gameHeader = document.getElementById('game-header');
    const timerEl = document.getElementById('timer');
    const questionCounterEl = document.getElementById('question-counter');
    const scoreDisplayEl = document.getElementById('score-display');
    const questionEl = document.getElementById('question');
    const choicesEl = document.getElementById('choices');
    const nextBtn = document.getElementById('next-btn');

    // Result elements
    const resultContainer = document.getElementById('result');
    const playerNameEl = document.getElementById('player-name');
    const finalScoreEl = document.getElementById('final-score');
    const playAgainBtn = document.getElementById('play-again-btn');

    let currentQuestionIndex = 0;
    let score = 0;
    let questions = [];
    let playerName = '';
    let timer;
    let timerInterval;

    joinBtn.addEventListener('click', joinGame);
    nextBtn.addEventListener('click', nextQuestion);
    playAgainBtn.addEventListener('click', restartGame);

    function joinGame() {
        playerName = nameInput.value.trim();
        if (playerName) {
            lobbyContainer.classList.add('hidden');
            gameContainer.classList.remove('hidden');
            startGame();
        } else {
            alert('Please enter your name!');
        }
    }

    async function startGame() {
        currentQuestionIndex = 0;
        score = 0;
        scoreDisplayEl.innerText = `Score: 0`;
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
        questionCounterEl.innerText = `${currentQuestionIndex + 1} / ${questions.length}`;

        const shapes = ['triangle', 'diamond', 'circle', 'square'];
        question.choices.forEach((choice, index) => {
            const button = document.createElement('button');
            button.classList.add('choice-btn');
            button.dataset.shape = shapes[index];

            const shapeDiv = document.createElement('div');
            shapeDiv.classList.add('shape');

            const textSpan = document.createElement('span');
            textSpan.innerText = choice.text;

            button.appendChild(shapeDiv);
            button.appendChild(textSpan);

            if (choice.correct) {
                button.dataset.correct = choice.correct;
            }
            button.addEventListener('click', selectChoice);
            choicesEl.appendChild(button);
        });

        startTimer();
    }

    function startTimer() {
        timer = 10;
        timerEl.innerText = timer;
        timerInterval = setInterval(() => {
            timer--;
            timerEl.innerText = timer;
            if (timer <= 0) {
                clearInterval(timerInterval);
                handleTimeout();
            }
        }, 1000);
    }

    function handleTimeout() {
        Array.from(choicesEl.children).forEach(button => {
            button.disabled = true;
            button.classList.add('disabled');
            if (button.dataset.correct === 'true') {
                button.classList.add('correct');
            }
        });
        nextBtn.classList.remove('hidden');
    }

    function resetState() {
        clearInterval(timerInterval);
        nextBtn.classList.add('hidden');
        while (choicesEl.firstChild) {
            choicesEl.removeChild(choicesEl.firstChild);
        }
    }

    function selectChoice(e) {
        clearInterval(timerInterval);
    const selectedBtn = e.currentTarget;
        const correct = selectedBtn.dataset.correct === 'true';

        Array.from(choicesEl.children).forEach(button => {
            button.disabled = true;
            button.classList.add('disabled');
            if (button.dataset.correct === 'true') {
                button.classList.add('correct');
            } else if (button !== selectedBtn) {
                button.classList.add('wrong');
            }
        });

        if (correct) {
            const points = 500 + (timer * 50); // Score based on time remaining
            score += points;
            scoreDisplayEl.innerText = `Score: ${score}`;
        } else {
            selectedBtn.classList.add('wrong');
        }

        nextBtn.classList.remove('hidden');
    }

    function nextQuestion() {
        currentQuestionIndex++;
        if (currentQuestionIndex < questions.length) {
            showQuestion();
        } else {
            endGame();
        }
    }

    function endGame() {
        gameContainer.classList.add('hidden');
        resultContainer.classList.remove('hidden');
        playerNameEl.innerText = `Player: ${playerName}`;
        finalScoreEl.innerText = `Final Score: ${score}`;
    }

    function restartGame() {
        resultContainer.classList.add('hidden');
        lobbyContainer.classList.remove('hidden');
        nameInput.value = '';
    }
});
