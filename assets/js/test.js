document.addEventListener("DOMContentLoaded", () => {
    const testsMap = {
        stress: "assets/data/stress-test.json",
        impostor: "assets/data/impostor-test.json",
        animal: "assets/data/animal-test.json"
    };

    const urlParams = new URLSearchParams(window.location.search);
    const currentTestKey = urlParams.get("test") || "stress";
    const JSON_URL = testsMap[currentTestKey] || testsMap.stress;

    const titleEl = document.getElementById("quiz-title");
    const descEl = document.getElementById("quiz-description");
    const questionsContainer = document.getElementById("questions-container");
    const quizForm = document.getElementById("quiz-form");
    const errorMsg = document.getElementById("quiz-error");
    const resultBox = document.getElementById("quiz-result");
    const restartBtn = document.getElementById("restart-btn");

    let testData = null;

    fetch(JSON_URL)
        .then(response => {
            if (!response.ok) throw new Error("Ошибка загрузки JSON");
            return response.json();
        })
        .then(data => {
            testData = data;
            document.title = `Психология — ${data.title}`;
            renderTest(data);
        })
        .catch(error => {
            titleEl.innerText = "Не удалось загрузить тест";
            descEl.innerText = "Запустите сайт через Live Server в VS Code или загрузите на GitHub Pages.";
            console.error(error);
        });

    function renderTest(data) {
        titleEl.innerText = data.title;
        descEl.innerText = data.description;
        questionsContainer.innerHTML = "";

        data.questions.forEach((question, index) => {
            const card = document.createElement("div");
            card.className = "quiz-question-card";

            let optionsHTML = "";
            question.options.forEach((option, optIndex) => {
                const inputId = `q${question.id}_opt${optIndex}`;
                optionsHTML += `
                    <label class="quiz-option-label" for="${inputId}">
                        <input type="radio" id="${inputId}" name="question_${question.id}" value="${option.score}">
                        <span>${option.label}</span>
                    </label>
                `;
            });

            card.innerHTML = `
                <h3>${index + 1}. ${question.text}</h3>
                <div class="quiz-options-list">${optionsHTML}</div>
            `;
            questionsContainer.appendChild(card);
        });
    }

    quizForm.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!testData) return;

        let totalScore = 0;
        let answeredCount = 0;
        const totalQuestions = testData.questions.length;

        testData.questions.forEach(question => {
            const selected = document.querySelector(`input[name="question_${question.id}"]:checked`);
            if (selected) {
                totalScore += Number(selected.value);
                answeredCount++;
            }
        });

        if (answeredCount < totalQuestions) {
            errorMsg.style.display = "block";
            return;
        }

        errorMsg.style.display = "none";
        showResult(totalScore, totalQuestions * 3);
    });

    function showResult(score, maxPossible) {
        const matched = testData.results.find(r => score >= r.minScore && score <= r.maxScore) 
                        || testData.results[testData.results.length - 1];

        const badge = document.getElementById("result-badge");
        badge.innerText = matched.level;
        badge.style.backgroundColor = matched.badgeColor;
        badge.style.color = matched.textColor;

        document.getElementById("result-score-text").innerText = `Ваш результат: ${score} из ${maxPossible} баллов`;
        document.getElementById("result-summary").innerText = matched.summary;
        document.getElementById("result-advice").innerText = matched.advice;

        quizForm.style.display = "none";
        resultBox.style.display = "block";
        resultBox.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    restartBtn.addEventListener("click", () => {
        quizForm.reset();
        resultBox.style.display = "none";
        quizForm.style.display = "block";
        titleEl.scrollIntoView({ behavior: "smooth", block: "start" });
    });
});
