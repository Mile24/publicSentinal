import mongoose from "mongoose";

const badgeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    name: {
      type: String,
      required: true
    }
  },
  { timestamps: true }
);

export default mongoose.model("Badge", badgeSchema);
