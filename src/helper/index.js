import jwt from "jsonwebtoken";
export const createAccessToken = (payload) => {
	return jwt.sign(payload, process.env.JWT_ACCESS_SECRET, {
		expiresIn: 5 * 60 * 1000, //5 mins
	});
};
export const createRefershToken = (payload) => {
	return jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
		expiresIn: 60 * 24 * 60 * 60 * 1000, //60 days
	});
};

export const roles = [
	{
		name: "instructor",
		description: "instructor",
		permissions: [
			"create:course",
			"edit:course",
			"delete:course",
			"view:course",
			"publish:course",
		],
	},
	{
		name: "mentor",
		description: "mentor",
		permissions: ["edit:course", "view:course"],
	},
	{
		name: "admin",
		description: "admin",
		permissions: [
			"create:course",
			"edit:course",
			"delete:course",
			"view:course",
			"publish:course",
			"delete:user",
		],
	},
	{
		name: "student",
		description: "student",
		permissions: ["view:course"],
	},
];
export const permissions = [
	{
		name: "create:course",
		description: "Can Create a course",
	},
	{
		name: "edit:course",
		description: "Can Create a course",
	},
	{
		name: "delete:course",
		description: "Can Create a course",
	},
	{
		name: "view:course",
		description: "Can Create a course",
	},
	{
		name: "publish:course",
		description: "Can Create a course",
	},

	{
		name: "delete:user",
		description: "Can Create a course",
	},
];
