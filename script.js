const ROWS = 20;
const COLS = 20;

const grid = document.getElementById("grid");

let gridArray = [];

let moveStartMode = false;
let moveEndMode = false;
let weightMode = false;

const WEIGHT_COST = 5;

let startRow = 0;
let startCol = 0;

let endRow = ROWS - 1;
let endCol = COLS - 1;

// Create grid array
for (let r = 0; r < ROWS; r++) {

    let row = [];

    for (let c = 0; c < COLS; c++) {
        row.push(0);
    }

    gridArray.push(row);
}

// Create cells
for (let r = 0; r < ROWS; r++) {

    for (let c = 0; c < COLS; c++) {

        let cell = document.createElement("div");

        cell.classList.add("cell");

        cell.dataset.row = r;
        cell.dataset.col = c;

        grid.appendChild(cell);
    }
}

const cells = document.querySelectorAll(".cell");

cells[0].classList.add("start");
cells[ROWS * COLS - 1].classList.add("end");

// Cell click
cells.forEach(cell => {

    cell.addEventListener("click", () => {

        let row = Number(cell.dataset.row);
        let col = Number(cell.dataset.col);

        // Move Start
        if (moveStartMode) {

            document.querySelector(".start").classList.remove("start");

            cell.classList.remove("wall");

            startRow = row;
            startCol = col;

            cell.classList.add("start");

            moveStartMode = false;

            return;
        }

        // Move End
        if (moveEndMode) {

            document.querySelector(".end").classList.remove("end");

            cell.classList.remove("wall");

            endRow = row;
            endCol = col;

            cell.classList.add("end");

            moveEndMode = false;

            return;
        }

        if (
            cell.classList.contains("start") ||
            cell.classList.contains("end")
        ) {
            return;
        }

        // Add Weight
        if (weightMode) {

            if (cell.classList.contains("wall")) {
                return;
            }

            cell.classList.toggle("weight");

            if (cell.classList.contains("weight"))
                gridArray[row][col] = WEIGHT_COST;
            else
                gridArray[row][col] = 0;

            return;
        }

        cell.classList.toggle("wall");
        cell.classList.remove("weight");

        if (cell.classList.contains("wall"))
            gridArray[row][col] = 1;
        else
            gridArray[row][col] = 0;
    });

});

// Buttons
const bfsBtn = document.getElementById("bfsBtn");
const dfsBtn = document.getElementById("dfsBtn");
const dijkstraBtn = document.getElementById("dijkstraBtn");
const astarBtn = document.getElementById("astarBtn");

const weightBtn = document.getElementById("weightBtn");
const clearBtn = document.getElementById("clearBtn");
const resetBtn = document.getElementById("resetBtn");
const startBtn = document.getElementById("startBtn");
const endBtn = document.getElementById("endBtn");

bfsBtn.addEventListener("click", bfs);
dfsBtn.addEventListener("click", dfs);
dijkstraBtn.addEventListener("click", dijkstra);
clearBtn.addEventListener("click", clearSearch);
astarBtn.addEventListener("click", astar);

resetBtn.addEventListener("click", resetGrid);

startBtn.addEventListener("click", () => {
    moveStartMode = true;
});

endBtn.addEventListener("click", () => {
    moveEndMode = true;
});

weightBtn.addEventListener("click", () => {
    weightMode = !weightMode;
    weightBtn.classList.toggle("active", weightMode);
});

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}
function heuristic(row, col) {

    return Math.abs(row - endRow)
        + Math.abs(col - endCol);
}

function clearSearch() {

    cells.forEach(cell => {

        cell.classList.remove("visited");
        cell.classList.remove("path");

    });
}

function resetGrid() {

    cells.forEach(cell => {

        cell.classList.remove("visited");
        cell.classList.remove("path");
        cell.classList.remove("wall");
        cell.classList.remove("weight");

    });

    for (let r = 0; r < ROWS; r++) {

        for (let c = 0; c < COLS; c++) {

            gridArray[r][c] = 0;

        }
    }
}

async function bfs() {

    clearSearch();

    let queue = [];

    let visited = [];

    let parent = [];

    for (let r = 0; r < ROWS; r++) {

        visited.push(new Array(COLS).fill(false));

        parent.push(new Array(COLS).fill(null));
    }

    queue.push([startRow, startCol]);

    visited[startRow][startCol] = true;

    while (queue.length > 0) {

        let [row, col] = queue.shift();

        let index = row * COLS + col;

        let cell = cells[index];

        if (
            !cell.classList.contains("start") &&
            !cell.classList.contains("end")
        ) {

            cell.classList.add("visited");
        }

        await sleep(15);

        if (row === endRow && col === endCol) {

            await showPath(parent);

            return;
        }

        let directions = [
            [-1, 0],
            [1, 0],
            [0, -1],
            [0, 1]
        ];

        for (let [dr, dc] of directions) {

            let nr = row + dr;
            let nc = col + dc;

            if (
                nr >= 0 &&
                nr < ROWS &&
                nc >= 0 &&
                nc < COLS &&
                !visited[nr][nc] &&
                gridArray[nr][nc] !== 1
            ) {

                visited[nr][nc] = true;

                parent[nr][nc] = [row, col];

                queue.push([nr, nc]);
            }
        }
    }

    alert("No Path Found");
}
async function dfs() {

    clearSearch();

    let stack = [];

    let visited = [];

    let parent = [];

    for (let r = 0; r < ROWS; r++) {

        visited.push(new Array(COLS).fill(false));

        parent.push(new Array(COLS).fill(null));
    }

    stack.push([startRow, startCol]);

    while (stack.length > 0) {

        let [row, col] = stack.pop();

        if (visited[row][col])
            continue;

        visited[row][col] = true;

        let index = row * COLS + col;

        let cell = cells[index];

        if (
            !cell.classList.contains("start") &&
            !cell.classList.contains("end")
        ) {
            cell.classList.add("visited");
        }

        await sleep(15);

        if (row === endRow && col === endCol) {

            await showPath(parent);

            return;
        }

        let directions = [
            [0, 1],
            [1, 0],
            [0, -1],
            [-1, 0]
        ];

        for (let [dr, dc] of directions) {

            let nr = row + dr;
            let nc = col + dc;

            if (
                nr >= 0 &&
                nr < ROWS &&
                nc >= 0 &&
                nc < COLS &&
                !visited[nr][nc] &&
                gridArray[nr][nc] !== 1
            ) {

                parent[nr][nc] = [row, col];

                stack.push([nr, nc]);
            }
        }
    }

    alert("No Path Found");
}
async function showPath(parent) {

    let row = endRow;
    let col = endCol;

    let path = [];

    while (parent[row][col] !== null) {

        path.push([row, col]);

        [row, col] = parent[row][col];
    }

    path.reverse();

    for (let [r, c] of path) {

        let index = r * COLS + c;

        let cell = cells[index];

        if (
            !cell.classList.contains("start") &&
            !cell.classList.contains("end")
        ) {

            cell.classList.remove("visited");

            cell.classList.add("path");
        }

        await sleep(40);
    }
}

async function dijkstra() {

    clearSearch();

    let dist = [];
    let parent = [];
    let visited = [];
    let pq = [];

    for (let r = 0; r < ROWS; r++) {

        dist.push(new Array(COLS).fill(Infinity));

        parent.push(new Array(COLS).fill(null));

        visited.push(new Array(COLS).fill(false));
    }

    dist[startRow][startCol] = 0;

    pq.push([0, startRow, startCol]);

    while (pq.length > 0) {

        pq.sort((a, b) => a[0] - b[0]);

        let [cost, row, col] = pq.shift();

        if (visited[row][col]) {
            continue;
        }

        visited[row][col] = true;

        let index = row * COLS + col;

        let cell = cells[index];

        if (
            !cell.classList.contains("start") &&
            !cell.classList.contains("end")
        ) {
            cell.classList.add("visited");
        }

        await sleep(15);

        if (row === endRow && col === endCol) {

            await showPath(parent);

            return;
        }

        let directions = [
            [-1, 0],
            [1, 0],
            [0, -1],
            [0, 1]
        ];

        for (let [dr, dc] of directions) {

            let nr = row + dr;
            let nc = col + dc;

            if (
                nr >= 0 &&
                nr < ROWS &&
                nc >= 0 &&
                nc < COLS &&
                !visited[nr][nc] &&
                gridArray[nr][nc] !== 1
            ) {

                let stepCost = gridArray[nr][nc] === WEIGHT_COST
                    ? WEIGHT_COST
                    : 1;

                let newCost = dist[row][col] + stepCost;

                if (newCost < dist[nr][nc]) {

                    dist[nr][nc] = newCost;

                    parent[nr][nc] = [row, col];

                    pq.push([
                        newCost,
                        nr,
                        nc
                    ]);
                }
            }
        }
    }

    alert("No Path Found");
}
async function astar() {

    clearSearch();

    let g = [];
    let parent = [];
    let visited = [];
    let open = [];

    for (let r = 0; r < ROWS; r++) {

        g.push(new Array(COLS).fill(Infinity));

        parent.push(new Array(COLS).fill(null));

        visited.push(new Array(COLS).fill(false));
    }

    g[startRow][startCol] = 0;

    open.push([
        heuristic(startRow, startCol),
        startRow,
        startCol
    ]);

    while (open.length > 0) {

        open.sort((a, b) => a[0] - b[0]);

        let [f, row, col] = open.shift();

        // IMPORTANT
        if (visited[row][col]) {
            continue;
        }

        visited[row][col] = true;

        let index = row * COLS + col;

        let cell = cells[index];

        if (
            !cell.classList.contains("start") &&
            !cell.classList.contains("end")
        ) {
            cell.classList.add("visited");
        }

        await sleep(15);

        if (row === endRow && col === endCol) {

            await showPath(parent);

            return;
        }

        let directions = [
            [-1, 0],
            [1, 0],
            [0, -1],
            [0, 1]
        ];

        for (let [dr, dc] of directions) {

            let nr = row + dr;
            let nc = col + dc;

            if (
                nr >= 0 &&
                nr < ROWS &&
                nc >= 0 &&
                nc < COLS &&
                !visited[nr][nc] &&
                gridArray[nr][nc] !== 1
            ) {

                let stepCost = gridArray[nr][nc] === WEIGHT_COST
                    ? WEIGHT_COST
                    : 1;

                let newG = g[row][col] + stepCost;

                if (newG < g[nr][nc]) {

                    g[nr][nc] = newG;

                    parent[nr][nc] = [row, col];

                    let newF =
                        newG +
                        heuristic(nr, nc);

                    open.push([
                        newF,
                        nr,
                        nc
                    ]);
                }
            }
        }
    }

    alert("No Path Found");
}
