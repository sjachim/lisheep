import { GamePosition, Side } from './wolfSheepEngine';

export interface PuzzleDef {
  id: string;
  title: string;
  rating: number;
  playerSide: Side;
  description: string;
  hint: string;
  position: GamePosition;
}

export const PUZZLES: PuzzleDef[] = [
  {
    id: 'corner-trap-1',
    title: 'Zatrzask w narożniku',
    rating: 1120,
    playerSide: 'sheep',
    description: 'Owce na ruchu. Zamknij wilkowi ostatnią drogę ucieczki w jednym ruchu.',
    hint: 'Sprawdź jedyne wolne pole powyżej wilka na kolumnie b.',
    position: {
      wolf: { row: 6, col: 0 }, // a7
      sheep: [
        { id: 0, row: 5, col: 1 }, // b6
        { id: 1, row: 6, col: 2 }, // c7
        { id: 2, row: 4, col: 4 }, // e5
        { id: 3, row: 4, col: 6 }, // g5
      ],
      turn: 'sheep',
    },
  },
  {
    id: 'edge-mate-2',
    title: 'Pułapka na bandzie',
    rating: 1480,
    playerSide: 'sheep',
    description: 'Owce na ruchu. Zmuś wilka do wejścia na linię 8 i zamknij go w dwóch ruchach.',
    hint: 'Najpierw odetnij zejście na pole h6.',
    position: {
      wolf: { row: 6, col: 6 }, // g7
      sheep: [
        { id: 0, row: 6, col: 4 }, // e7
        { id: 1, row: 5, col: 5 }, // f6
        { id: 2, row: 4, col: 6 }, // g5
        { id: 3, row: 4, col: 2 }, // c5
      ],
      turn: 'sheep',
    },
  },
  {
    id: 'wolf-breakthrough',
    title: 'Przełamanie przez e3',
    rating: 1310,
    playerSide: 'wolf',
    description: 'Wilk na ruchu. Wykorzystaj lukę w formacji owiec i przedrzyj się na linię 1.',
    hint: 'Wejdź w szczelinę na e3 — samotna owca na e1 nie zdoła zasłonić obu pól d2 i f2.',
    position: {
      wolf: { row: 3, col: 3 }, // d4
      sheep: [
        { id: 0, row: 2, col: 0 }, // a3
        { id: 1, row: 2, col: 2 }, // c3
        { id: 2, row: 0, col: 4 }, // e1
        { id: 3, row: 2, col: 6 }, // g3
      ],
      turn: 'wolf',
    },
  },
  {
    id: 'flank-squeeze',
    title: 'Kleszcze na skrzydle',
    rating: 1640,
    playerSide: 'sheep',
    description: 'Owce na ruchu. Utrzymaj szczelny front i zepchnij wilka bez drogi odwrotu.',
    hint: 'Zablokuj zejście po przekątnej w stronę centrum, zanim wilk minie owcę na e4.',
    position: {
      wolf: { row: 5, col: 1 }, // b6
      sheep: [
        { id: 0, row: 4, col: 0 }, // a5
        { id: 1, row: 4, col: 2 }, // c5
        { id: 2, row: 3, col: 3 }, // d4
        { id: 3, row: 3, col: 5 }, // f4
      ],
      turn: 'sheep',
    },
  },
  {
    id: 'wolf-sidestep',
    title: 'Obejście lewą flanką',
    rating: 1550,
    playerSide: 'wolf',
    description: 'Wilk na ruchu. Owce wyszły zbyt daleko na prawym skrzydle — znajdź drogę na linię 1.',
    hint: 'Kieruj się w dół na b4, a następnie wykorzystaj brak asekuracji po lewej stronie.',
    position: {
      wolf: { row: 4, col: 2 }, // c5
      sheep: [
        { id: 0, row: 1, col: 1 }, // b2
        { id: 1, row: 3, col: 3 }, // d4
        { id: 2, row: 4, col: 4 }, // e5
        { id: 3, row: 4, col: 6 }, // g5
      ],
      turn: 'wolf',
    },
  },
  {
    id: 'phalanx-endgame',
    title: 'Mur czterech owiec',
    rating: 1820,
    playerSide: 'sheep',
    description: 'Owce na ruchu. Klasyczna końcówka: doprowadź równą falangę do schwytania wilka.',
    hint: 'Przesuwaj owce równo po jednej linii w górę, pilnując by nie otworzyć dziury na skraju.',
    position: {
      wolf: { row: 5, col: 3 }, // d6
      sheep: [
        { id: 0, row: 2, col: 0 }, // a3
        { id: 1, row: 2, col: 2 }, // c3
        { id: 2, row: 2, col: 4 }, // e3
        { id: 3, row: 2, col: 6 }, // g3
      ],
      turn: 'sheep',
    },
  },
];
