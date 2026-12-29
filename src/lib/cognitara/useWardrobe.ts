import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/cognitara/api";
import { qk } from "@/lib/cognitara/queries";
import {
  EMPTY_WARDROBE,
  applyOutfit,
  deleteCustomItem,
  deleteSavedOutfit,
  normalizeStudentKey,
  removeSlot,
  resetEquipped,
  saveNamedOutfit,
  toggleEquipItem,
  unlockAndEquipItem,
  upsertCustomItem,
  type ClothingCategory,
  type SavedOutfit,
  type WardrobeItem,
  type WardrobeState,
} from "@/lib/cognitara/wardrobe";
import {
  WARDROBE_EVENT,
  getActiveWardrobeStudent,
  loadWardrobe,
  loadWardrobeFast,
  saveWardrobe,
  setActiveWardrobeStudent,
} from "@/lib/cognitara/wardrobeStorage";

export function useWardrobeStudentKey(): string {
  const student = useQuery({
    ...qk.student,
    retry: false,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });
  const me = useQuery({
    queryKey: ["auth", "me"],
    queryFn: api.authMe,
    enabled: Boolean(student.data?.student),
    retry: false,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });
  const rawIdentity = me.data?.email || student.data?.student || null;
  if (rawIdentity) return normalizeStudentKey(rawIdentity);
  // While the session query is still resolving, keep the last active key so
  // clicking Wear right on page load never flickers back to "guest".
  if (student.isPending) return getActiveWardrobeStudent();
  return "guest";
}

/**
 * Shared wardrobe state hook scoped per authenticated student account.
 * Persists transparently via IndexedDB + localStorage fallback and keeps
 * FloatingCompanion and StudyMascot synced live.
 */
export function useWardrobe() {
  const studentKey = useWardrobeStudentKey();
  const [wardrobe, setWardrobe] = useState<WardrobeState>(EMPTY_WARDROBE);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate whenever authenticated student key changes (login/logout/switch)
  useEffect(() => {
    let active = true;
    setActiveWardrobeStudent(studentKey);
    const fast = loadWardrobeFast(studentKey);
    setWardrobe(fast);

    void loadWardrobe(studentKey).then((persisted) => {
      if (!active) return;
      setWardrobe(persisted);
      setHydrated(true);
    });

    return () => {
      active = false;
    };
  }, [studentKey]);

  // Listen to updates emitted by other components (e.g. StudyMascot -> FloatingCompanion)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const onUpdate = (evt: Event) => {
      const detail = (evt as CustomEvent<{ studentKey: string; state: WardrobeState }>).detail;
      if (!detail || detail.studentKey !== studentKey) return;
      setWardrobe(detail.state);
    };
    window.addEventListener(WARDROBE_EVENT, onUpdate);
    return () => window.removeEventListener(WARDROBE_EVENT, onUpdate);
  }, [studentKey]);

  const commit = useCallback(
    (updater: (prev: WardrobeState) => WardrobeState) => {
      setWardrobe((prev) => {
        const next = updater(prev);
        void saveWardrobe(studentKey, next);
        return next;
      });
    },
    [studentKey],
  );

  const equipOrUnlock = useCallback(
    (item: WardrobeItem, totalXp: number) => {
      let didUnlock = false;
      commit((prev) => {
        const res = unlockAndEquipItem(prev, item, totalXp);
        didUnlock = res.unlocked;
        return res.state;
      });
      return didUnlock;
    },
    [commit],
  );

  const toggleItem = useCallback(
    (item: WardrobeItem) => commit((prev) => toggleEquipItem(prev, item)),
    [commit],
  );

  const unequipCategory = useCallback(
    (category: ClothingCategory) => commit((prev) => removeSlot(prev, category)),
    [commit],
  );

  const resetAll = useCallback(() => commit((prev) => resetEquipped(prev)), [commit]);

  const saveOutfit = useCallback(
    (name: string, existingId?: string) => commit((prev) => saveNamedOutfit(prev, name, existingId)),
    [commit],
  );

  const wearSavedOutfit = useCallback(
    (outfit: SavedOutfit, totalXp: number) =>
      commit((prev) => applyOutfit(prev, outfit, totalXp)),
    [commit],
  );

  const removeSavedOutfit = useCallback(
    (outfitId: string) => commit((prev) => deleteSavedOutfit(prev, outfitId)),
    [commit],
  );

  const saveCustomClothing = useCallback(
    (item: WardrobeItem, equipNow = true) =>
      commit((prev) => upsertCustomItem(prev, item, equipNow)),
    [commit],
  );

  const removeCustomClothing = useCallback(
    (itemId: string) => commit((prev) => deleteCustomItem(prev, itemId)),
    [commit],
  );

  return {
    studentKey,
    wardrobe,
    hydrated,
    equipOrUnlock,
    toggleItem,
    unequipCategory,
    resetAll,
    saveOutfit,
    wearSavedOutfit,
    removeSavedOutfit,
    saveCustomClothing,
    removeCustomClothing,
  };
}

/**
 * Zero-network-fetch wardrobe mirror for global UI (e.g. FloatingCompanion).
 * Reads the active student's persisted wardrobe directly from IndexedDB/localStorage
 * and stays live via WARDROBE_EVENT without issuing any extra API requests.
 */
export function useWardrobeMirror(): WardrobeState {
  const [wardrobe, setWardrobe] = useState<WardrobeState>(EMPTY_WARDROBE);

  useEffect(() => {
    let active = true;
    const studentKey = getActiveWardrobeStudent();
    setWardrobe(loadWardrobeFast(studentKey));
    void loadWardrobe(studentKey).then((persisted) => {
      if (active) setWardrobe(persisted);
    });

    const onUpdate = (evt: Event) => {
      const detail = (evt as CustomEvent<{ studentKey: string; state: WardrobeState }>).detail;
      if (!detail) return;
      setWardrobe(detail.state);
    };
    window.addEventListener(WARDROBE_EVENT, onUpdate);
    return () => {
      active = false;
      window.removeEventListener(WARDROBE_EVENT, onUpdate);
    };
  }, []);

  return wardrobe;
}
