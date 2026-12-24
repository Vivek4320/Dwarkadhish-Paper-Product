"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import BookThumb from "../../components/BookThumb";
import {
  fetchCart,
  removeItem,
  updateQuantity,
  type CartItem,
  type CartResponse,
} from "../../lib/cart-client";
import { MAX_QUANTITY, MIN_ORDER_QUANTITY } from "../../lib/pricing";
import { getTemplate } from "../../lib/templates";

const money = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

export default function CartPage() {
  const router = useRouter();
  const { isSignedIn } = useAuth();
  const [cart, setCart] = useState<CartResponse | null>(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchCart()
      .then((data) => !cancelled && setCart(data))
      .catch((e: Error) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, []);

  async function run(id: string, action: () => Promise<unknown>) {
    setBusyId(id);
    setError("");
    try {
      await action();
      setCart(await fetchCart());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusyId(null);
    }
  }

  function checkout(item: CartItem) {
    const d = item.design;
    const template = getTemplate(item.templateId);
    sessionStorage.setItem(
      "dwarkadhish-checkout-item",
      JSON.stringify({
        templateId: item.templateId,
        templateName: template.name,
        coverColor: template.color,
        uploadedImage: item.frontPhotoUrl,
        backCoverColor: "#F7F7F5",
        backUploadedImage: item.backPhotoUrl,
        ...d,
        pages: item.pages,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        total: item.lineTotal,
      }),
    );
    router.push("/checkout");
  }

  return (
    <main className="mx-auto min-h-screen max-w-4xl px-3 py-5 font-[Arial,Helvetica,sans-serif] text-[#211F1F] sm:px-4 sm:py-8">
      <Link
        href="/"
        className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#e5ded4] bg-white px-4 text-xs font-bold text-[#514c45] shadow-sm transition hover:border-[#DF151D] hover:text-[#DF151D]"
      >
        <span aria-hidden="true">←</span>
        Back to Home
      </Link>
      <h1 className="mt-4 text-2xl font-bold sm:text-3xl">Your cart</h1>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-lg bg-[#fff1f1] p-3 text-xs text-[#b91620]"
        >
          {error}
        </p>
      )}
      {!cart && !error && <p className="mt-6 text-sm">Loading...</p>}

      {cart && cart.items.length === 0 && (
        <div className="mt-6 rounded-xl border border-[#eee] p-6 text-center sm:p-8">
          <p className="text-sm">Your cart is empty.</p>
          <Link
            href="/customize-book"
            className="mt-4 inline-block rounded-full bg-[#DF151D] px-5 py-3 text-xs font-bold text-white"
          >
            Design a notebook
          </Link>
        </div>
      )}

      {cart && cart.items.length > 0 && (
        <>
          {!isSignedIn && (
            <p className="mt-4 rounded-lg border border-[#ead8bd] bg-[#fffaf1] p-3 text-xs leading-5">
              Sign in to keep this cart on all your devices. Your items are
              saved to your account automatically when you do.
            </p>
          )}
          <ul className="mt-5 grid grid-cols-1 gap-4">
            {cart.items.map((item) => (
              <li
                key={item.id}
                className="grid grid-cols-1 gap-4 rounded-xl border border-[#eee] p-3 sm:grid-cols-[220px_minmax(0,1fr)] sm:p-4 md:grid-cols-[260px_minmax(0,1fr)]"
              >
                <div className="min-w-0">
                  <BookThumb
                    templateId={item.templateId}
                    frontPhotoUrl={item.frontPhotoUrl}
                    backPhotoUrl={item.backPhotoUrl}
                    design={item.design}
                  />
                </div>
                <div className="flex min-w-0 flex-col gap-3 text-sm">
                  <div>
                    <p className="font-bold leading-6">
                      {item.design.category === "nature"
                        ? "Nature"
                        : item.design.category === "birthday"
                          ? "Birthday"
                          : "Classic"}{" "}
                      · {getTemplate(item.templateId).name} · {item.pages} pages
                    </p>
                    <p className="mt-1 text-xs text-[#77716E]">
                      {money(item.unitPrice)} each
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      disabled={
                        busyId === item.id ||
                        item.quantity <= MIN_ORDER_QUANTITY
                      }
                      onClick={() =>
                        run(item.id, () =>
                          updateQuantity(item.id, item.quantity - 1),
                        )
                      }
                      className="h-10 w-10 rounded-full border text-lg disabled:opacity-40"
                    >
                      −
                    </button>
                    <span className="min-w-8 text-center font-bold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      disabled={
                        busyId === item.id || item.quantity >= MAX_QUANTITY
                      }
                      onClick={() =>
                        run(item.id, () =>
                          updateQuantity(item.id, item.quantity + 1),
                        )
                      }
                      className="h-10 w-10 rounded-full border text-lg disabled:opacity-40"
                    >
                      +
                    </button>
                    <span className="ml-auto text-lg font-bold text-[#DF151D]">
                      {money(item.lineTotal)}
                    </span>
                  </div>
                  <div className="mt-auto flex flex-col gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => checkout(item)}
                      className="min-h-11 rounded-full bg-[#DF151D] px-5 text-xs font-bold text-white transition"
                    >
                      Checkout this item
                    </button>
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => run(item.id, () => removeItem(item.id))}
                      className="min-h-11 rounded-full border border-[#e5ded4] px-5 text-xs font-bold text-[#77716E] transition disabled:opacity-40"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-right text-lg font-bold">
            Subtotal: {money(cart.subtotal)}
          </p>
          <p className="mt-1 text-right text-[11px] text-[#77716E]">
            Checkout is one design at a time for now. Full-cart checkout is
            coming next.
          </p>
        </>
      )}
    </main>
  );
}
