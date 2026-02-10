import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    mediaURL: String,

    description: String,

    location: {
      lat: Number,
      lng: Number
    },

    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "more_info"],
      default: "pending",
      index: true
    },

    authorityComment: String,

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },

    reviewedAt: Date
  },
  { timestamps: true }
);

/* PERFORMANCE INDEXES */
reportSchema.index({ createdAt: -1 });
reportSchema.index({ "location.lat": 1, "location.lng": 1 });

export default mongoose.model("Report", reportSchema);
