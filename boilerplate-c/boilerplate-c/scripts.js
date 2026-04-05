// document.addEventListener("DOMContentLoaded", () => {
//   const map = L.map('map').setView([53.430127, 14.564802], 15);
//
//   L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
//     maxZoom: 19,
//     attribution: '&copy; OpenStreetMap contributors'
//   }).addTo(map);
// });
//
function generateBoardSlots() {
  const board = document.getElementById("board");
  board.innerHTML = "";

  for (let i = 0; i < 16; i++) {
    const slot = document.createElement("div");
    slot.classList.add("board-slot");
    slot.dataset.index = i;
    slot.addEventListener("dragover", dragOver);
    slot.addEventListener("drop", dropPiece);
    board.appendChild(slot);
  }
}

let map;

document.addEventListener("DOMContentLoaded", () => {

  map = L.map('map').setView([53.430127, 14.564802], 15);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;

      map.setView([lat, lon], 16);

      L.marker([lat, lon]).addTo(map)
        .bindPopup("Twoja lokalizacja")
        .openPopup();
    },
    (error) => {
      console.warn("Brak zgody lub błąd geolokalizacji:", error);
    }
  );
});

document.getElementById("btnSave").addEventListener("click", () => {

  leafletImage(map, function (err, canvas) {
    if (err) {
      console.error("Błąd generowania rastra:", err);
      return;
    }

    const rasterCanvas = document.getElementById("rasterCanvas");
    const ctx = rasterCanvas.getContext("2d");

    ctx.drawImage(canvas, 0, 0, rasterCanvas.width, rasterCanvas.height);
    generatePuzzlePieces();
    // generatePuzzlePieces();

    console.log("Mapa zapisana do canvas OK OK OK");
  });
});


function generatePuzzlePieces() {
  const rasterCanvas = document.getElementById("rasterCanvas");
  const ctx = rasterCanvas.getContext("2d");

  const piecesContainer = document.getElementById("pieces");
  piecesContainer.innerHTML = "";

  const rows = 4;
  const cols = 4;

  const pieceWidth = rasterCanvas.width / cols;
  const pieceHeight = rasterCanvas.height / rows;

  let pieces = [];

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {

      const piece = document.createElement("canvas");
      piece.width = pieceWidth;
      piece.height = pieceHeight;

      const pieceCtx = piece.getContext("2d");

      pieceCtx.drawImage(
        rasterCanvas,
        x * pieceWidth,
        y * pieceHeight,
        pieceWidth,
        pieceHeight,
        0,
        0,
        pieceWidth,
        pieceHeight
      );

      piece.classList.add("puzzlePiece");
      piece.draggable = true;
      piece.dataset.index = pieces.length;

      piece.addEventListener("dragstart", dragStart);
      piece.addEventListener("dragend", () => draggedPiece = null);

      pieces.push(piece);
    }
  }

  for (let i = pieces.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pieces[i], pieces[j]] = [pieces[j], pieces[i]];
  }

  for (const piece of pieces) {
    piecesContainer.appendChild(piece);
  }
}


generateBoardSlots();

let draggedPiece = null;

function dragStart(e) {
  draggedPiece = e.target;
}

function dragOver(e) {
  e.preventDefault();
}

function dropPiece(e) {
  e.preventDefault();
  if (!draggedPiece) return;

  if (e.target.classList.contains("board-slot") && e.target.children.length === 0) {
    e.target.appendChild(draggedPiece);
  }

  draggedPiece = null;
  // let draggedPiece ;

  checkPuzzleCompletion();
}

let correct = 0;
// function quickVictory(){
//   correct = correct + (16-correct) - 1;
// }

function checkPuzzleCompletion() {
  const slots = document.querySelectorAll(".board-slot");
  let correct  = 0;
  for (const slot of slots) {
    if (slot.children.length === 1) {
      const piece = slot.children[0];
      if (piece.dataset.index === slot.dataset.index) {
        correct++;
      }
    }
  }

  if (correct === 16) {
    console.debug("puzzle ułożone poprawnie");
  } else {
    console.debug(`poprawnie ułożonych puzzli: ${correct}/16`);
  }
}


