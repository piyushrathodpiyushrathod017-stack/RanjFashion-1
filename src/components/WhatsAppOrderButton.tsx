"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/utils";
import { Send } from "lucide-react";

interface WhatsAppOrderButtonProps {
  whatsappNumber: string;
  productName: string;
  price: number;
  size: string;
  color: string;
  quantity: number;
  productUrl: string;
  label?: string;
  className?: string;
  disabled?: boolean;
}

export function WhatsAppOrderButton({
  whatsappNumber,
  productName,
  price,
  size,
  color,
  quantity,
  productUrl,
  label,
  className,
  disabled = false,
}: WhatsAppOrderButtonProps) {
  const digits = whatsappNumber.replace(/\D/g, "");
  const phone = digits.startsWith("91") ? digits : `91${digits}`;

  const message = encodeURIComponent(
    `Hello RanjFashion!\n\nI want to order the following product:\n\nProduct: ${productName}\nPrice: ${formatINR(price)}\nSize: ${size}\nColor: ${color}\nQuantity: ${quantity}\n\nProduct Link: ${productUrl}\n\nPlease confirm availability and my order.`
  );

  const href = `https://wa.me/${phone}?text=${message}`;

  const shared = (
    <>
      <Send className="w-5 h-5 mr-2" aria-hidden="true" />
      {label || "Order on WhatsApp"}
    </>
  );

  if (disabled) {
    return (
      <button
        disabled
        className={className}
        style={{ width: "100%", minHeight: 52 }}
        aria-disabled="true"
      >
        {shared}
      </button>
    );
  }

  return (
    <Button
      variant="default"
      size="lg"
      as="a"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      style={{ width: "100%", minHeight: 52 }}
    >
      {shared}
    </Button>
  );
}
