import { CONFIG } from "./config.js";

const defaults = () => ({
  version: 1, cash: 0, selectedCharacter: "raed", ownedWeapons: ["rifle"],
  selectedWeapon: "rifle", bestWave: 0, totalKills: 0, settings: { gyro: false },
  updatedAt: Date.now()
});

export class SaveStore {
  constructor() { this.data = this.load(); this.timer = null; }
  load() {
    try {
      const raw = localStorage.getItem(CONFIG.saveKey);
      if (!raw) return defaults();
      const parsed = JSON.parse(raw);
      if (parsed.version !== 1) return defaults();
      return { ...defaults(), ...parsed };
    } catch (error) { console.warn("Save data reset:", error); return defaults(); }
  }
  save() {
    this.data.updatedAt = Date.now();
    try {
      localStorage.setItem(CONFIG.saveKey, JSON.stringify(this.data));
      return true;
    } catch (error) { console.error("Could not save progress", error); return false; }
  }
  schedule() {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.save(), 250);
  }
  addCash(amount) { this.data.cash = Math.max(0, this.data.cash + amount); this.schedule(); }
  buy(item) {
    if (this.data.cash < item.price) return false;
    if (item.id !== "armor" && this.data.ownedWeapons.includes(item.id)) return false;
    this.data.cash -= item.price;
    if (item.id === "armor") this.data.armorBonus = (this.data.armorBonus || 0) + (item.armor || 0);
    else this.data.ownedWeapons.push(item.id);
    this.schedule(); return true;
  }
}
