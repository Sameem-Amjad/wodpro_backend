import { registerChallengeRankingSocket } from "./challengeRanking.socket.js";
import { registerChatSocket } from "./chat.socket.js";

export default function registerSockets(socket) {
  registerChallengeRankingSocket(socket);
  registerChatSocket(socket);
}
