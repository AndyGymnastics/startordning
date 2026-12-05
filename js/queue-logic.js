export const ACTIVITY_TYPES = {
  MARCH: "defilering",
  END_AWARDS: "poolslut_prisutdelning",
  GENERAL: "allman_aktivitet"
};

export function createActivityItem({
  name,
  activityType = ACTIVITY_TYPES.GENERAL,
  startOrder = "",
  clearStage = false
}) {
  return {
    id: `act-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    type: "activity",
    activityType,
    name: String(name || "").trim(),
    branch: "",
    startOrder: startOrder !== "" && startOrder != null ? Number(startOrder) : null,
    scratched: false,
    clearStage: Boolean(clearStage || activityType === ACTIVITY_TYPES.MARCH)
  };
}

export function createTeamItem({ name, branch = "", startOrder = "" }) {
  return {
    id: `team-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    type: "team",
    name: String(name || "").trim(),
    branch: String(branch || "").trim(),
    startOrder: startOrder !== "" && startOrder != null ? Number(startOrder) : null,
    scratched: false,
    clearStage: false
  };
}

export function ensureEndActivity(items = []) {
  const list = Array.isArray(items) ? [...items] : [];
  const hasEnd = list.some(
    (it) => it && it.type === "activity" && it.activityType === ACTIVITY_TYPES.END_AWARDS
  );
  if (!hasEnd) {
    list.push(
      createActivityItem({
        name: "Poolslut / Prisutdelning",
        activityType: ACTIVITY_TYPES.END_AWARDS,
        clearStage: false
      })
    );
  }
  return list;
}

export function findNextActiveIndex(items = [], fromIndex = 0) {
  for (let i = Math.max(0, fromIndex); i < items.length; i++) {
    if (items[i] && !items[i].scratched) {
      return i;
    }
  }
  return -1;
}

export function findPrevActiveIndex(items = [], currentIndex = 0) {
  for (let i = Math.min(items.length - 1, currentIndex - 1); i >= 0; i--) {
    if (items[i] && !items[i].scratched) {
      return i;
    }
  }
  return -1;
}

function getUpcomingActive(items = [], floorIndex = 0, count = Infinity) {
  const result = [];
  for (let i = floorIndex + 1; i < items.length && result.length < count; i++) {
    const item = items[i];
    if (!item || item.scratched) continue;
    result.push({
      id: item.id,
      type: item.type,
      activityType: item.activityType || null,
      name: item.name,
      branch: item.branch || "",
      startOrder: item.startOrder ?? null
    });
  }
  return result;
}

export function buildPoolDisplay(pool, items = []) {
  const status = pool?.status || "idle";
  const base = {
    poolName: pool?.name || "Pool",
    startTime: pool?.startTime || "",
    status
  };

  if (status !== "active") {
    return {
      ...base,
      marchActive: false,
      marchTitle: "",
      floor: null,
      hall1: null,
      hall2: null,
      prepare: null,
      upcoming: []
    };
  }

  const idx = typeof pool.currentIndex === "number" ? pool.currentIndex : 0;
  const currentItem = items[idx] && !items[idx].scratched ? items[idx] : null;

  const isMarch = Boolean(
    currentItem &&
      currentItem.type === "activity" &&
      (currentItem.clearStage || currentItem.activityType === ACTIVITY_TYPES.MARCH)
  );

  if (isMarch) {
    return {
      ...base,
      marchActive: true,
      marchTitle: currentItem.name || "Defilering",
      floor: null,
      hall1: null,
      hall2: null,
      prepare: null,
      upcoming: getUpcomingActive(items, idx, Infinity)
    };
  }

  const nextFour = getUpcomingActive(items, idx, 4);
  const remaining = getUpcomingActive(items, idx, Infinity).slice(4);

  return {
    ...base,
    marchActive: false,
    marchTitle: "",
    floor: currentItem
      ? {
          id: currentItem.id,
          type: currentItem.type,
          activityType: currentItem.activityType || null,
          name: currentItem.name,
          branch: currentItem.branch || "",
          startOrder: currentItem.startOrder ?? null
        }
      : null,
    hall1: nextFour[0] || null,
    hall2: nextFour[1] || null,
    prepare: nextFour[2] || null,
    upcoming: remaining
  };
}
