import { GetGameQueryHandler } from '../application/game/queries/GetGameQueryHandler';
import { StartGameCommandHandler } from '../application/game/commands/StartGameCommandHandler';
import { SubmitGuessCommandHandler } from '../application/game/commands/SubmitGuessCommandHandler';
import { PrismaGameRepository } from '../infrastructure/game/PrismaGameRepository';

const games = new PrismaGameRepository();

export const startGame = new StartGameCommandHandler(games);
export const submitGuess = new SubmitGuessCommandHandler(games);
export const getGame = new GetGameQueryHandler(games);
