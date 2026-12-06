import { LoginWithEmailCommandHandler } from '../application/player/commands/LoginWithEmailCommandHandler';
import { PlayAsGuestCommandHandler } from '../application/player/commands/PlayAsGuestCommandHandler';
import { PrismaPlayerRepository } from '../infrastructure/player/PrismaPlayerRepository';

const players = new PrismaPlayerRepository();

export const loginWithEmail = new LoginWithEmailCommandHandler(players);
export const playAsGuest = new PlayAsGuestCommandHandler(players);
export const getPlayerById = (playerId: string) => players.findById(playerId);
