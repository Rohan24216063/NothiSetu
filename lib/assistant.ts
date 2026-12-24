/** Demo transport adapter. Replace ONLY getAssistantReply with a server request to
 * FastAPI/LangGraph later; keep the UI's typed reply contract. Never put secrets here. */
export type Bilingual = { bn: string; en: string };
export type AssistantMode = "ask" | "agent";
export type ReplyKind =
  | "mismatch"
  | "path"
  | "cost"
  | "checklist"
  | "draft"
  | "fallback";
export type Evidence = {
  document: string;
  field: Bilingual;
  value: Bilingual;
  confidence: number;
  rule: Bilingual;
};
export type AssistantReply = {
  text: Bilingual;
  kind: ReplyKind;
  evidence: Evidence[];
  demo: true;
};
export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text?: string;
  reply?: AssistantReply;
  status?: "thinking" | "streaming" | "complete" | "stopped" | "error";
  shown?: number;
  vote?: "up" | "down";
  approval?: "pending" | "approved" | "cancelled";
  attachments?: string[];
  mode?: AssistantMode;
};
export type Conversation = {
  id: string;
  title: Bilingual;
  updated: number;
  messages: ChatMessage[];
};
export const pick = (v: Bilingual, en: boolean) => (en ? v.en : v.bn);
const both = (bn: string, en: string): Bilingual => ({ bn, en });
export const suggestions: Bilingual[] = [
  both("আমার নথিতে কোথায় অমিল আছে?", "Where do my documents differ?"),
  both(
    "SSC সনদে মায়ের নাম ঠিক করব কীভাবে?",
    "How can I correct my mother’s name on SSC?",
  ),
  both(
    "সংশোধন করতে কত খরচ আর কত সময় লাগবে?",
    "How much will a correction cost and how long?",
  ),
  both(
    "কী কী কাগজ লাগবে তার একটা তালিকা দাও",
    "Give me a checklist of documents I may need",
  ),
];
const evidence: Evidence[] = [
  {
    document: "NID · নমুনা / Sample",
    field: both("মায়ের নাম", "Mother’s name"),
    value: both("মোছাঃ রহিমা বেগম", "Mst. Rahima Begum"),
    confidence: 96,
    rule: both(
      "উপাধি বাদ দিয়ে নাম তুলনা; মূল প্রমাণে মানবীয় যাচাই প্রয়োজন।",
      "Compare names after normalizing prefixes; human review of original evidence is required.",
    ),
  },
  {
    document: "SSC · নমুনা / Sample",
    field: both("মায়ের নাম", "Mother’s name"),
    value: both("রহিমা বেগম", "Rahima Begum"),
    confidence: 91,
    rule: both(
      "NID ও SSC-তে উপাধির পার্থক্য সম্ভাব্য অমিল হিসেবে দেখানো হয়েছে।",
      "A difference in prefixes between NID and SSC is flagged as a possible discrepancy.",
    ),
  },
];
/** Scripted demo only: no model, government API, file upload or real verification. */
export async function getAssistantReply({
  question,
  mode,
  signal,
}: {
  question: string;
  mode: AssistantMode;
  signal?: AbortSignal;
}): Promise<AssistantReply> {
  await new Promise<void>((resolve, reject) => {
    const done = () => {
      signal?.removeEventListener("abort", abort);
      resolve();
    };
    const timer = setTimeout(done, 550);
    const abort = () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    };
    if (signal?.aborted) abort();
    else signal?.addEventListener("abort", abort, { once: true });
  });
  let kind: ReplyKind = "fallback";
  if (mode === "agent") kind = "draft";
  else if (/কাগজ|তালিকা|checklist|documents.*need|papers|list/i.test(question))
    kind = "checklist";
  else if (/খরচ|সময়|cost|how long|time|fee/i.test(question)) kind = "cost";
  else if (
    /কীভাবে|কিভাবে|ঠিক কর|সংশোধন|how.*correct|steps|correction/i.test(question)
  )
    kind = "path";
  else if (/অমিল|নাম|মিল|differ|mismatch|name|compare/i.test(question))
    kind = "mismatch";
  const texts: Record<ReplyKind, Bilingual> = {
    mismatch: both(
      "### একটি ছোট পার্থক্য, একটু খেয়াল করুন\nনমুনা **NID** ও **SSC সনদে** মায়ের নামের উপাধি আলাদা। এটি সম্ভাব্য অমিলের সংকেত—পরিচয় বা জালিয়াতির সিদ্ধান্ত নয়।\n\nনিচে পাশাপাশি তুলনা দিলাম। মূল নথি মিলিয়ে সংশ্লিষ্ট অফিসের কাছে পরবর্তী ধাপ নিশ্চিত করুন।",
      "### A small difference worth reviewing\nThe sample **NID** and **SSC certificate** use different prefixes for your mother’s name. This is a possible discrepancy—not an identity or fraud determination.\n\nCompare the fields below. Review originals and confirm the next step with the relevant office.",
    ),
    path: both(
      "### ধাপে ধাপে, সহজ করে\nSSC সনদে নাম সংশোধনের জন্য একটি **নমুনা পথ** দেখাচ্ছি। কোন নথির তথ্য সঠিক, সেটি আগে মূল প্রমাণ দিয়ে নিশ্চিত করুন।\n\nআপনার শিক্ষাবোর্ডের বর্তমান নিয়ম ও প্রয়োজনীয়তা যাচাই করুন। এখানে কোনো আবেদন জমা দেওয়া হচ্ছে না।",
      "### One step at a time\nHere is an **illustrative route** for correcting a name on an SSC certificate. First establish the correct information using original evidence.\n\nVerify current requirements with your education board. No application is being submitted here.",
    ),
    cost: both(
      "### আগে একটি ধারণা নিন\nনিচের খরচ ও সময় **সম্পূর্ণ নমুনা**; এগুলো সরকারি ফি বা সময়সীমা নয়। কেস ও কর্তৃপক্ষ অনুযায়ী বদলাতে পারে।\n\nচূড়ান্ত সিদ্ধান্তের আগে সংশ্লিষ্ট অফিসের প্রকাশিত ফি ও নিয়ম দেখুন।",
      "### Get an initial picture\nThe costs and times below are **illustrative only**, not official fees or deadlines. They vary by case and authority.\n\nCheck the relevant office’s published fees and rules before deciding.",
    ),
    checklist: both(
      "### প্রস্তুতির ছোট চেকলিস্ট\nনথি গুছিয়ে রাখলে পরের পদক্ষেপ সহজ হয়। নিচের তালিকা **নমুনা প্রস্তুতি**, কোনো বাধ্যতামূলক সরকারি তালিকা নয়।\n\nআপনার কেসে অতিরিক্ত প্রমাণ লাগবে কি না শিক্ষাবোর্ডের কাছে নিশ্চিত করুন। এই ডেমোতে আসল নথি দেবেন না।",
      "### A small preparation checklist\nOrganized documents can make the next step easier. This is an **illustrative preparation list**, not an official requirement list.\n\nConfirm case-specific evidence with your board. Do not attach real documents to this demo.",
    ),
    draft: both(
      "### আপনার জন্য একটি খসড়া\nকাল্পনিক তথ্য দিয়ে SSC সনদে মায়ের নাম সংশোধনের **নমুনা আবেদন** সাজিয়েছি।\n\nনিচের তথ্য দেখে স্পষ্ট অনুমতি দিন অথবা বাতিল করুন। অনুমতি দিলেও শুধু এই ব্রাউজারে ডেমো ধাপ সম্পন্ন হবে—কোনো অফিসে কিছু জমা বা পাঠানো হবে না।",
      "### A draft for your review\nI prepared a **sample application** to correct a mother’s name on an SSC certificate using fictional information.\n\nReview it and explicitly approve or cancel. Approval only completes a local demo step—nothing is sent or submitted to any office.",
    ),
    fallback: both(
      "### আমি সেতু, আপনার ডেমো সহকারী\nনথির অমিল, SSC সংশোধনের ধাপ, নমুনা খরচ-সময় ও কাগজের তালিকা নিয়ে সাহায্য করতে পারি।\n\nএই সংস্করণে উত্তর **স্ক্রিপ্টেড**, বাস্তব AI বা সরকারি ডাটাবেস যুক্ত নয়। উপরের কোনো প্রশ্ন করুন, অথবা আরও নির্দিষ্ট করে বলুন।",
      "### I’m Setu, your demo assistant\nI can show document comparisons, SSC correction steps, illustrative costs and preparation checklists.\n\nReplies here are **scripted**. There is no live AI or government database connection. Try a suggested question or be more specific.",
    ),
  };
  return {
    kind,
    text: texts[kind],
    evidence: kind === "fallback" ? [] : evidence,
    demo: true,
  };
}
export function seedConversations(): Conversation[] {
  const now = Date.now();
  return [
    {
      id: "sample-today",
      title: both("নামের বানান নিয়ে প্রশ্ন", "A question about name spelling"),
      updated: now - 3600000,
      messages: [
        { id: "sample-q1", role: "user", text: "নামের অমিল কীভাবে বুঝব?" },
        {
          id: "sample-a1",
          role: "assistant",
          status: "complete",
          reply: {
            kind: "mismatch",
            text: both(
              "### নমুনা নথির তুলনা\nNID ও SSC-তে মায়ের নামের উপাধির পার্থক্য আছে। মূল নথি মিলিয়ে মানুষের যাচাই জরুরি।",
              "### Sample document comparison\nThe mother’s name prefix differs between NID and SSC. A human must review the originals.",
            ),
            evidence,
            demo: true,
          },
        },
      ],
    },
    {
      id: "sample-yesterday",
      title: both("সংশোধনের প্রস্তুতি", "Preparing for a correction"),
      updated: now - 86400000,
      messages: [
        { id: "sample-q2", role: "user", text: "কী কী কাগজ লাগবে?" },
        {
          id: "sample-a2",
          role: "assistant",
          status: "complete",
          reply: {
            kind: "checklist",
            text: both(
              "### প্রস্তুতির নমুনা তালিকা\nনিচের কাগজগুলো গুছিয়ে রাখতে পারেন। বর্তমান নিয়ম কর্তৃপক্ষের কাছে নিশ্চিত করুন।",
              "### Illustrative preparation list\nOrganize these documents and confirm the current rules with the authority.",
            ),
            evidence,
            demo: true,
          },
        },
      ],
    },
    {
      id: "sample-week",
      title: both("নমুনা খরচ ও সময়", "Illustrative cost and time"),
      updated: now - 3 * 86400000,
      messages: [
        { id: "sample-q3", role: "user", text: "খরচ কত হতে পারে?" },
        {
          id: "sample-a3",
          role: "assistant",
          status: "complete",
          reply: {
            kind: "cost",
            text: both(
              "### একটি নমুনা ধারণা\nএগুলো সরকারি ফি নয়। অফিসের বর্তমান ফি যাচাই করুন।",
              "### An illustrative estimate\nThese are not official fees. Check current fees with the office.",
            ),
            evidence,
            demo: true,
          },
        },
      ],
    },
  ];
}
