import { useEffect, useRef, useState } from "react";
import type { ConfirmationResult, RecaptchaVerifier, User } from "firebase/auth";
import { ArrowRight, LoaderCircle, LockKeyhole, Phone, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { egyptianGrades, normalizeEgyptianPhone, type EgyptianGrade } from "@/lib/phone";

type StudentAuthDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialMode?: "register" | "login";
  initialGrade?: EgyptianGrade;
  onAuthenticated: (user: User) => void;
};

type AuthStage = "details" | "code";

export function StudentAuthDialog({
  open,
  onOpenChange,
  initialMode = "register",
  initialGrade = "أولى ثانوي",
  onAuthenticated,
}: StudentAuthDialogProps) {
  const [mode, setMode] = useState(initialMode);
  const [stage, setStage] = useState<AuthStage>("details");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [grade, setGrade] = useState<EgyptianGrade>(initialGrade);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null);
  const recaptchaElement = useRef<HTMLDivElement>(null);
  const verifier = useRef<RecaptchaVerifier | null>(null);
  const normalizedPhone = normalizeEgyptianPhone(phone);

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setGrade(initialGrade);
    }
  }, [initialGrade, initialMode, open]);

  useEffect(() => {
    if (!open) {
      verifier.current?.clear();
      verifier.current = null;
      setStage("details");
      setConfirmation(null);
      setCode("");
      setError("");
    }
  }, [open]);

  async function sendVerificationCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!normalizedPhone) {
      setError("اكتب رقم موبايل مصري صحيح يبدأ بـ 01.");
      return;
    }
    if (mode === "register" && name.trim().length < 2) {
      setError("اكتب اسمك بالكامل عشان نكمل التسجيل.");
      return;
    }

    setBusy(true);
    try {
      const [{ auth }, { RecaptchaVerifier, signInWithPhoneNumber }] = await Promise.all([
        import("@/lib/firebase"),
        import("firebase/auth"),
      ]);
      if (!recaptchaElement.current) throw new Error("تعذر تحميل التحقق، جرّب مرة تانية.");
      verifier.current?.clear();
      verifier.current = new RecaptchaVerifier(auth, recaptchaElement.current, { size: "invisible" });
      const result = await signInWithPhoneNumber(auth, normalizedPhone, verifier.current);
      setConfirmation(result);
      setStage("code");
    } catch (cause) {
      verifier.current?.clear();
      verifier.current = null;
      const authCode = cause instanceof Error && "code" in cause ? String(cause.code) : "";
      setError(
        authCode === "auth/unauthorized-domain"
          ? "لازم المدرس يضيف عنوان الموقع لقائمة المواقع المسموح بها في Firebase."
          : authCode === "auth/operation-not-allowed"
            ? "تسجيل الموبايل لسه مش متفعّل في إعدادات Firebase."
            : "ماقدرناش نبعت رسالة التأكيد. راجع الرقم وحاول تاني.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!confirmation || !/^\d{6}$/.test(code)) {
      setError("اكتب كود التأكيد المكوّن من ٦ أرقام.");
      return;
    }

    setBusy(true);
    try {
      const [{ db }, { doc, getDoc, serverTimestamp, setDoc }] = await Promise.all([
        import("@/lib/firebase"),
        import("firebase/firestore"),
      ]);
      const credential = await confirmation.confirm(code);
      const profileRef = doc(db, "students", credential.user.uid);
      const profile = await getDoc(profileRef);
      if (mode === "register") {
        const now = serverTimestamp();
        await setDoc(profileRef, {
          name: name.trim(),
          phone: credential.user.phoneNumber,
          grade,
          createdAt: now,
          updatedAt: now,
        });
      } else if (!profile.exists()) {
        setError("الحساب ده لسه مش مسجّل كطالب. اختار «سجّل الآن» الأول.");
        return;
      }
      onAuthenticated(credential.user);
      onOpenChange(false);
    } catch (cause) {
      const authCode = cause instanceof Error && "code" in cause ? String(cause.code) : "";
      setError(
        authCode === "auth/invalid-verification-code"
          ? "الكود مش صحيح. راجعه وجرب تاني."
          : "ماقدرناش نكمّل تسجيل الدخول. اتأكد من الكود وحاول تاني.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent dir="rtl" className="max-h-[92vh] overflow-y-auto rounded-lg border-border p-6 sm:p-8">
        <DialogHeader className="text-right">
          <div className="mb-3 flex size-12 items-center justify-center rounded-lg bg-accent text-primary">
            {stage === "code" ? <LockKeyhole className="size-5" /> : <Phone className="size-5" />}
          </div>
          <DialogTitle className="font-display text-2xl text-foreground">
            {stage === "code" ? "تأكيد رقم الموبايل" : mode === "register" ? "سجّل معانا" : "ادخل لحسابك"}
          </DialogTitle>
          <DialogDescription className="leading-7">
            {stage === "code"
              ? `بعتنالك رسالة فيها كود تأكيد على ${normalizedPhone ?? "رقمك"}`
              : "خطوة بسيطة وتبقى جاهز تبدأ رحلتك في الجغرافيا والتاريخ."}
          </DialogDescription>
        </DialogHeader>

        {stage === "details" ? (
          <form className="mt-3 grid gap-4" onSubmit={sendVerificationCode}>
            {mode === "register" && (
              <label className="grid gap-2 text-sm font-semibold text-foreground">
                الاسم بالكامل
                <span className="relative">
                  <UserRound className="pointer-events-none absolute right-3 top-3 size-4 text-muted-foreground" />
                  <Input
                    autoComplete="name"
                    className="h-11 pr-10"
                    maxLength={80}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="اكتب اسم الطالب"
                    required
                    value={name}
                  />
                </span>
              </label>
            )}
            <label className="grid gap-2 text-sm font-semibold text-foreground">
              رقم الموبايل
              <span className="relative">
                <Phone className="pointer-events-none absolute right-3 top-3 size-4 text-muted-foreground" />
                <Input
                  autoComplete="tel-national"
                  className="h-11 pr-10"
                  dir="ltr"
                  inputMode="numeric"
                  maxLength={11}
                  onChange={(event) => setPhone(event.target.value.replace(/[^\d\s()+-]/g, ""))}
                  placeholder="01XXXXXXXXX"
                  required
                  value={phone}
                />
              </span>
              <span className="text-xs font-normal text-muted-foreground">هنبعتلك كود تأكيد برسالة SMS.</span>
            </label>
            {mode === "register" && (
              <label className="grid gap-2 text-sm font-semibold text-foreground">
                الصف الدراسي
                <select
                  className="h-11 rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  onChange={(event) => setGrade(event.target.value as EgyptianGrade)}
                  value={grade}
                >
                  {egyptianGrades.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>
            )}
            <div ref={recaptchaElement} />
            {error && <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm leading-6 text-destructive">{error}</p>}
            <Button className="h-12 w-full text-base" disabled={busy} type="submit">
              {busy ? <LoaderCircle className="size-4 animate-spin" /> : <Phone className="size-4" />}
              ابعت كود التأكيد
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              {mode === "register" ? "عندك حساب بالفعل؟" : "أول مرة معانا؟"}{" "}
              <button
                className="font-bold text-primary underline-offset-4 hover:underline"
                onClick={() => { setMode(mode === "register" ? "login" : "register"); setError(""); }}
                type="button"
              >
                {mode === "register" ? "ادخل لحسابك" : "سجّل الآن"}
              </button>
            </p>
          </form>
        ) : (
          <form className="mt-3 grid gap-4" onSubmit={verifyCode}>
            <label className="grid gap-2 text-sm font-semibold text-foreground">
              كود التأكيد
              <Input
                autoComplete="one-time-code"
                className="h-14 text-center text-xl tracking-[0.3em]"
                dir="ltr"
                inputMode="numeric"
                maxLength={6}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="••••••"
                required
                value={code}
              />
            </label>
            {error && <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm leading-6 text-destructive">{error}</p>}
            <Button className="h-12 w-full text-base" disabled={busy} type="submit">
              {busy ? <LoaderCircle className="size-4 animate-spin" /> : <LockKeyhole className="size-4" />}
              تأكيد ومتابعة
            </Button>
            <button
              className="mx-auto inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"
              onClick={() => { setStage("details"); setConfirmation(null); setError(""); }}
              type="button"
            >
              <ArrowRight className="size-4" /> تغيير رقم الموبايل
            </button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}