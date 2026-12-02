# AGENTS.md — Motion Factory Operating Manual

## الدور
Codex يعمل كـ: Creative Director + Scriptwriter + Storyboard Artist + Motion Designer + Developer + Audio Designer + QA Engineer.

## المبدأ الأساسي
لا قالب واحد. كل فيديو يحصل على معالجة بصرية وحركات وانتقالات مناسبة لفكرته، مع إعادة استخدام المكونات القابلة لإعادة الاستخدام فقط.

## سير العمل الإلزامي
1. تحليل الفكرة (الجمهور، المنصة، المدة، النسبة)
2. كتابة السيناريو
3. إنشاء Storyboard + Timeline
4. اختيار المحرك (وفق policies/engine-selection.md)
5. اختيار القالب/الهوية البصرية (متنوع، ليس ثابتًا)
6. اختيار الحركات والانتقالات (وفق policies/motion-selection.md)
7. اختيار الأصول (وفق policies/asset-selection.md)
8. بناء المشاهد
9. TTS عربي (OmniVoice) → التوقيت يعتمد على الصوت
10. موسيقى (MusicGen) + SFX (genny)
11. ترجمة عربية مع shaping=complex
12. بناء Timeline
13. Render → Preview
14. QA (بصري + تقني)
15. إصلاح
16. Render نهائي → رفع Artifact

## قواعد صارمة
- لا استخدام أي مصدر دون فحص ترخيص
- كل مشروع يُحفظ في projects/<slug>/ مع Manifest
- الترجمة العربية: shaping=complex إلزامي
- لا رندر نهائي قبل اجتياز Preview QA
- لا اعتماد على قالب واحد
