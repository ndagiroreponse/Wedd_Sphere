"use client";

import Image from "next/image";

export default function WhatsAppButton() {
  const phoneNumber = "+250794095124";
  const message = "Hello! I need help with wedding planning.";

  const handleClick = () => {
    const url = `https://wa.me/${phoneNumber.replace(
      /\D/g,
      ""
    )}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
  };

  return (
    <button
      onClick={handleClick}
      className="fixed bottom-6 right-6 z-50 bg-white hover:bg-grey-100 text-white p-4 rounded-full shadow-lg transition-colors"
      aria-label="Contact us on WhatsApp"
    >
      <Image src="/images/whastapp.png" alt="WhatsApp" width={48} height={48} />
    </button>
  );
}
