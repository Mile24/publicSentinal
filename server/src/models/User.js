
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true
    },
    email: {
      type: String,
      required: true,
      unique: true
    },
    password: {
      type: String,
      required: true
    },
    role: {
      type: String,
      enum: ["citizen", "authority", "admin"],
      default: "citizen"
    },
   trustScore: {
  type: Number,
  default: 0,
  min: 0,
  index: true
}
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
