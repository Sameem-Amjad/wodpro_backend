import mongoose from "mongoose";

const Schema = mongoose.Schema;

const alreadyRegisteredEmailSchema = new Schema(
    {
        email: { type: String, required: true, unique: true },
        createdAt: { type: Date, default: Date.now },
        updatedAt: { type: Date, default: Date.now }
    }, { timestamps: true })

const AlreadyRegisteredEmail = mongoose.model("AlreadyRegisteredEmail", alreadyRegisteredEmailSchema);

export default AlreadyRegisteredEmail;