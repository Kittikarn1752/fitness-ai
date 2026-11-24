"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search, SearchX, X } from "lucide-react";
import { EquipmentIcon, type EquipmentId } from "@/components/art";
import { BodyMap } from "@/components/bodymap";
import { Button, Chip, cx } from "@/components/ui";
import { ExerciseVisual } from "@/components/visual";
import { useT } from "@/lib/i18n";
import { usePrefs } from "@/lib/prefs";
import { EQUIPMENT_LABEL, GROUP_LABEL, LEVEL_LABEL, type MuscleGroup } from "@/mock/exercises";
import { useCatalog } from "@/lib/catalog";

const GROUPS = Object.keys(GROUP_LABEL) as MuscleGroup[];
const EQUIP: EquipmentId[] = ["bodyweight", "dumbbells", "bench", "mat"];

export default function LibraryPage() {
  const t = useT();
  const { prefs } = usePrefs();
  const [q, setQ] = useState("");
  const [groups, setGroups] = useState<MuscleGroup[]>([]);
  const [equip, setEquip] = useState<EquipmentId[]>([]);
  const [level, setLevel] = useState<number | null>(null);
  const [mine, setMine] = useState(false);
  const catalog = useCatalog();

  const flip = <V,>(arr: V[], v: V) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const labels = { ...Object.fromEntries(GROUPS.map((g) => [g, t.l(GROUP_LABEL[g])])), front: t("ด้านหน้า", "Front"), back: t("ด้านหลัง", "Back") } as Record<MuscleGroup, string> & { front: string; back: string };

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return catalog.list.filter((e) => {
      if (needle && !`${e.name.th} ${e.name.en}`.toLowerCase().includes(needle)) return false;
      if (groups.length && !e.group.some((g) => groups.includes(g))) return false;
      if (equip.length && !e.equipment.some((x) => equip.includes(x))) return false;
      if (level && e.level !== level) return false;
      if (mine && !e.equipment.every((x) => x === "bodyweight" || x === "mat" || x === "bench" || prefs.profile.equipment.includes(x))) return false;
      return true;
    });
  }, [catalog.list, q, groups, equip, level, mine, prefs.profile.equipment]);

  const active = groups.length + equip.length + (level ? 1 : 0) + (mine ? 1 : 0) + (q ? 1 : 0);
  const clear = () => {
    setQ("");
    setGroups([]);
    setEquip([]);
    setLevel(null);
    setMine(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-semibold sm:text-4xl">{t("คลังท่า", "Exercise library")}</h1>
          <p className="mt-1 text-fg-2">{t("ทุกท่ามีภาพท่าเริ่ม–ท่าจบ และกล้ามเนื้อที่ใช้", "Every move shows its start, end and the muscles it works")}</p>
        </div>
        <label className="relative block w-full sm:w-80">
          <span className="sr-only">{t("ค้นหาท่า", "Search exercises")}</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-fg-3" aria-hidden />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("ค้นหาท่า เช่น สควอท", "Search, e.g. squat")}
            className="h-12 w-full rounded-full border border-line bg-surface-1 pl-12 pr-4 placeholder:text-fg-3"
          />
        </label>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        {/* Filters */}
        <aside className="space-y-5 lg:sticky lg:top-24 lg:h-fit" aria-label={t("ตัวกรอง", "Filters")}>
          <div className="card hidden p-4 lg:block">
            <p className="mb-2 text-sm font-medium">{t("แตะกล้ามเนื้อเพื่อกรอง", "Tap a muscle to filter")}</p>
            <BodyMap selected={groups} onToggle={(g) => setGroups(flip(groups, g))} labels={labels} className="w-full" />
          </div>
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:px-0">
            {GROUPS.map((g) => (
              <Chip key={g} selected={groups.includes(g)} onClick={() => setGroups(flip(groups, g))}>
                {t.l(GROUP_LABEL[g])}
              </Chip>
            ))}
          </div>
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:px-0">
            <Chip selected={mine} onClick={() => setMine(!mine)}>
              {t("อุปกรณ์ที่ฉันมี", "My equipment")}
            </Chip>
            {EQUIP.map((x) => (
              <Chip key={x} selected={equip.includes(x)} onClick={() => setEquip(flip(equip, x))} icon={<EquipmentIcon id={x} className="size-4" />}>
                {t.l(EQUIPMENT_LABEL[x])}
              </Chip>
            ))}
            {([1, 2, 3] as const).map((l) => (
              <Chip key={l} selected={level === l} onClick={() => setLevel(level === l ? null : l)}>
                {t.l(LEVEL_LABEL[l])}
              </Chip>
            ))}
          </div>
        </aside>

        <section aria-live="polite" aria-label={t("ผลการค้นหา", "Results")}>
          <div className="mb-4 flex items-center justify-between text-sm text-fg-2">
            <span>
              <span className="tabular">{results.length}</span> {t("ท่า", "exercises")}
            </span>
            {active > 0 && (
              <button onClick={clear} className="inline-flex items-center gap-1 hover:text-fg">
                <X className="size-4" aria-hidden /> {t("ล้างตัวกรอง", "Clear filters")}
              </button>
            )}
          </div>

          {catalog.status === "loading" ? (
            <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4" aria-busy="true" aria-label={t("กำลังโหลดคลังท่า", "Loading the library")}>
              {Array.from({ length: 8 }).map((_, i) => (
                <li key={i} className="card animate-pulse p-2">
                  <div className="aspect-[5/4] rounded-[12px] bg-surface-2" />
                  <div className="mx-2 mb-2 mt-4 h-4 w-2/3 rounded bg-surface-2" />
                </li>
              ))}
            </ul>
          ) : catalog.status === "error" ? (
            <div className="card grid place-items-center px-6 py-16 text-center" role="alert">
              <p className="font-display text-xl font-semibold">{t("โหลดคลังท่าไม่สำเร็จ", "Couldn't load the library")}</p>
              <p className="mt-1 text-fg-2">{t("ตรวจการเชื่อมต่อแล้วลองอีกครั้ง", "Check your connection and try again.")}</p>
              <Button variant="secondary" className="mt-5" onClick={catalog.retry}>
                {t("ลองอีกครั้ง", "Try again")}
              </Button>
            </div>
          ) : results.length === 0 ? (
            <div className="card grid place-items-center px-6 py-16 text-center">
              <SearchX className="size-10 text-fg-3" aria-hidden />
              <p className="font-display mt-4 text-xl font-semibold">{t("ไม่พบท่าที่ตรงกับตัวกรอง", "No exercises match these filters")}</p>
              <Button variant="secondary" className="mt-5" onClick={clear}>
                {t("ล้างตัวกรอง", "Clear filters")}
              </Button>
            </div>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
              {results.map((e) => (
                <li key={e.id}>
                  <Link href={`/library/${e.id}`} className="card group block overflow-hidden p-2 transition-transform duration-200 hover:-translate-y-0.5 hover:bg-surface-2">
                    <ExerciseVisual e={e} mode="ghost" map className="aspect-[5/4] !rounded-[12px]" />
                    <div className="px-2 pb-2 pt-3">
                      <p className="font-medium leading-snug">{t.l(e.name)}</p>
                      <div className="mt-2 flex items-center justify-between text-xs text-fg-2">
                        <span className="truncate">{e.group.map((g) => t.l(GROUP_LABEL[g])).join(" · ")}</span>
                        <span className="flex shrink-0 items-center gap-1.5" aria-label={t.l(LEVEL_LABEL[e.level])}>
                          {[1, 2, 3].map((n) => (
                            <span key={n} className={cx("size-1.5 rounded-full", n <= e.level ? "bg-accent" : "bg-surface-3")} />
                          ))}
                        </span>
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
