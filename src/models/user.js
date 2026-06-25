import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const { Schema } = mongoose;

const userSchema = new Schema({
	name: {
		type: String,
		required: true,
		trim: true,
	},
	email: {
		type: String,
		required: true,
		unique: true,
		lowercase: true,
		trim: true,
	},
	password: {
		type: String,
		required: true,
	},
	refreshTokens: [{ type: String }],
	lockUntil: {
		type: Date,
		default: null,
	},
	failedLoginAttempts: {
		type: Number,
		default: 0,
	},
	role: {
		type: mongoose.ObjectId,
		ref: "Role",
	},
});

userSchema.pre("save", async function () {
	if (!this.isModified("password")) {
		return;
	}
	const salt = await bcrypt.genSalt(10);
	this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.comparePassword = async function (candiatePassword) {
	return await bcrypt.compare(candiatePassword, this.password);
};
userSchema.methods.isLocked = async function () {
	return this.lockUntil && this.lockUntil > Date.now();
};

const User = mongoose.model("User", userSchema);
export default User;
