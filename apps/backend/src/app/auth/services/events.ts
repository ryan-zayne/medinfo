import type { SelectUserType } from "@medinfo/db/schema/auth";
import { subscribeToAppEvent } from "@/lib/events";
import { sendResetPasswordCompleteEmail } from "./emails";

type AuthEventUser = Pick<SelectUserType, "email" | "firstName" | "fullName" | "id">;

export const getAuthEventPayload = (options: { requestId: string; user: AuthEventUser }) => {
	const { requestId, user } = options;

	return {
		requestId,
		userEmail: user.email,
		userId: user.id,
		userName: user.fullName,
	};
};

let hasRegisteredAuthEventSubscribers = false;

export const registerAuthEventSubscribers = () => {
	if (hasRegisteredAuthEventSubscribers) return;

	hasRegisteredAuthEventSubscribers = true;

	subscribeToAppEvent("auth.passwordChanged");

	subscribeToAppEvent("auth.passwordResetCompleted", async (payload) => {
		await sendResetPasswordCompleteEmail({
			email: payload.userEmail,
			firstName: payload.userName,
		});
	});

	subscribeToAppEvent("auth.userSignedIn");

	subscribeToAppEvent("auth.userSignedOut");
};
