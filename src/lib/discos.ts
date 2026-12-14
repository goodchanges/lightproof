export const DISCOS = [
  { code: "AEDC", name: "AEDC (Abuja)" },
  { code: "BEDC", name: "BEDC (Benin)" },
  { code: "EKEDC", name: "EKEDC (Eko)" },
  { code: "EEDC", name: "EEDC / MainPower (Enugu)" },
  { code: "IBEDC", name: "IBEDC (Ibadan)" },
  { code: "IE", name: "Ikeja Electric" },
  { code: "JED", name: "JED (Jos)" },
  { code: "KAEDCO", name: "Kaduna Electric" },
  { code: "KEDCO", name: "KEDCO (Kano)" },
  { code: "PHED", name: "PHED (Port Harcourt)" },
  { code: "YEDC", name: "YEDC (Yola)" },
  { code: "ABA", name: "Aba Power" },
  { code: "OTHER", name: "Other" },
] as const;

export type DiscoCode = (typeof DISCOS)[number]["code"];

export function discoName(code: DiscoCode): string {
  return DISCOS.find((disco) => disco.code === code)!.name;
}
