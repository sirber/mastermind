import { GetLeaderboardQueryHandler } from '../application/leaderboard/queries/GetLeaderboardQueryHandler';
import { PrismaLeaderboardRepository } from '../infrastructure/leaderboard/PrismaLeaderboardRepository';

export const getLeaderboard = new GetLeaderboardQueryHandler(new PrismaLeaderboardRepository());
