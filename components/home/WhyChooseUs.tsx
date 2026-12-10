"use client";

import { Stethoscope, Building2, BadgeCheck, Globe, HeartHandshake, DollarSign, Clock, MessageSquareText } from "lucide-react";
import { useSiteSettings } from "@/hooks/useSiteSettings";

const features = [
  { icon: Clock, title: "24-Hour Opinion", description: "Share reports and get a specialist opinion with cost estimate." },
  { icon: MessageSquareText, title: "3 Care Options", description: "Compare relevant doctors and hospitals before deciding." },
  { icon: DollarSign, title: "Direct Hospital Pricing", description: "Transparent estimates with no extra service fee." },
  { icon: Globe, title: "Visa and Travel Help", description: "Invitation letter, pickup, hotel, SIM, and local support." },
  { icon: Building2, title: "Accredited Hospitals", description: "NABH and JCI hospital options across major Indian cities." },
  { icon: HeartHandshake, title: "Case Manager", description: "One coordinator from first inquiry to discharge." },
  { icon: BadgeCheck, title: "Interpreter Support", description: "Clear communication during admission and consultation." },
  { icon: Stethoscope, title: "Follow-Up", description: "Remote guidance after you return home." },
];

export default function WhyChooseUs() {
  const { site_name } = useSiteSettings();
  return (
    <section className="bg-surface py-12 sm:py-huge">
      <div className="container-cinematic">
        <div className="text-center mb-16">
          <span className="pill-tag mb-4 inline-block">Why Choose Us</span>
          <h2 className="font-display text-display-md lg:text-display-lg text mt-4">
            Why Patients Choose {site_name}
          </h2>
          <p className="text-body-lg text-shade-50 max-w-2xl mx-auto mt-4">
            Practical support for overseas patients seeking treatment in India.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature) => (
            <div key={feature.title} className="bg-white rounded-xl p-6 border border-hairline-light hover:shadow-elevation-3 hover:-translate-y-1 transition-all duration-300">
              <div className="w-12 h-12 rounded-lg bg-accent/20 flex items-center justify-center mb-4">
                <feature.icon size={22} className="text" />
              </div>
              <h3 className="font-display text-heading-sm text mb-2">{feature.title}</h3>
              <p className="text-body-md text-shade-50 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
