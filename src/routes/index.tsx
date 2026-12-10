import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { ArrowLeft, BookOpenCheck, Compass, GraduationCap, KeyRound, Map, Menu, Play, ShieldCheck, Youtube } from "lucide-react";
import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";

import chalkboardMap from "@/assets/chalkboard-map.jpg";
import { StudentAuthDialog } from "@/components/student-auth-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { egyptianGrades, type EgyptianGrade } from "@/lib/phone";

const courses = [
  ["أولى ثانوي", "جغرافيا", "أساسيات الجغرافيا", "bg-emerald-100"],
  ["أولى ثانوي", "تاريخ", "مصر من فجر التاريخ", "bg-amber-100"],
  ["ثانية ثانوي", "جغرافيا", "جغرافية التنمية", "bg-sky-100"],
  ["ثانية ثانوي", "تاريخ", "التاريخ الإسلامي", "bg-rose-100"],
  ["ثالثة ثانوي", "جغرافيا", "جغرافية العالم الحديث", "bg-teal-100"],
  ["ثالثة ثانوي", "تاريخ", "مصر والعالم الحديث", "bg-yellow-100"],
  ["رابعة ابتدائي", "جغرافيا", "بلدي مصر", "bg-sky-100"],
  ["خامسة ابتدائي", "تاريخ", "حكايات من تاريخنا", "bg-amber-100"],
  ["سادسة ابتدائي", "جغرافيا", "أفريقيا موطننا", "bg-teal-100"],
  ["أولى إعدادي", "جغرافيا", "رحلة حول العالم", "bg-cyan-100"],
  ["ثانية إعدادي", "تاريخ", "عصور من تاريخ مصر", "bg-orange-100"],
  ["ثالثة إعدادي", "تاريخ", "مصر الحديثة", "bg-yellow-100"],
];

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "الجغرافيا والتاريخ | اتعلمها كأنك بتعيشها" },
    { name: "description", content: "حصص ومراجعات الجغرافيا والتاريخ لكل المراحل الدراسية. سجّل وفعّل كودك وابدأ التعلم." },
    { property: "og:title", content: "الجغرافيا والتاريخ" },
    { property: "og:description", content: "رحلتك في الجغرافيا والتاريخ تبدأ من هنا." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Index,
});

function Index() {
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"register" | "login">("register");
  const [user, setUser] = useState<User | null>(null);
  const [name, setName] = useState("");
  const [grade, setGrade] = useState("الكل");
  const [code, setCode] = useState("");
  const [codeMessage, setCodeMessage] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    void import("@/lib/firebase").then(({ auth }) => {
      unsubscribe = onAuthStateChanged(auth, async (current) => {
        setUser(current);
        if (!current) { setName(""); return; }
        try {
          const { db } = await import("@/lib/firebase");
          const snapshot = await getDoc(doc(db, "students", current.uid));
          setName(snapshot.exists() ? String(snapshot.data()["name"] ?? "") : "");
        } catch { setName(""); }
      });
    });
    return () => unsubscribe?.();
  }, []);

  function openAuth(mode: "register" | "login", requestedGrade?: string) {
    setAuthMode(mode);
    if (requestedGrade && egyptianGrades.includes(requestedGrade as EgyptianGrade)) setGrade(requestedGrade);
    setAuthOpen(true);
    setMobileOpen(false);
  }

  async function handleSignOut() {
    const { auth } = await import("@/lib/firebase");
    await signOut(auth);
  }

  function activate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) {
      setCodeMessage("سجّل دخولك الأول عشان تفعّل كودك.");
      openAuth("login");
    } else if (code.trim().length < 5) {
      setCodeMessage("راجع الكود واكتب الحروف والأرقام زي ما وصلولك.");
    } else {
      setCodeMessage("تفعيل الأكواد هيتاح بعد تجهيز التحقق الآمن في إعدادات المدرّس.");
    }
  }

  return <div className="min-h-screen bg-background text-foreground" dir="rtl">
    <div className="bg-board-deep px-4 py-2 text-center text-xs text-chalk sm:text-sm">للاستفسار والاشتراك <span className="mx-2 text-gold">•</span><a className="font-bold text-gold" href="https://wa.me/201011772581" target="_blank" rel="noreferrer">كلمنا على واتساب</a><span className="mx-2 text-gold">|</span>حصص الجغرافيا والتاريخ لكل المراحل</div>
    <header className="relative z-20 border-b border-border bg-background">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <a className="flex items-center gap-3" href="#home"><span className="flex size-10 items-center justify-center rounded-md bg-board text-gold"><Compass className="size-5" /></span><span><span className="block font-display font-bold text-board">الجغرافيا والتاريخ</span><span className="text-[10px] text-muted-foreground">رحلتك في المعرفة تبدأ هنا</span></span></a>
        <nav className="hidden items-center gap-7 text-sm font-semibold text-foreground/75 lg:flex"><a href="#home">الرئيسية</a><a href="#courses">المراحل الدراسية</a><a href="#steps">ابدأ إزاي؟</a><a href="#footer">تواصل معانا</a></nav>
        <div className="hidden items-center gap-2 sm:flex">{user ? <><span className="max-w-36 truncate text-sm font-semibold text-board">أهلاً {name || "يا بطل"}</span><Button onClick={handleSignOut} variant="outline">خروج</Button></> : <><Button onClick={() => openAuth("login")} variant="ghost">ادخل لحسابك</Button><Button onClick={() => openAuth("register")}>سجّل الآن <ArrowLeft /></Button></>}</div>
        <Button aria-label="القائمة" className="sm:hidden" onClick={() => setMobileOpen(!mobileOpen)} size="icon" variant="outline"><Menu /></Button>
      </div>
      {mobileOpen && <nav className="absolute inset-x-0 top-full grid gap-2 border-b border-border bg-background p-4 shadow-lg sm:hidden"><a className="py-2" href="#courses" onClick={() => setMobileOpen(false)}>المراحل الدراسية</a><a className="py-2" href="#steps" onClick={() => setMobileOpen(false)}>ابدأ إزاي؟</a><Button onClick={() => openAuth(user ? "login" : "register")}>{user ? "حسابي" : "سجّل الآن"}</Button></nav>}
    </header>

    <main>
      <section className="relative isolate overflow-hidden bg-board text-chalk" id="home">
        <img alt="خريطة مصر ونهر النيل مرسومان بالطباشير على السبورة" className="absolute inset-0 -z-20 h-full w-full object-cover" height={1024} src={chalkboardMap} width={1536} />
        <div className="absolute inset-0 -z-10 bg-gradient-to-l from-board/95 via-board/85 to-board-deep/65" />
        <div className="mx-auto grid min-h-[650px] max-w-7xl content-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.08fr_0.92fr] lg:items-center">
          <div className="max-w-2xl"><span className="inline-flex items-center gap-2 border border-chalk/25 bg-board/60 px-3 py-2 text-sm text-gold">تعليم يخلّي المعلومة تعيش معاك</span><h1 className="mt-6 font-display text-4xl font-bold leading-[1.35] sm:text-5xl">الجغرافيا والتاريخ<span className="mt-2 block text-gold">اتعلمها كأنك بتعيشها</span></h1><p className="mt-5 max-w-lg text-base leading-8 text-chalk/80 sm:text-lg">من أول خريطة لحد أهم لحظة في التاريخ… شرح بسيط، مراجعات مركزة، ومتابعة تخليك دايمًا سابق.</p><div className="mt-8 flex flex-wrap gap-3"><Button className="h-12 bg-gold px-6 text-base font-bold text-board-deep hover:bg-gold/90" onClick={() => openAuth("register")}>سجّل وابدأ رحلتك <ArrowLeft /></Button><Button asChild className="h-12 border-chalk/30 bg-chalk/10 text-chalk hover:bg-chalk/15" variant="outline"><a href="#courses">شوف المراحل</a></Button></div><div className="mt-8 flex flex-wrap gap-5 text-sm text-chalk/80"><span>✓ ابتدائي وإعدادي وثانوي</span><span>✓ شرح ومراجعات</span></div></div>
          <div className="w-full max-w-md justify-self-center lg:justify-self-end"><form className="border border-chalk/25 bg-board-deep/90 p-5 shadow-2xl backdrop-blur-sm sm:p-7" onSubmit={activate}><div className="mb-5 flex items-start justify-between gap-4"><div><h2 className="font-display text-xl font-bold sm:text-2xl">فعّل كود الحصة أو الشهر</h2><p className="mt-2 text-sm leading-6 text-chalk/70">معاك كود التفعيل؟ اكتبه وابدأ دراستك.</p></div><span className="flex size-11 items-center justify-center bg-gold/15 text-gold"><KeyRound /></span></div><label className="sr-only" htmlFor="activation-code">كود التفعيل</label><Input autoCapitalize="characters" className="h-12 border-chalk/25 bg-chalk/10 text-center font-mono tracking-widest text-chalk placeholder:font-sans placeholder:tracking-normal placeholder:text-chalk/45 focus-visible:ring-gold" dir="ltr" id="activation-code" maxLength={32} onChange={(e) => { setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, "")); setCodeMessage(""); }} placeholder="اكتب كود التفعيل" value={code} />{codeMessage && <p className="mt-3 text-sm leading-6 text-gold" role="status">{codeMessage}</p>}<Button className="mt-4 h-12 w-full bg-gold text-base font-bold text-board-deep hover:bg-gold/90" type="submit"><ShieldCheck /> فعّل الكود</Button><div className="mt-5 border-t border-chalk/15 pt-4 text-center"><p className="text-xs leading-6 text-chalk/65">لسه ما اشتركتش؟ ادفع للمدرس بالطريقة المناسبة ليك وخد كود التفعيل.</p><a className="mt-2 inline-block text-sm font-bold text-gold hover:underline" href="https://wa.me/201011772581" target="_blank" rel="noreferrer">تواصل واتساب للاشتراك ↗</a></div></form><p className="mt-4 flex items-center justify-center gap-2 text-xs text-chalk/65"><ShieldCheck className="size-4 text-gold" /> أكوادك مخصصة ليك ومش بتتكرر</p></div>
        </div>
      </section>

      <section className="border-b border-border bg-background" id="steps"><div className="mx-auto max-w-7xl px-4 py-14 sm:px-6"><p className="text-sm font-bold text-earth">بكل سهولة</p><h2 className="mt-2 font-display text-2xl font-bold text-board sm:text-3xl">٣ خطوات وتبقى جاهز</h2><div className="mt-8 grid gap-0 sm:grid-cols-3">{[["٠١", "سجّل بياناتك", "اكتب اسمك ورقم موبايلك واختار صفك الدراسي.", "١"], ["٠٢", "تواصل مع المدرّس", "اسأل على الاشتراك وادفع بالطريقة المناسبة ليك.", "٢"], ["٠٣", "فعّل كودك", "اكتب الكود اللي وصلك وافتح حصتك أو شهرك.", "٣"]].map(([n, title, text, icon], i) => <article className={`border-b border-border py-6 sm:px-6 sm:py-4 ${i === 1 ? "sm:border-x" : ""}`} key={n}><div className="flex items-center gap-4"><span className="flex size-12 items-center justify-center rounded-md bg-accent text-xl font-bold text-primary">{icon}</span><div><p className="text-xs font-bold text-earth">الخطوة {n}</p><h3 className="mt-1 font-display text-lg font-bold">{title}</h3></div></div><p className="mt-4 text-sm leading-7 text-muted-foreground">{text}</p></article>)}</div></div></section>

      <section className="bg-secondary/45" id="courses"><div className="mx-auto max-w-7xl px-4 py-14 sm:px-6"><div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-sm font-bold text-earth">اختار صفك</p><h2 className="mt-2 font-display text-2xl font-bold text-board sm:text-3xl">محتوى مناسب لمرحلتك</h2><p className="mt-2 text-sm leading-7 text-muted-foreground">حصص في الجغرافيا والتاريخ لكل صف دراسي.</p></div><div className="flex flex-wrap gap-2" role="group" aria-label="تصفية حسب الصف">{["الكل", ...egyptianGrades].map((g) => <Button aria-pressed={grade === g} className="h-9 px-3 text-xs" key={g} onClick={() => setGrade(g)} variant={grade === g ? "default" : "outline"}>{g}</Button>)}</div></div><div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{courses.filter((c) => grade === "الكل" || c[0] === grade).map(([g, subject, title, tint]) => <article className="border border-border bg-card transition-colors hover:border-primary/35" key={`${g}-${subject}`}><div className={`relative flex h-36 items-center justify-between ${tint} px-6`}><div><span className="bg-card/75 px-2.5 py-1 text-xs font-bold text-board">الترم الأول</span><p className="mt-4 font-display text-lg font-bold text-board">{subject}</p></div>{subject === "جغرافيا" ? <Map className="size-16 text-board/20" /> : <Compass className="size-16 text-board/20" />}<span className="absolute bottom-3 left-4 text-xs font-semibold text-board/65">{g}</span></div><div className="flex min-h-24 items-center justify-between gap-3 px-5 py-4"><div><p className="font-display font-bold">{title}</p><p className="mt-2 text-xs text-muted-foreground">محتوى شرح ومراجعة</p></div><Button aria-label={`سجّل لصف ${g}`} className="size-10 shrink-0 rounded-full" onClick={() => openAuth("register", g)} size="icon" variant="outline"><ArrowLeft /></Button></div></article>)}</div><p className="mt-5 text-xs text-muted-foreground">المواد والمواعيد تتحدد حسب جدول المدرّس.</p></div></section>

      <section className="border-y border-board/10 bg-background"><div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_auto] lg:items-center"><div className="flex items-start gap-4"><div className="hidden size-14 items-center justify-center rounded-lg bg-board text-gold sm:flex"><BookOpenCheck /></div><div><p className="text-sm font-bold text-earth">مستعد تبدأ؟</p><h2 className="mt-2 font-display text-2xl font-bold text-board">خلّي التاريخ والجغرافيا أقرب وأسهل</h2><p className="mt-2 text-sm leading-7 text-muted-foreground">سجّل حسابك، اختار صفك، وكلم المدرّس علشان تعرف تفاصيل الاشتراك.</p></div></div><div className="flex flex-wrap gap-3"><Button className="h-11" onClick={() => openAuth("register")}><GraduationCap /> سجّل الآن</Button><Button asChild className="h-11" variant="outline"><a href="https://wa.me/201011772581" target="_blank" rel="noreferrer">تواصل واتساب</a></Button></div></div></section>
    </main>

    <footer className="bg-board-deep text-chalk" id="footer"><div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1fr_auto] md:items-center"><div><a className="inline-flex items-center gap-3 font-display text-lg font-bold" href="#home"><Compass className="text-gold" /> الجغرافيا والتاريخ</a><p className="mt-3 text-sm text-chalk/65">مع بعض هنكتشف حكايات الأماكن والأزمنة.</p></div><div className="flex flex-wrap gap-5 text-sm text-chalk/80"><a className="inline-flex items-center gap-2 hover:text-gold" href="https://www.youtube.com/@Geography-history-re1py2yj8n" target="_blank" rel="noreferrer"><Youtube className="size-4" /> يوتيوب</a><a className="inline-flex items-center gap-2 hover:text-gold" href="https://www.tiktok.com/@geography_history2" target="_blank" rel="noreferrer"><Play className="size-4" /> تيك توك</a><a className="hover:text-gold" href="https://wa.me/201011772581" target="_blank" rel="noreferrer">واتساب</a></div><div className="border-t border-chalk/15 pt-5 text-xs text-chalk/55 md:col-span-2">© {new Date().getFullYear()} الجغرافيا والتاريخ — بالتوفيق في رحلتك الدراسية.</div></div></footer>
    <a aria-label="تواصل مع المدرّس على واتساب" className="fixed bottom-5 left-5 z-30 flex size-14 items-center justify-center rounded-full bg-emerald-600 text-2xl text-white shadow-lg" href="https://wa.me/201011772581" target="_blank" rel="noreferrer">◉</a>
    <StudentAuthDialog initialGrade={egyptianGrades.includes(grade as EgyptianGrade) ? grade as EgyptianGrade : "أولى ثانوي"} initialMode={authMode} onAuthenticated={setUser} onOpenChange={setAuthOpen} open={authOpen} />
  </div>;
}