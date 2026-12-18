import { casePage } from "@/lib/pages";

const page = casePage("ru");

// Static export: все кейсы пребилдятся, неизвестные slug → 404.
export const dynamicParams = false;
export const generateStaticParams = page.generateStaticParams;
export const generateMetadata = page.generateMetadata;
export default page.Page;
