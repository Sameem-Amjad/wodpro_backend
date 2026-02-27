// migrateEmails.js
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import AlreadyRegisteredEmail from "../models/alreadyRegisteredEmails.model.js";
import fs from "fs";
const serviceAccount = JSON.parse(
    fs.readFileSync("./src/configs/wod-pro-league-firebase-adminsdk-6rhsh-8302c4ff3c.json", "utf-8")
);
initializeApp({
    credential: cert(serviceAccount),
});
const firestore = getFirestore();


export async function migrateEmails() {
    try {
        // Fetch all users from Firestore
        const snapshot = await firestore.collection("users").get();
        if (snapshot.empty) {
            return;
        }

        const emailDocs = [];

        snapshot.forEach((doc) => {
            const data = doc.data();
            if (data.email) {
                emailDocs.push({ email: data.email.toLowerCase().trim() });
            }
        });

        if (emailDocs.length === 0) {
            return;
        }

        // Insert into MongoDB (avoid duplicates using unique index)
        // await AlreadyRegisteredEmail.createIndex({ email: 1 }, { unique: true });

        const result = await AlreadyRegisteredEmail.insertMany(emailDocs, {
            ordered: false, // skip duplicates, continue inserting others
        });
    } catch (error) {
        console.error("❌ Migration error:", error.message);
    } finally {
        // Close the Firestore connection
        await firestore.terminate();
    }
}


