let board = Array.from({ length: 9 }, (_, rowIndex) => 
    rowIndex === 0 ? shuffleArray([1, 2, 3, 4, 5, 6, 7, 8, 9]) : Array(9).fill(0)
);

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


document.addEventListener('DOMContentLoaded', () => {
    const sudokuGrid = document.getElementById('sudoku-grid');

    const createGrid = () => {
        // let board = Array.from({ length: 9 }, () => Array(9).fill(0));
        // board[0] = shuffleArray([1, 2, 3, 4, 5, 6, 7, 8, 9]); // fill first row
        solveSudoku(board);

        board = createPuzzle(board)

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
                        input.disabled = cellVal ? true : false;
                        input.addEventListener('blur', (event) => board[globalRow][globalCol] = Number(event.target.value))
                        cell.style.backgroundColor = 'pink'
                        cell.appendChild(input);
                        cell.className = 'cell';
        
                        subgrid.appendChild(cell);
                    }
                }

                sudokuGrid.appendChild(subgrid);
            }
        }
    }

    createGrid();

    const solveBtn = document.getElementById('solve-button');
    solveBtn.addEventListener('click', () => {
        // console.log(board)
        if (isValidSudoku(board)) {
            alert("You've solved the puzzle!")
        } else {
            alert("That's not the correct solution yet — keep trying, you're almost there!");
        }
    })
})