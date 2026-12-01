import { adminOrderUpdateSchema } from "@/application/admin/adminSchemas";
import { ensureAdminApi } from "@/infrastructure/admin/adminAuth";
import { apiError, validationError } from "@/infrastructure/api/responses";
import { prisma } from "@/infrastructure/database/prisma";
import { Prisma } from "@/generated/prisma/client";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

type RouteParams = { params: Promise<{ orderId: string }> };

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const { error } = await ensureAdminApi();
    if (error) return error;

    const { orderId } = await params;

    let payload: unknown;
    try {
      payload = await request.json();
    } catch {
      return apiError("validation_error", "Le corps JSON est invalide.", 422);
    }

    const parsed = adminOrderUpdateSchema.safeParse(payload);
    if (!parsed.success) return validationError(parsed.error.issues);

    const existing = await prisma.order.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        status: true,
        paymentMethod: true,
        paymentStatus: true
      }
    });
    if (!existing) {
      return apiError("order_not_found", "Commande introuvable.", 404);
    }
    if (existing.status === "DELIVERED" || existing.status === "CANCELLED") {
      return apiError(
        "order_locked",
        "Cette commande ne peut plus être modifiée.",
        409
      );
    }

    try {
      if ("paymentAction" in parsed.data) {
        if (
          existing.paymentMethod !== "MOBILE_MONEY" ||
          existing.status !== "CONFIRMED" ||
          existing.paymentStatus !== "REPORTED"
        ) {
          return apiError(
            "payment_not_reported",
            "Le client doit d’abord transmettre une référence de paiement.",
            409
          );
        }

        const paymentAction = parsed.data.paymentAction;
        const updatedCount = await prisma.order.updateMany({
          where: {
            id: orderId,
            status: "CONFIRMED",
            paymentStatus: "REPORTED"
          },
          data: paymentAction === "confirm"
            ? {
                paymentStatus: "PAID",
                paidAt: new Date(),
                status: "PROCESSING"
              }
            : { paymentStatus: "REJECTED" }
        });
        if (updatedCount.count !== 1) {
          return apiError("order_changed", "La commande a changé. Actualisez la page.", 409);
        }
      } else {
        const nextStatus = parsed.data.status;
        const paymentReady = ["PAID", "NOT_REQUIRED"].includes(existing.paymentStatus);
        const allowedTransition =
          (existing.status === "PENDING" &&
            (nextStatus === "CONFIRMED" || nextStatus === "CANCELLED")) ||
          (existing.status === "CONFIRMED" &&
            (nextStatus === "CANCELLED" ||
              (nextStatus === "PROCESSING" && paymentReady))) ||
          (existing.status === "PROCESSING" && nextStatus === "SHIPPED" && paymentReady) ||
          (existing.status === "SHIPPED" && nextStatus === "DELIVERED" && paymentReady);

        if (!allowedTransition) {
          return apiError(
            "invalid_order_transition",
            "Cette étape n’est pas disponible pour l’état actuel de la commande ou du paiement.",
            409
          );
        }

        if (nextStatus === "CANCELLED" && existing.paymentStatus === "PAID") {
          return apiError(
            "paid_order_cannot_be_cancelled",
            "Une commande déjà payée doit être traitée par la responsable avant annulation.",
            409
          );
        }

        if (
          nextStatus === "CANCELLED" &&
          existing.paymentStatus === "REPORTED"
        ) {
          return apiError(
            "payment_requires_review",
            "Vérifiez ou rejetez le paiement signalé avant d’annuler la commande.",
            409
          );
        }

        if (nextStatus === "CONFIRMED" && existing.paymentMethod === "MOBILE_MONEY") {
          const settings = await prisma.siteSetting.findUnique({
            where: { id: 1 },
            select: {
              mobileMoneyProvider: true,
              mobileMoneyNumber: true,
              mobileMoneyAccountName: true
            }
          });
          if (
            !settings?.mobileMoneyProvider.trim() ||
            !settings.mobileMoneyNumber.trim() ||
            !settings.mobileMoneyAccountName.trim()
          ) {
            return apiError(
              "payment_details_missing",
              "Configurez l’opérateur, le numéro et le bénéficiaire Mobile Money avant de valider des commandes.",
              409
            );
          }
        }

        const updatedCount = await prisma.order.updateMany({
          where: {
            id: orderId,
            status: existing.status,
            paymentStatus: existing.paymentStatus
          },
          data: { status: nextStatus }
        });
        if (updatedCount.count !== 1) {
          return apiError("order_changed", "La commande a changé. Actualisez la page.", 409);
        }
      }

      const updated = await prisma.order.findUnique({
        where: { id: orderId },
        select: {
          id: true,
          status: true,
          paymentStatus: true,
          paymentReference: true,
          paidAt: true,
          updatedAt: true
        }
      });

      return NextResponse.json({ data: updated });
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2025"
      ) {
        return apiError("order_not_found", "Commande introuvable.", 404);
      }
      throw err;
    }
  } catch (err) {
    console.error("PATCH /api/v1/admin/orders/[orderId] failed", err);
    return apiError("service_unavailable", "Impossible de modifier la commande.", 503);
  }
}
