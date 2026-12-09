import type { ComponentType } from "react";
import TicTacToe from "./TicTacToe";
import Chess from "./Chess";
import Racing from "./Racing";
import BrickBreaker from "./BrickBreaker";
// Same order as site.games, which holds each game's text and color.
export const GAMES: ComponentType<{ live: boolean }>[] = [TicTacToe, Chess, Racing, BrickBreaker];
