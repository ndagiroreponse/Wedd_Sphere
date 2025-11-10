"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

const faqs = [
  {
    question: "How do I book a vendor through Wedding Sphere?",
    answer:
      "Browse our vendor directory, select your preferred vendor, and click 'Book Now'. You'll be guided through our simple booking process.",
  },
  {
    question: "Are the vendors on your platform verified?",
    answer:
      "Yes, all vendors go through a verification process including background checks and portfolio reviews before joining our platform.",
  },
  {
    question: "What payment methods do you accept?",
    answer:
      "We accept major credit cards, mobile money, and bank transfers. Payment is secure and processed through encrypted channels.",
  },
  {
    question: "Can I cancel or reschedule my booking?",
    answer:
      "Yes, you can cancel or reschedule based on the vendor's policy. Check the specific terms when booking or contact our support team.",
  },
  {
    question: "How do I leave a review for a vendor?",
    answer:
      "After your event, you'll receive an email invitation to review your vendor. You can also leave reviews through your dashboard.",
  },
  {
    question: "Is there a fee for using Wedding Sphere?",
    answer:
      "Creating an account and browsing vendors is free. We only charge a small service fee when you complete a booking.",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Find answers to common questions about our platform and services
          </p>
        </div>

        <div className="max-w-3xl mx-auto space-y-4">
          {faqs.map((faq, index) => (
            <div key={index} className="bg-white rounded-lg shadow-sm border">
              <button
                className="w-full px-6 py-4 text-left flex justify-between items-center hover:bg-gray-50"
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
              >
                <span className="font-medium text-gray-900">
                  {faq.question}
                </span>
                {openIndex === index ? (
                  <ChevronUp className="w-5 h-5 text-gray-500" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-500" />
                )}
              </button>
              {openIndex === index && (
                <div className="px-6 pb-4">
                  <p className="text-gray-600">{faq.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
