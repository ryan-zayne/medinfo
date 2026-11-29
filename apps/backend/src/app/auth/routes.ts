import { db } from "@medinfo/db";
import { emailVerificationCodes, passwordResetTokens, users } from "@medinfo/db/schema/auth";
import { AUTH_COOKIE_NAMES, AUTH_ERRORS } from "@medinfo/shared/constants";
import { backendApiSchemaRoutes, SignUpSchema } from "@medinfo/shared/validation/backendApiSchema";
import { pickKeys } from "@zayne-labs/toolkit-core";
import { differenceInHours, isPast } from "date-fns";
import { and, eq, isNull, sql } from "drizzle-orm";
import { Hono } from "hono";
import { rateLimiter } from "hono-rate-limiter";
import { z } from "zod";
import { authRateLimiterOptions, userRateLimiterOptions } from "@/config/rateLimiterOptions";
import { emitAppEvent } from "@/lib/events";
import { AppError, AppJsonResponse, getValidatedValue } from "@/lib/utils";
import { deleteCookie, getCookie, setCookie } from "@/lib/utils/cookie";
import { authMiddleware, validateWithZodMiddleware } from "@/middleware";
import { removeFromCache, setCache } from "@/services/cache";
import { uploadStreamToCloudinary } from "@/services/cloudinary";
import { getNecessaryUserDetails } from "./services/common";
import { sendPasswordResetEmail, sendVerificationEmail, TokenSchema } from "./services/emails";
import { getAuthEventPayload } from "./services/events";
import { hashToken, hashValue, verifyHashedValue } from "./services/hash";
import {
	createGoogleAuthURL,
	findOrCreateUserFromGoogle,
	getUserDetailsFromGoogleAuthClaims,
} from "./services/oauth";
import {
	decodeJwtToken,
	generateAccessToken,
	generateRefreshToken,
	getRefreshTokenResultWithHash,
	getUpdatedTokenResultArray,
} from "./services/token";

const authRoutes = new Hono()
	.basePath("/auth")

	.post("/signup", rateLimiter(authRateLimiterOptions.signup), async (ctx) => {
		const formDataBody = await ctx.req.parseBody();

		const {
			country,
			dob,
			email,
			firstName,
			gender,
			lastName,
			medicalLicense,
			password,
			role,
			specialty,
		} = getValidatedValue(formDataBody as z.infer<typeof SignUpSchema>, SignUpSchema);

		const uploadResult = await uploadStreamToCloudinary(medicalLicense, {
			folder: "medicalCerts",
			resource_type: "auto",
		});

		const medicalLicenseUrl = uploadResult ? uploadResult.secure_url : null;

		const [existingUser] = await db
			.select({ id: users.id })
			.from(users)
			.where(eq(users.email, email))
			.limit(1);

		if (existingUser) {
			throw new AppError({
				appCode: AUTH_ERRORS.USER_ALREADY_EXISTS.appCode,
				code: 400,
				message: AUTH_ERRORS.USER_ALREADY_EXISTS.message,
			});
		}

		const passwordHash = await hashValue(password);

		const avatar = `https://avatar.iran.liara.run/public/${gender === "male" ? "boy" : "girl"}`;

		const result = await db.transaction(async (tx) => {
			const [insertedUser] = await tx
				.insert(users)
				.values({
					avatar,
					country,
					dob,
					email,
					firstName,
					fullName: `${firstName} ${lastName}`,
					gender,
					lastName,
					medicalLicense: medicalLicenseUrl,
					passwordHash,
					role,
					specialty,
				})
				.returning();

			if (!insertedUser) {
				throw new AppError({
					code: 500,
					message: "Failed to create user",
				});
			}

			const newZayneRefreshTokenResult = generateRefreshToken(insertedUser);
			const newZayneRefreshTokenResultWithHash =
				getRefreshTokenResultWithHash(newZayneRefreshTokenResult);

			const [updatedUser] = await tx
				.update(users)
				.set({ refreshTokenArray: [newZayneRefreshTokenResultWithHash] })
				.where(eq(users.id, insertedUser.id))
				.returning();

			if (!updatedUser) {
				throw new AppError({
					code: 500,
					message: "Failed to update user tokens",
				});
			}

			await sendVerificationEmail(updatedUser, tx as unknown as typeof db);

			return { newUser: updatedUser, newZayneRefreshTokenResult };
		});

		await setCache(`user:${result.newUser.id}`, result.newUser);

		return AppJsonResponse(ctx, {
			data: {
				user: getNecessaryUserDetails(result.newUser),
			},
			message: "Account created successfully",
			schema: backendApiSchemaRoutes["@post/auth/signup"].data,
		});
	})

	.post(
		"/signin",
		rateLimiter(authRateLimiterOptions["signin-ip"]),
		validateWithZodMiddleware("json", backendApiSchemaRoutes["@post/auth/signin"].body),
		rateLimiter(authRateLimiterOptions.signin),
		async (ctx) => {
			const { email, password } = ctx.req.valid("json");

			const [currentUser] = await db.select().from(users).where(eq(users.email, email)).limit(1);

			if (!currentUser) {
				throw new AppError({
					cause: "No user with this email found",
					code: 401,
					message: "Email or password is incorrect",
				});
			}

			if (!currentUser.passwordHash) {
				let message = "No password provided for this account. Try resetting the password";

				currentUser.googleId
					&& (message =
						"This account uses Google sign-in. Please sign in with Google or reset your password");

				throw new AppError({
					code: 401,
					message,
				});
			}

			const isValidPassword = await verifyHashedValue(currentUser.passwordHash, password);

			if (!isValidPassword) {
				// == For every time the password is gotten wrong, increment the login retry count by 1
				await db
					.update(users)
					.set({ loginRetryCount: sql`${users.loginRetryCount} + 1` })
					.where(eq(users.id, currentUser.id));

				throw new AppError({
					cause: "Invalid password",
					code: 401,
					message: "Email or password is incorrect",
				});
			}

			if (currentUser.suspendedAt) {
				throw new AppError({
					appCode: AUTH_ERRORS.ACCOUNT_SUSPENDED.appCode,
					code: 401,
					message: AUTH_ERRORS.ACCOUNT_SUSPENDED.message,
				});
			}

			if (!currentUser.emailVerifiedAt) {
				await sendVerificationEmail(currentUser, db);

				throw new AppError({
					appCode: AUTH_ERRORS.EMAIL_UNVERIFIED.appCode,
					code: 401,
					message: AUTH_ERRORS.EMAIL_UNVERIFIED.message,
				});
			}

			const hoursSinceLastLogin = differenceInHours(new Date(), currentUser.lastLoginAt);

			// == Check if user has exceeded login retries (3 times in 12 hours)
			const loginRetryWindowActive = hoursSinceLastLogin < 12;

			if (currentUser.loginRetryCount >= 3 && loginRetryWindowActive) {
				// TODO: send reset password email to user

				throw new AppError({
					code: 401,
					message: "Login retries exceeded",
				});
			}

			const newZayneRefreshTokenResult = generateRefreshToken(currentUser);
			const newZayneRefreshTokenResultWithHash =
				getRefreshTokenResultWithHash(newZayneRefreshTokenResult);

			const updatedTokenArray = getUpdatedTokenResultArray({
				currentUser,
				zayneRefreshToken: getCookie(ctx, AUTH_COOKIE_NAMES.REFRESH_TOKEN),
			});

			const [updatedUser] = await db
				.update(users)
				.set({
					lastLoginAt: new Date(),
					loginRetryCount: 0,
					refreshTokenArray: [...updatedTokenArray, newZayneRefreshTokenResultWithHash],
				})
				.where(eq(users.id, currentUser.id))
				.returning();

			if (!updatedUser) {
				throw new AppError({
					code: 500,
					message: "User update failed",
				});
			}

			await setCache(`user:${updatedUser.id}`, updatedUser);

			emitAppEvent(
				"auth.userSignedIn",
				getAuthEventPayload({ requestId: ctx.get("requestId"), user: updatedUser })
			);

			const newZayneAccessTokenResult = generateAccessToken(currentUser);

			setCookie(ctx, {
				expires: newZayneAccessTokenResult.expiresAt,
				name: AUTH_COOKIE_NAMES.ACCESS_TOKEN,
				value: newZayneAccessTokenResult.token,
			});

			setCookie(ctx, {
				expires: newZayneRefreshTokenResult.expiresAt,
				name: AUTH_COOKIE_NAMES.REFRESH_TOKEN,
				value: newZayneRefreshTokenResult.token,
			});

			return AppJsonResponse(ctx, {
				data: {
					tokens: { access: newZayneAccessTokenResult, refresh: newZayneRefreshTokenResult },
					user: getNecessaryUserDetails(updatedUser),
				},
				message: "Signed in successfully",
				schema: backendApiSchemaRoutes["@post/auth/signin"].data,
			});
		}
	)

	.get(
		"/google",
		rateLimiter(authRateLimiterOptions.google),
		validateWithZodMiddleware("query", backendApiSchemaRoutes["@get/auth/google"].query),
		async (ctx) => {
			const { role } = ctx.req.valid("query");

			if (role !== "patient") {
				throw new AppError({
					code: 401,
					message: "Only patients are allowed to signup with google",
				});
			}

			const { authURL, codeVerifier, cookiesExpireAt, state } = await createGoogleAuthURL();

			setCookie(ctx, {
				expires: cookiesExpireAt,
				name: "google_code_verifier",
				value: codeVerifier,
			});

			setCookie(ctx, {
				expires: cookiesExpireAt,
				name: "google_oauth_state",
				value: state,
			});

			return AppJsonResponse(ctx, {
				data: { authURL },
				message: "Google Oauth initialized successfully",
				schema: backendApiSchemaRoutes["@get/auth/google"].data,
			});
		}
	)

	.get(
		"/google/callback",
		rateLimiter(authRateLimiterOptions["google-callback"]),
		validateWithZodMiddleware("query", backendApiSchemaRoutes["@get/auth/google/callback"].query),
		async (ctx) => {
			const { code, state } = ctx.req.valid("query");

			const codeVerifier = getCookie(ctx, "google_code_verifier");

			const stateCookie = getCookie(ctx, "google_oauth_state");

			if (!code || !state || !codeVerifier || !stateCookie) {
				throw new AppError({
					code: 400,
					message: "Invalid Request. Please restart the process",
				});
			}

			if (state !== stateCookie) {
				throw new AppError({
					code: 400,
					message: "Invalid State",
				});
			}

			const userDetails = await getUserDetailsFromGoogleAuthClaims(code, codeVerifier);

			deleteCookie(ctx, "google_oauth_state");

			deleteCookie(ctx, "google_code_verifier");

			const result = await db.transaction(async (tx) => {
				const { redirectURL, user, variant } = await findOrCreateUserFromGoogle(
					userDetails,
					tx as unknown as typeof db
				);

				const newZayneRefreshTokenResult = generateRefreshToken(user);
				const newZayneRefreshTokenResultWithHash =
					getRefreshTokenResultWithHash(newZayneRefreshTokenResult);

				const updatedTokenArray = getUpdatedTokenResultArray({
					currentUser: user,
					zayneRefreshToken: getCookie(ctx, AUTH_COOKIE_NAMES.REFRESH_TOKEN),
				});

				const [updatedUser] = await tx
					.update(users)
					.set({
						refreshTokenArray: [
							...(variant === "new-user" ? [] : updatedTokenArray),
							newZayneRefreshTokenResultWithHash,
						],
					})
					.where(eq(users.id, user.id))
					.returning();

				if (!updatedUser) {
					throw new AppError({ code: 500, message: "Failed to update user tokens" });
				}

				return {
					newZayneRefreshTokenResult,
					redirectURL,
					updatedUser,
				};
			});

			const newZayneAccessTokenResult = generateAccessToken(result.updatedUser);

			setCookie(ctx, {
				expires: newZayneAccessTokenResult.expiresAt,
				name: AUTH_COOKIE_NAMES.ACCESS_TOKEN,
				value: newZayneAccessTokenResult.token,
			});

			setCookie(ctx, {
				expires: result.newZayneRefreshTokenResult.expiresAt,
				name: AUTH_COOKIE_NAMES.REFRESH_TOKEN,
				value: result.newZayneRefreshTokenResult.token,
			});

			await setCache(`user:${result.updatedUser.id}`, result.updatedUser);

			emitAppEvent(
				"auth.userSignedIn",
				getAuthEventPayload({ requestId: ctx.get("requestId"), user: result.updatedUser })
			);

			return ctx.redirect(result.redirectURL);
		}
	)

	.post(
		"/verify-email",
		rateLimiter(authRateLimiterOptions["verify-email"]),
		validateWithZodMiddleware("json", backendApiSchemaRoutes["@post/auth/verify-email"].body),
		async (ctx) => {
			const { code, email } = ctx.req.valid("json");

			const [result] = await db
				.select({
					codeHash: emailVerificationCodes.codeHash,
					expiresAt: emailVerificationCodes.expiresAt,
					userId: emailVerificationCodes.userId,
				})
				.from(emailVerificationCodes)
				.innerJoin(users, eq(emailVerificationCodes.userId, users.id))
				.where(eq(users.email, email))
				.limit(1);

			if (!result) {
				throw new AppError({
					cause: "No user or verification code found",
					code: 400,
					message: "Invalid or expired verification code",
				});
			}

			if (isPast(result.expiresAt)) {
				await db
					.delete(emailVerificationCodes)
					.where(eq(emailVerificationCodes.userId, result.userId));

				throw new AppError({
					cause: "Verification code has expired",
					code: 400,
					message: "Invalid or expired verification code",
				});
			}

			const isCodeValid = await verifyHashedValue(result.codeHash, code);

			if (!isCodeValid) {
				throw new AppError({
					cause: "Invalid verification code",
					code: 400,
					message: "Invalid or expired verification code",
				});
			}

			const [updatedUser] = await db
				.update(users)
				.set({ emailVerifiedAt: new Date() })
				.where(eq(users.id, result.userId))
				.returning({ email: users.email, role: users.role });

			if (!updatedUser) {
				throw new AppError({
					code: 500,
					message: "User update failed",
				});
			}

			await db.delete(emailVerificationCodes).where(eq(emailVerificationCodes.userId, result.userId));

			return AppJsonResponse(ctx, {
				data: {
					user: updatedUser,
				},
				message: "Account successfully verified!",
				schema: backendApiSchemaRoutes["@post/auth/verify-email"].data,
			});
		}
	)

	.post(
		"/resend-verification-email",
		rateLimiter(authRateLimiterOptions["resend-verification-email"]),
		validateWithZodMiddleware(
			"json",
			backendApiSchemaRoutes["@post/auth/resend-verification-email"].body
		),
		async (ctx) => {
			const { email } = ctx.req.valid("json");

			const [existingUser] = await db
				.select(pickKeys(users, ["id", "emailVerifiedAt", "email", "firstName"]))
				.from(users)
				.where(eq(users.email, email))
				.limit(1);

			// NOTE - Always respond generically to avoid user enumeration
			// TODO - Send logs when this happens, either via events or direct logging
			if (existingUser && !existingUser.emailVerifiedAt) {
				await sendVerificationEmail(existingUser, db);
			}

			return AppJsonResponse(ctx, {
				data: null,
				message: "Verification email sent successfully",
				schema: backendApiSchemaRoutes["@post/auth/resend-verification-email"].data,
			});
		}
	)

	.post(
		"/forgot-password",
		rateLimiter(authRateLimiterOptions["forgot-password"]),
		validateWithZodMiddleware("json", backendApiSchemaRoutes["@post/auth/forgot-password"].body),
		async (ctx) => {
			const { email } = ctx.req.valid("json");

			const [result] = await db
				.select({
					token: {
						retriedAt: passwordResetTokens.retriedAt,
						retryCount: passwordResetTokens.retryCount,
					},
					user: {
						email: users.email,
						firstName: users.firstName,
						id: users.id,
					},
				})
				.from(users)
				.leftJoin(passwordResetTokens, eq(users.id, passwordResetTokens.userId))
				.where(eq(users.email, email))
				.limit(1);

			// NOTE - Always respond generically to avoid user enumeration
			if (result) {
				const hoursSincePasswordRetryWindowStart =
					result.token?.retriedAt ? differenceInHours(new Date(), result.token.retriedAt) : null;

				const passwordResetWindowActive =
					hoursSincePasswordRetryWindowStart !== null && hoursSincePasswordRetryWindowStart < 24;

				if (result.token && result.token.retryCount >= 3 && passwordResetWindowActive) {
					await db
						.update(users)
						.set({
							suspendedAt: new Date(),
						})
						.where(eq(users.id, result.user.id));

					throw new AppError({
						code: 401,
						message: "Password reset retries exceeded! Account suspended temporarily",
					});
				}

				await sendPasswordResetEmail(result.user, db, passwordResetWindowActive);
			}

			return AppJsonResponse(ctx, {
				data: null,
				message: `Password reset link sent to ${email} if it's registered`,
				schema: backendApiSchemaRoutes["@post/auth/forgot-password"].data,
			});
		}
	)

	.post(
		"/reset-password",
		rateLimiter(authRateLimiterOptions["reset-password"]),
		validateWithZodMiddleware("json", backendApiSchemaRoutes["@post/auth/reset-password"].body),
		async (ctx) => {
			const { newPassword, token } = ctx.req.valid("json");

			const decodedPayload = decodeJwtToken(token, {
				onValidationError: (error) => {
					throw new AppError({
						cause: `Invalid reset token payload: ${error.message}`,
						code: 400,
						message: "Invalid or expired reset token",
					});
				},
				schema: TokenSchema,
			});

			const hashedIncomingToken = hashToken(decodedPayload.token);

			const [result] = await db
				.select({
					token: {
						expiresAt: passwordResetTokens.expiresAt,
						id: passwordResetTokens.id,
					},
					user: {
						email: users.email,
						firstName: users.firstName,
						id: users.id,
					},
				})
				.from(passwordResetTokens)
				.innerJoin(users, eq(passwordResetTokens.userId, users.id))
				.where(and(eq(passwordResetTokens.tokenHash, hashedIncomingToken), isNull(users.suspendedAt)))
				.limit(1);

			if (!result?.token) {
				throw new AppError({
					cause: "No user or reset token found",
					code: 400,
					message: "Invalid or expired reset token",
				});
			}

			if (isPast(result.token.expiresAt)) {
				await db.delete(passwordResetTokens).where(eq(passwordResetTokens.id, result.token.id));

				throw new AppError({
					cause: "Reset token has expired",
					code: 400,
					message: "Invalid or expired reset token",
				});
			}

			const newPasswordHash = await hashValue(newPassword);

			const [updatedUser] = await db.transaction(async (tx) => {
				const [userUpdate] = await tx
					.update(users)
					.set({
						passwordChangedAt: new Date(),
						passwordHash: newPasswordHash,
						// Sign out from all devices
						refreshTokenArray: [],
						suspendedAt: null,
					})
					.where(eq(users.id, result.user.id))
					.returning({
						email: users.email,
						firstName: users.firstName,
						fullName: users.fullName,
						id: users.id,
					});

				await tx.delete(passwordResetTokens).where(eq(passwordResetTokens.id, result.token.id));

				return [userUpdate];
			});

			if (!updatedUser) {
				throw new AppError({
					code: 400,
					message: "Password reset failed",
				});
			}

			await removeFromCache(`user:${updatedUser.id}`);

			emitAppEvent(
				"auth.passwordResetCompleted",
				getAuthEventPayload({ requestId: ctx.get("requestId"), user: updatedUser })
			);

			return AppJsonResponse(ctx, {
				data: null,
				message: "Password reset successfully. Please sign in with your new password.",
				schema: backendApiSchemaRoutes["@post/auth/reset-password"].data,
			});
		}
	)

	.use(authMiddleware)
	.use(rateLimiter(userRateLimiterOptions))

	.post("/signout", async (ctx) => {
		const currentUser = ctx.get("currentUser");

		const updatedTokenArray = getUpdatedTokenResultArray({
			currentUser,
			zayneRefreshToken: getCookie(ctx, AUTH_COOKIE_NAMES.REFRESH_TOKEN),
		});

		await Promise.all([
			db
				.update(users)
				.set({ refreshTokenArray: updatedTokenArray })
				.where(eq(users.id, currentUser.id)),
			removeFromCache(`user:${currentUser.id}`),
		]);

		deleteCookie(ctx, AUTH_COOKIE_NAMES.ACCESS_TOKEN);

		deleteCookie(ctx, AUTH_COOKIE_NAMES.REFRESH_TOKEN);

		emitAppEvent(
			"auth.userSignedOut",
			getAuthEventPayload({ requestId: ctx.get("requestId"), user: currentUser })
		);

		return AppJsonResponse(ctx, {
			data: null,
			message: "Signed out successfully",
			schema: backendApiSchemaRoutes["@get/auth/signout"].data,
		});
	})

	.post("/signout/all", async (ctx) => {
		const currentUser = ctx.get("currentUser");

		await Promise.all([
			db.update(users).set({ refreshTokenArray: [] }).where(eq(users.id, currentUser.id)),
			removeFromCache(`user:${currentUser.id}`),
		]);

		deleteCookie(ctx, AUTH_COOKIE_NAMES.ACCESS_TOKEN);
		deleteCookie(ctx, AUTH_COOKIE_NAMES.REFRESH_TOKEN);

		emitAppEvent(
			"auth.userSignedOut",
			getAuthEventPayload({ requestId: ctx.get("requestId"), user: currentUser })
		);

		return AppJsonResponse(ctx, {
			data: null,
			message: "Signed out from all devices successfully",
			schema: backendApiSchemaRoutes["@get/auth/signout"].data,
		});
	})

	.get("/session", (ctx) => {
		const currentUser = ctx.get("currentUser");

		return AppJsonResponse(ctx, {
			data: { user: getNecessaryUserDetails(currentUser) },
			message: "Session fetched successfully",
			schema: backendApiSchemaRoutes["@get/auth/session"].data,
		});
	})

	.patch(
		"/change-password",
		rateLimiter(authRateLimiterOptions["change-password"]),
		validateWithZodMiddleware("json", backendApiSchemaRoutes["@patch/auth/change-password"].body),
		async (ctx) => {
			const { currentPassword, newPassword } = ctx.req.valid("json");

			const currentUser = ctx.get("currentUser");

			if (!currentUser.passwordHash) {
				throw new AppError({
					code: 400,
					message: "This account uses Google sign-in and has no password to change.",
				});
			}

			const isValidPassword = await verifyHashedValue(currentUser.passwordHash, currentPassword);

			if (!isValidPassword) {
				throw new AppError({
					code: 401,
					message: "Current password is incorrect",
				});
			}

			const newPasswordHash = await hashValue(newPassword);

			// Sign out from other devices aside from current one
			const updatedTokenArray = getUpdatedTokenResultArray({
				currentUser,
				variant: "keep-current",
				zayneRefreshToken: getCookie(ctx, AUTH_COOKIE_NAMES.REFRESH_TOKEN),
			});

			const [updatedUser] = await db
				.update(users)
				.set({
					passwordChangedAt: new Date(),
					passwordHash: newPasswordHash,
					refreshTokenArray: updatedTokenArray,
				})
				.where(eq(users.id, currentUser.id))
				.returning();

			if (!updatedUser) {
				throw new AppError({
					code: 500,
					message: "Password change failed",
				});
			}

			await setCache(`user:${updatedUser.id}`, updatedUser);

			emitAppEvent(
				"auth.passwordChanged",
				getAuthEventPayload({ requestId: ctx.get("requestId"), user: updatedUser })
			);

			return AppJsonResponse(ctx, {
				data: null,
				message: "Password changed successfully",
				schema: backendApiSchemaRoutes["@patch/auth/change-password"].data,
			});
		}
	)

	.patch(
		"/update-profile",
		rateLimiter(authRateLimiterOptions["update-profile"]),
		validateWithZodMiddleware("json", backendApiSchemaRoutes["@patch/auth/update-profile"].body),
		async (ctx) => {
			const { bio, city, country, firstName, gender, lastName } = ctx.req.valid("json");

			const currentUser = ctx.get("currentUser");

			const [updatedUser] = await db
				.update(users)
				.set({
					...(bio && { bio }),
					...(city && { city }),
					...(country && { country }),
					...(gender && { gender }),
					...(firstName && { firstName }),
					...(lastName && { lastName }),
					...((Boolean(firstName) || Boolean(lastName)) && {
						fullName: `${firstName ?? currentUser.firstName} ${lastName ?? currentUser.lastName}`,
					}),
				})
				.where(eq(users.id, currentUser.id))
				.returning();

			if (!updatedUser) {
				throw new AppError({
					code: 500,
					message: "Failed to update profile",
				});
			}

			await setCache(`user:${updatedUser.id}`, updatedUser);

			return AppJsonResponse(ctx, {
				data: { user: getNecessaryUserDetails(updatedUser) },
				message: "Profile updated successfully",
				schema: backendApiSchemaRoutes["@patch/auth/update-profile"].data,
			});
		}
	);

export { authRoutes };
