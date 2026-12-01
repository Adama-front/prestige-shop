"use client";

import { useAppDispatch, useAppSelector } from "@/application/store/hooks";
import { checkAuth } from "@/application/auth/authSlice";
import { ORDER_STATUS_META } from "@/presentation/features/admin/orderStatusMeta";
import { formatXof } from "@/shared/utils/formatXof";
import {
  ChevronDown,
  ChevronRight,
  LogOut,
  Package,
  ShoppingBag,
  User,
  Calendar,
  MapPin,
  Phone
} from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { Skeleton } from "@/presentation/components/ui/Skeleton";
import { ConfirmDialog } from "@/presentation/components/ui/ConfirmDialog";

/* ─── Types ─────────────────────────────────────────────────────────────── */
interface OrderItem {
  productId: string | null;
  title: string;
  imageUrl: string;
  unitPriceXof: number;
  quantity: number;
  lineTotalXof: number;
}

interface Order {
  id: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  paymentReference: string | null;
  paymentSubmittedAt: string | null;
  paidAt: string | null;
  paymentDetails: PaymentDetails | null;
  items: OrderItem[];
  deliveryAddress: {
    firstName: string;
    lastName: string;
    phone: string;
    secondaryPhone: string | null;
    city: string;
    district: string;
    address: string;
    additionalInfo: string | null;
  };
  subtotalXof: number;
  shippingCostXof: number;
  totalXof: number;
  createdAt: string;
}

interface PaymentDetails {
  mobileMoneyProvider: string;
  mobileMoneyNumber: string;
  mobileMoneyAccountName: string;
  paymentInstructions: string;
}

function MobileMoneyPaymentPanel({
  order,
  onOrderUpdated
}: {
  order: Order;
  onOrderUpdated: (order: Order) => void;
}) {
  const [paymentReference, setPaymentReference] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const isConfigured = Boolean(
    order.paymentDetails?.mobileMoneyProvider &&
      order.paymentDetails.mobileMoneyNumber &&
      order.paymentDetails.mobileMoneyAccountName
  );

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const response = await fetch(`/api/v1/orders/${encodeURIComponent(order.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentReference })
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.error?.message || "Impossible d’enregistrer la référence.");
      }
      onOrderUpdated(payload.data as Order);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Une erreur est survenue.");
    } finally {
      setSubmitting(false);
    }
  };

  if (order.paymentStatus === "reported") {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <p className="font-semibold">Paiement signalé, en attente de vérification.</p>
        <p className="mt-1">Référence transmise : <span className="font-mono font-semibold">{order.paymentReference}</span></p>
      </div>
    );
  }

  if (order.paymentStatus === "paid") {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
        Paiement confirmé. Votre commande passe en préparation avant expédition.
      </div>
    );
  }

  if (order.status !== "confirmed" || !["unpaid", "rejected"].includes(order.paymentStatus)) {
    return null;
  }

  return (
    <div className="rounded-xl border border-primary-bright bg-primary-subtle p-4 sm:p-5">
      <h3 className="font-bold text-ink">
      {order.paymentStatus === "rejected" ? "Référence non confirmée" : "Votre commande est validée"}
      </h3>
      <p className="mt-1 text-sm leading-6 text-secondary">
        {order.paymentStatus === "rejected"
          ? "La référence précédente n’a pas pu être confirmée. Vérifiez avec la responsable avant d’effectuer un nouveau transfert. Vous pouvez ensuite saisir une nouvelle référence."
          : "Réglez le montant total indiqué ci-dessous par Mobile Money, puis transmettez la référence de transaction."}
      </p>

      {isConfigured && order.paymentDetails ? (
        <dl className="mt-4 grid gap-3 border-y border-primary-soft py-4 text-sm sm:grid-cols-3">
          <div><dt className="text-xs text-muted">Opérateur</dt><dd className="mt-0.5 font-semibold text-ink">{order.paymentDetails.mobileMoneyProvider}</dd></div>
          <div><dt className="text-xs text-muted">Numéro</dt><dd className="mt-0.5 font-semibold text-ink">{order.paymentDetails.mobileMoneyNumber}</dd></div>
          <div><dt className="text-xs text-muted">Bénéficiaire</dt><dd className="mt-0.5 font-semibold text-ink">{order.paymentDetails.mobileMoneyAccountName}</dd></div>
        </dl>
      ) : (
        <p className="mt-4 rounded-lg bg-white p-3 text-sm text-amber-800">
          Les coordonnées de paiement ne sont pas encore disponibles. Contactez la boutique avant d’effectuer un transfert.
        </p>
      )}

      {order.paymentDetails?.paymentInstructions && (
        <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-secondary">
          {order.paymentDetails.paymentInstructions}
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor={`payment-reference-${order.id}`} className="mb-1 block text-sm font-medium text-ink">
            Référence de transaction
          </label>
          <input
            id={`payment-reference-${order.id}`}
            required
            minLength={4}
            maxLength={100}
            value={paymentReference}
            onChange={(event) => setPaymentReference(event.target.value)}
            disabled={!isConfigured || submitting}
            placeholder="Ex. numéro de transaction Mobile Money"
            className="w-full rounded-lg border border-line-strong bg-white px-3 py-2.5 text-sm focus:border-primary focus:outline-none disabled:bg-slate-100"
          />
        </div>
        <button
          type="submit"
          disabled={!isConfigured || submitting}
          className="min-h-11 bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? "Envoi…" : "J’ai payé"}
        </button>
      </form>
      {error && <p className="mt-2 text-sm text-red-700" role="alert">{error}</p>}
      <p className="mt-3 text-xs leading-5 text-muted">
        La responsable vérifiera le transfert avant de lancer la livraison.
      </p>
    </div>
  );
}

/* ─── Skeleton ───────────────────────────────────────────────────────────── */
function ProfileSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 pt-24 pb-10 px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-4">
        <Skeleton className="h-20 w-20 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-6 w-40 rounded-lg" />
          <Skeleton className="h-4 w-56 rounded-lg" />
          <Skeleton className="h-4 w-24 rounded-full" />
        </div>
      </div>
      <Skeleton className="h-px w-full" />
      {[1, 2, 3].map((i) => (
        <div key={i} className="rounded-2xl border border-line p-4">
          <Skeleton className="mb-3 h-5 w-32 rounded-lg" />
          <div className="flex gap-3">
            <Skeleton className="h-14 w-14 rounded-xl" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-48 rounded" />
              <Skeleton className="h-4 w-24 rounded" />
            </div>
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ─── Composant ordre ────────────────────────────────────────────────────── */
function OrderCard({
  order,
  onOrderUpdated
}: {
  order: Order;
  onOrderUpdated: (order: Order) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const statusKey = order.status.toUpperCase() as keyof typeof ORDER_STATUS_META;
  const meta = ORDER_STATUS_META[statusKey] ?? {
    label: order.status,
    badgeClass: "bg-gray-100 text-gray-700 border-gray-200"
  };
  const date = new Date(order.createdAt).toLocaleDateString("fr-CI", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition-shadow hover:shadow-md">
      {/* En-tête commande */}
      <button
        type="button"
        onClick={() => setExpanded((p) => !p)}
        className="flex w-full cursor-pointer items-center justify-between gap-3 px-5 py-4 text-left"
      >
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-subtle">
            <ShoppingBag className="h-4 w-4 text-primary" />
          </span>
          <div>
            <p className="text-xs text-muted">
              Commande du {date}
            </p>
            <p className="font-semibold text-ink">
              {formatXof(order.totalXof)}
            </p>
          </div>
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
          >
            {meta.label}
          </span>
        </div>
        <ChevronDown
          className={`h-5 w-5 shrink-0 text-muted transition-transform ${expanded ? "rotate-180" : ""}`}
        />
      </button>

      {/* Détails dépliables */}
      {expanded && (
        <div className="border-t border-line px-5 py-4 space-y-5">
          {order.paymentMethod === "mobile_money" && (
            <MobileMoneyPaymentPanel
              order={order}
              onOrderUpdated={onOrderUpdated}
            />
          )}

          {/* Articles */}
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-placeholder">
              Articles
            </p>
            <div className="space-y-3">
              {order.items.map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <Image
                    src={item.imageUrl}
                    alt={item.title}
                    width={56}
                    height={56}
                    className="h-14 w-14 rounded-xl object-cover border border-line"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">
                      {item.title}
                    </p>
                    <p className="text-xs text-muted">
                      {item.quantity} × {formatXof(item.unitPriceXof)}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold text-ink">
                    {formatXof(item.lineTotalXof)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Résumé financier */}
          <div className="rounded-xl bg-canvas px-4 py-3 space-y-1.5 text-sm">
            <div className="flex justify-between text-muted">
              <span>Sous-total</span>
              <span>{formatXof(order.subtotalXof)}</span>
            </div>
            <div className="flex justify-between text-muted">
              <span>Livraison</span>
              <span>{formatXof(order.shippingCostXof)}</span>
            </div>
            <div className="flex justify-between border-t border-line pt-1.5 font-semibold text-ink">
              <span>Total</span>
              <span>{formatXof(order.totalXof)}</span>
            </div>
          </div>

          {/* Adresse livraison */}
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-placeholder">
              Adresse de livraison
            </p>
            <div className="rounded-xl border border-line p-3 text-sm text-ink space-y-1">
              <div className="flex items-center gap-2">
                <User className="h-3.5 w-3.5 shrink-0 text-primary" />
                <span>{order.deliveryAddress.firstName} {order.deliveryAddress.lastName}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-primary" />
                <span>{order.deliveryAddress.phone}</span>
                {order.deliveryAddress.secondaryPhone && (
                  <span className="text-muted">/ {order.deliveryAddress.secondaryPhone}</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" />
                <span>
                  {order.deliveryAddress.address}, {order.deliveryAddress.district} – {order.deliveryAddress.city}
                </span>
              </div>
              {order.deliveryAddress.additionalInfo && (
                <p className="pl-5 text-xs text-muted italic">
                  {order.deliveryAddress.additionalInfo}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Page principale ────────────────────────────────────────────────────── */
export default function ProfilePage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user, isAuthenticated, status } = useAppSelector((s) => s.auth);

  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Vérifier l'auth au montage
  useEffect(() => {
    if (status === "idle") {
      void dispatch(checkAuth());
    }
  }, [dispatch, status]);

  // Rediriger si non connecté après vérification
  useEffect(() => {
    if (status === "failed" || (status === "succeeded" && !isAuthenticated)) {
      router.replace("/auth/login?returnTo=/profile");
    }
  }, [status, isAuthenticated, router]);

  // Charger les commandes
  const loadOrders = useCallback(async () => {
    setOrdersLoading(true);
    try {
      const res = await fetch("/api/v1/orders", { cache: "no-store" });
      if (!res.ok) return;
      const json = await res.json();
      setOrders(json.data ?? []);
    } catch {
      /* silencieux */
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) void loadOrders();
  }, [isAuthenticated, loadOrders]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/v1/auth/logout", { method: "POST" });
    } finally {
      window.location.assign("/");
    }
  };

  const initials = user?.username ? user.username.slice(0, 2).toUpperCase() : "?";
  const handleOrderUpdated = (updatedOrder: Order) => {
    setOrders((current) => current.map((order) =>
      order.id === updatedOrder.id ? updatedOrder : order
    ));
  };

  /* Chargement initial */
  if (status === "idle" || status === "loading") return <ProfileSkeleton />;
  if (!isAuthenticated || !user) return null;

  return (
    <div className="min-h-screen bg-canvas pb-20 pt-24">
      <ConfirmDialog
        open={logoutOpen}
        onOpenChange={setLogoutOpen}
        title="Se déconnecter ?"
        description="Vous allez être déconnecté de votre compte PrestigeShop."
        confirmLabel="Se déconnecter"
        variant="danger"
        onConfirm={handleLogout}
        loading={loggingOut}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* ── En-tête profil ───────────────────────────────────────────── */}
        <div className="mb-8 overflow-hidden rounded-3xl border border-line bg-white shadow-sm">
          {/* Bandeau vert */}
          <div className="h-24 bg-gradient-to-r from-primary via-primary-bright to-primary-bright" />

          <div className="relative px-6 pb-6">
            {/* Avatar chevauchant */}
            <div className="-mt-10 mb-4 flex items-end">
              <span className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-white bg-primary text-2xl font-bold text-white shadow-lg">
                {initials}
              </span>
            </div>

            <h1 className="text-xl font-bold text-ink">{user.username}</h1>
            <p className="mt-0.5 text-sm text-muted">{user.email}</p>

            <div className="mt-3 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-3 py-1 text-xs font-semibold text-primary">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                Client
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-3 py-1 text-xs font-medium text-muted">
                <Calendar className="h-3 w-3" />
                Membre depuis {new Date(user.createdAt).toLocaleDateString("fr-CI", { month: "long", year: "numeric" })}
              </span>
            </div>

            <div className="mt-6 flex justify-end border-t border-line pt-8">
              <button
                type="button"
                onClick={() => setLogoutOpen(true)}
                className="inline-flex min-h-10 cursor-pointer items-center gap-2 border border-line px-4 py-2 text-sm font-semibold text-secondary transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
              >
                <LogOut className="h-4 w-4" />
                Déconnexion
              </button>
            </div>
          </div>
        </div>

        {/* ── Statistiques rapides ─────────────────────────────────────── */}
        <div className="mb-8 grid grid-cols-3 gap-4">
          {[
            {
              label: "Commandes",
              value: orders.length,
              icon: ShoppingBag,
              color: "text-primary",
              bg: "bg-primary-subtle"
            },
            {
              label: "Livrées",
              value: orders.filter((o) => o.status === "delivered").length,
              icon: Package,
              color: "text-blue-600",
              bg: "bg-blue-50"
            },
            {
              label: "Dépenses",
              value: formatXof(orders.filter(o => o.status !== "cancelled").reduce((s, o) => s + o.totalXof, 0)),
              icon: null,
              color: "text-ink",
              bg: "bg-white",
              isAmount: true
            }
          ].map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col items-center rounded-2xl border border-line bg-white p-4 text-center shadow-sm"
            >
              {stat.icon && (
                <span className={`mb-1.5 flex h-8 w-8 items-center justify-center rounded-xl ${stat.bg}`}>
                  <stat.icon className={`h-4 w-4 ${stat.color}`} />
                </span>
              )}
              <span className={`text-lg font-bold ${stat.color} ${stat.isAmount ? "text-sm" : ""}`}>
                {stat.value}
              </span>
              <span className="text-xs text-muted">{stat.label}</span>
            </div>
          ))}
        </div>

        {/* ── Historique commandes ─────────────────────────────────────── */}
        <div>
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-ink">
            <ShoppingBag className="h-5 w-5 text-primary" />
            Mes commandes
          </h2>

          {ordersLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="rounded-2xl border border-line bg-white p-4">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-9 w-9 rounded-xl" />
                    <div className="flex-1 space-y-1.5">
                      <Skeleton className="h-3.5 w-32 rounded" />
                      <Skeleton className="h-5 w-24 rounded" />
                    </div>
                    <Skeleton className="h-6 w-20 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-white py-16 text-center">
              <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-surface-muted">
                <Package className="h-6 w-6 text-placeholder" />
              </span>
              <p className="font-semibold text-ink">Aucune commande</p>
              <p className="mt-1 text-sm text-muted">
                Vos commandes apparaîtront ici après votre premier achat.
              </p>
              <Link
                href="/"
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
              >
                Découvrir la boutique
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  onOrderUpdated={handleOrderUpdated}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
