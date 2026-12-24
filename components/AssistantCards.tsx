"use client";
import {
  Check,
  ArrowRight,
  FileText,
  ShieldCheck,
  Clock,
  CircleCheck,
  AlertTriangle,
} from "lucide-react";
import type { AssistantReply, ChatMessage } from "../lib/assistant";
export function AssistantCards({
  reply,
  en,
  approval,
  onApproval,
}: {
  reply: AssistantReply;
  en: boolean;
  approval?: ChatMessage["approval"];
  onApproval?: (v: "approved" | "cancelled") => void;
}) {
  const t = (bn: string, eng: string) => (en ? eng : bn);
  return (
    <div className="sa-rich-cards">
      {reply.kind === "mismatch" && (
        <div
          className="sa-rich-card sa-compare-card"
          data-testid="comparison-card"
        >
          <div className="sa-card-title">
            <ShieldCheck size={16} />
            <strong>
              {t("একই তথ্য, পাশাপাশি", "The same field, side by side")}
            </strong>
            <span>{t("নমুনা", "SAMPLE")}</span>
          </div>
          <div className="sa-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{t("তথ্য", "Field")}</th>
                  <th>NID</th>
                  <th>SSC</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{t("মায়ের নাম", "Mother’s name")}</td>
                  <td>{t("মোছাঃ রহিমা বেগম", "Mst. Rahima Begum")}</td>
                  <td>{t("রহিমা বেগম", "Rahima Begum")}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="sa-card-note">
            <AlertTriangle size={12} />
            {t(
              "উপাধির পার্থক্য · মূল প্রমাণে যাচাই প্রয়োজন",
              "Prefix difference · review original evidence",
            )}
          </p>
        </div>
      )}
      {(reply.kind === "path" || reply.kind === "mismatch") && (
        <div
          className="sa-rich-card sa-path-card"
          data-testid="correction-path"
        >
          <div className="sa-card-title">
            <ArrowRight size={16} />
            <strong>
              {t("আপনার পরবর্তী ছোট পদক্ষেপ", "Your next small steps")}
            </strong>
          </div>
          <ol>
            {[
              t(
                "মূল NID ও SSC সনদ পাশাপাশি মিলিয়ে দেখুন",
                "Compare original NID and SSC certificate",
              ),
              t(
                "সঠিক নামের সমর্থনে প্রমাণ গুছিয়ে নিন",
                "Organize evidence supporting the correct name",
              ),
              t(
                "সংশ্লিষ্ট শিক্ষাবোর্ডের বর্তমান নিয়ম দেখুন",
                "Check current rules with the education board",
              ),
              t(
                "আবেদনের আগে অফিসের নির্দেশনা নিশ্চিত করুন",
                "Confirm office instructions before applying",
              ),
            ].map((s, i) => (
              <li key={s}>
                <span>{i + 1}</span>
                {s}
              </li>
            ))}
          </ol>
        </div>
      )}
      {reply.kind === "cost" && (
        <div className="sa-rich-card sa-cost-card" data-testid="cost-card">
          <div className="sa-card-title">
            <Clock size={16} />
            <strong>
              {t("খরচ ও সময়ের ধারণা", "An initial cost & time estimate")}
            </strong>
            <span>{t("নমুনা", "SAMPLE")}</span>
          </div>
          <div className="sa-cost-grid">
            <div>
              <small>{t("নমুনা খরচ", "Illustrative cost")}</small>
              <strong>{t("৳ ৫০০", "৳ 500")}</strong>
            </div>
            <div>
              <small>{t("নমুনা সময়", "Illustrative time")}</small>
              <strong>{t("৭–১৫ দিন", "7–15 days")}</strong>
            </div>
          </div>
          <p className="sa-card-note">
            {t(
              "সরকারি ফি নয় · বাস্তব ফি ও সময় অফিসে যাচাই করুন",
              "Not an official fee · confirm actual costs and timelines",
            )}
          </p>
        </div>
      )}
      {reply.kind === "checklist" && (
        <div
          className="sa-rich-card sa-checklist-card"
          data-testid="checklist-card"
        >
          <div className="sa-card-title">
            <FileText size={16} />
            <strong>
              {t(
                "প্রস্তুতির নমুনা চেকলিস্ট",
                "Illustrative preparation checklist",
              )}
            </strong>
          </div>
          {[
            t("SSC সনদের কপি", "Copy of SSC certificate"),
            t("মা/বাবার প্রাসঙ্গিক NID-এর কপি", "Relevant parent’s NID copy"),
            t("জন্মনিবন্ধনের কপি", "Birth registration copy"),
            t(
              "সঠিক নামের সমর্থনে প্রাসঙ্গিক প্রমাণ",
              "Relevant supporting evidence for the correct name",
            ),
          ].map((item) => (
            <label key={item}>
              <input type="checkbox" />
              {item}
            </label>
          ))}
          <p className="sa-card-note">
            {t(
              "এটি সরকারি বাধ্যতামূলক তালিকা নয়। কেসভেদে নিয়ম ভিন্ন।",
              "Not an official requirements list. Rules vary by case.",
            )}
          </p>
        </div>
      )}
      {reply.kind === "draft" && (
        <div className="sa-rich-card sa-draft-card" data-testid="draft-card">
          <div className="sa-card-title">
            <FileText size={17} />
            <strong>
              {t(
                "SSC সংশোধন · খসড়া আবেদন",
                "SSC correction · application draft",
              )}
            </strong>
            <span>DEMO</span>
          </div>
          <dl>
            <div>
              <dt>{t("নাগরিক", "Citizen")}</dt>
              <dd>{t("রাকিব হাসান (কাল্পনিক)", "Rakib Hasan (fictional)")}</dd>
            </div>
            <div>
              <dt>{t("সংশোধনের তথ্য", "Field to correct")}</dt>
              <dd>{t("মায়ের নাম", "Mother’s name")}</dd>
            </div>
            <div>
              <dt>{t("প্রস্তাবিত বানান", "Proposed spelling")}</dt>
              <dd>{t("মোছাঃ রহিমা বেগম", "Mst. Rahima Begum")}</dd>
            </div>
          </dl>
          <p className="sa-card-note">
            {t(
              "ডেমো অনুমতি: কেবল স্থানীয় খসড়া প্রস্তুতি সম্পন্ন হবে। কোথাও জমা হবে না।",
              "Demo approval: only completes local draft preparation. Nothing is submitted.",
            )}
          </p>
          {approval === "approved" ? (
            <div className="sa-approval-result">
              <CircleCheck size={17} />
              {t(
                "অনুমতি পেয়েছি। ডেমো খসড়া প্রস্তুত। কোনো আবেদন জমা হয়নি।",
                "Approved. Demo draft ready. No application was submitted.",
              )}
            </div>
          ) : approval === "cancelled" ? (
            <div className="sa-approval-result cancelled">
              {t(
                "বাতিল করেছেন। কোনো পদক্ষেপ নেওয়া হয়নি।",
                "Cancelled. No action was taken.",
              )}
            </div>
          ) : (
            <div className="sa-approval-actions">
              <button onClick={() => onApproval?.("approved")}>
                <Check size={15} />
                {t("অনুমতি দিন", "Approve")}
              </button>
              <button onClick={() => onApproval?.("cancelled")}>
                {t("বাতিল", "Cancel")}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
