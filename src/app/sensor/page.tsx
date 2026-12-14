import { SensorApp } from "@/components/sensor/SensorApp";

export const metadata = {
  title: "Sensor | LightProof",
  description: "Use your battery-powered device to record grid power changes.",
};

export default async function SensorPage({ searchParams }: PageProps<"/sensor">) {
  const params = await searchParams;
  const simulate = params.sim === "1";
  const mode = simulate || params.demo === "1" ? "demo" : "real";

  return <SensorApp key={simulate ? "sim" : mode} mode={mode} simulate={simulate} />;
}
