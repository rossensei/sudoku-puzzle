let board = Array.from({ length: 9 }, (_, rowIndex) => 
    rowIndex === 0 ? shuffleArray([1, 2, 3, 4, 5, 6, 7, 8, 9]) : Array(9).fill(0)
);

let numberCount = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
    6: 0,
    7: 0,
    8: 0,
    9: 0,
};

let attempts = 0;
let seconds = 0;

let intervalId = null;

// Function to check if placing num at board[row][col] is valid
function isValid(board, row, col, num) {
    // Check if 'num' is not in the current row
    for (let x = 0; x < 9; x++) {
        if (board[row][x] === num) {
            return false;
        }
    }

    // Check if 'num' is not in the current column
    for (let x = 0; x < 9; x++) {
        if (board[x][col] === num) {
            return false;
        }
    }

    // Check if 'num' is not in the current 3x3 subgrid
    const startRow = row - row % 3;
    const startCol = col - col % 3;

    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            if (board[i + startRow][j + startCol] === num) {
                return false;
            }
        }
    }

    // If it's valid, return true
    return true;
}

// Backtracking function to solve the Sudoku puzzle
function solveSudoku(board) {
    // Find an empty cell (represented by 0)
    for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
            if (board[row][col] === 0) {
                // Try numbers 1-9 for the empty cell
                for (let num = 1; num <= 9; num++) {
                    if (isValid(board, row, col, num)) {
                        // Place the number
                        board[row][col] = num;

                        // Recursively try to solve the rest of the board
                        if (solveSudoku(board)) {
                            return true;
                        }

                        // If placing num doesn't work, backtrack
                        board[row][col] = 0;
                    }
                }
                return false;  // No valid number found, need to backtrack
            }
        }
    }

    // If there are no empty cells left, the puzzle is solved
    return true;
}

// Generate number from 1 to 9
const randomNumber = (min = 1, max = 100) => Math.floor(Math.random() * (max - min + 1)) + min;

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        // Pick a random index from 0 to i
        const j = Math.floor(Math.random() * (i + 1));

        // Swap elements at indices i and j
        [array[i], array[j]] = [array[j], array[i]];
    }

    return array;
}


const createPuzzle = (board) => {
    const numberOfEmptyCells = randomNumber(32, 45);
    let emptied = 0;

    while (emptied < numberOfEmptyCells) {
        const randomRowIndex = randomNumber(0, 8);
        const randomColumnIndex = randomNumber(0, 8);

        if (board[randomRowIndex][randomColumnIndex] !== 0) {
            board[randomRowIndex][randomColumnIndex] = 0;
            emptied++;
        }
    }

    return board;
}

function isValidSudoku(board) {
    const isValidGroup = (group) => {
        const nums = group.filter(n => n !== 0);
        const unique = new Set(nums);
        return nums.length === 9 && unique.size === 9;
    };

    // Check rows
    for (let row = 0; row < 9; row++) {
        if (!isValidGroup(board[row])) return false;
    }

    // Check columns
    for (let col = 0; col < 9; col++) {
        const column = board.map(row => row[col]);
        if (!isValidGroup(column)) return false;
    }

    // Check 3x3 subgrids
    for (let boxRow = 0; boxRow < 3; boxRow++) {
        for (let boxCol = 0; boxCol < 3; boxCol++) {
            const block = [];
            for (let i = 0; i < 3; i++) {
                for (let j = 0; j < 3; j++) {
                    block.push(board[boxRow * 3 + i][boxCol * 3 + j]);
                }
            }
            if (!isValidGroup(block)) return false;
        }
    }

    return true; // Passed all checks
}

const createGrid = () => {
    const sudokuGrid = document.getElementById('sudoku-grid')
    sudokuGrid.innerText = '';
    solveSudoku(board);
    board = createPuzzle(board);
    for (let gridRow = 0; gridRow < 3; gridRow++) {
        for (let gridCol = 0; gridCol < 3; gridCol++) {
            const subgrid = document.createElement('div');
            subgrid.className = 'sudoku__sub__grid'
            for (let row = 0; row < 3; row++) {
                for (let col = 0; col < 3; col++) {
                    const globalRow = gridRow * 3 + row;
                    const globalCol = gridCol * 3 + col;
                    const cellVal = board[globalRow][globalCol];
                    const cell = document.createElement('div');
                    const input = document.createElement('input');
                    input.className = 'cell__input';
                    input.type = 'text';
                    input.inputMode = 'numeric';
                    input.maxLength = 1;
                    input.value = cellVal ? cellVal : '';
                    input.disabled = true;
                    input.pattern = "[1-9]*"
                    input.addEventListener('input', (event) => {
                        event.target.value = event.target.value.replace(/[^1-9]/g, '');
                        const numberInput = event.target.value;
                        if (numberCount[numberInput] === 9) {
                            alert('No more move left for number: ' + numberInput);
                            event.target.value = ''
                            return;
                        }
                        
                        if (numberInput) {
                            board[globalRow][globalCol] = Number(numberInput); 
                            numberCount[numberInput] += 1;
                            updateNumberCount(numberInput);
                            return;
                        }
                    })
                    input.addEventListener('keydown', function(event) {
                        const numberInput = event.target.value;
                        if (event.key === 'Backspace') {
                          numberCount[numberInput] -= 1;
                          updateNumberCount(numberInput);
                        }
                    });
                    cell.style.backgroundColor = cellVal ? '#939393' : '#fff'
                    cell.appendChild(input);
                    cell.className = 'cell';

                    subgrid.appendChild(cell);
                }
            }
            sudokuGrid.appendChild(subgrid);
        }
    }
}

// 
const updateTimer = () => seconds++;

const formatTime = (totalSeconds) => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};

const startGame = () => {
    const timer = document.getElementById('timer');
    updateTimer();
    timer.textContent = formatTime(seconds);
    intervalId = setInterval(() => { 
        updateTimer();
        timer.textContent = formatTime(seconds);
    }, 1000)

    // enable all empty cells
    document.querySelectorAll('.cell__input').forEach((input) => {
        if (!input.value || input.value === '') {
            input.disabled = false;
        }
    })

    document.getElementById('solve-button').style.display = 'inline-block'
    document.getElementById('solve-button').disabled = false
    document.getElementById('restart-button').style.display = 'inline-block'
    document.getElementById('start-button').style.display = 'none'
}

const countNumbers = () => {
    numberCount = {
        1: 0,
        2: 0,
        3: 0,
        4: 0,
        5: 0,
        6: 0,
        7: 0,
        8: 0,
        9: 0,
    };

    Object.keys(numberCount).forEach((el) => {
        for (let i = 0; i < 9; i++) {
            for (let j = 0; j < 9; j++) {
                if (board[i][j] === Number(el)) {
                    numberCount[el] += 1;
                }
            }
        }
    })

    const numberCountWrapper = document.getElementById('number-count');
    numberCountWrapper.innerHTML = ''

    Object.keys(numberCount).forEach((el) => {
        const numberCell = document.createElement('div');
        const span = document.createElement('span');
        span.textContent = `${numberCount[el]}/9`
        span.className = 'count'
        span.id = `nc-${el}`
        numberCell.className = 'number__count__cell';
        numberCell.textContent = el;
        numberCell.appendChild(span);
        numberCountWrapper.appendChild(numberCell)
    })
}


const updateNumberCount = (number) => {
    // console.log(number)
    if (!number || number === '') return;
    const span = document.getElementById(`nc-${number}`);
    // numberCount[number] += 1;
    console.log(numberCount)
    span.textContent = `${numberCount[number]}/9`
}

document.addEventListener('DOMContentLoaded', () => {
    createGrid();
    countNumbers();
    console.log(numberCount)

    
	const solveBtn = document.getElementById('solve-button');
	const restartBtn = document.getElementById('restart-button');
	const startBtn = document.getElementById('start-button');
	// const nextPuzzleBtn = document.getElementById('next-puzzle-button');

    restartBtn.style.display = 'none';
    solveBtn.style.display = 'none'
    
    startBtn.addEventListener('click', () => startGame())
    solveBtn.addEventListener('click', () => {
        attempts++
        document.getElementById('attempts').textContent = `${attempts}/5`;

        setTimeout(() => {
            if (!isValidSudoku(board)) {
                if (attempts < 5) {
                    alert("That's not the correct solution yet — keep trying, you're almost there!");
                } else {
                    confirm('Game over. You lost!');
                    clearInterval(intervalId);
                    document.querySelectorAll('.cell__input').forEach((input) => {
                        if (!input.value || input.value === '') {
                            input.disabled = true;
                        }
                    })
                    document.getElementById('solve-button').disabled = true;
                }
            } else {
                alert("You've solved the puzzle!")
            }
        }, 0)
    })

    restartBtn.addEventListener('click', () => { 
        seconds = 0;
        attempts = 0;
        document.getElementById('attempts').textContent = `${attempts}/5`;
        document.getElementById('timer').textContent = '00:00';
        clearInterval(intervalId)
        createGrid();
        startGame();
        countNumbers();
    });
})