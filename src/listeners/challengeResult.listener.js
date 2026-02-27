import mongoose from "mongoose";
import { recalculateChallengeRanking } from "../services/rankings/challenges.rankings.js";

export const listenChallengeResultChanges = () => {
  const collection = mongoose.connection.collection("challengeresults");

  const changeStream = collection.watch(
    [
      {
        $match: {
          $or: [
            { operationType: "insert" },
            {
              operationType: "update",
              "updateDescription.updatedFields.finalScore": { $exists: true },
            },
          ],
        },
      },
    ],
    { fullDocument: "updateLookup" }
  );

  changeStream.on("change", async (change) => {
    const result = change.fullDocument;

    try {
      await recalculateChallengeRanking(result.challengeId);
    } catch (err) {
      console.error("❌ Failed to recalculate ranking:", err);
    }
  });

  changeStream.on("error", (err) => {
    console.error("❌ Change Stream Error:", err);
  });
};
