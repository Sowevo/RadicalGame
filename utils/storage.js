const PREFIX = "radical_game_";

export const STORAGE_KEYS = {
  CURRENT_GAME: `${PREFIX}currentGame`,
  CURRENT_PROGRESS: `${PREFIX}currentProgress`,
};

export function getStorage(key, fallback = null) {
  try {
    const value = uni.getStorageSync(key);
    return value === undefined || value === "" ? fallback : value;
  } catch (err) {
    return fallback;
  }
}

export function setStorage(key, value) {
  try {
    uni.setStorageSync(key, value);
    return true;
  } catch (err) {
    return false;
  }
}

export function removeStorage(key) {
  try {
    uni.removeStorageSync(key);
    return true;
  } catch (err) {
    return false;
  }
}
