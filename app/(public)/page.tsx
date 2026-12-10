import { createClient } from "@supabase/supabase-js";
import { unstable_cache } from "next/cache";
import { getSiteSettingsAndImages } from "@/lib/site-settings";
import { JsonLd } from "@/components/shared/JsonLd";
import { organizationSchema, websiteSchema, faqPageSchema } from "@/lib/json-ld";
import HeroSection from "@/components/home/HeroSection";
import EmergencyBanner from "@/components/home/EmergencyBanner";
import CountriesTicker from "@/components/home/CountriesTicker";
import StatsCounter from "@/components/home/StatsCounter";
import WhoWeAre from "@/components/home/WhoWeAre";
import TopSpecialties from "@/components/home/TopSpecialties";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import PatientSupportServices from "@/components/home/PatientSupportServices";
import FeaturedDoctors from "@/components/home/FeaturedDoctors";
import FeaturedHospitals from "@/components/home/FeaturedHospitals";
import TreatmentCostShowcase from "@/components/home/TreatmentCostShowcase";

import CostComparison from "@/components/home/CostComparison";
import MedicalCareGallery from "@/components/home/MedicalCareGallery";
import GetConsultation from "@/components/home/GetConsultation";
import QuickInquiryForm from "@/components/home/QuickInquiryForm";

import BestTestimonials from "@/components/home/BestTestimonials";
import InsuranceLogos from "@/components/home/InsuranceLogos";
import TravelProcess from "@/components/home/TravelProcess";
import NewsletterSignup from "@/components/home/NewsletterSignup";
import FAQSection from "@/components/home/FAQSection";

import {
  fallbackDoctors,
  fallbackHospitals,
  fallbackInsurances,
  fallbackTestimonials,
} from "@/lib/fallback-data";
import { SITE_IMAGE_DEFAULTS } from "@/lib/site-images";
import type { SiteImageKey } from "@/lib/site-images";

export const revalidate = 300;

function createPublicSupabaseClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) =>
          fetch(input, {
            ...init,
            signal: init?.signal ?? AbortSignal.timeout(2500),
          }),
      },
    }
  );
}

const getCachedHomeCatalog = unstable_cache(
  async () => {
    let testimonials: { name: string; country: string; treatment: string; text: string; rating: number; image_url?: string; videoId?: string; video_url?: string }[] = [];
    let insurances: string[] = [];
    let hospitals: { name: string; location: string; beds: string; accreditation: string; slug: string; photo_url?: string }[] = [];

    try {
      const supabase = createPublicSupabaseClient();
      const [testimonialsRes, insuranceRes, hospitalsRes] = await Promise.all([
        supabase
          .from("testimonials")
          .select("patient_name, country, treatment, text_content, rating, image_url, video_url")
          .eq("is_approved", true)
          .limit(10),
        supabase.from("insurance_companies").select("name"),
        supabase
          .from("hospitals")
          .select("name, city, state, beds_count, accreditations, slug, logo_url")
          .limit(12),
      ]);

      const allTestimonials =
        testimonialsRes.data?.map((t) => ({
          name: t.patient_name,
          country: t.country,
          treatment: t.treatment,
          text: t.text_content,
          rating: t.rating || 5,
          image_url: t.image_url || undefined,
          videoId: t.video_url?.match(/(?:v=|youtu\.be\/)([\w-]+)/)?.[1] || undefined,
          video_url: t.video_url && !/(?:v=|youtu\.be\/)/.test(t.video_url) ? t.video_url : undefined,
        })) || [];

      const withVideo = allTestimonials.filter((t) => t.video_url).slice(0, 2);
      const withImage = allTestimonials.filter((t) => !t.video_url && t.image_url);
      testimonials = [...withVideo, ...withImage.slice(0, 1)];

      insurances = insuranceRes.data?.map((i) => i.name).filter(Boolean) || [];
      hospitals = (hospitalsRes.data || []).map((hospital) => ({
        name: hospital.name,
        location: `${hospital.city}, ${hospital.state}`,
        beds: `${hospital.beds_count?.toLocaleString() || 0}+`,
        accreditation: hospital.accreditations?.join(", ") || "Accredited",
        slug: hospital.slug,
        photo_url: hospital.logo_url || "/images/hospital-apollo.webp",
      }));
    } catch {
      console.warn("Supabase unavailable, using fallback data");
    }

    return { testimonials, insurances, hospitals };
  },
  ["home-page-catalog"],
  { revalidate: 300, tags: ["home-data"] }
);

export default async function HomePage() {
  const [{ testimonials, insurances, hospitals }, { settings, images: fetchedImages }] = await Promise.all([
    getCachedHomeCatalog(),
    getSiteSettingsAndImages(),
  ]);

  const images: Record<SiteImageKey, string> = fetchedImages || { ...SITE_IMAGE_DEFAULTS };

  return (
    <>
      <JsonLd data={[organizationSchema(settings), websiteSchema(settings)]} />
      <JsonLd data={faqPageSchema([
        { question: "Why choose India for medical treatment?", answer: "India offers accredited hospitals, experienced specialists, advanced technology, and significantly lower treatment costs than many Western countries." },
        { question: "How does Med Solution Healthcare work?", answer: "Share your reports, receive opinion and cost guidance, choose a doctor or hospital, then get support for visa invitation, arrival, stay, admission, interpreter help, and follow-up." },
        { question: "Is Med Solution Healthcare's service free?", answer: "Yes. Patients pay the hospital directly. Med Solution Healthcare does not add a patient service fee." },
        { question: "Which hospitals do you work with?", answer: "We coordinate with NABH and JCI accredited hospitals across major Indian cities, including Delhi NCR, Mumbai, Chennai, Bangalore, and other medical hubs." },
        { question: "How much can I save?", answer: "Savings depend on the procedure and hospital, but many patients see treatment estimates that are 60-80% lower than US or UK costs." },
      ])} />
      <EmergencyBanner />
      <HeroSection imageUrl={images.image_home_hero} />
      <CountriesTicker />
      <StatsCounter />
      <BestTestimonials testimonials={testimonials.length > 0 ? testimonials : fallbackTestimonials} />
      <WhoWeAre />
      <TopSpecialties />
      <TreatmentCostShowcase />
      <WhyChooseUs />
      <TravelProcess />
      <FeaturedDoctors doctors={fallbackDoctors.slice(0, 8)} />
      <GetConsultation />
      <FeaturedHospitals hospitals={hospitals.length > 0 ? hospitals : fallbackHospitals.slice(0, 12)} />
      <CostComparison imageUrl={images.image_home_cost} />

      <QuickInquiryForm />
      <PatientSupportServices imageUrl={images.image_home_support} />
      <InsuranceLogos insurances={insurances.length > 0 ? insurances : fallbackInsurances} />
      <MedicalCareGallery images={images} />
      <FAQSection />
      <NewsletterSignup />
    </>
  );
}
