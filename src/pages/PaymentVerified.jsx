import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FaCircleCheck, FaCircleXmark, FaSpinner } from "react-icons/fa6";
import Layout from "../shared/Layout";
import { API_BASE } from "../config";

// Flutterwave tx_ref looks like "order-11-a1b2c3d4e5". Pull the order id out.
function parseOrderId(txRef) {
  const match = /^order-(\d+)-/.exec(txRef || "");
  return match ? Number(match[1]) : null;
}

function getErrorMessage(data, fallback) {
  return (
    data?.detail ||
    data?.error ||
    data?.message ||
    data?.non_field_errors?.[0] ||
    fallback
  );
}

function formatMoney(amount, currency = "NGN") {
  const value = Number(amount) || 0;
  const symbols = { NGN: "₦", USD: "$", GBP: "£", EUR: "€" };
  const symbol = symbols[currency] || `${currency} `;
  return `${symbol}${value.toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(iso) {
  if (!iso) return "—";
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : date.toLocaleString();
}

function PaymentVerified() {
  const [searchParams] = useSearchParams();
  const [state, setState] = useState({
    status: "loading",
    message: "Verifying your payment…",
  });
  const started = useRef(false);

  const transactionId =
    searchParams.get("transaction_id") || searchParams.get("transactionId");
  const txRef = searchParams.get("tx_ref") || searchParams.get("txRef");
  const flwStatus = (searchParams.get("status") || "").toLowerCase();
  const orderId = useMemo(() => parseOrderId(txRef), [txRef]);

  useEffect(() => {
    // React StrictMode runs effects twice in development; verify only once.
    if (started.current) return;
    started.current = true;

    const verify = async () => {
      // Customer backed out on the Flutterwave page.
      if (flwStatus === "cancelled" || flwStatus === "canceled") {
        setState({
          status: "failed",
          message: "Payment was cancelled. Your order has not been charged.",
          orderId,
        });
        return;
      }

      if (!transactionId) {
        setState({
          status: "failed",
          message: "Flutterwave did not provide a transaction reference.",
          orderId,
        });
        return;
      }

      const accessToken = localStorage.getItem("accessToken");
      if (!accessToken) {
        setState({
          status: "failed",
          message: "Please log in to verify this payment and view your order.",
          orderId,
        });
        return;
      }

      try {
        const params = new URLSearchParams({ transaction_id: transactionId });
        if (orderId) params.set("order_id", String(orderId));

        const res = await fetch(
          `${API_BASE}/store/payment/verify/?${params.toString()}`,
          { headers: { Authorization: `Bearer ${accessToken}` } },
        );
        const data = await res.json().catch(() => null);

        if (res.ok) {
          setState({
            status: "success",
            message: data?.message || "Payment verified successfully.",
            orderId: data?.order_id ?? orderId,
            receiptId: data?.receipt_id ?? null,
            transactionId,
            order: data?.order ?? null,
          });
        } else if (res.status === 401) {
          setState({
            status: "failed",
            message:
              "Your session has expired. Please log in and check your orders.",
            orderId,
          });
        } else {
          setState({
            status: "failed",
            message: getErrorMessage(data, "We could not verify this payment."),
            orderId,
          });
        }
      } catch (error) {
        console.error("Payment verification failed:", error);
        setState({
          status: "failed",
          message:
            "Unable to reach the server to verify your payment. Please try again.",
          orderId,
        });
      }
    };

    verify();
  }, [transactionId, txRef, flwStatus, orderId]);

  const order = state.order;
  const items = order?.order_items || [];
  const payment = order?.receipts?.[0] || {};
  const currency = payment.currency || "NGN";
  const amountPaid = payment.amount_paid ?? order?.total_price ?? 0;
  const paidAt = payment.created_at || order?.updated_at;

  return (
    <Layout>
      <div className="flex min-h-screen items-start justify-center bg-gray-50 px-4 py-16">
        <div
          className={`w-full rounded-2xl bg-white p-8 shadow-sm ${
            state.status === "success" ? "max-w-2xl" : "max-w-md text-center"
          }`}
        >
          {state.status === "loading" && (
            <>
              <FaSpinner className="mx-auto mb-6 animate-spin text-4xl text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">
                Verifying payment
              </h1>
              <p className="mt-2 text-gray-500">
                Please wait while we confirm your transaction with Flutterwave.
              </p>
            </>
          )}

          {state.status === "failed" && (
            <>
              <FaCircleXmark className="mx-auto mb-6 text-5xl text-red-500" />
              <h1 className="text-2xl font-bold text-gray-900">
                Payment not completed
              </h1>
              <p className="mt-2 text-gray-500">{state.message}</p>
              {state.orderId != null && (
                <p className="mt-2 text-sm text-gray-400">
                  Order reference: #{state.orderId}
                </p>
              )}
            </>
          )}

          {state.status === "success" && (
            <>
              <div className="text-center">
                <FaCircleCheck className="mx-auto mb-4 text-5xl text-green-500" />
                <h1 className="text-2xl font-bold text-gray-900">
                  Payment successful
                </h1>
                <p className="mt-2 text-gray-500">{state.message}</p>
              </div>

              {/* Payment details */}
              <section className="mt-8">
                <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-400">
                  Payment details
                </h2>
                <dl className="grid grid-cols-1 gap-x-8 gap-y-3 rounded-xl bg-gray-50 p-5 text-sm sm:grid-cols-2">
                  <div className="flex justify-between sm:block">
                    <dt className="text-gray-500">Amount paid</dt>
                    <dd className="font-semibold text-gray-900">
                      {formatMoney(amountPaid, currency)}
                    </dd>
                  </div>
                  <div className="flex justify-between sm:block">
                    <dt className="text-gray-500">Currency</dt>
                    <dd className="font-semibold text-gray-900">{currency}</dd>
                  </div>
                  <div className="flex justify-between sm:block">
                    <dt className="text-gray-500">Order</dt>
                    <dd className="font-semibold text-gray-900">
                      #{state.orderId ?? order?.id ?? "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between sm:block">
                    <dt className="text-gray-500">Order status</dt>
                    <dd className="font-semibold text-green-600">
                      {order?.status || "PAID"}
                    </dd>
                  </div>
                  <div className="flex justify-between sm:block">
                    <dt className="text-gray-500">Transaction ID</dt>
                    <dd className="font-medium text-gray-900 break-all">
                      {payment.flw_transaction_id || state.transactionId || "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between sm:block">
                    <dt className="text-gray-500">Reference</dt>
                    <dd className="font-medium text-gray-900 break-all">
                      {payment.tx_ref || txRef || "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between sm:block">
                    <dt className="text-gray-500">Date</dt>
                    <dd className="font-medium text-gray-900">
                      {formatDate(paidAt)}
                    </dd>
                  </div>
                  <div className="flex justify-between sm:block">
                    <dt className="text-gray-500">Receipt</dt>
                    <dd className="font-medium text-gray-900">
                      {state.receiptId != null ? `#${state.receiptId}` : "—"}
                    </dd>
                  </div>
                </dl>
              </section>

              {/* Shopped items */}
              <section className="mt-8">
                <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-400">
                  Items purchased
                </h2>

                {items.length === 0 ? (
                  <p className="rounded-xl bg-gray-50 p-5 text-sm text-gray-500">
                    No item details available for this order.
                  </p>
                ) : (
                  <ul className="divide-y divide-gray-100 rounded-xl border border-gray-100">
                    {items.map((item) => {
                      const product = item.product_details || {};
                      const lineTotal =
                        (Number(item.quantity) || 0) *
                        (Number(item.price_at_purchase) || 0);
                      return (
                        <li
                          key={item.id}
                          className="flex items-center gap-4 p-4"
                        >
                          {product.image ? (
                            <img
                              src={product.image}
                              alt={product.name || "Product"}
                              className="h-16 w-16 flex-shrink-0 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="h-16 w-16 flex-shrink-0 rounded-lg bg-gray-100" />
                          )}

                          <div className="min-w-0 flex-1">
                            <p className="truncate font-semibold text-gray-900">
                              {product.name || `Product #${item.product}`}
                            </p>
                            <p className="text-sm text-gray-500">
                              {formatMoney(item.price_at_purchase, currency)} ×{" "}
                              {item.quantity}
                            </p>
                          </div>

                          <p className="font-semibold text-gray-900">
                            {formatMoney(lineTotal, currency)}
                          </p>
                        </li>
                      );
                    })}
                  </ul>
                )}

                <div className="mt-4 flex justify-between rounded-xl bg-gray-900 px-5 py-4 text-white">
                  <span className="font-semibold">Total paid</span>
                  <span className="font-bold">
                    {formatMoney(amountPaid, currency)}
                  </span>
                </div>
              </section>
            </>
          )}

          <div className="mt-8 flex flex-col gap-3">
            <Link
              to="/"
              className="w-full rounded-lg bg-blue-600 py-3 text-center font-semibold text-white transition hover:bg-blue-700"
            >
              Continue shopping
            </Link>
            <Link
              to="/profile"
              className="w-full rounded-lg border border-gray-300 py-3 text-center font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              View my account
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default PaymentVerified;
