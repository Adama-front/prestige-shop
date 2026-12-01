CREATE TYPE "PaymentStatus" AS ENUM (
    'UNPAID',
    'REPORTED',
    'PAID',
    'REJECTED',
    'NOT_REQUIRED'
);

ALTER TABLE "Order"
    ADD COLUMN "paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'UNPAID',
    ADD COLUMN "paymentReference" TEXT,
    ADD COLUMN "paymentSubmittedAt" TIMESTAMP(3),
    ADD COLUMN "paidAt" TIMESTAMP(3);

UPDATE "Order"
SET "paymentStatus" = 'NOT_REQUIRED'
WHERE "paymentMethod" = 'CASH_ON_DELIVERY';

CREATE UNIQUE INDEX "Order_paymentReference_key" ON "Order"("paymentReference");

ALTER TABLE "Order"
    ALTER COLUMN "paymentMethod" SET DEFAULT 'MOBILE_MONEY';

ALTER TABLE "SiteSetting"
    ADD COLUMN "mobileMoneyProvider" TEXT NOT NULL DEFAULT '',
    ADD COLUMN "mobileMoneyNumber" TEXT NOT NULL DEFAULT '',
    ADD COLUMN "mobileMoneyAccountName" TEXT NOT NULL DEFAULT '',
    ADD COLUMN "paymentInstructions" TEXT NOT NULL DEFAULT '';
