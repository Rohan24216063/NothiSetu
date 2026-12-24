import type { Bilingual } from "./assistant";
export const bi = (bn: string, en: string): Bilingual => ({ bn, en });
export type DocumentType =
  "birth" | "nid" | "ssc" | "hsc" | "passport" | "driving";
export type DocumentStatus = "ok" | "warning" | "mismatch" | "missing";
export const fieldKeys = [
  "name",
  "father",
  "mother",
  "dob",
  "address",
] as const;
export type FieldKey = (typeof fieldKeys)[number];
export type DocumentField = {
  value: Bilingual;
  status: "ok" | "warning" | "mismatch";
};
export type CitizenDocument = {
  id: string;
  type: DocumentType;
  title: Bilingual;
  issuer: Bilingual;
  status: DocumentStatus;
  checked: number;
  fields: Record<FieldKey, DocumentField>;
  added?: boolean;
};
export const docTypes: {
  type: DocumentType;
  title: Bilingual;
  issuer: Bilingual;
}[] = [
  {
    type: "birth",
    title: bi("জন্মসনদ", "Birth certificate"),
    issuer: bi("স্থানীয় নিবন্ধকের কার্যালয়", "Local registrar’s office"),
  },
  {
    type: "nid",
    title: bi("জাতীয় পরিচয়পত্র", "National identity card"),
    issuer: bi("বাংলাদেশ নির্বাচন কমিশন", "Bangladesh Election Commission"),
  },
  {
    type: "ssc",
    title: bi("SSC সনদ", "SSC certificate"),
    issuer: bi(
      "মাধ্যমিক ও উচ্চমাধ্যমিক শিক্ষা বোর্ড",
      "Board of Intermediate & Secondary Education",
    ),
  },
  {
    type: "hsc",
    title: bi("HSC সনদ", "HSC certificate"),
    issuer: bi(
      "মাধ্যমিক ও উচ্চমাধ্যমিক শিক্ষা বোর্ড",
      "Board of Intermediate & Secondary Education",
    ),
  },
  {
    type: "passport",
    title: bi("পাসপোর্ট", "Passport"),
    issuer: bi(
      "ইমিগ্রেশন ও পাসপোর্ট অধিদপ্তর",
      "Department of Immigration & Passports",
    ),
  },
  {
    type: "driving",
    title: bi("ড্রাইভিং লাইসেন্স", "Driving licence"),
    issuer: bi(
      "বাংলাদেশ সড়ক পরিবহন কর্তৃপক্ষ",
      "Bangladesh Road Transport Authority",
    ),
  },
];
export const fieldLabels: Record<FieldKey, Bilingual> = {
  name: bi("নাম", "Name"),
  father: bi("পিতার নাম", "Father’s name"),
  mother: bi("মায়ের নাম", "Mother’s name"),
  dob: bi("জন্মতারিখ", "Date of birth"),
  address: bi("ঠিকানা", "Address"),
};
export function makeDocument(
  type: DocumentType,
  added = false,
): CitizenDocument {
  const meta = docTypes.find((d) => d.type === type)!;
  const fields: Record<FieldKey, DocumentField> = {
    name: { value: bi("মোঃ রাকিবুল হাসান", "Md. Rakibul Hasan"), status: "ok" },
    father: { value: bi("মোঃ আব্দুল করিম", "Md. Abdul Karim"), status: "ok" },
    mother: {
      value: bi(
        type === "ssc" ? "রহিমা বেগম" : "মোছাঃ রহিমা বেগম",
        type === "ssc" ? "Rahima Begum" : "Mst. Rahima Begum",
      ),
      status: type === "ssc" ? "mismatch" : "ok",
    },
    dob: { value: bi("১৫ মার্চ ২০০০", "15 March 2000"), status: "ok" },
    address: {
      value: bi(
        type === "passport" ? "ঢাকা (অসম্পূর্ণ)" : "মিরপুর, ঢাকা",
        type === "passport" ? "Dhaka (incomplete)" : "Mirpur, Dhaka",
      ),
      status: type === "passport" ? "warning" : "ok",
    },
  };
  return {
    id: added ? crypto.randomUUID() : type,
    type,
    title: meta.title,
    issuer: meta.issuer,
    status:
      type === "ssc"
        ? "mismatch"
        : type === "passport"
          ? "warning"
          : type === "driving" && !added
            ? "missing"
            : "ok",
    checked: Date.now(),
    fields,
    added,
  };
}
export const seedDocuments = () => docTypes.map((d) => makeDocument(d.type));
export type FamilyStatus = "ok" | "warning" | "mismatch";
export type FamilyMember = {
  id: string;
  name: Bilingual;
  relation: Bilingual;
  relationKey: string;
  idType: "nid" | "birth";
  number: string;
  status: FamilyStatus;
  x: number;
  y: number;
  parent?: string;
  consent?: boolean;
  added?: boolean;
};
export const relations = [
  { key: "grandfather", label: bi("দাদা", "Grandfather") },
  { key: "grandmother", label: bi("দাদি", "Grandmother") },
  { key: "father", label: bi("বাবা", "Father") },
  { key: "mother", label: bi("মা", "Mother") },
  { key: "self", label: bi("আমি", "Me") },
  { key: "spouse", label: bi("জীবনসঙ্গী", "Spouse") },
  { key: "sibling", label: bi("ভাই / বোন", "Sibling") },
  { key: "child", label: bi("সন্তান", "Child") },
];
export function seedFamily(): FamilyMember[] {
  return [
    {
      id: "grandfather",
      name: bi("আব্দুর রহমান", "Abdur Rahman"),
      relation: bi("দাদা", "Grandfather"),
      relationKey: "grandfather",
      idType: "nid",
      number: "1234560001",
      status: "ok",
      x: 270,
      y: 50,
    },
    {
      id: "grandmother",
      name: bi("সালেহা বেগম", "Saleha Begum"),
      relation: bi("দাদি", "Grandmother"),
      relationKey: "grandmother",
      idType: "nid",
      number: "1234560002",
      status: "ok",
      x: 590,
      y: 50,
    },
    {
      id: "father",
      name: bi("আব্দুল করিম", "Abdul Karim"),
      relation: bi("বাবা", "Father"),
      relationKey: "father",
      idType: "nid",
      number: "1234560003",
      status: "mismatch",
      x: 270,
      y: 245,
      parent: "grandfather",
    },
    {
      id: "mother",
      name: bi("মোছাঃ রহিমা বেগম", "Mst. Rahima Begum"),
      relation: bi("মা", "Mother"),
      relationKey: "mother",
      idType: "nid",
      number: "1234560004",
      status: "warning",
      x: 590,
      y: 245,
    },
    {
      id: "sibling",
      name: bi("রাফিয়া হাসান", "Rafia Hasan"),
      relation: bi("বোন", "Sister"),
      relationKey: "sibling",
      idType: "nid",
      number: "1234560005",
      status: "ok",
      x: 70,
      y: 465,
      parent: "father",
    },
    {
      id: "self",
      name: bi("রাকিব হাসান", "Rakib Hasan"),
      relation: bi("আমি", "Me"),
      relationKey: "self",
      idType: "nid",
      number: "1234567890",
      status: "warning",
      x: 390,
      y: 465,
      parent: "father",
    },
    {
      id: "spouse",
      name: bi("নুসরাত জাহান", "Nusrat Jahan"),
      relation: bi("জীবনসঙ্গী", "Spouse"),
      relationKey: "spouse",
      idType: "nid",
      number: "1234560007",
      status: "ok",
      x: 710,
      y: 465,
    },
    {
      id: "child",
      name: bi("আয়ান হাসান", "Ayan Hasan"),
      relation: bi("সন্তান", "Child"),
      relationKey: "child",
      idType: "birth",
      number: "20201234567890008",
      status: "ok",
      x: 545,
      y: 685,
      parent: "self",
    },
  ];
}
