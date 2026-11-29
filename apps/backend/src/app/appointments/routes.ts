import { db } from "@medinfo/db";
import { appointments } from "@medinfo/db/schema/appointments";
import { users } from "@medinfo/db/schema/auth";
import {
	backendApiSchemaRoutes,
	type DoctorUserSchemaType,
} from "@medinfo/shared/validation/backendApiSchema";
import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { rateLimiter } from "hono-rate-limiter";
import { userRateLimiterOptions } from "@/config/rateLimiterOptions";
import { AppError, AppJsonResponse } from "@/lib/utils";
import { authMiddleware, authorizeRoleMiddleware, validateWithZodMiddleware } from "@/middleware";
import { getTopDoctors } from "./services/matchDoctorAlgo";
import { createMeeting, deleteMeeting } from "./services/zoomApi/api";

const appointmentsRoutes = new Hono()
	.basePath("/appointments")
	.use(authMiddleware)
	.use(rateLimiter(userRateLimiterOptions))
	.post(
		"/match-doctor",
		authorizeRoleMiddleware(["patient"]),
		validateWithZodMiddleware("json", backendApiSchemaRoutes["@post/appointments/match-doctor"].body),
		async (ctx) => {
			const { reason } = ctx.req.valid("json");

			const allDoctors = await db
				.select({
					avatar: users.avatar,
					country: users.country,
					email: users.email,
					firstName: users.firstName,
					fullName: users.fullName,
					gender: users.gender,
					id: users.id,
					lastName: users.lastName,
					role: users.role,
					specialty: users.specialty,
				})
				.from(users)
				.where(eq(users.role, "doctor"));

			const topDoctors = await getTopDoctors({ doctors: allDoctors as DoctorUserSchemaType[], reason });

			return AppJsonResponse(ctx, {
				data: { doctors: topDoctors },
				message: "Top doctors retrieved successfully",
				schema: backendApiSchemaRoutes["@post/appointments/match-doctor"].data,
			});
		}
	)
	.post(
		"/book",
		authorizeRoleMiddleware(["patient"], { errorMessage: "Only patients can book appointments" }),
		validateWithZodMiddleware("json", backendApiSchemaRoutes["@post/appointments/book"].body),
		async (ctx) => {
			const {
				allergies,
				dateOfAppointment,
				doctorId,
				existingMedicalConditions,
				healthInsurance,
				language,
				reason,
			} = ctx.req.valid("json");

			const currentUser = ctx.get("currentUser");

			const [doctor] = await db.select().from(users).where(eq(users.id, doctorId)).limit(1);

			if (!doctor) {
				throw new AppError({
					code: 404,
					message: "Selected doctor not found",
				});
			}

			const zoomMeetingDetails = await createMeeting({
				dateOfAppointment,
				doctorEmail: doctor.email,
				patientEmail: currentUser.email,
				reason,
			});

			const [newAppointment] = await db
				.insert(appointments)
				.values({
					allergies,
					dateOfAppointment,
					doctorId,
					existingMedicalConditions,
					healthInsurance,
					language,
					meetingId: zoomMeetingDetails.id as unknown as string,
					meetingURL: zoomMeetingDetails.join_url,
					patientId: currentUser.id,
					reason,
				})
				.returning();

			if (!newAppointment) {
				await deleteMeeting(zoomMeetingDetails.id);

				throw new AppError({
					code: 500,
					message: "Failed to book appointment",
				});
			}

			return AppJsonResponse(ctx, {
				data: {
					cancelledAt: newAppointment.cancelledAt,
					dateOfAppointment: newAppointment.dateOfAppointment,
					doctorName: doctor.fullName,
					id: newAppointment.id,
					meetingId: newAppointment.meetingId,
					meetingURL: newAppointment.meetingURL,
					patientName: currentUser.fullName,
					reason: newAppointment.reason,
					status: newAppointment.status,
				},
				message: "Appointment booked successfully",
				schema: backendApiSchemaRoutes["@post/appointments/book"].data,
			});
		}
	)

	.get(
		"/doctor/all",
		authorizeRoleMiddleware(["doctor"], { errorMessage: "Only doctors can access this route" }),
		validateWithZodMiddleware("query", backendApiSchemaRoutes["@get/appointments/doctor/all"].query),
		async (ctx) => {
			const { limit = 10 } = ctx.req.valid("query") ?? {};

			const currentUser = ctx.get("currentUser");

			const appointmentsResult = await db
				.select({
					cancelledAt: appointments.cancelledAt,
					dateOfAppointment: appointments.dateOfAppointment,
					id: appointments.id,
					meetingId: appointments.meetingId,
					meetingURL: appointments.meetingURL,
					patient: {
						avatar: users.avatar,
						firstName: users.firstName,
						fullName: users.fullName,
						lastName: users.lastName,
					},
					reason: appointments.reason,
					status: appointments.status,
				})
				.from(appointments)
				.innerJoin(users, eq(appointments.patientId, users.id))
				.where(eq(appointments.doctorId, currentUser.id))
				.limit(limit);

			return AppJsonResponse(ctx, {
				data: {
					appointments: appointmentsResult.map((item) => ({
						...item,
						role: currentUser.role as "doctor",
					})),
					pagination: {
						limit,
						total: appointmentsResult.length,
					},
				},
				message: "Appointments retrieved successfully",
				schema: backendApiSchemaRoutes["@get/appointments/doctor/all"].data,
			});
		}
	)
	.get(
		"/patient/all",
		authorizeRoleMiddleware(["patient"], { errorMessage: "Only patients can access this route" }),
		validateWithZodMiddleware("query", backendApiSchemaRoutes["@get/appointments/patient/all"].query),
		async (ctx) => {
			const { limit = 10 } = ctx.req.valid("query") ?? {};

			const currentUser = ctx.get("currentUser");

			const appointmentsResult = await db
				.select({
					cancelledAt: appointments.cancelledAt,
					dateOfAppointment: appointments.dateOfAppointment,
					doctor: {
						avatar: users.avatar,
						firstName: users.firstName,
						fullName: users.fullName,
						lastName: users.lastName,
					},
					id: appointments.id,
					meetingId: appointments.meetingId,
					meetingURL: appointments.meetingURL,
					reason: appointments.reason,
					status: appointments.status,
				})
				.from(appointments)
				.innerJoin(users, eq(appointments.doctorId, users.id))
				.where(eq(appointments.patientId, currentUser.id))
				.limit(limit);

			return AppJsonResponse(ctx, {
				data: {
					appointments: appointmentsResult.map((item) => ({
						...item,
						role: currentUser.role as "patient",
					})),
					pagination: {
						limit,
						total: appointmentsResult.length,
					},
				},
				message: "Appointments retrieved successfully",
				schema: backendApiSchemaRoutes["@get/appointments/patient/all"].data,
			});
		}
	)
	.patch(
		"/status",
		authorizeRoleMiddleware(["doctor"], { errorMessage: "Only doctors can update appointment status" }),
		validateWithZodMiddleware("json", backendApiSchemaRoutes["@patch/appointments/status"].body),
		async (ctx) => {
			const { appointmentId, status } = ctx.req.valid("json");

			const currentUser = ctx.get("currentUser");

			const [appointment] = await db
				.select({ doctorId: appointments.doctorId, id: appointments.id })
				.from(appointments)
				.where(eq(appointments.id, appointmentId))
				.limit(1);

			if (!appointment) {
				throw new AppError({
					code: 404,
					message: "Appointment not found",
				});
			}

			if (appointment.doctorId !== currentUser.id) {
				throw new AppError({
					code: 403,
					message: "Forbidden",
				});
			}

			await db.update(appointments).set({ status }).where(eq(appointments.id, appointmentId));

			return AppJsonResponse(ctx, {
				data: null,
				message: "Appointment status updated successfully",
				schema: backendApiSchemaRoutes["@patch/appointments/status"].data,
			});
		}
	)
	.delete(
		"/cancel",
		authorizeRoleMiddleware(["doctor", "patient"]),
		validateWithZodMiddleware("json", backendApiSchemaRoutes["@delete/appointments/cancel"].body),
		async (ctx) => {
			const { appointmentId } = ctx.req.valid("json");

			const currentUser = ctx.get("currentUser");

			const [appointment] = await db
				.select({
					doctorId: appointments.doctorId,
					id: appointments.id,
					meetingId: appointments.meetingId,
					patientId: appointments.patientId,
				})
				.from(appointments)
				.where(eq(appointments.id, appointmentId))
				.limit(1);

			if (!appointment) {
				throw new AppError({
					code: 404,
					message: "Appointment not found",
				});
			}

			if (
				(currentUser.role === "patient" && appointment.patientId !== currentUser.id)
				|| (currentUser.role === "doctor" && appointment.doctorId !== currentUser.id)
			) {
				throw new AppError({
					code: 403,
					message: "Forbidden",
				});
			}

			await Promise.all([
				deleteMeeting(appointment.meetingId),
				db
					.update(appointments)
					.set({ cancelledAt: new Date(), status: "cancelled" })
					.where(eq(appointments.id, appointmentId)),
			]);

			return AppJsonResponse(ctx, {
				data: null,
				message: "Appointment cancelled successfully",
				schema: backendApiSchemaRoutes["@delete/appointments/cancel"].data,
			});
		}
	);

export { appointmentsRoutes };
