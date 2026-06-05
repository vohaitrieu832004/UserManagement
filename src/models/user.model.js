const mongoose = require("mongoose");

const { ROLES } = require("../constants/roles");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.USER
    },
    passwordHash: {
      type: String,
      select: false
    },
    active: {
      type: Boolean,
      default: true
    },
    permissions: {
      type: [String],
      enum: Object.values(require("../constants/roles").PERMISSIONS),
      default: []
    }
  },
  {
    timestamps: true
  }
);

userSchema.set("toJSON", {
  transform: (document, returnedObject) => {
    delete returnedObject.passwordHash;
    delete returnedObject.__v;
    return returnedObject;
  }
});

module.exports = mongoose.model("User", userSchema);
