import { register } from "../config/promethrus.js";
import {
	createAccessToken,
	createRefershToken,
	roles,
	permissions,
} from "../helper/index.js";
import { timedQuery } from "../middleware/databaseMetrics.js";
import { getMetrics } from "../middleware/metrics.js";
import db from "../models/index.js";
import jwt from "jsonwebtoken";

const { User, Role, Permission } = db;
export const registerController = async (req, res) => {
	try {
		const { name, email, password, role = "student" } = req.body || {};

		if (!name || !email || !password || !role) {
			return res.status(400).json({
				message: "Name,email and password is mandatory",
			});
		}

		const user = await timedQuery(
			"registerController==>User.findOne",
			User.findOne({ email })
		);

		if (user) {
			return res.status(400).json({
				message: "User already exist with the given  email",
			});
		}

		const roleToInsert = await timedQuery(
			"registerController==>Role.findOne",
			Role.findOne({ name: role })
		);
		if (!role) {
			return res.status(404).json({
				message: "Provided role does not exist",
			});
		}
		const newUser = await timedQuery(
			"registerController==>User.create",
			User.create({
				name,
				email,
				password,
				role: roleToInsert?._id,
			})
		);

		const tokenPayload = {
			name,
			email,
			userId: newUser?._id,
			role: {
				roleId: roleToInsert?._id,
				roleName: roleToInsert?.name,
			},
		};

		const accessToken = createAccessToken(tokenPayload);
		const refreshToken = createRefershToken(tokenPayload);

		newUser.refreshTokens.push(refreshToken);
		await newUser.save();

		res.cookie("refreshToken", refreshToken, {
			httpOnly: true,
			secure: false, //process.env.ENVIRONEMENT===prod?true:false
			maxAge: 60 * 24 * 60 * 60 * 1000,
		});

		return res.status(201).json({
			message: "User got created",
			user: {
				name,
				email,
				userId: newUser?._id,
			},
			token: accessToken,
		});
	} catch (error) {
		console.log("error==>registerController", error);
		res.status(500).json({
			message: "Internal Servor error",
			error,
		});
	}
};
export const loginController = async (req, res) => {
	try {
		const { email, password } = req.body || {};

		if (!email || !password) {
			return res.status(400).json({
				message: "Email and password is mandatory",
			});
		}

		const user = await User.findOne({ email }).populate({
			path: "role",
			populate: {
				path: "permission",
				model: "Permission",
			},
		});

		if (!user) {
			return res.status(400).json({
				message: "User does not exist with the given  email",
			});
		}

		const isLocked = await user.isLocked();

		if (isLocked) {
			return res.status(400).json({
				message: "Your account is locked, try after some time",
			});
		}

		const validate = await user.comparePassword(password);

		if (!validate) {
			if (user.failedLoginAttempts >= 5) {
				user.lockUntil = Date.now() + 15 * 60 * 100;
			} else {
				user.failedLoginAttempts = user.failedLoginAttempts + 1;
			}

			user.save();

			return res.status(400).json({
				message: "Invalid credential",
			});
		}

		const tokenPayload = {
			name: user.name,
			email: user?.email,
			userId: user?._id,
			role: {
				roleId: user?.role?._id,
				roleName: user?.role?.name,
			},
		};

		const accessToken = createAccessToken(tokenPayload);
		const refreshToken = createRefershToken(tokenPayload);

		user.refreshTokens.push(refreshToken);
		user.failedLoginAttempts = 0;
		user.lockUntil = null;
		await user.save();

		res.cookie("refreshToken", refreshToken, {
			httpOnly: true,
			secure: false, //process.env.ENVIRONEMENT===prod?true:false
			maxAge: 60 * 24 * 60 * 60 * 1000,
		});

		return res.status(200).json({
			message: "Authenticated",
			user: {
				name: user.name,
				email: user?.email,
				userId: user?._id,
			},
			token: accessToken,
			userDetails: user,
		});
	} catch (error) {
		console.log("error==>loginController", error);
		res.status(500).json({
			message: "Internal Servor error",
			error,
		});
	}
};
export const dashboardController = async (req, res) => {
	try {
		const user = req?.user || {};

		return res.status(200).json({
			message: "testing done",
		});
	} catch (error) {
		console.log("error==>dashboardController", error);
		res.status(500).json({
			message: "Internal Servor error",
			error,
		});
	}
};

export const refershController = async (req, res) => {
	try {
		const refershToken = req.cookies.refreshToken;
		if (!refershToken) {
			return res.status(403).json({
				message: "Unauthorised User",
			});
		}

		try {
			var decoded = jwt.verify(refershToken, process.env.JWT_REFRESH_SECRET);
		} catch (err) {
			return res.status(403).json({
				message: "Unauthorised User",
				error: "Token is either expired or invalid",
			});
		}

		const user = await User.findById(decoded?.userId);
		if (!user) {
			return res.status(403).json({
				message: "Invalid token",
				error: "Token is either expired or invalid",
			});
		}

		const validate = user.refreshTokens.includes(refershToken);

		if (!validate) {
			return res.status(403).json({
				message: "Unauthorised User",
				error: "Token is either expired or invalid",
			});
		}

		const tokenPayload = {
			name: user.name,
			email: user?.email,
			userId: user?._id,
		};

		const accessToken = createAccessToken(tokenPayload);
		const newRefreshToken = createRefershToken(tokenPayload);
		user.refreshTokens = user.refreshTokens.filter(
			(ele) => ele !== refershToken
		);
		user.refreshTokens.push(newRefreshToken);

		res.cookie("refreshToken", newRefreshToken, {
			httpOnly: true,
			secure: false, //process.env.ENVIRONEMENT===prod?true:false
			maxAge: 60 * 24 * 60 * 60 * 1000,
		});

		return res.status(201).json({
			message: "Access token created",
			token: accessToken,
		});
	} catch (error) {
		console.log("error==>refershController", error);
		res.status(500).json({
			message: "Internal Servor error",
			error,
		});
	}
};

export const logOutController = async (req, res) => {
	try {
		const refershToken = req.cookies.refreshToken;
		if (!refershToken) {
			return res.status(403).json({
				message: "Unauthorised User",
			});
		}

		try {
			var decoded = jwt.verify(refershToken, process.env.JWT_REFRESH_SECRET);
		} catch (err) {
			return res.status(403).json({
				message: "Unauthorised User",
				error: "Token is either expired or invalid",
			});
		}

		const user = await User.findById(decoded?.userId);
		if (!user) {
			return res.status(403).json({
				message: "Invalid token",
				error: "Token is either expired or invalid",
			});
		}

		user.refreshTokens = user.refreshTokens.filter(
			(ele) => ele !== refershToken
		);

		await user.save();

		res.clearCookie("refreshToken");
		return res.status(200).json({
			message: "User logged out",
		});
	} catch (error) {
		console.log("error==>logOutController", error);
		res.status(500).json({
			message: "Internal Servor error",
			error,
		});
	}
};

export const seedRolesController = async (req, res) => {
	try {
		const insertedPermissions = await Permission.insertMany(permissions);

		const getIdByName = (name) => {
			return insertedPermissions.filter((ele) => ele?.name === name)?.[0]?._id;
		};
		let rolesToInstert = roles.map((ele) => {
			let permission = ele?.permissions;
			permission = permission.map((item) => getIdByName(item));

			let obj = {
				...ele,
				permission: [...permission],
			};
			delete obj.permissions;
			return obj;
		});

		const insertedRoles = await Role.insertMany(rolesToInstert);

		return res.status(201).json({
			message: "Roles and permission addded",
			insertedRoles,
		});
	} catch (error) {
		console.log("error==>seedRolesController", error);
		res.status(500).json({
			message: "Internal Servor error",
			error,
		});
	}
};

export const publishController = async (req, res) => {
	try {
		const user = req?.user || {};

		return res.status(200).json({
			message: "testing done",
		});
	} catch (error) {
		console.log("error==>dashboardController", error);
		res.status(500).json({
			message: "Internal Servor error",
			error,
		});
	}
};

export const metricsController = async (req, res) => {
	try {
		// return res.status(200).json({
		// 	metrics: getMetrics(),
		// });

		res.set("Content-Type", register.contentType);
		res.send(await register.metrics());
	} catch (error) {
		console.log("error==>metricsController", error);
		res.status(500).json({
			message: "Internal Servor error",
			error,
		});
	}
};
