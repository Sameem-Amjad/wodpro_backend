import mongoose from "mongoose";

const contactUsSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    phoneNumber: {
      code: {
        type: String,
        trim: true,
      },
      number: {
        type: String,
        trim: true,
      },
    },
    reason: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
    collection: "Contact Us",
  }
);

const ContactUs = mongoose.model("ContactUs", contactUsSchema);
export default ContactUs;
