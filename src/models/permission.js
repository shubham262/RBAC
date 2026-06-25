import mongoose from "mongoose";

const { Schema } = mongoose;

const permissionSchema = new Schema(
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
	},
	{ timestamps: true }
);

const Permission = mongoose.model("Permission", permissionSchema);
export default Permission;
