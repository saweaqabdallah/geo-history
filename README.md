# بوابة الجغرافيا والتاريخ

You are a senior full-stack developer. Build a private online learning platform for a teacher's students, written in Arabic (right-to-left) and designed mobile-first.

## 1. Project summary
- Platform name: الجغرافيا والتاريخ (Geography & History Platform)
- Subject: الجغرافيا والتاريخ (Geography and History for Egyptian Secondary stages: الصف الأول، الثاني، والثالث الثانوي)
- Teacher WhatsApp support and payment number: +201011772581
- YouTube channel: https://www.youtube.com/@Geography-history-re1py2yj8n
- TikTok: https://www.tiktok.com/@geography_history2
- Reference sites for the general feel: elsulttan.com, taha-ramadan.com, and nahgelazhar.com/student-portal

## 2. How students get access (important)
There is no online payment gateway.
1. The student registers an account.
2. The student contacts the teacher on WhatsApp (+201011772581) and pays manually (Vodafone Cash, InstaPay, wallet transfer, cash).
3. The teacher sends the student an activation code.
4. The student enters the code on the site and the course unlocks.

Rules for codes:
- Each code unlocks one specific course or month.
- Each code can be used once only.
- Codes are generated in bulk by the teacher from the admin panel (for example: "Month 1, 200 codes"), then exported as a list or CSV so they can be sent on WhatsApp.
- Code redemption MUST be securely validated and tracked.
- Show clear Arabic messages for a wrong code, an already-used code, and success.

## 3. Student features
- Register with name, Egyptian phone number (01XXXXXXXXX), grade (أولى ثانوي، ثانية ثانوي، ثالثة ثانوي) and password. Log in with phone and password.
- A front page with a prominent activation-code box ("فعّل كود الحصة أو الشهر"), a short "how to start" 3-step section, and a list of available courses by grade.
- "My courses" (دوراتي / حصصي) page showing only courses activated by the student.
- Course page: list of lessons (video, PDF handout, exam) with viewers.
- Videos: embedded from external video hosts (YouTube unlisted, Vimeo, Bunny Stream). Do not store video files in database.
- PDF handouts: download/view for students who activated that course.
- Exams: multiple-choice questions with automatic grading, timer, result screen, and score history.

## 4. Admin (teacher) panel
- Secure admin login.
- Course & lesson management: create and edit courses (title, grade, month/term, order, status). Add video links, PDF handouts, or exams.
- Exam builder: add questions, choices, correct answers, time limit.
- Bulk activation code generator: generate codes for a course, track used vs unused, who redeemed each code and when, export to CSV/list.
- Student roster: search by name, phone, grade, see activated courses and scores.
- Device lock reset / student account management.
- Quick statistics: total students, activations per course, average scores.

## 5. Content protection
- Moving dynamic watermark (student's name and phone number) floating over every video player.
- Access rules so students can only view content for courses they unlocked.

## 6. Firebase Configuration
Use the user's Firebase web app credentials:
```javascript
const firebaseConfig = {
  apiKey: "AIzaSyBSs1VkfiFxBpUBV-0MuVbYK2ZQ_yhmJuo",
  authDomain: "geo-history-eg.firebaseapp.com",
  projectId: "geo-history-eg",
  storageBucket: "geo-history-eg.firebasestorage.app",
  messagingSenderId: "859935069359",
  appId: "1:859935069359:web:eee0010266401f26a0f05a",
  measurementId: "G-997L506KBX"
};
```

## 7. Design & UI requirements
- Arabic RTL layout with Egyptian Arabic wording ("فعّل الكود", "سجّل الآن", "ادخل لحسابك", "تواصل واتساب للاشتراك").
- Mobile-first, responsive, large touch targets.
- Chalkboard visual style for the landing page (deep blackboard green `#1B3B2B` / `#163022`, chalk white, warm gold/yellow accents `#F59E0B`), clean high-contrast study area, Arabic typography (Tajawal / Cairo / Reem Kufi).
- Floating WhatsApp support button on all pages linking directly to https://wa.me/201011772581.
- Social media links in header and footer (YouTube: https://www.youtube.com/@Geography-history-re1py2yj8n and TikTok: https://www.tiktok.com/@geography_history2).

Start with Phase 1: Landing page, registration and login with Egyptian phone number, code activation box, course catalog by grade, and teacher admin foundation.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/8c8ccd5a-7b73-451a-8dec-8ad51162b7be).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
