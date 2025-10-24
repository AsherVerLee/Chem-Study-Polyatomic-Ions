// Chemistry Ion Study App
class ChemistryStudyApp {
    constructor() {
        this.ions = [
            { name: "Ammonium", formula: "NH₄⁺", charge: "1+" },
            { name: "Dihydrogen phosphate", formula: "H₂PO₄⁻", charge: "1-" },
            { name: "Acetate", formula: "C₂H₃O₂⁻", charge: "1-" },
            { name: "Hydrogen sulfite", formula: "HSO₃⁻", charge: "1-" },
            { name: "Hydrogen sulfate", formula: "HSO₄⁻", charge: "1-" },
            { name: "Hydrogen carbonate", formula: "HCO₃⁻", charge: "1-" },
            { name: "Nitrite", formula: "NO₂⁻", charge: "1-" },
            { name: "Nitrate", formula: "NO₃⁻", charge: "1-" },
            { name: "Cyanide", formula: "CN⁻", charge: "1-" },
            { name: "Hydroxide", formula: "OH⁻", charge: "1-" },
            { name: "Permanganate", formula: "MnO₄⁻", charge: "1-" },
            { name: "Hypochlorite", formula: "ClO⁻", charge: "1-" },
            { name: "Chlorite", formula: "ClO₂⁻", charge: "1-" },
            { name: "Chlorate", formula: "ClO₃⁻", charge: "1-" },
            { name: "Perchlorate", formula: "ClO₄⁻", charge: "1-" },
            { name: "Carbonate", formula: "CO₃²⁻", charge: "2-" },
            { name: "Chromate", formula: "CrO₄²⁻", charge: "2-" },
            { name: "Dichromate", formula: "Cr₂O₇²⁻", charge: "2-" },
            { name: "Sulfite", formula: "SO₃²⁻", charge: "2-" },
            { name: "Sulfate", formula: "SO₄²⁻", charge: "2-" },
            { name: "Hydrogen phosphate", formula: "HPO₄²⁻", charge: "2-" },
            { name: "Oxalate", formula: "C₂O₄²⁻", charge: "2-" },
            { name: "Silicate", formula: "SiO₃²⁻", charge: "2-" },
            { name: "Phosphite", formula: "PO₃³⁻", charge: "3-" },
            { name: "Phosphate", formula: "PO₄³⁻", charge: "3-" }
        ];

        this.currentIon = null;
        this.studyMode = 'name-to-formula';
        this.score = 0;
        this.total = 0;
        this.streak = 0;
        this.studiedIons = new Set();
        this.currentIndex = 0;
        this.shuffledIons = [...this.ions];
        this.hintsUsed = 0;
        this.currentHintLevel = 0;
        
        // Match game properties
        this.matchGameActive = false;
        this.selectedItem = null;
        this.matchItems = [];
        this.matchedPairs = new Set();

        this.initializeApp();
    }

    initializeApp() {
        this.shuffleArray(this.shuffledIons);
        this.bindEvents();
        this.nextQuestion();
        this.updateProgress();
    }

    bindEvents() {
        // Mode buttons
        document.getElementById('name-to-formula').addEventListener('click', () => this.setMode('name-to-formula'));
        document.getElementById('formula-to-name').addEventListener('click', () => this.setMode('formula-to-name'));
        document.getElementById('mixed-mode').addEventListener('click', () => this.setMode('mixed'));
        document.getElementById('match-mode').addEventListener('click', () => this.setMode('match'));

        // Answer submission
        document.getElementById('submit-btn').addEventListener('click', () => this.submitAnswer());
        document.getElementById('hint-btn').addEventListener('click', () => this.showHint());
        document.getElementById('skip-btn').addEventListener('click', () => this.skipQuestion());

        // Controls
        document.getElementById('restart-btn').addEventListener('click', () => this.restart());
        document.getElementById('show-all-btn').addEventListener('click', () => this.showReference());
        document.getElementById('close-reference').addEventListener('click', () => this.hideReference());

        // Enter key submission
        document.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !document.getElementById('ion-reference').style.display.includes('block')) {
                this.submitAnswer();
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'h' && e.ctrlKey) {
                e.preventDefault();
                this.showHint();
            }
            if (e.key === 's' && e.ctrlKey) {
                e.preventDefault();
                this.skipQuestion();
            }
        });

        // Input field focus management
        const inputs = ['formula-input', 'charge-input'];
        inputs.forEach((id, index) => {
            document.getElementById(id).addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    if (index < inputs.length - 1) {
                        document.getElementById(inputs[index + 1]).focus();
                    } else {
                        this.submitAnswer();
                    }
                }
            });
        });
    }

    setMode(mode) {
        this.studyMode = mode;
        
        // Update UI
        document.querySelectorAll('.mode-btn').forEach(btn => btn.classList.remove('active'));
        
        if (mode === 'match') {
            document.getElementById('match-mode').classList.add('active');
            this.showMatchGame();
        } else {
            const buttonId = mode === 'mixed' ? 'mixed-mode' : mode;
            document.getElementById(buttonId).classList.add('active');
            this.showFlashcardGame();
            this.restart();
        }
    }

    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    nextQuestion() {
        if (this.currentIndex >= this.shuffledIons.length) {
            this.shuffleArray(this.shuffledIons);
            this.currentIndex = 0;
        }

        this.currentIon = this.shuffledIons[this.currentIndex];
        this.currentIndex++;

        // Determine question type based on mode
        let questionType;
        if (this.studyMode === 'mixed') {
            questionType = Math.random() < 0.5 ? 'name-to-formula' : 'formula-to-name';
        } else {
            questionType = this.studyMode;
        }

        this.displayQuestion(questionType);
        this.clearInputs();
        this.clearFeedback();
        this.resetHint();
    }

    displayQuestion(questionType) {
        const questionTypeEl = document.getElementById('question-type');
        const ionDisplayEl = document.getElementById('ion-display');
        const formulaLabel = document.querySelector('label[for="formula-input"]');
        const formulaInput = document.getElementById('formula-input');
        
        if (questionType === 'name-to-formula') {
            questionTypeEl.textContent = 'Enter the formula and charge:';
            ionDisplayEl.textContent = this.currentIon.name;
            formulaLabel.textContent = 'Formula:';
            formulaInput.placeholder = 'e.g., NH4, C2O4, SO4 (no charge symbols)';
        } else {
            questionTypeEl.textContent = 'Enter the name and charge:';
            ionDisplayEl.textContent = this.currentIon.formula;
            formulaLabel.textContent = 'Name:';
            formulaInput.placeholder = 'e.g., Ammonium, Sulfate, Oxalate';
        }

        this.currentQuestionType = questionType;
    }

    clearInputs() {
        document.getElementById('formula-input').value = '';
        document.getElementById('charge-input').value = '';
        document.getElementById('formula-input').focus();
    }

    clearFeedback() {
        const feedback = document.getElementById('feedback');
        feedback.textContent = '';
        feedback.className = 'feedback';
    }

    submitAnswer() {
        const formulaInput = document.getElementById('formula-input').value.trim();
        const chargeInput = document.getElementById('charge-input').value.trim();

        if (!formulaInput || !chargeInput) {
            this.showFeedback('Please fill in both fields!', 'neutral');
            return;
        }

        let isCorrect = false;
        let feedbackMessage = '';

        if (this.currentQuestionType === 'name-to-formula') {
            const formulaCorrect = this.fuzzyMatch(formulaInput, this.currentIon.formula, true); // true = isFormula
            const chargeCorrect = this.fuzzyMatch(chargeInput, this.currentIon.charge, false); // false = not formula
            
            isCorrect = formulaCorrect && chargeCorrect;
            
            if (isCorrect) {
                feedbackMessage = '✅ Correct! Great job!';
            } else {
                feedbackMessage = `❌ Incorrect. The correct answer is: ${this.currentIon.formula} with charge ${this.currentIon.charge}`;
            }
        } else {
            // For formula-to-name, we need to check if the name matches
            const nameCorrect = this.fuzzyMatch(formulaInput, this.currentIon.name, false); // false = not formula
            const chargeCorrect = this.fuzzyMatch(chargeInput, this.currentIon.charge, false); // false = not formula
            
            isCorrect = nameCorrect && chargeCorrect;
            
            if (isCorrect) {
                feedbackMessage = '✅ Correct! Excellent!';
            } else {
                feedbackMessage = `❌ Incorrect. The correct answer is: ${this.currentIon.name} with charge ${this.currentIon.charge}`;
            }
        }

        this.updateScore(isCorrect);
        this.showFeedback(feedbackMessage, isCorrect ? 'correct' : 'incorrect');
        this.studiedIons.add(this.currentIon.name);
        this.updateProgress();

        setTimeout(() => this.nextQuestion(), 2000);
    }

    showHint() {
        this.currentHintLevel++;
        this.hintsUsed++;
        document.getElementById('hints-used').textContent = this.hintsUsed;
        
        let hintMessage = '';
        
        if (this.currentQuestionType === 'name-to-formula') {
            hintMessage = this.getFormulaHint();
        } else {
            hintMessage = this.getNameHint();
        }
        
        this.showFeedback(hintMessage, 'hint');
        
        // Disable hint button if all hints used
        if (this.currentHintLevel >= 3) {
            document.getElementById('hint-btn').disabled = true;
            document.getElementById('hint-btn').textContent = '💡 No more hints';
        }
    }

    getFormulaHint() {
        const formula = this.currentIon.formula;
        const charge = this.currentIon.charge;
        
        switch (this.currentHintLevel) {
            case 1:
                // Show elements only (no numbers or charges)
                const elements = formula.replace(/[₀₁₂₃₄₅₆₇₈₉⁰¹²³⁴⁵⁶⁷⁸⁹\d\+\-⁺⁻]/g, '');
                return `💡 Hint: Contains these elements: ${elements}`;
            
            case 2:
                // Show partial formula with blanks for numbers
                const partialFormula = formula.replace(/[₀₁₂₃₄₅₆₇₈₉⁰¹²³⁴⁵⁶⁷⁸⁹\d]/g, '_');
                return `💡 Hint: Formula pattern: ${partialFormula}`;
            
            case 3:
                // Show charge magnitude
                const chargeMagnitude = charge.replace(/[\+\-]/g, '');
                return `💡 Hint: Charge magnitude is ${chargeMagnitude}`;
            
            default:
                return '💡 No more hints available!';
        }
    }

    getNameHint() {
        const name = this.currentIon.name;
        const charge = this.currentIon.charge;
        
        switch (this.currentHintLevel) {
            case 1:
                // Show first few letters
                const firstPart = name.substring(0, Math.ceil(name.length / 3));
                return `💡 Hint: Name starts with: ${firstPart}...`;
            
            case 2:
                // Show word count and length
                const words = name.split(' ');
                return `💡 Hint: ${words.length} word(s), total ${name.length} letters`;
            
            case 3:
                // Show charge magnitude
                const chargeMagnitude = charge.replace(/[\+\-]/g, '');
                return `💡 Hint: Charge magnitude is ${chargeMagnitude}`;
            
            default:
                return '💡 No more hints available!';
        }
    }

    resetHint() {
        this.currentHintLevel = 0;
        const hintBtn = document.getElementById('hint-btn');
        hintBtn.disabled = false;
        hintBtn.textContent = '💡 Get Hint';
    }

    fuzzyMatch(input, target, isFormula = false) {
        // For formulas, we need exact chemical accuracy - only allow format variations
        if (isFormula) {
            return this.matchFormula(input, target);
        }
        
        // For names and charges, allow fuzzy matching
        return this.matchNameOrCharge(input, target);
    }

    matchFormula(input, target) {
        // For formula matching, user only needs to type the chemical part (no charge symbols)
        // e.g., user types "HSO4" for "HSO₄⁻" or "C2O4" for "C₂O₄²⁻"
        
        const normalizeFormula = (str) => {
            return str.toLowerCase()
                // Convert subscripts to regular numbers first
                .replace(/₀/g, '0').replace(/₁/g, '1').replace(/₂/g, '2')
                .replace(/₃/g, '3').replace(/₄/g, '4').replace(/₅/g, '5')
                .replace(/₆/g, '6').replace(/₇/g, '7').replace(/₈/g, '8').replace(/₉/g, '9')
                // Remove everything that's not a letter or number (removes charges, spaces, etc.)
                .replace(/[^a-z0-9]/g, '');
        };

        const normalizedInput = normalizeFormula(input);
        const normalizedTarget = normalizeFormula(target);

        // Must be exact match for chemical formulas (elements and their counts)
        return normalizedInput === normalizedTarget;
    }

    matchNameOrCharge(input, target) {
        // Normalize strings for comparison
        const normalize = (str) => str.toLowerCase()
            .replace(/[^\w\d\+\-]/g, '')
            .replace(/plus/g, '+')
            .replace(/minus/g, '-')
            .replace(/positive/g, '+')
            .replace(/negative/g, '-')
            .replace(/pos/g, '+')
            .replace(/neg/g, '-');

        const normalizedInput = normalize(input);
        const normalizedTarget = normalize(target);

        // Exact match first
        if (normalizedInput === normalizedTarget) return true;

        // For charges, be more flexible with formatting
        if (target.includes('+') || target.includes('-')) {
            // Extract number and sign from both input and target
            const getChargeComponents = (str) => {
                const normalized = normalize(str);
                const number = normalized.replace(/[\+\-]/g, '');
                const sign = normalized.includes('+') ? '+' : 
                           normalized.includes('-') ? '-' : '';
                return { number, sign };
            };
            
            const inputCharge = getChargeComponents(input);
            const targetCharge = getChargeComponents(target);
            
            // Match if both number and sign are the same
            return inputCharge.number === targetCharge.number && 
                   inputCharge.sign === targetCharge.sign;
        }

        // For names, allow minor spelling variations
        const similarity = this.calculateSimilarity(normalizedInput, normalizedTarget);
        return similarity > 0.8; // 80% similarity threshold
    }

    calculateSimilarity(str1, str2) {
        const longer = str1.length > str2.length ? str1 : str2;
        const shorter = str1.length > str2.length ? str2 : str1;
        
        if (longer.length === 0) return 1.0;
        
        const distance = this.levenshteinDistance(longer, shorter);
        return (longer.length - distance) / longer.length;
    }

    levenshteinDistance(str1, str2) {
        const matrix = [];
        
        for (let i = 0; i <= str2.length; i++) {
            matrix[i] = [i];
        }
        
        for (let j = 0; j <= str1.length; j++) {
            matrix[0][j] = j;
        }
        
        for (let i = 1; i <= str2.length; i++) {
            for (let j = 1; j <= str1.length; j++) {
                if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                    matrix[i][j] = matrix[i - 1][j - 1];
                } else {
                    matrix[i][j] = Math.min(
                        matrix[i - 1][j - 1] + 1,
                        matrix[i][j - 1] + 1,
                        matrix[i - 1][j] + 1
                    );
                }
            }
        }
        
        return matrix[str2.length][str1.length];
    }

    updateScore(isCorrect) {
        // In match game, scoring is handled differently
        if (!this.matchGameActive) {
            this.total++;
        }
        
        if (isCorrect) {
            this.score++;
            this.streak++;
        } else {
            this.streak = 0;
        }

        document.getElementById('score').textContent = this.score;
        document.getElementById('total').textContent = this.total;
        document.getElementById('streak').textContent = this.streak;
    }

    updateProgress() {
        const progress = (this.studiedIons.size / this.ions.length) * 100;
        document.getElementById('progress-fill').style.width = `${progress}%`;
        document.getElementById('progress-text').textContent = 
            `${this.studiedIons.size} / ${this.ions.length} ions studied`;
    }

    skipQuestion() {
        const feedback = `⏭️ Skipped. The correct answer was: ${this.currentIon.name} - ${this.currentIon.formula} (${this.currentIon.charge})`;
        this.showFeedback(feedback, 'neutral');
        this.studiedIons.add(this.currentIon.name);
        this.updateProgress();
        this.streak = 0;
        document.getElementById('streak').textContent = this.streak;
        
        setTimeout(() => this.nextQuestion(), 2000);
    }

    showFeedback(message, type) {
        const feedback = document.getElementById('feedback');
        feedback.textContent = message;
        feedback.className = `feedback ${type}`;
    }

    restart() {
        this.score = 0;
        this.total = 0;
        this.streak = 0;
        this.hintsUsed = 0;
        this.studiedIons.clear();
        this.currentIndex = 0;
        this.shuffleArray(this.shuffledIons);

        document.getElementById('score').textContent = '0';
        document.getElementById('total').textContent = '0';
        document.getElementById('streak').textContent = '0';
        document.getElementById('hints-used').textContent = '0';

        this.updateProgress();
        
        // Only start flashcard game if not in match mode
        if (!this.matchGameActive) {
            this.nextQuestion();
        }
    }

    showReference() {
        const referenceEl = document.getElementById('ion-reference');
        const gridEl = document.getElementById('reference-grid');
        
        gridEl.innerHTML = '';
        
        this.ions.forEach(ion => {
            const itemEl = document.createElement('div');
            itemEl.className = 'reference-item';
            itemEl.innerHTML = `
                <div class="name">${ion.name}</div>
                <div class="formula">${ion.formula}</div>
                <div class="charge">Charge: ${ion.charge}</div>
            `;
            gridEl.appendChild(itemEl);
        });
        
        referenceEl.style.display = 'block';
    }

    hideReference() {
        document.getElementById('ion-reference').style.display = 'none';
    }

    showMatchGame() {
        this.matchGameActive = true;
        const flashcardEl = document.querySelector('.flashcard');
        const matchGameEl = document.getElementById('match-game');
        
        if (flashcardEl) flashcardEl.style.display = 'none';
        if (matchGameEl) matchGameEl.style.display = 'block';
        
        this.initializeMatchGame();
    }

    showFlashcardGame() {
        this.matchGameActive = false;
        const flashcardEl = document.querySelector('.flashcard');
        const matchGameEl = document.getElementById('match-game');
        
        if (flashcardEl) flashcardEl.style.display = 'block';
        if (matchGameEl) matchGameEl.style.display = 'none';
    }

    initializeMatchGame() {
        this.selectedItem = null;
        this.matchedPairs.clear();
        this.generateMatchItems();
        this.renderMatchItems();
        this.clearMatchFeedback();
    }

    generateMatchItems() {
        // Get 5 random ions
        const shuffled = [...this.ions].sort(() => Math.random() - 0.5);
        this.matchItems = shuffled.slice(0, 5);
    }

    renderMatchItems() {
        const namesContainer = document.getElementById('match-names');
        const formulasContainer = document.getElementById('match-formulas');
        
        namesContainer.innerHTML = '';
        formulasContainer.innerHTML = '';
        
        // Shuffle the order of names and formulas separately
        const shuffledNames = [...this.matchItems].sort(() => Math.random() - 0.5);
        const shuffledFormulas = [...this.matchItems].sort(() => Math.random() - 0.5);
        
        // Render names
        shuffledNames.forEach(ion => {
            const nameItem = document.createElement('div');
            nameItem.className = 'match-item';
            nameItem.textContent = ion.name;
            nameItem.dataset.ionName = ion.name;
            nameItem.dataset.type = 'name';
            nameItem.addEventListener('click', () => this.handleMatchClick(nameItem, ion));
            namesContainer.appendChild(nameItem);
        });
        
        // Render formulas
        shuffledFormulas.forEach(ion => {
            const formulaItem = document.createElement('div');
            formulaItem.className = 'match-item';
            formulaItem.innerHTML = `${ion.formula}<br><small>${ion.charge}</small>`;
            formulaItem.dataset.ionName = ion.name;
            formulaItem.dataset.type = 'formula';
            formulaItem.addEventListener('click', () => this.handleMatchClick(formulaItem, ion));
            formulasContainer.appendChild(formulaItem);
        });
    }

    handleMatchClick(element, ion) {
        // Don't allow clicking on already matched items
        if (this.matchedPairs.has(ion.name)) return;
        
        // If this item is already selected, deselect it
        if (this.selectedItem && this.selectedItem.element === element) {
            this.selectedItem.element.classList.remove('selected');
            this.selectedItem = null;
            this.clearMatchFeedback();
            return;
        }
        
        // If no item selected, select this one
        if (!this.selectedItem) {
            element.classList.add('selected');
            this.selectedItem = { element, ion, type: element.dataset.type };
            this.showMatchFeedback('Now select the matching ' + (element.dataset.type === 'name' ? 'formula' : 'name'), 'hint');
            return;
        }
        
        // If trying to select same type, switch selection
        if (this.selectedItem.type === element.dataset.type) {
            this.selectedItem.element.classList.remove('selected');
            element.classList.add('selected');
            this.selectedItem = { element, ion, type: element.dataset.type };
            return;
        }
        
        // Check for match
        if (this.selectedItem.ion.name === ion.name) {
            // Correct match!
            this.handleCorrectMatch(this.selectedItem.element, element, ion);
        } else {
            // Incorrect match
            this.handleIncorrectMatch(this.selectedItem.element, element);
        }
    }

    handleCorrectMatch(element1, element2, ion) {
        // Mark as matched
        this.matchedPairs.add(ion.name);
        
        // Visual feedback
        element1.classList.remove('selected');
        element1.classList.add('correct');
        element2.classList.add('correct');
        
        // Update score
        this.score++;
        this.total++;
        this.streak++;
        this.updateScore(true);
        
        this.showMatchFeedback('✅ Correct match! Great job!', 'correct');
        
        // Remove matched items after animation
        setTimeout(() => {
            element1.style.opacity = '0';
            element2.style.opacity = '0';
            
            setTimeout(() => {
                this.addNewMatchItem();
            }, 300);
        }, 1000);
        
        this.selectedItem = null;
    }

    handleIncorrectMatch(element1, element2) {
        // Visual feedback
        element1.classList.add('incorrect');
        element2.classList.add('incorrect');
        
        this.total++;
        this.streak = 0;
        this.updateScore(false);
        
        this.showMatchFeedback('❌ Not a match. Try again!', 'incorrect');
        
        // Remove visual feedback
        setTimeout(() => {
            element1.classList.remove('selected', 'incorrect');
            element2.classList.remove('incorrect');
        }, 1000);
        
        this.selectedItem = null;
    }

    addNewMatchItem() {
        // Find available ions not currently in play
        const availableIons = this.ions.filter(ion => 
            !this.matchItems.some(item => item.name === ion.name) ||
            this.matchedPairs.has(ion.name)
        );
        
        if (availableIons.length === 0) {
            // All ions used, restart with new set
            this.generateMatchItems();
            this.renderMatchItems();
            return;
        }
        
        // Add new ion to replace matched one
        const newIon = availableIons[Math.floor(Math.random() * availableIons.length)];
        const matchedIndex = this.matchItems.findIndex(item => this.matchedPairs.has(item.name));
        
        if (matchedIndex !== -1) {
            this.matchItems[matchedIndex] = newIon;
            this.matchedPairs.delete(this.matchItems[matchedIndex]?.name);
        }
        
        // Re-render
        this.renderMatchItems();
    }

    showMatchFeedback(message, type) {
        const feedback = document.getElementById('match-feedback');
        feedback.textContent = message;
        feedback.className = `match-feedback feedback ${type}`;
    }

    clearMatchFeedback() {
        const feedback = document.getElementById('match-feedback');
        feedback.textContent = '';
        feedback.className = 'match-feedback';
    }
}

// Initialize the app when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new ChemistryStudyApp();
});
