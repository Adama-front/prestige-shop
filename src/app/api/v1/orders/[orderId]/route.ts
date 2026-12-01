import { apiError, validationError } from "@/infrastructure/api/responses";
import { submitPaymentReferenceSchema } from "@/application/orders/createOrderSchema";
import { getCurrentUser } from "@/infrastructure/auth/sessions";
import { prisma } from "@/infrastructure/database/prisma";
import { orderInclude, prismaOrderRepository, toOrderDto } from "@/infrastructure/orders/PrismaOrderRepository";
import { Prisma } from "@/generated/prisma/client";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ orderId: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("unauthenticated", "Connexion requise.", 401);

    const { orderId } = await context.params;
    if (!orderId || orderId.length > 64) {
      return apiError("order_not_found", "Commande non trouvée.", 404);
    }

    const order = await prismaOrderRepository.getForUser(user.id, orderId);
    if (!order) return apiError("order_not_found", "Commande non trouvée.", 404);
    const paymentDetails =
      order.status === "CONFIRMED" && order.paymentMethod === "MOBILE_MONEY"
        ? await prisma.siteSetting.findUnique({
            where: { id: 1 },
            select: {
              mobileMoneyProvider: true,
              mobileMoneyNumber: true,
              mobileMoneyAccountName: true,
              paymentInstructions: true
            }
          })
        : null;
    return NextResponse.json({ data: toOrderDto(order, paymentDetails) });
  } catch (error) {
    console.error("GET /api/v1/orders/:orderId failed", error);
    return apiError("service_unavailable", "La commande est indisponible.", 503);
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ orderId: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("unauthenticated", "Connexion requise.", 401);

    const { orderId } = await context.params;
    if (!orderId || orderId.length > 64) {
      return apiError("order_not_found", "Commande non trouvée.", 404);
    }

    let payload: unknown;
    try {
      payload = await request.json();
    } catch {
      return apiError("validation_error", "Le corps JSON est invalide.", 422);
    }
    const parsed = submitPaymentReferenceSchema.safeParse(payload);
    if (!parsed.success) return validationError(parsed.error.issues);

    const existing = await prisma.order.findFirst({
      where: { id: orderId, userId: user.id },
      select: {
        id: true,
        status: true,
        paymentMethod: true,
        paymentStatus: true,
        paymentReference: true
      }
    });
    if (!existing) return apiError("order_not_found", "Commande non trouvée.", 404);
    if (
      existing.status !== "CONFIRMED" ||
      existing.paymentMethod !== "MOBILE_MONEY"
    ) {
      return apiError(
        "payment_not_available",
        "Le paiement sera disponible après validation de la commande.",
        409
      );
    }

    if (
      existing.paymentStatus === "REPORTED" &&
      existing.paymentReference === parsed.data.paymentReference
    ) {
      const order = await prisma.order.findFirst({
        where: { id: orderId, userId: user.id },
        include: orderInclude
      });
      if (order) return NextResponse.json({ data: toOrderDto(order) });
    }

    if (!["UNPAID", "REJECTED"].includes(existing.paymentStatus)) {
      return apiError(
        "payment_already_reported",
        "Cette commande a déjà un paiement en cours de vérification.",
        409
      );
    }

    try {
      const update = await prisma.order.updateMany({
        where: {
          id: orderId,
          userId: user.id,
          status: "CONFIRMED",
          paymentStatus: existing.paymentStatus
        },
        data: {
          paymentStatus: "REPORTED",
          paymentReference: parsed.data.paymentReference,
          paymentSubmittedAt: new Date()
        }
      });
      if (update.count !== 1) {
        return apiError("order_changed", "La commande a changé. Actualisez la page.", 409);
      }
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        return apiError(
          "payment_reference_used",
          "Cette référence de transaction a déjà été utilisée.",
          409
        );
      }
      throw error;
    }

    const order = await prisma.order.findFirst({
      where: { id: orderId, userId: user.id },
      include: orderInclude
    });
    if (!order) return apiError("order_not_found", "Commande non trouvée.", 404);
    return NextResponse.json({ data: toOrderDto(order) });
  } catch (error) {
    console.error("PATCH /api/v1/orders/:orderId failed", error);
    return apiError("service_unavailable", "Impossible d’enregistrer le paiement.", 503);
  }
}
