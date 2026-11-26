/**
 * Tutorial videos per exercise (owner request 2026-11-26). Rules (CLAUDE.md): credible sources only, no
 * invented links, never imply the source endorses this app. Every entry below was checked on 2026-11-26
 * through YouTube's official oEmbed endpoint — `title` and `channel` are what it returned
 * (double spaces collapsed).
 * `variant` = the video shows a close variant, not the exact move (labelled in the UI).
 * Exercises without a credible, verified video are simply left out (no card is shown).
 */
import type { L } from "@/lib/i18n";

export type ExerciseVideo = { youtubeId: string; title: string; channel: string; variant?: L };

export const VIDEO_CHECKED = "2026-11-26";

const NASM = "National Academy of Sports Medicine (NASM)";

export const EXERCISE_VIDEOS: Record<string, ExerciseVideo> = {
  "goblet-squat": { youtubeId: "nfX7IFK9UNI", title: "How to do a Goblet Squat | Proper Form & Technique | NASM", channel: NASM },
  "push-up": { youtubeId: "WDIpL0pjun0", title: "How to do a Push-Up | Proper Form & Technique | NASM", channel: NASM },
  "knee-push-up": { youtubeId: "PDr5B2jLUOw", title: "How to do a Modified Push-Up | Proper Form & Technique | NASM", channel: NASM },
  "wall-push-up": { youtubeId: "0JUrOH--Kdk", title: "How to do an Incline Push-Up | Proper Form & Technique | NASM", channel: NASM, variant: { th: "วิดพื้นแบบเอียงกับม้านั่ง หลักการเดียวกับวิดกับผนัง", en: "Incline push-up on a bench — same idea as the wall version" } },
  "biceps-curl": { youtubeId: "8fnnf4yJKEA", title: "How to Do a Dumbbell Biceps Curl | Exercise with PartnerMD", channel: "PartnerMD" },
  "romanian-deadlift": { youtubeId: "QFbZevA7dps", title: "How to do a Dumbbell Romanian Deadlift | Proper Form & Technique | NASM", channel: NASM },
  "one-arm-row": { youtubeId: "DJfQN6xJL28", title: "How to do a Dumbbell Bent Over Row", channel: NASM, variant: { th: "แบบสองแขนพร้อมกัน", en: "Two-arm version" } },
  "lateral-raise": { youtubeId: "XPPfnSEATJA", title: "How to do a Dumbbell Lateral Raise", channel: NASM },
  "reverse-lunge": { youtubeId: "jWD8_iBkND0", title: "How to Do a Split Squat and Reverse Lunge (6 min) | Dana-Farber Zakim Center Remote Programming", channel: "Dana-Farber Cancer Institute" },
  "glute-bridge": { youtubeId: "R1OXPHRqehw", title: "How to do a glute bridge.", channel: "Cleveland Clinic" },
  "dead-bug": { youtubeId: "bxn9FBrt4-A", title: "How to do a Dead Bug | Proper Form & Technique | NASM", channel: NASM },
  "squat-reach": { youtubeId: "UYbsgiiZgao", title: "How to do a Prisoner Squat | Proper Form & Technique | NASM", channel: NASM, variant: { th: "สควอทมือเปล่า (มือแตะหลังศีรษะ)", en: "Bodyweight squat with hands behind the head" } },
  "split-squat": { youtubeId: "jWD8_iBkND0", title: "How to Do a Split Squat and Reverse Lunge (6 min) | Dana-Farber Zakim Center Remote Programming", channel: "Dana-Farber Cancer Institute" },
  "calf-raise": { youtubeId: "J3qQrxPEhHA", title: "Heel Raises Standing - Ask Doctor Jo", channel: "AskDoctorJo" },
  crunch: { youtubeId: "QFLftqPWjoI", title: "How to do a Ball Crunch", channel: NASM, variant: { th: "ครันช์บนลูกบอล (ท่าบนพื้นใช้หลักการเดียวกัน)", en: "Crunch on a stability ball (same idea on the floor)" } },
  "incline-side-plank": { youtubeId: "44ND4bOB-T0", title: "How to do a Side Plank | Proper Form & Technique | NASM", channel: NASM, variant: { th: "แพลงก์ข้างแบบเต็ม", en: "Full side plank" } },
  "band-seated-row": { youtubeId: "ZIAQvUA_wbs", title: "Seated Rows with Resistive Band - Ask Doctor Jo", channel: "AskDoctorJo" },
  "kettlebell-swing": { youtubeId: "3JgFEG3vaSI", title: "ACE ProSource Technique Series: Two-Handed Kettlebell Swing", channel: "ACEfitness" },
  "kettlebell-row": { youtubeId: "DJfQN6xJL28", title: "How to do a Dumbbell Bent Over Row", channel: NASM, variant: { th: "ใช้ดัมเบล สองแขนพร้อมกัน", en: "Dumbbell, two-arm version" } },
  "barbell-squat": { youtubeId: "-bJIpOq-LWk", title: "How to do a Barbell Back Squat", channel: NASM },
  "barbell-bench-press": { youtubeId: "CayG6UYqL8g", title: "How to do a Barbell Bench Press | Proper Form & Technique | NASM", channel: NASM },
  "barbell-row": { youtubeId: "DJfQN6xJL28", title: "How to do a Dumbbell Bent Over Row", channel: NASM, variant: { th: "ใช้ดัมเบลแทนบาร์เบล", en: "Dumbbells instead of a barbell" } },
  "barbell-rdl": { youtubeId: "xgusDooVfKU", title: "How to do a Romanian Deadlift (Barbell) | Proper Form & Technique | NASM", channel: NASM },
  "leg-press": { youtubeId: "cDGOn-yfKJA", title: "How to do a Leg Press | Proper Form & Technique | NASM", channel: NASM },
  "seated-leg-curl": { youtubeId: "_2Kd0d-JEUM", title: "How to do a Seated Leg Curl | Proper Form & Technique | NASM", channel: NASM },
  "seated-row-machine": { youtubeId: "0R9ZQd3aM6s", title: "How to do a Seated Row", channel: NASM },
  "band-assisted-pull-up": { youtubeId: "9yVGh3XbJ34", title: "How to do a Pull-Up | Proper Form & Technique | NASM", channel: NASM, variant: { th: "โหนบาร์แบบไม่มียางช่วย", en: "Pull-up without band assistance" } },
  "chin-up": { youtubeId: "9yVGh3XbJ34", title: "How to do a Pull-Up | Proper Form & Technique | NASM", channel: NASM, variant: { th: "พูลอัพ (ฝ่ามือหันออก) — ชินอัพหันฝ่ามือเข้าหาตัว", en: "Pull-up (palms away) — chin-ups face the palms toward you" } },
  "dumbbell-bench-press": { youtubeId: "AuNRCrdhquE", title: "How to do a Two-Arm Dumbbell Chest Press | Proper Form & Technique | NASM", channel: NASM },
  "hammer-curl": { youtubeId: "CFBZ4jN1CMI", title: "How to do a Dumbbell Hammer Curl", channel: NASM },
};
