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
