export const registerChallengeRankingSocket = (socket) => {
  socket.on("joinChallengeRankingRoom", (challengeId) => {
    socket.join(`challengeRanking_${challengeId}`);
  });

  socket.on("leaveChallengeRankingRoom", (challengeId) => {
    socket.leave(`challengeRanking_${challengeId}`);
  });
};
