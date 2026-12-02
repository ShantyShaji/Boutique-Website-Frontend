
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../services/api";

function OrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrder = async () => {
      if (!localStorage.getItem("token")) {
        navigate("/login");
        return;
      }

      try {
        const response = await api.get(`/orders/${id}`);
        setOrder(response.data.order);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load order details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id, navigate]);

  const trackingSteps = [
    { status: "PENDING", label: "Order Placed", description: "Your order has been received." },
    { status: "CONFIRMED", label: "Order Confirmed", description: "Your order has been confirmed." },
    { status: "PROCESSING", label: "Processing", description: "Your order is being prepared." },
    { status: "SHIPPED", label: "Shipped", description: "Your package is on its way." },
    { status: "DELIVERED", label: "Delivered", description: "Your order has been delivered." },
  ];

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-stone-600">Loading order details...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-stone-50 px-5 py-16 text-center">
        <p className="text-red-600">
          {error || "Order not found."}
        </p>

        <button
          onClick={() => navigate("/my-orders")}
          className="mt-5 rounded-lg bg-amber-800 px-5 py-2 text-white"
        >
          Back to My Orders
        </button>
      </div>
    );
  }

  const currentIndex = trackingSteps.findIndex(
    (step) => step.status === order.status
  );

  const isCancelled = order.status === "CANCELLED";

  const address = order.shippingAddress || {};

  return (
    <div className="min-h-screen bg-stone-50 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-6xl">

        <div className="mb-8">
          <Link
            to="/my-orders"
            className="text-sm font-medium text-amber-800 hover:underline"
          >
            ← Back to My Orders
          </Link>

          <h1 className="mt-4 text-3xl font-bold text-stone-800">
            Order Details
          </h1>

          <p className="mt-2 text-stone-500">
            Order Number: {order.orderNumber}
          </p>

          <p className="mt-1 text-sm text-stone-500">
            Placed on{" "}
            {new Date(order.createdAt).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">

          {/* Main content */}
          <div className="space-y-7 lg:col-span-2">

            {/* Tracking */}
            <div className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
              <h2 className="mb-7 text-xl font-semibold text-stone-800">
                Order Tracking
              </h2>

              {isCancelled ? (
                <div className="rounded-xl bg-red-50 p-5 text-red-700">
                  <p className="font-semibold">Order Cancelled</p>
                  <p className="mt-1 text-sm">
                    This order has been cancelled.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {trackingSteps.map((step, index) => {
                    const completed =
                      currentIndex >= 0 && index <= currentIndex;

                    const current = index === currentIndex;

                    return (
                      <div key={step.status} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                              completed
                                ? "bg-green-700 text-white"
                                : "bg-stone-200 text-stone-500"
                            }`}
                          >
                            {completed ? "✓" : index + 1}
                          </div>

                          {index !== trackingSteps.length - 1 && (
                            <div
                              className={`mt-1 h-10 w-0.5 ${
                                index < currentIndex
                                  ? "bg-green-700"
                                  : "bg-stone-200"
                              }`}
                            />
                          )}
                        </div>

                        <div className="pt-1">
                          <p
                            className={`font-semibold ${
                              current
                                ? "text-green-800"
                                : "text-stone-800"
                            }`}
                          >
                            {step.label}
                            {current && (
                              <span className="ml-2 text-xs font-medium text-green-700">
                                Current Status
                              </span>
                            )}
                          </p>

                          <p className="mt-1 text-sm text-stone-500">
                            {step.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}

                  {currentIndex === -1 && (
                    <p className="text-sm text-amber-700">
                      Your order has an updated status: {order.status}.
                      Please contact the boutique for details.
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Ordered products */}
            <div className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
              <h2 className="mb-6 text-xl font-semibold text-stone-800">
                Ordered Products
              </h2>

              <div className="space-y-5">
                {order.items?.map((item) => (
                  <div key={item.id} className="flex gap-4">
                    {item.productImage ? (
                      <img
                        src={item.productImage}
                        alt={item.productName}
                        className="h-24 w-20 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex h-24 w-20 items-center justify-center rounded-lg bg-stone-100 text-xs text-stone-400">
                        No image
                      </div>
                    )}

                    <div className="flex-1">
                      <h3 className="font-semibold text-stone-800">
                        {item.productName}
                      </h3>

                      <p className="mt-1 text-sm text-stone-500">
                        Quantity: {item.quantity}
                      </p>

                      {item.selectedSize && (
                        <p className="text-sm text-stone-500">
                          Size: {item.selectedSize}
                        </p>
                      )}

                      {item.selectedColor && (
                        <p className="text-sm text-stone-500">
                          Color: {item.selectedColor}
                        </p>
                      )}

                      <p className="mt-2 font-semibold text-amber-800">
                        ₹{(
                          Number(item.price) * item.quantity
                        ).toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">

            {/* Address */}
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="mb-5 text-lg font-semibold text-stone-800">
                Delivery Address
              </h2>

              <p className="font-medium text-stone-800">
                {address.fullName}
              </p>

              <p className="mt-2 text-sm leading-6 text-stone-600">
                {address.address}
                <br />
                {address.city}, {address.state}
                <br />
                PIN: {address.pincode}
              </p>

              <p className="mt-3 text-sm text-stone-600">
                Phone: {address.phone}
              </p>
            </div>

            {/* Payment summary */}
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="mb-5 text-lg font-semibold text-stone-800">
                Payment Summary
              </h2>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-stone-600">
                  <span>Subtotal</span>
                  <span>₹{Number(order.subtotal).toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-stone-600">
                  <span>Shipping</span>
                  <span>₹{Number(order.shippingFee).toFixed(2)}</span>
                </div>

                <div className="flex justify-between border-t border-stone-200 pt-4 text-base font-bold text-stone-800">
                  <span>Total</span>
                  <span>₹{Number(order.total).toFixed(2)}</span>
                </div>
              </div>

              <div className="mt-5 border-t border-stone-200 pt-4 text-sm">
                <p className="text-stone-500">Payment Method</p>
                <p className="mt-1 font-medium text-stone-800">
                  {order.paymentMethod || "Not specified"}
                </p>

                <p className="mt-4 text-stone-500">Payment Status</p>
                <p className="mt-1 font-medium text-stone-800">
                  {order.paymentStatus}
                </p>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

export default OrderDetails;
