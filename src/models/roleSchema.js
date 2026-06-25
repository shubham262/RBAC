import mongoose from "mongoose";

const { Schema } = mongoose;

const roleSchema = new Schema(
	{
		name: {
			type: String,
			required: true,
			trim: true,
			unique: true,
		},
		description: {
			type: String,
			required: true,
			trim: true,
		},
		permission: [
			{
				type: mongoose.ObjectId,
				ref: "Permission",
			},
		],
	},
	{ timestamps: true }
);

const Role = mongoose.model("Role", roleSchema);
export default Role;
