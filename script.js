// Calculator class to store state and handle logic
class Calculator {
    constructor(previousOperandElement, currentOperandElement) {
        this.previousOperandElement = previousOperandElement;
        this.currentOperandElement = currentOperandElement;
        this.clear();
    }

    // Resets all state variables
    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
        this.shouldResetScreen = false;
    }

    // Removes the last entered digit
    delete() {
        // If an error is on screen, clear fully instead
        if (this.currentOperand === 'Error') {
            this.clear();
            return;
        }
        // If we've just computed a result, don't just delete digit, clear
        if (this.shouldResetScreen) {
            this.currentOperand = '0';
            this.shouldResetScreen = false;
            return;
        }
        // If length is 1 or it's a negative sign followed by one digit
        if (this.currentOperand.length === 1 || (this.currentOperand.length === 2 && this.currentOperand.startsWith('-'))) {
            this.currentOperand = '0';
            return;
        }
        this.currentOperand = this.currentOperand.toString().slice(0, -1);
    }

    // Appends a number to the current operand
    appendNumber(number) {
        // Clear Error states before typing
        if (this.currentOperand === 'Error') {
            this.clear();
        }
        // Prevent multiple decimals
        if (number === '.' && this.currentOperand.includes('.')) return;

        // If we are starting a new number context, overwrite
        if (this.shouldResetScreen) {
            this.currentOperand = number === '.' ? '0.' : number.toString();
            this.shouldResetScreen = false;
            return;
        }

        // Prevent leading zeros
        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number.toString();
            return;
        }

        // Prevent display overflow limit (max 15 characters of numbers)
        if (this.currentOperand.replace(/[^0-9]/g, '').length >= 15) return;

        this.currentOperand = this.currentOperand.toString() + number.toString();
    }

    // Chooses an operator and holds the current number as previous
    chooseOperation(operation) {
        if (this.currentOperand === 'Error') {
            this.clear();
            return;
        }
        if (this.currentOperand === '') return;
        
        // Chain calculation if there's already a previous number
        if (this.previousOperand !== '') {
            this.compute();
        }

        // Set the operation state as long as computation didn't yield an Error
        if (this.currentOperand !== 'Error') {
            this.operation = operation;
            this.previousOperand = this.currentOperand;
            this.shouldResetScreen = true;
        }
    }

    // Computes the result based on the previous and current operands and the operator
    compute() {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);
        
        if (isNaN(prev) || isNaN(current)) return;

        switch (this.operation) {
            case '+':
                computation = prev + current;
                break;
            case '-':
                computation = prev - current;
                break;
            case '×':
                computation = prev * current;
                break;
            case '÷':
                // Handle division by zero gracefully
                if (current === 0) {
                    this.currentOperand = 'Error';
                    this.operation = undefined;
                    this.previousOperand = '';
                    this.shouldResetScreen = true;
                    return;
                }
                computation = prev / current;
                break;
            default:
                return;
        }

        // Prevent JavaScript float precision bugs (like 0.1 + 0.2 = 0.30000000000000004)
        computation = Math.round(computation * 1e12) / 1e12;
        let resultStr = computation.toString();

        // Prevent display overflow if the resultant string is excessively long
        if (resultStr.length > 15) {
            resultStr = computation.toPrecision(10);
            if (resultStr.length > 15) {
                resultStr = computation.toExponential(5);
            }
        }

        this.currentOperand = resultStr.toString();
        this.operation = undefined;
        this.previousOperand = '';
        this.shouldResetScreen = true;
    }

    // Helper formatter to add commas to numbers properly preserving decimals
    getDisplayNumber(number) {
        if (number === 'Error') return number;
        // Don't format scientific notations
        if (number.toString().includes('e')) return number;

        const stringNumber = number.toString();
        const integerDigits = parseFloat(stringNumber.split('.')[0]);
        const decimalDigits = stringNumber.split('.')[1];
        
        let integerDisplay;
        if (isNaN(integerDigits)) {
            integerDisplay = '';
        } else {
            integerDisplay = integerDigits.toLocaleString('en', {
                maximumFractionDigits: 0
            });
        }
        
        // Edge handling for -0 input start
        if (stringNumber.startsWith('-') && integerDisplay === '0') {
            integerDisplay = '-0';
        }

        if (decimalDigits != null) {
            return `${integerDisplay}.${decimalDigits}`;
        } else {
            return integerDisplay;
        }
    }

    // Updates the DOM elements with formatting
    updateDisplay() {
        // Adjust current display font size if the number is wide
        if (this.currentOperand.length > 12) {
            this.currentOperandElement.style.fontSize = "2.2rem";
        } else {
            this.currentOperandElement.style.fontSize = "";
        }

        // Print final
        if (this.currentOperand === 'Error') {
            this.currentOperandElement.innerText = 'Error';
            this.currentOperandElement.style.color = '#ef4444'; // Red error state
        } else {
            this.currentOperandElement.innerText = this.getDisplayNumber(this.currentOperand);
            this.currentOperandElement.style.color = '';
        }

        // Print history
        if (this.operation != null) {
            this.previousOperandElement.innerText = 
                `${this.getDisplayNumber(this.previousOperand)} ${this.operation}`;
        } else {
            this.previousOperandElement.innerText = '';
        }
    }
}

// Map HTML Elements
const numberButtons = document.querySelectorAll('[data-number]');
const operationButtons = document.querySelectorAll('[data-operator]');
const equalsButton = document.getElementById('equals');
const deleteButton = document.getElementById('del');
const allClearButton = document.getElementById('ac');
const previousOperandElement = document.getElementById('previous-operand');
const currentOperandElement = document.getElementById('current-operand');

// Initialize logic
const calculator = new Calculator(previousOperandElement, currentOperandElement);
calculator.updateDisplay();

// Mouse Event Listeners Registration
numberButtons.forEach(button => {
    button.addEventListener('click', () => {
        calculator.appendNumber(button.dataset.number);
        calculator.updateDisplay();
    });
});

operationButtons.forEach(button => {
    button.addEventListener('click', () => {
        calculator.chooseOperation(button.dataset.operator);
        calculator.updateDisplay();
    });
});

equalsButton.addEventListener('click', () => {
    calculator.compute();
    calculator.updateDisplay();
});

allClearButton.addEventListener('click', () => {
    calculator.clear();
    calculator.updateDisplay();
});

deleteButton.addEventListener('click', () => {
    calculator.delete();
    calculator.updateDisplay();
});

// Keyboard Mapping Support
document.addEventListener('keydown', e => {
    let keyHandled = false;

    if ((e.key >= '0' && e.key <= '9') || e.key === '.') {
        calculator.appendNumber(e.key);
        simulateButtonHover(`[data-number="${e.key}"]`);
        keyHandled = true;
    }
    else if (e.key === '=' || e.key === 'Enter') {
        calculator.compute();
        simulateButtonHover('#equals');
        keyHandled = true;
    }
    else if (e.key === 'Backspace') {
        calculator.delete();
        simulateButtonHover('#del');
        keyHandled = true;
    }
    else if (e.key === 'Escape') {
        calculator.clear();
        simulateButtonHover('#ac');
        keyHandled = true;
    }
    else if (e.key === '+' || e.key === '-') {
        calculator.chooseOperation(e.key);
        simulateButtonHover(`[data-operator="${e.key}"]`);
        keyHandled = true;
    }
    else if (e.key === '*' || e.key === 'x') {
        calculator.chooseOperation('×');
        simulateButtonHover(`[data-operator="×"]`);
        keyHandled = true;
    }
    else if (e.key === '/') {
        calculator.chooseOperation('÷');
        simulateButtonHover(`[data-operator="÷"]`);
        keyHandled = true;
    }

    if (keyHandled) {
        e.preventDefault();
        calculator.updateDisplay();
    }
});

// Utility snippet to trigger visual feedback automatically during keyboard uses
function simulateButtonHover(selector) {
    const btn = document.querySelector(selector);
    if (!btn) return;
    
    btn.classList.add('active-simulated');
    setTimeout(() => {
        btn.classList.remove('active-simulated');
    }, 100);
}
