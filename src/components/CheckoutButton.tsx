"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { Button } from "@/components/ui/button";

declare global {
  interface Window {
    Razorpay: any;
  }
}

const loadRazorpayScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    const existingScript = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );

    if (existingScript) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};

interface CheckoutButtonProps {
  planName: string;
  className?: string;
  variant?: "default" | "outline" | "ghost" | "link" | "destructive" | "secondary";
}

export function CheckoutButton({ planName, className, variant = "default" }: CheckoutButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubscribe = async () => {
    try {
      setLoading(true);
      setMessage("");

      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        throw new Error("Unable to load Razorpay Checkout.");
      }

      const createResponse = await fetch("/api/razorpay/create-subscription", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const createData = await createResponse.json();

      if (!createResponse.ok) {
        throw new Error(createData.message || "Unable to create subscription.");
      }

      const options = {
        key: createData.keyId,
        subscription_id: createData.subscriptionId,
        name: "Hikari",
        description: `JLPT N4 Premium – ₹299/month`,
        handler: async function (response: any) {
          try {
            const verificationResponse = await fetch("/api/razorpay/verify-subscription", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_subscription_id: response.razorpay_subscription_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            const verificationData = await verificationResponse.json();

            if (!verificationResponse.ok) {
              throw new Error(verificationData.message || "Subscription verification failed.");
            }

            setMessage("Payment successful. Premium access has been activated.");
            router.push("/dashboard");
            router.refresh();
          } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "Verification failed.";
            setMessage(errorMessage);
          }
        },
        theme: {
          color: "#6C5CE7",
        },
        modal: {
          ondismiss: function () {
            setMessage("Subscription payment was cancelled.");
          },
        },
      };

      const razorpayCheckout = new window.Razorpay(options);

      razorpayCheckout.on("payment.failed", function (response: any) {
        setMessage(response.error?.description || "Payment failed. Please try again.");
      });

      razorpayCheckout.open();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Something went wrong.";
      setMessage(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={className}>
      <Button 
        type="button" 
        onClick={handleSubscribe} 
        disabled={loading}
        variant={variant}
        className="w-full"
      >
        {loading ? "Preparing subscription..." : `Get Premium – ₹299/month`}
      </Button>
      {message && <p className="text-sm mt-2 text-muted-foreground">{message}</p>}
    </div>
  );
}
