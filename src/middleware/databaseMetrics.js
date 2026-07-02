const sleep = () => new Promise((resolve) => setTimeout(resolve, 3000));

export const timedQuery = async (label, query) => {
	const start = Date.now();
	try {
		const result = await query;
		await sleep();
		const duration = Date.now() - start;

		if (duration >= 200) {
			console.warn(`SLOW Query ${label} took ${duration} ms`);
		}

		return result;
	} catch (error) {
		console.error(`Error in query ${label}:`, error);
		throw error;
	}
};
