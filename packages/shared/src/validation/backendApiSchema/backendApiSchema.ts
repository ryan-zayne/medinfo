import { GENDERS, ROLES } from "@medinfo/db/constants";
import {
	APPOINTMENT_LANGUAGES,
	APPOINTMENT_STATUSES,
	HEALTH_INSURANCE_OPTIONS,
	type InsertAppointmentType,
	type SelectAppointmentType,
} from "@medinfo/db/schema/appointments";
import type { InsertUserType, SelectUserType } from "@medinfo/db/schema/auth";
import type { InsertDiseaseType } from "@medinfo/db/schema/diseases";
import type { InferAllMainRouteKeys, InferAllMainRoutes } from "@zayne-labs/callapi";
import { defineFallbackRouteSchema, defineSchema, defineSchemaRoutes } from "@zayne-labs/callapi/utils";
import type { Prettify } from "@zayne-labs/toolkit-type-helpers";
import { z } from "zod";
import {
	stringWithBooleanValidation,
	stringWithDateValidation,
	stringWithNumberValidation,
	withBaseErrorResponse,
	withBaseSuccessResponse,
	withMatchingPasswordFields,
} from "./utils";

const fallbackRouteSchema = () => {
	return defineFallbackRouteSchema({
		errorData: withBaseErrorResponse(),
	});
};

const PasswordSchema = z.string().min(8, "Password must be at least 8 characters long");

export const RequestEmailSchema = z
	.string()
	.trim()
	.toLowerCase()
	.pipe(z.email("Please enter a valid email"));

export const RoleSchema = z.enum(ROLES);
export const GenderSchema = z.enum(GENDERS);
export const AppointmentStatusSchema = z.enum(APPOINTMENT_STATUSES);
export const HealthInsuranceSchema = z.enum(HEALTH_INSURANCE_OPTIONS);
export const AppointmentLanguageSchema = z.enum(APPOINTMENT_LANGUAGES);

const TokenObjectSchema = z.object({
	expiresAt: stringWithDateValidation(),
	token: z.string(),
});

type SignUpPayloadType = Prettify<
	Pick<InsertUserType, "dob" | "email" | "firstName" | "gender" | "lastName" | "role"> & {
		country: string;
		medicalLicense?: File;
		password: string;
		specialty?: string;
	}
>;

const BaseSignUpSchema = z.toZod<SignUpPayloadType>()(
	z.object({
		country: z.string(),
		dob: z.string(),
		email: RequestEmailSchema,
		firstName: z.string().min(1, "First name is required"),
		gender: GenderSchema,
		lastName: z.string().min(1, "Last name is required"),
		medicalLicense: z.file().optional(),
		password: PasswordSchema,
		role: RoleSchema,
		specialty: z.string().optional(),
	})
);

export const SignUpSchema = BaseSignUpSchema.superRefine((data, ctx) => {
	if (data.role === "doctor" && !data.medicalLicense) {
		ctx.addIssue({
			code: "custom",
			message: "Medical certificate is required for doctors",
			path: ["medicalLicense"],
		});
	}

	if (data.role === "doctor" && !data.specialty) {
		ctx.addIssue({
			code: "custom",
			message: "Specialty is required for doctors",
			path: ["specialty"],
		});
	}
});

const authRoutes = () => {
	type UserDetailsType = Pick<
		SelectUserType,
		| "avatar"
		| "bio"
		| "city"
		| "country"
		| "email"
		| "firstName"
		| "fullName"
		| "gender"
		| "lastName"
		| "medicalLicense"
		| "role"
		| "specialty"
	>;

	const UserSchema = z.toZod<UserDetailsType>()(
		z.object({
			avatar: z.string(),
			bio: z.string().nullable(),
			city: z.string().nullable(),
			country: z.string().nullable(),
			email: z.email(),
			firstName: z.string(),
			fullName: z.string(),
			gender: GenderSchema,
			lastName: z.string(),
			medicalLicense: z.string().nullable(),
			role: RoleSchema,
			specialty: z.string().nullable(),
		})
	);

	const AuthTokensSchema = z.object({
		access: TokenObjectSchema,
		refresh: TokenObjectSchema,
	});

	const AuthSuccessResponseSchema = withBaseSuccessResponse(
		z.object({
			user: UserSchema,
		})
	);

	const NullSuccessResponseSchema = withBaseSuccessResponse(z.null());

	return defineSchemaRoutes({
		"@get/auth/google": {
			data: withBaseSuccessResponse(
				z.object({
					authURL: z.url(),
				})
			),
			query: UserSchema.pick({
				role: true,
			}).superRefine((data, ctx) => {
				if (data.role === "doctor") {
					ctx.addIssue({
						code: "custom",
						message:
							"Doctors cannot signup with google due to requirements like license and specialty",
					});
				}
			}),
		},

		"@get/auth/google/callback": {
			query: z.object({
				code: z.string(),
				state: z.string(),
			}),
		},

		"@get/auth/session": {
			data: AuthSuccessResponseSchema,
		},

		"@get/auth/signout": {
			data: NullSuccessResponseSchema,
		},

		"@patch/auth/change-password": {
			body: withMatchingPasswordFields({
				confirmPasswordKey: "confirmNewPassword",
				passwordKey: "newPassword",
				schema: z.object({
					confirmNewPassword: PasswordSchema,
					currentPassword: z.string().min(1, "Current password is required"),
					newPassword: PasswordSchema,
				}),
			}),
			data: NullSuccessResponseSchema,
		},

		"@patch/auth/update-profile": {
			body: BaseSignUpSchema.pick({
				country: true,
				email: true,
				firstName: true,
				gender: true,
				lastName: true,
			})
				.extend(
					UserSchema.pick({
						bio: true,
						city: true,
					}).shape
				)
				.partial(),
			data: AuthSuccessResponseSchema,
		},

		"@post/auth/forgot-password": {
			body: BaseSignUpSchema.pick({
				email: true,
			}),
			data: NullSuccessResponseSchema,
		},

		"@post/auth/resend-verification-email": {
			body: BaseSignUpSchema.pick({
				email: true,
			}),
			data: NullSuccessResponseSchema,
		},

		"@post/auth/reset-password": {
			body: withMatchingPasswordFields({
				confirmPasswordKey: "confirmNewPassword",
				passwordKey: "newPassword",
				schema: z.object({
					confirmNewPassword: PasswordSchema,
					newPassword: PasswordSchema,
					token: z.string().min(1, "Reset token is required"),
				}),
			}),
			data: NullSuccessResponseSchema,
		},

		"@post/auth/signin": {
			body: BaseSignUpSchema.pick({
				email: true,
				password: true,
			}),
			data: withBaseSuccessResponse(
				z.object({
					tokens: AuthTokensSchema,
					user: UserSchema,
				})
			),
		},

		"@post/auth/signup": {
			body: z.instanceof(FormData),
			data: AuthSuccessResponseSchema,
		},

		"@post/auth/verify-email": {
			body: BaseSignUpSchema.pick({
				email: true,
			}).extend({
				code: z.string().length(6, "Code must be 6 digits long"),
			}),
			data: withBaseSuccessResponse(
				z.object({
					user: UserSchema.pick({
						email: true,
						role: true,
					}),
				})
			),
		},
	});
};

const HealthTipSchema = z.object({
	id: z.string(),
	imageAlt: z.string(),
	imageUrl: z.string(),
	lastUpdated: z.string(),
	mainContent: z.array(
		z.object({
			content: z.string(),
			title: z.string(),
		})
	),
	title: z.string(),
});

const healthTipRoutes = defineSchemaRoutes({
	"@get/health-tips/all": {
		data: withBaseSuccessResponse(HealthTipSchema.array()),
		query: z
			.object({
				limit: stringWithNumberValidation(),
			})
			.partial()
			.optional(),
	},

	"@get/health-tips/one/:id": {
		data: withBaseSuccessResponse(HealthTipSchema),
		params: z.object({
			id: z.string(),
		}),
	},
});

const diseaseRoutes = () => {
	type DiseaseDataType = Pick<
		InsertDiseaseType,
		"description" | "image" | "name" | "precautions" | "symptoms"
	>;

	const DiseaseDataSchema = z.toZod<DiseaseDataType>()(
		z.object({
			description: z.string(),
			image: z.string(),
			name: z.string(),
			precautions: z.array(z.string()),
			symptoms: z.array(z.string()),
		})
	);

	return defineSchemaRoutes({
		"@delete/diseases/delete": {
			body: DiseaseDataSchema.pick({
				name: true,
			}),
			data: withBaseSuccessResponse(z.null()),
		},

		"@get/diseases/all": {
			data: withBaseSuccessResponse(
				z.object({
					diseases: DiseaseDataSchema.omit({ precautions: true, symptoms: true }).array(),
					pagination: z.object({
						limit: z.int().positive(),
						page: z.int().positive(),
						total: z.int().positive(),
					}),
				})
			),
			query: z
				.object({
					limit: stringWithNumberValidation(),
					page: stringWithNumberValidation(),
					random: stringWithBooleanValidation(),
				})
				.partial()
				.optional(),
		},

		"@get/diseases/one/:name": {
			data: withBaseSuccessResponse(DiseaseDataSchema),
			params: z.object({
				name: z.string(),
			}),
		},

		"@patch/diseases/update": {
			body: DiseaseDataSchema.partial().extend({
				name: DiseaseDataSchema.shape.name,
			}),
			data: withBaseSuccessResponse(DiseaseDataSchema),
		},

		"@post/diseases/add": {
			body: DiseaseDataSchema,
			data: withBaseSuccessResponse(DiseaseDataSchema),
		},
	});
};

type DoctorUserType = Prettify<
	Pick<
		SelectUserType,
		"avatar" | "country" | "email" | "firstName" | "fullName" | "gender" | "id" | "lastName"
	> & {
		role: Extract<SelectUserType["role"], "doctor">;
		specialty: NonNullable<SelectUserType["specialty"]>;
	}
>;

export const DoctorUserSchema = z.toZod<DoctorUserType>()(
	z.object({
		avatar: z.string(),
		country: z.string().nullable(),
		email: z.email(),
		firstName: z.string(),
		fullName: z.string(),
		gender: GenderSchema,
		id: z.uuid(),
		lastName: z.string(),
		role: RoleSchema.extract(["doctor"]),
		specialty: z.string(),
	})
);

const appointmentsRoutes = () => {
	type AppointmentDetailsType = Pick<
		SelectAppointmentType,
		"cancelledAt" | "dateOfAppointment" | "id" | "meetingId" | "meetingURL" | "reason" | "status"
	>;

	const AppointmentDetailsSchema = z.toZod<AppointmentDetailsType>()(
		z.object({
			cancelledAt: stringWithDateValidation().nullable(),
			dateOfAppointment: z.string(),
			id: z.uuid(),
			meetingId: z.string(),
			meetingURL: z.string(),
			reason: z.string(),
			status: AppointmentStatusSchema,
		})
	);

	type BookAppointmentPayloadType = Pick<
		InsertAppointmentType,
		| "allergies"
		| "dateOfAppointment"
		| "doctorId"
		| "existingMedicalConditions"
		| "healthInsurance"
		| "language"
		| "reason"
	>;

	const BookAppointmentSchema = z.toZod<BookAppointmentPayloadType>()(
		z.object({
			allergies: z.string().optional(),
			dateOfAppointment: z.string(),
			doctorId: z.string(),
			existingMedicalConditions: z.string().optional(),
			healthInsurance: HealthInsuranceSchema,
			language: AppointmentLanguageSchema.optional(),
			reason: z.string().min(1, "Must provide a reason for the appointment"),
		})
	);

	const PaginationSchema = z.object({
		limit: z.int().positive(),
		total: z.int().nonnegative(),
	});

	return defineSchemaRoutes({
		"@delete/appointments/cancel": {
			body: z.object({ appointmentId: z.string() }),
			data: withBaseSuccessResponse(z.null()),
		},

		"@get/appointments/doctor/all": {
			data: withBaseSuccessResponse(
				z.object({
					appointments: z.array(
						AppointmentDetailsSchema.extend({
							patient: z.object({
								avatar: z.string(),
								firstName: z.string(),
								fullName: z.string(),
								lastName: z.string(),
							}),
							role: RoleSchema.extract(["doctor"]),
						})
					),
					pagination: PaginationSchema,
				})
			),

			query: z.object({ limit: stringWithNumberValidation() }).partial().optional(),
		},

		"@get/appointments/patient/all": {
			data: withBaseSuccessResponse(
				z.object({
					appointments: z.array(
						AppointmentDetailsSchema.extend({
							doctor: z.object({
								avatar: z.string(),
								firstName: z.string(),
								fullName: z.string(),
								lastName: z.string(),
							}),
							role: RoleSchema.extract(["patient"]),
						})
					),
					pagination: PaginationSchema,
				})
			),

			query: z.object({ limit: stringWithNumberValidation() }).partial().optional(),
		},

		"@patch/appointments/status": {
			body: z.object({
				appointmentId: z.string(),
				status: AppointmentDetailsSchema.shape.status.extract(["completed", "confirmed", "cancelled"]),
			}),
			data: withBaseSuccessResponse(z.null()),
		},

		"@post/appointments/book": {
			body: BookAppointmentSchema.extend({
				agreeToPrivacyPolicy: stringWithBooleanValidation(),
				allowEmailOrSMS: stringWithBooleanValidation(),
				allowInfoDisclosure: stringWithBooleanValidation(),
				allowTeleMedicine: stringWithBooleanValidation(),
			}),

			data: withBaseSuccessResponse(
				AppointmentDetailsSchema.extend({
					doctorName: z.string(),
					patientName: z.string(),
				})
			),
		},

		"@post/appointments/match-doctor": {
			body: BookAppointmentSchema.pick({ reason: true }),
			data: withBaseSuccessResponse(
				z.object({
					doctors: DoctorUserSchema.array(),
				})
			),
		},
	});
};

export const backendApiSchema = defineSchema(
	{
		...fallbackRouteSchema(),
		...diseaseRoutes(),
		...healthTipRoutes,
		...authRoutes(),
		...appointmentsRoutes(),
	},
	{ strict: true }
);

export const backendApiSchemaRoutes = backendApiSchema.routes;

export type BackendApiRoutes = InferAllMainRoutes<typeof backendApiSchema.routes>;

export type BackendApiRouteKeys = InferAllMainRouteKeys<
	typeof backendApiSchema.routes,
	typeof backendApiSchema.config
>;

export type DiseaseSchemaType = InsertDiseaseType;

export type HealthTipSchemaType = z.infer<typeof HealthTipSchema>;

export type DoctorUserSchemaType = z.infer<typeof DoctorUserSchema>;
