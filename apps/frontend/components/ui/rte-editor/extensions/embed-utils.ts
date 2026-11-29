const youTubeIdPatterns = [
	/youtube\.com\/watch\?v=([\w-]{11})/,
	/youtu\.be\/([\w-]{11})/,
	/youtube\.com\/embed\/([\w-]{11})/,
	/youtube\.com\/shorts\/([\w-]{11})/,
	/youtube\.com\/live\/([\w-]{11})/,
	/youtube\.com\/v\/([\w-]{11})/,
];

export const getYouTubeVideoId = (input: string) => {
	const value = input.trim();

	for (const pattern of youTubeIdPatterns) {
		const videoId = pattern.exec(value)?.[1];

		if (videoId) {
			return videoId;
		}
	}

	return /^[\w-]{11}$/.test(value) ? value : null;
};

export const getTweetId = (input: string) => {
	const value = input.trim();

	const tweetId = /(?:twitter\.com|x\.com)\/(?:\w+\/status\/|i\/web\/status\/)(\d+)/.exec(value)?.[1];

	if (tweetId) {
		return tweetId;
	}

	return /^\d+$/.test(value) ? value : null;
};

// == Only http(s) URLs are accepted, so data: and javascript: sources can't be inserted
export const getImageUrl = (input: string) => {
	const value = input.trim();

	const protocol = URL.parse(value)?.protocol;

	return protocol === "http:" || protocol === "https:" ? value : null;
};

// == Embed nodes store each attribute as data-<name>, so saved HTML round-trips through parseHTML
export const createDataAttribute = <TValue extends number | string | null>(
	attributeName: string,
	options: { default: TValue; parse: (value: string) => TValue }
) => {
	const { default: defaultValue, parse } = options;

	// == Takes the node attribute's own key (e.g. tweetId), since renderHTML receives attributes by that key
	const dataAttributeName = `data-${attributeName.replaceAll(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`;

	return {
		default: defaultValue,
		parseHTML: (element: HTMLElement) => {
			const value = element.getAttribute(dataAttributeName);

			return value === null ? defaultValue : parse(value);
		},
		renderHTML: (attributes: Record<string, unknown>) => ({
			[dataAttributeName]: attributes[attributeName],
		}),
	};
};
