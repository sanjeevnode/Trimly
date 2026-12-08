import Homepage from "@/components/custom/HomePage";

export default function page() {
  return (
    <Homepage baseUrl={process.env.BASE_URL} />
  )
}
