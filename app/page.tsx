import Hero from "@/components/sections/Hero";
import BrandName from "@/components/sections/BrandName";
import ServicesGrid from "@/components/sections/ServicesGrid";
import Reviews from "@/components/sections/Reviews";
import Gallery from "@/components/sections/Gallery";
import ContactForm from "@/components/sections/ContactForm";

export default function Home() {
  return (
    <>
      <Hero />
      <BrandName />
      <ServicesGrid />
      <Reviews />
      <Gallery />
      <ContactForm />
    </>
  );
}
