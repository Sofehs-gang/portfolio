
"use client";

import { useEffect, useMemo, useState } from "react";
import { RoundedBox, Float, Text } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

type Player = "X" | "O";
type Cell = Player | null;
type BoardState = Cell[];

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const COLORS = {
  cyan: "#00E5FF",
  pink: "#FF4DAD",
  white: "#FFFFFF",
  board: "#101B2E",
  tile: "#17243A",
  muted: "#8296B5",
};

function getWinner(board: BoardState) {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;

    if (
      board[a] &&
      board[a] === board[b] &&
      board[b] === board[c]
    ) {
      return {
        player: board[a]!,
        line,
      };
    }
  }

  return null;
}

// ---------------------------------------------
// MINIMAX AI
// ---------------------------------------------

function minimax(
  board: BoardState,
  maximizing: boolean,
  depth = 0
): number {
  const winner = getWinner(board);

  if (winner?.player === "O") return 10 - depth;
  if (winner?.player === "X") return depth - 10;
  if (board.every(Boolean)) return 0;

  let best = maximizing ? -Infinity : Infinity;

  board.forEach((cell, index) => {
    if (cell) return;

    const next = [...board];
    next[index] = maximizing ? "O" : "X";

    const score = minimax(next, !maximizing, depth + 1);

    best = maximizing
      ? Math.max(best, score)
      : Math.min(best, score);
  });

  return best;
}

function getBestMove(board: BoardState) {
  let bestScore = -Infinity;
  let bestMove = -1;

  board.forEach((cell, index) => {
    if (cell) return;

    const next = [...board];
    next[index] = "O";

    const score = minimax(next, false);

    if (score > bestScore) {
      bestScore = score;
      bestMove = index;
    }
  });

  return bestMove;
}

// ---------------------------------------------
// 3D GAME PIECES
// ---------------------------------------------

function Piece({ type }: { type: Player }) {
  const color = type === "X" ? COLORS.cyan : COLORS.pink;

  return (
    <Float
      speed={2}
      floatIntensity={0.12}
      rotationIntensity={0.025}
    >
      <group position={[0, 0.48, 0]}>
        {type === "X" ? (
          <>
            {[1, -1].map((rotation) => (
              <RoundedBox
                key={rotation}
                args={[0.15, 0.15, 0.92]}
                radius={0.07}
                smoothness={8}
                rotation={[0, rotation * Math.PI / 4, 0]}
                castShadow
              >
                <meshStandardMaterial
                  color={color}
                  emissive={color}
                  emissiveIntensity={1.8}
                  metalness={0.6}
                  roughness={0.2}
                />
              </RoundedBox>
            ))}
          </>
        ) : (
          <mesh
            rotation={[Math.PI / 2, 0, 0]}
            castShadow
          >
            <torusGeometry args={[0.34, 0.095, 24, 64]} />

            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={1.8}
              metalness={0.6}
              roughness={0.2}
            />
          </mesh>
        )}
      </group>
    </Float>
  );
}

// ---------------------------------------------
// BOARD TILE
// ---------------------------------------------

function Tile({
  index,
  value,
  onPlay,
  winning,
  disabled,
}: {
  index: number;
  value: Cell;
  onPlay: (index: number) => void;
  winning: boolean;
  disabled: boolean;
}) {
  const [hovered, setHovered] = useState(false);

  const x = (index % 3 - 1) * 1.5;
  const z = (Math.floor(index / 3) - 1) * 1.5;

  return (
    <group position={[x, 0, z]}>
      <RoundedBox
        args={[1.4, 0.2, 1.4]}
        radius={0.12}
        smoothness={8}
        position={[0, 0.1, 0]}
        receiveShadow
        castShadow
        onClick={(event) => {
          event.stopPropagation();
          onPlay(index);
        }}
        onPointerOver={(event) => {
          event.stopPropagation();
          setHovered(true);

          if (!disabled) {
            document.body.style.cursor = "pointer";
          }
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = "default";
        }}
      >
        <meshStandardMaterial
          color={
            winning
              ? "#16434B"
              : hovered && !disabled
                ? "#263C54"
                : COLORS.tile
          }
          metalness={0.65}
          roughness={0.25}
          emissive={winning ? "#00D9C5" : "#101C32"}
          emissiveIntensity={winning ? 1.5 : hovered ? 0.6 : 0.2}
        />
      </RoundedBox>

      {value && <Piece type={value} />}
    </group>
  );
}

// ---------------------------------------------
// WINNING LINE
// ---------------------------------------------

function WinningLine({ line }: { line: number[] }) {
  const start = new THREE.Vector3(
    (line[0] % 3 - 1) * 1.5,
    0.57,
    (Math.floor(line[0] / 3) - 1) * 1.5
  );

  const end = new THREE.Vector3(
    (line[2] % 3 - 1) * 1.5,
    0.57,
    (Math.floor(line[2] / 3) - 1) * 1.5
  );

  const direction = end.clone().sub(start);
  const midpoint = start.clone().add(end).multiplyScalar(0.5);

  const quaternion = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    direction.clone().normalize()
  );

  return (
    <mesh position={midpoint} quaternion={quaternion}>
      <cylinderGeometry
        args={[0.035, 0.035, direction.length() + 0.3, 20]}
      />

      <meshBasicMaterial color="white" />
    </mesh>
  );
}

// ---------------------------------------------
// 3D BOARD
// ---------------------------------------------

function Board({
  board,
  play,
  winner,
  gameOver,
}: {
  board: BoardState;
  play: (index: number) => void;
  winner: ReturnType<typeof getWinner>;
  gameOver: boolean;
}) {
  return (
    <group>
      <RoundedBox
        args={[4.9, 0.3, 4.9]}
        radius={0.2}
        smoothness={8}
        position={[0, -0.15, 0]}
        receiveShadow
        castShadow
      >
        <meshStandardMaterial
          color={COLORS.board}
          metalness={0.8}
          roughness={0.25}
        />
      </RoundedBox>

      {board.map((value, index) => (
        <Tile
          key={index}
          index={index}
          value={value}
          onPlay={play}
          winning={!!winner?.line.includes(index)}
          disabled={gameOver || !!value}
        />
      ))}

      {winner && <WinningLine line={winner.line} />}
    </group>
  );
}

// ---------------------------------------------
// MAIN GAME COMPONENT
// ---------------------------------------------

export default function TicTacToe({
  live,
}: {
  live: boolean;
}) {
  const [board, setBoard] = useState<BoardState>(
    Array(9).fill(null)
  );

  const [current, setCurrent] = useState<Player>("X");
  const [thinking, setThinking] = useState(false);
  const [scores, setScores] = useState({
    X: 0,
    O: 0,
    draw: 0,
  });

  const [round, setRound] = useState(1);

  const winner = useMemo(
    () => getWinner(board),
    [board]
  );

  const draw = !winner && board.every(Boolean);
  const gameOver = !!winner || draw;

  // -------------------------------------------
  // AI TURN
  // -------------------------------------------

  useEffect(() => {
    if (!live || current !== "O" || gameOver) return;

    setThinking(true);

    const timer = window.setTimeout(() => {
      const move = getBestMove(board);

      if (move !== -1) {
        setBoard((previous) => {
          const next = [...previous];
          next[move] = "O";
          return next;
        });

        setCurrent("X");
      }

      setThinking(false);
    }, 650);

    return () => window.clearTimeout(timer);
  }, [live, current, gameOver, round]);

  // -------------------------------------------
  // SCORE TRACKING
  // -------------------------------------------

  useEffect(() => {
    if (!live || !gameOver) return;

    if (winner) {
      setScores((previous) => ({
        ...previous,
        [winner.player]: previous[winner.player] + 1,
      }));
    } else if (draw) {
      setScores((previous) => ({
        ...previous,
        draw: previous.draw + 1,
      }));
    }
  }, [gameOver, live]);

  // -------------------------------------------
  // PLAYER INPUT
  // -------------------------------------------

  const play = (index: number) => {
    if (
      !live ||
      board[index] ||
      gameOver ||
      thinking ||
      current !== "X"
    ) {
      return;
    }

    const next = [...board];
    next[index] = "X";

    setBoard(next);
    setCurrent("O");
  };

  // -------------------------------------------
  // RESTART
  // -------------------------------------------

  const restart = () => {
    setBoard(Array(9).fill(null));
    setCurrent("X");
    setThinking(false);
    setRound((previous) => previous + 1);
  };

  // -------------------------------------------
  // SCENE ANIMATION
  // -------------------------------------------

  const groupRef = useMemo(
    () => new THREE.Group(),
    []
  );

  useFrame((_, delta) => {
    groupRef.rotation.y += delta * 0.015;
  });

  const status = winner
    ? `${winner.player} WINS!`
    : draw
      ? "IT'S A DRAW!"
      : thinking
        ? "AI THINKING..."
        : "YOUR TURN";

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* TITLE */}

      <Text
        position={[0, 3.5, 0]}
        fontSize={0.42}
        color={COLORS.white}
        anchorX="center"
        anchorY="middle"
        letterSpacing={0.08}
      >
        TIC TAC TOE
      </Text>

      <Text
        position={[0, 2.95, 0]}
        fontSize={0.18}
        color={winner ? COLORS.cyan : COLORS.muted}
        anchorX="center"
      >
        {status}
      </Text>

      {/* SCORES */}

      <Text
        position={[-1.3, 2.4, 0]}
        fontSize={0.22}
        color={COLORS.cyan}
        anchorX="center"
      >
        {`X  ${scores.X}`}
      </Text>

      <Text
        position={[1.3, 2.4, 0]}
        fontSize={0.22}
        color={COLORS.pink}
        anchorX="center"
      >
        {`O  ${scores.O}`}
      </Text>

      {/* BOARD */}

      <Board
        board={board}
        play={play}
        winner={winner}
        gameOver={gameOver}
      />

      {/* REPLAY BUTTON */}

      {gameOver && (
        <group
          position={[0, -3.05, 0]}
          onClick={(event) => {
            event.stopPropagation();
            restart();
          }}
          onPointerOver={() => {
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            document.body.style.cursor = "default";
          }}
        >
          <RoundedBox
            args={[2.5, 0.42, 0.3]}
            radius={0.1}
            smoothness={8}
          >
            <meshStandardMaterial
              color="#174D70"
              emissive="#00A9D9"
              emissiveIntensity={0.7}
            />
          </RoundedBox>

          <Text
            position={[0, 0, 0.17]}
            fontSize={0.16}
            color="white"
            anchorX="center"
            anchorY="middle"
          >
            PLAY AGAIN
          </Text>
        </group>
      )}

      {/* FOOTER */}

      <Text
        position={[0, -3.65, 0]}
        fontSize={0.12}
        color={COLORS.muted}
        anchorX="center"
      >
        {`ROUND ${round}  •  DRAWS ${scores.draw}`}
      </Text>
    </group>
  );
}
